const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: "Hevy Athlete",
    },
    hevyApiKeyEncrypted: {
      type: String,
      required: true,
    },
    hevyApiKeyHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    bodyweight: {
      type: Number,
      default: 82.5,
    },
    goals: {
      bench: {
        type: Number,
        default: 120,
      },
      squat: {
        type: Number,
        default: 180,
      },
      deadlift: {
        type: Number,
        default: 220,
      },
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
