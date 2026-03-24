const mongoose = require("mongoose");

const setSchema = new mongoose.Schema(
  {
    weight: Number,
    reps: Number,
  },
  { _id: false }
);

const exerciseSchema = new mongoose.Schema(
  {
    name: String,
    sets: [setSchema],
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    hevyWorkoutId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: "",
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    exercises: [exerciseSchema],
  },
  {
    timestamps: true,
  }
);

workoutSchema.index({ user: 1, hevyWorkoutId: 1 }, { unique: true });

module.exports = mongoose.model("Workout", workoutSchema);
