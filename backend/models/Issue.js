const mongoose = require("mongoose");

const IssueSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    description: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ["High", "Medium", "Low"], required: true },

    location: {
      latitude: String,
      longitude: String,
      address: String,
    },

    media: [
      {
        url: String,
        type: { type: String }, // "image" or "video"(multi media)
        exif: {
          latitude: Number,
          longitude: Number,
          dateTaken: String,  // STRING not Date - EXIF dates are in various formats
          make: String,      // Camera/phone manufacturer
          model: String,     // Camera/phone model
        }
      },
    ],

    status: {
      type: String,
      enum: ["Pending", "Acknowledged", "In Progress", "Resolved"],
      default: "Pending",
    },

    timeline: [
      {
        status: String,
        timestamp: Date,
        note: String,
      },
    ],

    assignedDepartment: String,
    assignedOfficerName: String,
    assignedTo: {
      authority: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      assignedAt: Date,
    },

    // Rating fields
    rating: {
      score: { type: Number, min: 1, max: 5 }, // 1-5 star rating
      comment: { type: String }, // Optional comment
      ratedAt: { type: Date }, // When the rating was submitted
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", IssueSchema);
