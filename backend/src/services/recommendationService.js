function getRecommendation(state) {
  if (state === "inactive") {
    return {
      repRange: "5-8 reps",
      intensity: "Restart with submaximal weights and rebuild movement confidence before pushing intensity.",
      duration: "Use a 2-4 week reacclimation block before resuming normal progression.",
    };
  }

  if (state === "progressing") {
    return {
      repRange: "4-6 reps",
      intensity: "Increase load gradually with tight technique and consistent bar speed.",
      duration: "Stay in this phase for 2-4 weeks.",
    };
  }

  if (state === "plateau") {
    return {
      repRange: "6-10 reps",
      intensity: "Move into a volume-focused block with moderate loads and more total work.",
      duration: "Run this phase for 3-4 weeks before pushing intensity again.",
    };
  }

  return {
    repRange: "3-5 reps",
    intensity: "Deload with 10-20% less weight and 30-50% less volume to recover.",
    duration: "Use a 1-week deload before rebuilding.",
  };
}

module.exports = {
  getRecommendation,
};
