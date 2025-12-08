const express = require("express");
const router = express.Router();
const Route = require("../models/Route");
const Issue = require("../models/Issue");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { reverseGeocode } = require("../utils/nominatim");

/**
 * GET /api/routes
 * Get all routes for the authenticated authority
 */
router.get("/", auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    
    if (currentUser.role !== "authority" && currentUser.role !== "admin") {
      return res.status(403).json({ message: "Only authorities can access routes" });
    }
    
    const filter = {};
    if (currentUser.role === "authority") {
      filter.authority = req.user.id;
    }
    
    const routes = await Route.find(filter)
      .populate("authority", "name email department")
      .populate("issue", "description category status")
      .sort({ createdAt: -1 });
    
    res.json(routes);
  } catch (error) {
    console.error("Error fetching routes:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/routes/:id
 * Get a specific route by ID
 */
router.get("/:id", auth, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate("authority", "name email department")
      .populate("issue", "description category status location");
    
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    
    const currentUser = await User.findById(req.user.id);
    
    // Check access: authority can only see their own routes, admin can see all
    if (currentUser.role === "authority" && route.authority.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.json(route);
  } catch (error) {
    console.error("Error fetching route:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/routes
 * Create a new route (start tracking)
 */
router.post("/", auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    
    if (currentUser.role !== "authority" && currentUser.role !== "admin") {
      return res.status(403).json({ message: "Only authorities can create routes" });
    }
    
    const { name, description, issueId, initialLocation } = req.body;
    
    // If issueId is provided, verify it exists
    if (issueId) {
      const issue = await Issue.findById(issueId);
      if (!issue) {
        return res.status(404).json({ message: "Issue not found" });
      }
    }
    
    const route = new Route({
      authority: req.user.id,
      issue: issueId || null,
      name: name || `Route ${new Date().toLocaleString()}`,
      description: description || "",
      status: "active",
      points: initialLocation ? [{
        latitude: initialLocation.latitude,
        longitude: initialLocation.longitude,
        timestamp: new Date(),
        address: initialLocation.address || "",
        accuracy: initialLocation.accuracy || 0,
        speed: initialLocation.speed || 0,
      }] : [],
    });
    
    await route.save();
    
    res.status(201).json(route);
  } catch (error) {
    console.error("Error creating route:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/routes/:id/points
 * Add a GPS point to an active route
 */
router.post("/:id/points", auth, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    
    const currentUser = await User.findById(req.user.id);
    
    // Check access
    if (currentUser.role === "authority" && route.authority.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    if (route.status !== "active") {
      return res.status(400).json({ message: "Route is not active" });
    }
    
    const { latitude, longitude, accuracy, speed } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }
    
    // Geocode address using Nominatim
    let address = "";
    try {
      const geocodeResult = await reverseGeocode(latitude, longitude);
      if (geocodeResult && geocodeResult.address) {
        const addr = geocodeResult.address;
        address = [
          addr.road || addr.house_number,
          addr.suburb || addr.neighbourhood,
          addr.city || addr.town || addr.village,
          addr.state,
          addr.postcode,
        ]
          .filter(Boolean)
          .join(", ");
      }
    } catch (geoError) {
      console.warn("Reverse geocode failed:", geoError.message);
    }
    
    // Add point to route
    route.points.push({
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      timestamp: new Date(),
      address: address || "",
      accuracy: accuracy || 0,
      speed: speed || 0,
    });
    
    // Update statistics
    route.updateStatistics();
    
    await route.save();
    
    res.json({
      message: "Point added successfully",
      route: route,
      pointCount: route.points.length,
    });
  } catch (error) {
    console.error("Error adding point to route:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/routes/:id/status
 * Update route status (pause, resume, complete)
 */
router.put("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!["active", "completed", "paused"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    
    const route = await Route.findById(req.params.id);
    
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    
    const currentUser = await User.findById(req.user.id);
    
    // Check access
    if (currentUser.role === "authority" && route.authority.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    route.status = status;
    
    if (status === "completed") {
      route.completedAt = new Date();
      route.updateStatistics();
    }
    
    await route.save();
    
    res.json({
      message: "Route status updated",
      route: route,
    });
  } catch (error) {
    console.error("Error updating route status:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/routes/:id
 * Delete a route
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    
    if (!route) {
      return res.status(404).json({ message: "Route not found" });
    }
    
    const currentUser = await User.findById(req.user.id);
    
    // Check access
    if (currentUser.role === "authority" && route.authority.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    await Route.findByIdAndDelete(req.params.id);
    
    res.json({ message: "Route deleted successfully" });
  } catch (error) {
    console.error("Error deleting route:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

