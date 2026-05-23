const express = require("express");
const router = express.Router();
const multer = require("multer");
const streamifier = require("streamifier");

const mongoose = require("mongoose");
const Issue = require("../models/Issue");
const User = require("../models/User");
const auth = require("../middleware/auth");
const cloudinary = require("../config/cloudinary");
const { transformIssueForWebPortal } = require("../utils/transformIssue");
const { sendMail } = require("../config/mailer");
const { sendPushAsync } = require("../utils/push");

const emitIssueEvent = (io, userId, payload) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit("issue-update", payload);
};

const MAX_FILES = 5;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: MAX_FILES },
});

const isCloudinaryConfigured =
  Boolean(process.env.CLOUDINARY_CLOUD) &&
  Boolean(process.env.CLOUDINARY_KEY) &&
  Boolean(process.env.CLOUDINARY_SECRET);

const uploadBufferToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "civic_issues",
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });

router.post("/create", auth, upload.array("media", MAX_FILES), async (req, res) => {
  try {
    console.log("[ISSUE CREATE] Received request");
    console.log("[ISSUE CREATE] User ID:", req.user?.id);
    console.log("[ISSUE CREATE] Body:", req.body);
    console.log("[ISSUE CREATE] Files:", req.files?.length || 0);

    const { description, category, priority, latitude, longitude, address } =
      req.body;

    if (!description || !category || !priority) {
      console.error("[ISSUE CREATE] Validation failed - missing required fields");
      console.error("[ISSUE CREATE] Description:", !!description, "Category:", !!category, "Priority:", !!priority);
      return res
        .status(400)
        .json({ message: "Description, category, and priority are required." });
    }

    const mediaEntries = [];

    // Parse EXIF data if provided
    let exifArray = [];
    if (req.body.mediaExif) {
      try {
        exifArray = JSON.parse(req.body.mediaExif);
        console.log('[ISSUE CREATE] *** Received EXIF data for', exifArray.length, 'media items');
        console.log('[ISSUE CREATE] *** EXIF data:', exifArray);
      } catch (err) {
        console.error('[ISSUE CREATE] Error parsing EXIF:', err);
      }
    }

    // Parse device verification if provided (logging only - no VPN checks)
    let deviceVerification = null;
    if (req.body.deviceVerification) {
      try {
        deviceVerification = JSON.parse(req.body.deviceVerification);
        console.log('[ISSUE CREATE] ✅ Device verification received:', deviceVerification.device_id);
        // VPN detection is DISABLED - allowing all submissions
      } catch (err) {
        console.error('[ISSUE CREATE] Error parsing device verification:', err);
      }
    }

    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const exifData = exifArray[i] || null;

        if (isCloudinaryConfigured) {
          const uploadResult = await uploadBufferToCloudinary(file);
          mediaEntries.push({
            url: uploadResult.secure_url,
            type: file.mimetype.includes("video") ? "video" : file.mimetype.includes("audio") ? "audio" : "image",
            exif: exifData  // ← ADD EXIF HERE
          });
          console.log(`[ISSUE CREATE] Media ${i}: Added with EXIF:`, !!exifData);
        } else {
          console.warn(
            "Media upload skipped: Cloudinary credentials missing. Saving inline base64 instead."
          );
          mediaEntries.push({
            url: `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
            type: file.mimetype.includes("video") ? "video" : file.mimetype.includes("audio") ? "audio" : "image",
            exif: exifData  // ← ADD EXIF HERE
          });
        }
      }
    }

    const issue = new Issue({
      user: req.user.id,
      description,
      category,
      priority,
      location: {
        latitude,
        longitude,
        address,
      },
      media: mediaEntries,
      status: "Pending",
      timeline: [
        {
          status: "Submitted",
          timestamp: new Date(),
          note: "Citizen submitted the issue",
        },
      ],
    });

    await issue.save();
    console.log(`[ISSUE CREATE] Issue saved successfully:`);
    console.log(`  - ID: ${issue._id}`);
    console.log(`  - Category: ${issue.category}`);
    console.log(`  - Description: ${issue.description.substring(0, 50)}...`);
    console.log(`  - User: ${issue.user}`);
    console.log(`  - Database: ${issue.db?.databaseName || 'civic-app'}`);
    console.log(`  - Collection: issues`);

    try {
      const reporter = await User.findById(req.user.id).select(
        "name email expoPushToken"
      );
      if (reporter?.email) {
        await sendMail({
          to: reporter.email,
          subject: "Issue submitted successfully",
          html: `
            <p>Hi ${reporter.name || "there"},</p>
            <p>Your issue has been received with the following details:</p>
            <ul>
              <li><strong>Description:</strong> ${description}</li>
              <li><strong>Category:</strong> ${category}</li>
              <li><strong>Priority:</strong> ${priority}</li>
            </ul>
            <p>We will keep you posted as the status changes.</p>
            <p>Thanks for helping us improve the city.</p>
          `,
        });
      }

      if (reporter?.expoPushToken) {
        await sendPushAsync({
          to: reporter.expoPushToken,
          title: "Issue submitted",
          body: "Your issue has been submitted successfully.",
          data: {
            issueId: issue._id.toString(),
            status: issue.status,
          },
        });
      }

      emitIssueEvent(req.io, req.user.id, {
        type: "issueCreated",
        issueId: issue._id.toString(),
        status: issue.status,
        title: "Issue submitted",
        message: "Your issue has been submitted successfully.",
        issue,
      });
    } catch (notifyErr) {
      console.warn("Issue submission notification failed:", notifyErr.message);
    }

    res.status(201).json({
      message: "Issue reported successfully!",
      issue,
    });
  } catch (error) {
    console.error("[ISSUE CREATE] Error creating issue:", error);
    console.error("[ISSUE CREATE] Error stack:", error.stack);
    console.error("[ISSUE CREATE] Error message:", error.message);
    res.status(500).json({
      message: "Server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.get("/my", auth, async (req, res) => {
  try {
    const issues = await Issue.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(issues);
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET ALL ISSUES (for authorities/admin - no user filter)
router.get("/", auth, async (req, res) => {
  try {
    const { status, category, priority, city } = req.query;
    const filter = {};

    // Get user info to check if they're an authority
    const User = require("../models/User");
    const currentUser = await User.findById(req.user.id);

    if (!currentUser) {
      return res.status(401).json({ message: "User not found" });
    }

    // If user is an authority, filter by their department
    if (currentUser.role === "authority") {
      if (currentUser.department) {
        // Match department to category (exact match, case-insensitive)
        filter.category = { $regex: new RegExp(`^${currentUser.department.trim()}$`, "i") };
        console.log(`[AUTHORITY FILTER] User: ${currentUser.name}, Department: "${currentUser.department}", Filter:`, JSON.stringify(filter));
      } else {
        // If authority has no department, they shouldn't see any issues
        console.log("[AUTHORITY FILTER] Authority has no department set, returning empty results");
        return res.json([]);
      }
    } else if (currentUser.role === "admin") {
      // Admins can see all issues, no filter needed
      console.log("[AUTHORITY FILTER] Admin user - showing all issues");
    } else {
      // Citizens should use /my endpoint, but if they hit this, return empty
      console.log("[AUTHORITY FILTER] Citizen user accessing /issues endpoint - returning empty");
      return res.json([]);
    }

    // Map web portal status to backend status
    const statusMap = {
      NEW: "Pending",
      ACKNOWLEDGED: "Acknowledged",
      IN_PROGRESS: "In Progress",
      RESOLVED: "Resolved",
    };

    if (status) {
      // Handle both web portal format and direct backend format
      const mappedStatus = statusMap[status] || status;
      filter.status = mappedStatus;
    }
    if (category && (currentUser?.role === "admin" || !currentUser?.role || currentUser?.role !== "authority")) {
      // Only allow category filter for admins or if not an authority
      // Map web portal categories to backend categories
      const categoryMap = {
        POTHOLES: "Roads",
        WATER: "Water",
        GARBAGE: "Sanitation",
        STREETLIGHTS: "Electricity",
        OTHER: "Other",
      };
      filter.category = categoryMap[category] || category;
    }
    if (priority) {
      filter.priority = priority;
    }
    if (city && req.query.city) {
      filter["location.address"] = { $regex: city, $options: "i" };
    }

    console.log("Issue filter:", JSON.stringify(filter, null, 2));

    const issues = await Issue.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    console.log(`Found ${issues.length} issues matching filter`);

    // Transform issues for web portal if requested
    const transform = req.query.transform === "true" || req.headers["x-transform"] === "true";
    if (transform) {
      const transformed = issues.map(transformIssueForWebPortal);
      return res.json(transformed);
    }

    res.json(issues);
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET ANALYTICS
router.get("/analytics", auth, async (req, res) => {
  try {
    const totalIssues = await Issue.countDocuments();
    const pendingIssues = await Issue.countDocuments({ status: "Pending" });
    const inProgressIssues = await Issue.countDocuments({
      status: "In Progress",
    });
    const resolvedIssues = await Issue.countDocuments({ status: "Resolved" });

    // Calculate average response time (time to first acknowledgment)
    const acknowledgedIssues = await Issue.find({
      status: { $in: ["Acknowledged", "In Progress", "Resolved"] },
    });

    let totalResponseTime = 0;
    let responseCount = 0;

    acknowledgedIssues.forEach((issue) => {
      const submittedTime = new Date(issue.createdAt);
      const acknowledgedEntry = issue.timeline?.find(
        (t) => t.status === "Acknowledged"
      );
      if (acknowledgedEntry) {
        const responseTime =
          (new Date(acknowledgedEntry.timestamp) - submittedTime) / (1000 * 60 * 60); // hours
        totalResponseTime += responseTime;
        responseCount++;
      }
    });

    const avgResponseTime = responseCount > 0 ? (totalResponseTime / responseCount).toFixed(1) : 0;

    // Calculate average resolution time
    const resolvedIssuesList = await Issue.find({ status: "Resolved" });
    let totalResolutionTime = 0;
    let resolutionCount = 0;

    resolvedIssuesList.forEach((issue) => {
      const submittedTime = new Date(issue.createdAt);
      const resolvedEntry = issue.timeline?.find((t) => t.status === "Resolved");
      if (resolvedEntry) {
        const resolutionTime =
          (new Date(resolvedEntry.timestamp) - submittedTime) / (1000 * 60 * 60); // hours
        totalResolutionTime += resolutionTime;
        resolutionCount++;
      }
    });

    const avgResolutionTime = resolutionCount > 0 ? (totalResolutionTime / resolutionCount).toFixed(1) : 0;

    // Count SLA breaches (issues older than 48 hours and not resolved)
    const now = new Date();
    const slaBreachedIssues = await Issue.countDocuments({
      status: { $ne: "Resolved" },
      createdAt: { $lt: new Date(now.getTime() - 48 * 60 * 60 * 1000) },
    });

    const issuesByCategory = await Issue.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    const issuesByStatus = await Issue.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      kpi: {
        totalIssues,
        resolvedIssues,
        avgResponseTime: `${avgResponseTime}h`,
        avgResolutionTime: `${avgResolutionTime}h`,
        openSLABreached: slaBreachedIssues,
      },
      total: totalIssues,
      byStatus: {
        pending: pendingIssues,
        inProgress: inProgressIssues,
        resolved: resolvedIssues,
      },
      byCategory: issuesByCategory.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      byStatusChart: issuesByStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE ISSUE STATUS (for authorities)
router.put("/:id/status", auth, async (req, res) => {
  try {
    let { status, assignedDepartment, assignedOfficerName, notes } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    // Get current user (authority)
    const currentUser = await User.findById(req.user.id);

    // Map web portal status to backend status
    const statusMap = {
      NEW: "Pending",
      ACKNOWLEDGED: "Acknowledged",
      IN_PROGRESS: "In Progress",
      RESOLVED: "Resolved",
    };

    if (statusMap[status]) {
      status = statusMap[status];
    }

    const validStatuses = ["Pending", "Acknowledged", "In Progress", "Resolved"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const issue = await Issue.findById(req.params.id).populate("user", "name email phone");
    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // If authority is accepting/acknowledging the issue, assign it to them
    if (status === "Acknowledged" && currentUser?.role === "authority") {
      issue.assignedTo = {
        authority: currentUser._id,
        assignedAt: new Date(),
      };
      issue.assignedDepartment = currentUser.department || assignedDepartment;
      issue.assignedOfficerName = currentUser.name || assignedOfficerName;
    }

    issue.status = status;
    if (assignedDepartment && !issue.assignedDepartment) issue.assignedDepartment = assignedDepartment;
    if (assignedOfficerName && !issue.assignedOfficerName) issue.assignedOfficerName = assignedOfficerName;

    // Add to timeline with authority info
    const timelineNote = notes ||
      (status === "Acknowledged" ? `Issue accepted by ${currentUser?.name || 'authority'}` :
        `Status updated to ${status}${currentUser?.name ? ` by ${currentUser.name}` : ''}`);

    issue.timeline.push({
      status,
      timestamp: new Date(),
      note: timelineNote,
    });

    await issue.save();
    console.log(`[ISSUE UPDATE] Issue ${issue._id} updated successfully:`);
    console.log(`  - Status: ${issue.status}`);
    console.log(`  - Database: ${mongoose.connection.name}`);
    console.log(`  - Collection: issues`);

    try {
      const recipients = [];
      const pushTokens = [];

      if (issue.user?.email) {
        recipients.push(issue.user.email);
      }
      if (currentUser?.email) {
        recipients.push(currentUser.email);
      }

      // Load full reporter user to get push token
      const reporter = await User.findById(issue.user?._id).select(
        "expoPushToken"
      );
      if (reporter?.expoPushToken) {
        pushTokens.push(reporter.expoPushToken);
      }

      // Optionally notify authority on mobile if they ever use the app
      const authority =
        currentUser?.role === "authority"
          ? await User.findById(currentUser._id).select("expoPushToken")
          : null;
      if (authority?.expoPushToken) {
        pushTokens.push(authority.expoPushToken);
      }

      if (recipients.length) {
        await sendMail({
          to: recipients,
          subject: `Issue status updated to ${status}`,
          html: `
            <p>Hello,</p>
            <p>The issue <strong>${issue.description?.slice(0, 80) || issue._id}</strong> has been updated.</p>
            <ul>
              <li><strong>Status:</strong> ${status}</li>
              <li><strong>Department:</strong> ${issue.assignedDepartment || currentUser?.department || "N/A"
            }</li>
              <li><strong>Notes:</strong> ${timelineNote}</li>
            </ul>
            <p>You will continue to receive notifications for future updates.</p>
          `,
        });
      }

      if (pushTokens.length) {
        await sendPushAsync({
          to: pushTokens,
          title: "Issue status updated",
          body: `Status changed to ${status}`,
          data: {
            issueId: issue._id.toString(),
            status,
          },
        });
      }

      const reporterId =
        issue.user?._id?.toString() ||
        (typeof issue.user === "string" ? issue.user : null);
      if (reporterId) {
        emitIssueEvent(req.io, reporterId, {
          type: "issueStatusUpdated",
          issueId: issue._id.toString(),
          status,
          title: "Issue status updated",
          message: `Status changed to ${status}`,
          notes: timelineNote,
          issue,
        });
      }

      if (currentUser?._id) {
        emitIssueEvent(req.io, currentUser._id.toString(), {
          type: "issueStatusUpdated",
          issueId: issue._id.toString(),
          status,
          title: "Issue status updated",
          message: `Status changed to ${status}`,
          notes: timelineNote,
          issue,
        });
      }
    } catch (notifyErr) {
      console.warn(
        "Status update email / push notification failed:",
        notifyErr.message
      );
    }

    // Transform for web portal if requested
    const transform = req.query.transform === "true" || req.headers["x-transform"] === "true";
    const responseIssue = transform ? transformIssueForWebPortal(issue) : issue;

    res.json({
      message: "Issue status updated successfully",
      issue: responseIssue,
    });
  } catch (error) {
    console.error("Error updating issue status:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    // Allow access if user owns the issue OR if they're an authority/admin
    const issue = await Issue.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("assignedTo.authority", "name email department");

    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // Check access: user can see their own issues, authorities can see issues in their department
    const currentUser = await User.findById(req.user.id);

    // If user is citizen, only allow if they own the issue
    if (currentUser.role === "citizen" && issue.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    // If user is authority, only allow if issue matches their department
    if (currentUser.role === "authority" && currentUser.department !== issue.category) {
      return res.status(403).json({ message: "This issue is not in your department" });
    }

    // Transform issue for web portal if requested
    const transform = req.query.transform === "true" || req.headers["x-transform"] === "true";
    if (transform) {
      return res.json(transformIssueForWebPortal(issue));
    }

    res.json(issue);
  } catch (error) {
    console.error("Error fetching issue:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * RATE ISSUE (for citizens only, after issue is resolved)
 * POST /api/issues/:id/rate
 */
router.post("/:id/rate", auth, async (req, res) => {
  try {
    const { score, comment } = req.body;

    if (!score || score < 1 || score > 5) {
      return res.status(400).json({ message: "Rating score must be between 1 and 5" });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // Check if user owns the issue
    const issueUserId = issue.user._id ? issue.user._id.toString() : issue.user.toString();
    const currentUserId = req.user.id.toString();

    if (issueUserId !== currentUserId) {
      return res.status(403).json({ message: "You can only rate your own issues" });
    }

    // Check if issue is resolved
    if (issue.status !== "Resolved") {
      return res.status(400).json({ message: "You can only rate resolved issues" });
    }

    // Check if already rated
    if (issue.rating && issue.rating.score) {
      return res.status(400).json({ message: "You have already rated this issue" });
    }

    // Save rating
    issue.rating = {
      score: parseInt(score),
      comment: comment || "",
      ratedAt: new Date(),
    };

    await issue.save();
    console.log(`[RATING] Issue ${issue._id} rated: ${score} stars by user ${currentUserId}`);

    // Notify the authority if issue was assigned
    if (issue.assignedTo?.authority) {
      try {
        const authority = await User.findById(issue.assignedTo.authority).select("name email");
        if (authority?.email) {
          await sendMail({
            to: authority.email,
            subject: "You received a rating for your work - Civic Connect",
            html: `
              <p>Hello ${authority.name || "there"},</p>
              <p>You received a ${score}-star rating for resolving an issue:</p>
              <ul>
                <li><strong>Issue:</strong> ${issue.description.substring(0, 100)}...</li>
                <li><strong>Category:</strong> ${issue.category}</li>
                <li><strong>Rating:</strong> ${score} out of 5 stars</li>
                ${comment ? `<li><strong>Comment:</strong> ${comment}</li>` : ''}
              </ul>
              <p>Thank you for your service!</p>
              <p>Best regards,<br/>Civic Connect Team</p>
            `,
          });
        }

        // Emit Socket.IO event for real-time notification
        emitIssueEvent(req.io, issue.assignedTo.authority.toString(), {
          type: "issueRated",
          issueId: issue._id.toString(),
          title: "Issue Rated",
          message: `You received a ${score}-star rating for issue "${issue.description.substring(0, 30)}..."`,
          rating: score,
          comment: comment,
        });
      } catch (notifyErr) {
        console.warn("Rating notification failed:", notifyErr.message);
      }
    }

    res.json({
      message: "Rating submitted successfully",
      issue: issue,
    });
  } catch (error) {
    console.error("Error submitting rating:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE ISSUE
 * DELETE /api/issues/:id
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const issueId = req.params.id;
    console.log(`[DELETE] Attempting to delete issue: ${issueId} by user: ${req.user.id}`);

    const issue = await Issue.findById(issueId);

    if (!issue) {
      console.log(`[DELETE] Issue not found: ${issueId}`);
      return res.status(404).json({ message: "Issue not found" });
    }

    // Get current user
    const currentUser = await User.findById(req.user.id);

    if (!currentUser) {
      console.log(`[DELETE] User not found: ${req.user.id}`);
      return res.status(404).json({ message: "User not found" });
    }

    // Get issue owner ID (handle both ObjectId and populated user)
    const issueUserId = issue.user._id ? issue.user._id.toString() : issue.user.toString();
    const currentUserId = req.user.id.toString();

    // Only allow deletion if:
    // 1. User owns the issue (citizen)
    // 2. User is admin
    // 3. User is authority and issue is in their department
    const isOwner = issueUserId === currentUserId;
    const isAdmin = currentUser.role === "admin";
    const isAuthorityInDepartment = currentUser.role === "authority" &&
      currentUser.department === issue.category;

    console.log(`[DELETE] Permission check - isOwner: ${isOwner}, isAdmin: ${isAdmin}, isAuthority: ${isAuthorityInDepartment}`);
    console.log(`[DELETE] Issue user: ${issueUserId}, Current user: ${currentUserId}`);
    console.log(`[DELETE] User role: ${currentUser.role}, Issue category: ${issue.category}, User department: ${currentUser.department}`);

    if (!isOwner && !isAdmin && !isAuthorityInDepartment) {
      console.log(`[DELETE] Permission denied for user ${currentUserId} to delete issue ${issueId}`);
      return res.status(403).json({ message: "You don't have permission to delete this issue" });
    }

    // Store user info for email before deletion
    const issueUser = issue.user._id ? issue.user : await User.findById(issue.user);

    await Issue.findByIdAndDelete(issueId);
    console.log(`[DELETE] Issue ${issueId} deleted successfully`);

    // Send email notification to the reporter if issue was deleted by authority/admin
    if (!isOwner && issueUser) {
      const reporter = await User.findById(issueUser._id || issueUser);
      if (reporter && reporter.email) {
        try {
          await sendMail({
            to: reporter.email,
            subject: "Issue Deleted - Civic Connect",
            html: `
              <p>Hello ${reporter.name || "there"},</p>
              <p>Your reported issue (${issue.category} - ${issue.description.substring(0, 50)}...) has been deleted.</p>
              <p>If you have any questions, please contact support.</p>
              <p>Best regards,<br/>Civic Connect Team</p>
            `,
          });
        } catch (mailErr) {
          console.warn("Delete notification email failed:", mailErr.message);
        }
      }
    }

    return res.json({ message: "Issue deleted successfully" });
  } catch (error) {
    console.error("Error deleting issue:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
