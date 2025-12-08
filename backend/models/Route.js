const mongoose = require("mongoose");

const RouteSchema = new mongoose.Schema(
  {
    authority: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },
    
    issue: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Issue",
      required: false // Optional - route can be standalone or linked to an issue
    },
    
    // Route metadata
    name: { type: String, default: "Route" },
    description: { type: String },
    
    // GPS tracking points
    points: [
      {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true },
        timestamp: { type: Date, default: Date.now },
        address: String, // Geocoded address from Nominatim
        accuracy: Number, // GPS accuracy in meters
        speed: Number, // Speed in m/s (if available)
      }
    ],
    
    // Route statistics
    totalDistance: { type: Number, default: 0 }, // Total distance in meters
    duration: { type: Number, default: 0 }, // Duration in seconds
    averageSpeed: { type: Number, default: 0 }, // Average speed in m/s
    
    // Route status
    status: {
      type: String,
      enum: ["active", "completed", "paused"],
      default: "active"
    },
    
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// Calculate distance between two GPS points (Haversine formula)
RouteSchema.methods.calculateDistance = function(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Update route statistics
RouteSchema.methods.updateStatistics = function() {
  if (this.points.length < 2) {
    this.totalDistance = 0;
    this.duration = 0;
    this.averageSpeed = 0;
    return;
  }
  
  let totalDistance = 0;
  const startTime = this.points[0].timestamp;
  const endTime = this.points[this.points.length - 1].timestamp;
  const duration = (endTime - startTime) / 1000; // Convert to seconds
  
  for (let i = 1; i < this.points.length; i++) {
    const prev = this.points[i - 1];
    const curr = this.points[i];
    totalDistance += this.calculateDistance(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude
    );
  }
  
  this.totalDistance = totalDistance;
  this.duration = duration;
  this.averageSpeed = duration > 0 ? totalDistance / duration : 0;
};

module.exports = mongoose.model("Route", RouteSchema);

