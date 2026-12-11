/**
 * Adaptive Engine & Dynamic Learning Path Service
 * - Scoring on scale 10
 * - 5 ability levels: Beginner (<5), Basic (5-<6.5), Intermediate (6.5-<8), Advanced (8-<9), Excellent (>=9)
 * - Difficulty breakdown (easy / medium / hard)
 * - Time-spent speed evaluation
 * - Dynamic learning path & recommendations
 * - Adaptive effectiveness metrics for Teacher/SuperAdmin dashboards
 */

const ABILITY_LEVELS = ["Beginner", "Basic", "Intermediate", "Advanced", "Excellent"];

function normalizeDifficulty(difficulty) {
  const val = String(difficulty || "medium").trim().toLowerCase();
  if (val === "easy" || val === "de" || val === "dễ") return "easy";
  if (val === "hard" || val === "kho" || val === "khó") return "hard";
  return "medium";
}

function calculateScore(correct, total) {
  const correctValue = Number(correct || 0);
  const totalValue = Number(total || 0);
  if (totalValue <= 0) return 0;
  const safeCorrect = Math.max(0, Math.min(correctValue, totalValue));
  return Number(((safeCorrect / totalValue) * 10).toFixed(2));
}

function calculateAccuracy(correct, total) {
  const correctValue = Number(correct || 0);
  const totalValue = Number(total || 0);
  if (totalValue <= 0) return 0;
  const safeCorrect = Math.max(0, Math.min(correctValue, totalValue));
  return Number(((safeCorrect / totalValue) * 100).toFixed(2));
}

function getLevelByScore(score) {
  const value = Number(score || 0);
  if (value >= 9) return "Excellent";
  if (value >= 8) return "Advanced";
  if (value >= 6.5) return "Intermediate";
  if (value >= 5) return "Basic";
  return "Beginner";
}

function getLevelText(level) {
  switch (level) {
    case "Excellent":
      return "Xuất sắc";
    case "Advanced":
      return "Nâng cao";
    case "Intermediate":
      return "Khá";
    case "Basic":
      return "Cơ bản";
    case "Beginner":
      return "Cần củng cố";
    default:
      return "Chưa xác định";
  }
}

function determineAbility(accuracy) {
  const value = Number(accuracy || 0);
  if (value >= 90) return "Năng lực xuất sắc";
  if (value >= 80) return "Năng lực nâng cao";
  if (value >= 65) return "Năng lực khá";
  if (value >= 50) return "Năng lực cơ bản";
  return "Cần củng cố";
}

function getNextDifficulty(score, accuracy = null) {
  const scoreValue = Number(score || 0);
  const accuracyValue = accuracy === null ? scoreValue * 10 : Number(accuracy || 0);
  if (scoreValue >= 8 && accuracyValue >= 80) return "hard";
  if (scoreValue >= 6.5 && accuracyValue >= 65) return "medium";
  return "easy";
}

function getDifficultyByLevel(level) {
  switch (level) {
    case "Excellent":
    case "Advanced":
      return "hard";
    case "Intermediate":
      return "medium";
    case "Basic":
    case "Beginner":
    default:
      return "easy";
  }
}

function evaluateDifficulty(difficultyStats = {}) {
  const normalized = {
    easy: { correct: 0, total: 0, accuracy: 0 },
    medium: { correct: 0, total: 0, accuracy: 0 },
    hard: { correct: 0, total: 0, accuracy: 0 },
  };

  Object.keys(difficultyStats || {}).forEach((rawKey) => {
    const key = normalizeDifficulty(rawKey);
    const item = difficultyStats[rawKey] || {};
    normalized[key].correct += Number(item.correct || 0);
    normalized[key].total += Number(item.total || 0);
  });

  Object.keys(normalized).forEach((key) => {
    normalized[key].accuracy = calculateAccuracy(
      normalized[key].correct,
      normalized[key].total
    );
  });

  return normalized;
}

function evaluateSpeed({ timeSpentSec = 0, durationMinutes = 30, totalQuestion = 0 } = {}) {
  const spent = Math.max(0, Number(timeSpentSec || 0));
  const durationSec = Math.max(60, Number(durationMinutes || 30) * 60);
  const count = Math.max(0, Number(totalQuestion || 0));

  const timeRatio = Number((spent / durationSec).toFixed(3));
  const avgSecPerQuestion = count > 0 ? Number((spent / count).toFixed(1)) : 0;

  let speedLevel = "optimal";
  let speedText = "Tốc độ làm bài ổn định";

  if (spent === 0 && count > 0) {
    speedLevel = "unknown";
    speedText = "Chưa ghi nhận thời gian làm bài";
  } else if (timeRatio < 0.25) {
    speedLevel = "very_fast";
    speedText = "Hoàn thành rất nhanh — cần kiểm tra kỹ tránh sai sót";
  } else if (timeRatio <= 0.65) {
    speedLevel = "fast";
    speedText = "Tốc độ làm bài nhanh và hiệu quả";
  } else if (timeRatio <= 0.9) {
    speedLevel = "optimal";
    speedText = "Phân bổ thời gian hợp lý";
  } else {
    speedLevel = "slow";
    speedText = "Thời gian làm bài sát hạn — cần luyện phản xạ nhanh hơn";
  }

  return {
    timeSpentSec: spent,
    durationSec,
    timeRatio,
    avgSecPerQuestion,
    speedLevel,
    speedText,
  };
}

function gradeQuestions(questions = [], answers = {}) {
  const difficultyStats = {
    easy: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  const details = [];

  for (const q of questions) {
    const diff = normalizeDifficulty(q.difficulty);
    difficultyStats[diff].total += 1;

    const rawAns = answers ? answers[q.id] : undefined;
    const studentAnswer =
      rawAns !== undefined && rawAns !== null && rawAns !== "" ? Number(rawAns) : null;
    const isCorrect = studentAnswer !== null && studentAnswer === Number(q.correctAnswer);

    if (isCorrect) {
      correctCount += 1;
      difficultyStats[diff].correct += 1;
    }

    details.push({
      questionId: q.id,
      difficulty: diff,
      studentAnswer,
      correctAnswer: Number(q.correctAnswer),
      isCorrect,
    });
  }

  const totalQuestion = questions.length;
  const score = calculateScore(correctCount, totalQuestion);
  const accuracy = calculateAccuracy(correctCount, totalQuestion);
  const abilityLevel = getLevelByScore(score);
  const level = getLevelText(abilityLevel);
  const difficultyBreakdown = evaluateDifficulty(difficultyStats);

  return {
    correctCount,
    totalQuestion,
    score,
    accuracy,
    abilityLevel,
    level,
    difficultyBreakdown,
    details,
  };
}

function getNextLearningStep(score = 0, difficultyBreakdown = null, speedEval = null) {
  const numericScore = Math.max(0, Math.min(10, Number(score || 0)));
  const difficulty = getNextDifficulty(numericScore);

  let weakArea = null;
  if (difficultyBreakdown) {
    const entries = Object.entries(difficultyBreakdown).filter(([, v]) => v.total > 0);
    entries.sort((a, b) => a[1].accuracy - b[1].accuracy);
    if (entries.length > 0 && entries[0][1].accuracy < 70) {
      weakArea = entries[0][0];
    }
  }

  if (difficulty === "easy") {
    return {
      type: "review",
      difficulty: "easy",
      weakArea,
      speedAdvice: speedEval?.speedText || null,
      title: "Ôn tập kiến thức cơ bản",
      description:
        "Củng cố lại kiến thức nền tảng và luyện các câu hỏi mức độ dễ trước khi tăng độ khó.",
    };
  }

  if (difficulty === "medium") {
    return {
      type: "practice",
      difficulty: "medium",
      weakArea,
      speedAdvice: speedEval?.speedText || null,
      title: "Luyện tập kiến thức trung bình",
      description:
        "Luyện thêm các câu hỏi mức độ trung bình để nâng cao độ chính xác và tốc độ.",
    };
  }

  return {
    type: "advanced",
    difficulty: "hard",
    weakArea,
    speedAdvice: speedEval?.speedText || null,
    title: "Thử thách kiến thức nâng cao",
    description:
      "Tiếp tục với các nội dung và câu hỏi có độ khó cao để tối ưu năng lực.",
  };
}

function getRecommendation({
  score = 0,
  accuracy = null,
  difficultyBreakdown = null,
  timeSpentSec = 0,
  durationMinutes = 30,
  totalQuestion = 0,
} = {}) {
  const numericScore = Number(score);
  const safeScore = Number.isFinite(numericScore)
    ? Math.max(0, Math.min(10, numericScore))
    : 0;

  const level = getLevelByScore(safeScore);
  const difficulty = getNextDifficulty(safeScore, accuracy);
  const speedEval =
    timeSpentSec > 0
      ? evaluateSpeed({ timeSpentSec, durationMinutes, totalQuestion })
      : null;
  const step = getNextLearningStep(safeScore, difficultyBreakdown, speedEval);

  const messages = {
    Beginner:
      "Bạn cần củng cố kiến thức nền tảng. Hãy ôn lại lý thuyết và luyện các bài tập cơ bản.",
    Basic:
      "Bạn đã nắm được kiến thức cơ bản. Hãy tiếp tục luyện tập để cải thiện kết quả.",
    Intermediate:
      "Bạn đang có nền tảng khá tốt. Hãy luyện thêm các bài tập mức độ trung bình.",
    Advanced:
      "Bạn có năng lực tốt. Bạn có thể thử các bài tập khó và nội dung nâng cao.",
    Excellent:
      "Kết quả xuất sắc! Hãy duy trì phong độ và chinh phục các chuyên đề chuyên sâu.",
  };

  return {
    score: safeScore,
    level,
    levelText: getLevelText(level),
    difficulty,
    type: step.type,
    title: step.title,
    description: step.description,
    weakArea: step.weakArea,
    speedEval,
    message: messages[level] || messages.Beginner,
  };
}

function createLearningPath({
  studentId = null,
  subjectId = null,
  score = 0,
  correctCount = 0,
  totalQuestion = 0,
  difficultyStats = {},
  timeSpentSec = 0,
  durationMinutes = 30,
} = {}) {
  const numericScore = Number(score || 0);
  const numericCorrect = Number(correctCount || 0);
  const numericTotal = Number(totalQuestion || 0);

  const accuracy = calculateAccuracy(numericCorrect, numericTotal);
  const currentLevel = getLevelByScore(numericScore);
  const ability = determineAbility(accuracy);
  const difficulty = evaluateDifficulty(difficultyStats);
  const nextDifficulty = getNextDifficulty(numericScore, accuracy);
  const speed = evaluateSpeed({
    timeSpentSec,
    durationMinutes,
    totalQuestion: numericTotal,
  });
  const nextStep = getNextLearningStep(numericScore, difficulty, speed);

  return {
    studentId,
    subjectId,
    score: Number(numericScore.toFixed(2)),
    correctCount: numericCorrect,
    totalQuestion: numericTotal,
    accuracy,
    currentLevel,
    levelText: getLevelText(currentLevel),
    ability,
    nextDifficulty,
    difficulty,
    speed,
    nextStep,
    recommendation: nextStep.description,
    updatedAt: new Date().toISOString(),
  };
}

function createDefaultLearningPath({ studentId = null, subjectId = null } = {}) {
  return {
    studentId,
    subjectId,
    score: 0,
    correctCount: 0,
    totalQuestion: 0,
    accuracy: 0,
    currentLevel: "Beginner",
    levelText: getLevelText("Beginner"),
    ability: "Cần củng cố",
    nextDifficulty: "easy",
    difficulty: evaluateDifficulty({}),
    speed: evaluateSpeed({ timeSpentSec: 0, durationMinutes: 30, totalQuestion: 0 }),
    nextStep: getNextLearningStep(0),
    recommendation: "Bắt đầu làm bài kiểm tra để hệ thống đánh giá năng lực và đề xuất lộ trình.",
    updatedAt: new Date().toISOString(),
  };
}

function buildAbilityProfile({
  studentId = null,
  subjectId = null,
  score = 0,
  correctCount = 0,
  totalQuestion = 0,
  difficultyStats = {},
} = {}) {
  const safeScore = Number(score || 0);
  const safeCorrect = Number(correctCount || 0);
  const safeTotal = Number(totalQuestion || 0);
  const accuracy = calculateAccuracy(safeCorrect, safeTotal);
  const level = getLevelByScore(safeScore);

  return {
    studentId,
    subjectId,
    score: Number(safeScore.toFixed(2)),
    correctCount: safeCorrect,
    totalQuestion: safeTotal,
    accuracy,
    level,
    levelText: getLevelText(level),
    ability: determineAbility(accuracy),
    difficulty: evaluateDifficulty(difficultyStats),
    nextDifficulty: getNextDifficulty(safeScore, accuracy),
    updatedAt: new Date().toISOString(),
  };
}

function calculateAverageScore(results = []) {
  if (!Array.isArray(results) || results.length === 0) return 0;
  const total = results.reduce((sum, item) => sum + Number(item?.score || 0), 0);
  return Number((total / results.length).toFixed(2));
}

function calculateAverageAccuracy(results = []) {
  if (!Array.isArray(results) || results.length === 0) return 0;
  const total = results.reduce((sum, item) => sum + Number(item?.accuracy || 0), 0);
  return Number((total / results.length).toFixed(2));
}

function computeEffectivenessMetrics(results = [], progresses = []) {
  const totalResults = results.length;
  const averageScore = calculateAverageScore(results);
  const averageAccuracy = calculateAverageAccuracy(results);

  const levelDistribution = {
    Beginner: 0,
    Basic: 0,
    Intermediate: 0,
    Advanced: 0,
    Excellent: 0,
  };

  const difficultyTotals = {
    easy: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };

  let totalTimeSpentSec = 0;
  const byStudentSubject = new Map();

  for (const r of results) {
    const lvl = ABILITY_LEVELS.includes(r.abilityLevel)
      ? r.abilityLevel
      : getLevelByScore(r.score);
    levelDistribution[lvl] += 1;
    totalTimeSpentSec += Number(r.timeSpentSec || 0);

    if (r.difficultyBreakdown && typeof r.difficultyBreakdown === "object") {
      Object.keys(r.difficultyBreakdown).forEach((k) => {
        const nk = normalizeDifficulty(k);
        const entry = r.difficultyBreakdown[k];
        if (entry) {
          difficultyTotals[nk].correct += Number(entry.correct || 0);
          difficultyTotals[nk].total += Number(entry.total || 0);
        }
      });
    }

    const key = `${r.studentId}::${r.subjectId}`;
    if (!byStudentSubject.has(key)) byStudentSubject.set(key, []);
    byStudentSubject.get(key).push(r);
  }

  let improvedPairs = 0;
  let multiAttemptPairs = 0;
  let totalScoreDelta = 0;

  for (const list of byStudentSubject.values()) {
    if (list.length >= 2) {
      const sorted = list
        .slice()
        .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));
      const delta = Number(sorted[sorted.length - 1].score) - Number(sorted[0].score);
      multiAttemptPairs += 1;
      totalScoreDelta += delta;
      if (delta > 0) improvedPairs += 1;
    }
  }

  const masteryCount =
    levelDistribution.Intermediate +
    levelDistribution.Advanced +
    levelDistribution.Excellent;

  const avgTimeSpentSec =
    totalResults > 0 ? Math.round(totalTimeSpentSec / totalResults) : 0;

  return {
    totalAttempts: totalResults,
    trackedProgressCount: progresses.length,
    averageScore,
    averageAccuracy,
    masteryRate:
      totalResults > 0 ? Number(((masteryCount / totalResults) * 100).toFixed(2)) : 0,
    improvementRate:
      multiAttemptPairs > 0
        ? Number(((improvedPairs / multiAttemptPairs) * 100).toFixed(2))
        : 0,
    averageScoreDelta:
      multiAttemptPairs > 0
        ? Number((totalScoreDelta / multiAttemptPairs).toFixed(2))
        : 0,
    multiAttemptPairs,
    avgTimeSpentSec,
    levelDistribution,
    difficultyMastery: evaluateDifficulty(difficultyTotals),
  };
}

module.exports = {
  ABILITY_LEVELS,
  normalizeDifficulty,
  calculateScore,
  calculateAccuracy,
  getLevelByScore,
  getLevelText,
  determineAbility,
  getNextDifficulty,
  getDifficultyByLevel,
  evaluateDifficulty,
  evaluateSpeed,
  gradeQuestions,
  getNextLearningStep,
  getRecommendation,
  createLearningPath,
  createDefaultLearningPath,
  buildAbilityProfile,
  calculateAverageScore,
  calculateAverageAccuracy,
  computeEffectivenessMetrics,
};
