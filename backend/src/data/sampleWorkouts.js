const sampleWorkouts = [
  {
    date: "2026-01-04",
    exercises: [
      { name: "Barbell Bench Press", sets: [{ weight: 87.5, reps: 5 }, { weight: 90, reps: 4 }] },
      { name: "Back Squat", sets: [{ weight: 125, reps: 5 }, { weight: 130, reps: 4 }] },
      { name: "Conventional Deadlift", sets: [{ weight: 155, reps: 5 }, { weight: 160, reps: 4 }] }
    ]
  },
  {
    date: "2026-01-18",
    exercises: [
      { name: "Bench Press", sets: [{ weight: 90, reps: 5 }, { weight: 92.5, reps: 4 }] },
      { name: "High Bar Squat", sets: [{ weight: 132.5, reps: 5 }, { weight: 135, reps: 4 }] },
      { name: "Deadlift", sets: [{ weight: 165, reps: 4 }] }
    ]
  },
  {
    date: "2026-02-01",
    exercises: [
      { name: "Paused Bench Press", sets: [{ weight: 95, reps: 5 }] },
      { name: "Barbell Squat", sets: [{ weight: 137.5, reps: 5 }] },
      { name: "Sumo Deadlift", sets: [{ weight: 170, reps: 4 }] }
    ]
  },
  {
    date: "2026-02-15",
    exercises: [
      { name: "Barbell Bench Press", sets: [{ weight: 97.5, reps: 4 }] },
      { name: "Back Squat", sets: [{ weight: 142.5, reps: 4 }] },
      { name: "Barbell Deadlift", sets: [{ weight: 175, reps: 4 }] }
    ]
  },
  {
    date: "2026-03-01",
    exercises: [
      { name: "Bench Press", sets: [{ weight: 100, reps: 4 }] },
      { name: "Competition Squat", sets: [{ weight: 145, reps: 4 }] },
      { name: "Conventional Deadlift", sets: [{ weight: 180, reps: 4 }] }
    ]
  },
  {
    date: "2026-03-15",
    exercises: [
      { name: "Bench Press", sets: [{ weight: 100, reps: 3 }, { weight: 97.5, reps: 5 }] },
      { name: "Squat", sets: [{ weight: 147.5, reps: 4 }] },
      { name: "Deadlift", sets: [{ weight: 182.5, reps: 4 }] }
    ]
  }
];

const defaultGoals = {
  bench: 120,
  squat: 180,
  deadlift: 220,
};

const defaultBodyweight = 82.5;

module.exports = {
  sampleWorkouts,
  defaultGoals,
  defaultBodyweight,
};
