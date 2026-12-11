/**
 * ============================================================
 * adaptiveEngine.js
 * ------------------------------------------------------------
 * Máy đánh giá năng lực sinh viên
 *
 * Chức năng:
 * - Tính điểm
 * - Tính tỷ lệ đúng
 * - Xếp loại năng lực
 * - Đánh giá theo độ khó
 * - Xác định khả năng
 * - Tạo hồ sơ năng lực
 * - Đề xuất độ khó tiếp theo
 * - Phân tích kết quả theo môn
 *
 * Mức năng lực:
 *
 * Beginner      : < 5
 * Basic         : 5 - < 6.5
 * Intermediate  : 6.5 - < 8
 * Advanced      : 8 - < 9
 * Excellent     : >= 9
 *
 * Điểm được tính theo thang 10.
 * ============================================================
 */


/**
 * ============================================================
 * TÍNH ĐIỂM THEO SỐ CÂU ĐÚNG
 * ============================================================
 *
 * Ví dụ:
 *
 * correct = 8
 * total = 10
 *
 * => score = 8
 *
 * ============================================================
 */

export const calculateScore = (
    correct,
    total
) => {

    const correctValue =
        Number(correct || 0);

    const totalValue =
        Number(total || 0);


    if (
        totalValue <= 0
    ) {

        return 0;

    }


    const safeCorrect =
        Math.max(
            0,
            Math.min(
                correctValue,
                totalValue
            )
        );


    return Number(

        (
            safeCorrect /
            totalValue *
            10

        ).toFixed(2)

    );

};


/**
 * ============================================================
 * TÍNH TỶ LỆ ĐÚNG
 * ============================================================
 */

export const calculateAccuracy = (
    correct,
    total
) => {

    const correctValue =
        Number(correct || 0);

    const totalValue =
        Number(total || 0);


    if (
        totalValue <= 0
    ) {

        return 0;

    }


    const safeCorrect =
        Math.max(
            0,
            Math.min(
                correctValue,
                totalValue
            )
        );


    return Number(

        (
            safeCorrect /
            totalValue *
            100

        ).toFixed(2)

    );

};


/**
 * ============================================================
 * XẾP NĂNG LỰC THEO ĐIỂM
 * ============================================================
 */

export const getLevelByScore = (
    score
) => {

    const value =
        Number(score || 0);


    if (value >= 9) {

        return "Excellent";

    }


    if (value >= 8) {

        return "Advanced";

    }


    if (value >= 6.5) {

        return "Intermediate";

    }


    if (value >= 5) {

        return "Basic";

    }


    return "Beginner";

};


/**
 * ============================================================
 * TÊN HIỂN THỊ NĂNG LỰC
 * ============================================================
 */

export const getLevelText = (
    level
) => {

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

};


/**
 * ============================================================
 * ĐÁNH GIÁ NĂNG LỰC
 * ============================================================
 */

export const evaluateAbility = ({
    score = 0,
    correctCount = 0,
    totalQuestion = 0
} = {}) => {

    const safeScore =
        Number(score || 0);

    const safeCorrect =
        Number(correctCount || 0);

    const safeTotal =
        Number(totalQuestion || 0);


    const accuracy =
        calculateAccuracy(
            safeCorrect,
            safeTotal
        );


    const level =
        getLevelByScore(
            safeScore
        );


    return {

        score:
            Number(
                safeScore.toFixed(2)
            ),

        correctCount:
            safeCorrect,

        totalQuestion:
            safeTotal,

        accuracy,

        level,

        levelText:
            getLevelText(level)

    };

};


/**
 * ============================================================
 * ĐÁNH GIÁ THEO ĐỘ KHÓ
 *
 * difficultyStats:
 *
 * {
 *   Easy: {
 *      correct: 8,
 *      total: 10
 *   },
 *
 *   Medium: {
 *      correct: 6,
 *      total: 10
 *   },
 *
 *   Hard: {
 *      correct: 2,
 *      total: 5
 *   }
 * }
 *
 * ============================================================
 */

export const evaluateDifficulty = (
    difficultyStats = {}
) => {

    const result = {};


    Object.keys(
        difficultyStats || {}
    ).forEach(
        difficulty => {

            const item =
                difficultyStats[difficulty] ||
                {};


            const correct =
                Number(
                    item.correct || 0
                );


            const total =
                Number(
                    item.total || 0
                );


            result[difficulty] = {

                correct,

                total,

                accuracy:
                    calculateAccuracy(
                        correct,
                        total
                    )

            };

        }
    );


    return result;

};


/**
 * ============================================================
 * XÁC ĐỊNH KHẢ NĂNG
 * ============================================================
 */

export const determineAbility = (
    accuracy
) => {

    const value =
        Number(accuracy || 0);


    if (value >= 90) {

        return "Năng lực xuất sắc";

    }


    if (value >= 80) {

        return "Năng lực nâng cao";

    }


    if (value >= 65) {

        return "Năng lực khá";

    }


    if (value >= 50) {

        return "Năng lực cơ bản";

    }


    return "Cần củng cố";

};


/**
 * ============================================================
 * ĐỀ XUẤT MỨC ĐỘ TIẾP THEO
 *
 * Dựa vào:
 * - Điểm
 * - Accuracy
 *
 * Quy tắc:
 *
 * >= 8 và >= 80%
 *      => Hard
 *
 * >= 6.5 và >= 65%
 *      => Medium
 *
 * còn lại
 *      => Easy
 *
 * ============================================================
 */

export const getNextDifficulty = (
    score,
    accuracy = null
) => {

    const scoreValue =
        Number(score || 0);


    const accuracyValue =
        accuracy === null
            ? scoreValue * 10
            : Number(accuracy || 0);


    if (
        scoreValue >= 8 &&
        accuracyValue >= 80
    ) {

        return "Hard";

    }


    if (
        scoreValue >= 6.5 &&
        accuracyValue >= 65
    ) {

        return "Medium";

    }


    return "Easy";

};


/**
 * ============================================================
 * ĐỀ XUẤT ĐỘ KHÓ TỪ LEVEL
 * ============================================================
 */

export const getDifficultyByLevel = (
    level
) => {

    switch (level) {

        case "Excellent":
        case "Advanced":

            return "Hard";


        case "Intermediate":

            return "Medium";


        case "Basic":
        case "Beginner":
        default:

            return "Easy";

    }

};


/**
 * ============================================================
 * TẠO HỒ SƠ NĂNG LỰC
 * ============================================================
 */

export const buildAbilityProfile = ({
    studentId = null,
    subjectId = null,
    score = 0,
    correctCount = 0,
    totalQuestion = 0,
    difficultyStats = {}
} = {}) => {

    const safeScore =
        Number(score || 0);

    const safeCorrect =
        Number(correctCount || 0);

    const safeTotal =
        Number(totalQuestion || 0);


    const accuracy =
        calculateAccuracy(
            safeCorrect,
            safeTotal
        );


    const level =
        getLevelByScore(
            safeScore
        );


    const ability =
        determineAbility(
            accuracy
        );


    const difficulty =
        evaluateDifficulty(
            difficultyStats
        );


    const nextDifficulty =
        getNextDifficulty(
            safeScore,
            accuracy
        );


    return {

        studentId,

        subjectId,

        score:
            Number(
                safeScore.toFixed(2)
            ),

        correctCount:
            safeCorrect,

        totalQuestion:
            safeTotal,

        accuracy,

        level,

        levelText:
            getLevelText(
                level
            ),

        ability,

        difficulty,

        nextDifficulty,

        updatedAt:
            new Date().toISOString()

    };

};


/**
 * ============================================================
 * PHÂN TÍCH KẾT QUẢ THEO MÔN
 *
 * subjectsResults:
 *
 * [
 *   {
 *      subjectId: 1,
 *      score: 8,
 *      correctCount: 8,
 *      totalQuestion: 10
 *   },
 *
 *   {
 *      subjectId: 2,
 *      score: 6,
 *      correctCount: 6,
 *      totalQuestion: 10
 *   }
 * ]
 *
 * ============================================================
 */

export const evaluateSubjects = (
    subjectsResults = []
) => {

    if (
        !Array.isArray(
            subjectsResults
        )
    ) {

        return [];

    }


    return subjectsResults.map(
        item => {

            const score =
                Number(
                    item.score || 0
                );


            const correctCount =
                Number(
                    item.correctCount ||
                    item.correct ||
                    0
                );


            const totalQuestion =
                Number(
                    item.totalQuestion ||
                    item.total ||
                    0
                );


            const accuracy =
                calculateAccuracy(
                    correctCount,
                    totalQuestion
                );


            const level =
                getLevelByScore(
                    score
                );


            return {

                ...item,

                score,

                correctCount,

                totalQuestion,

                accuracy,

                level,

                levelText:
                    getLevelText(
                        level
                    ),

                nextDifficulty:
                    getNextDifficulty(
                        score,
                        accuracy
                    )

            };

        }
    );

};


/**
 * ============================================================
 * TÍNH ĐIỂM TRUNG BÌNH
 * ============================================================
 */

export const calculateAverageScore = (
    results = []
) => {

    if (
        !Array.isArray(results) ||
        results.length === 0
    ) {

        return 0;

    }


    const total =
        results.reduce(
            (
                sum,
                item
            ) => {

                return (
                    sum +
                    Number(
                        item?.score || 0
                    )
                );

            },
            0
        );


    return Number(

        (
            total /
            results.length

        ).toFixed(2)

    );

};


/**
 * ============================================================
 * TÍNH ACCURACY TRUNG BÌNH
 * ============================================================
 */

export const calculateAverageAccuracy = (
    results = []
) => {

    if (
        !Array.isArray(results) ||
        results.length === 0
    ) {

        return 0;

    }


    const total =
        results.reduce(
            (
                sum,
                item
            ) => {

                return (
                    sum +
                    Number(
                        item?.accuracy || 0
                    )
                );

            },
            0
        );


    return Number(

        (
            total /
            results.length

        ).toFixed(2)

    );

};


/**
 * ============================================================
 * ĐÁNH GIÁ TOÀN BỘ KẾT QUẢ SINH VIÊN
 * ============================================================
 */

export const evaluateStudent = (
    results = []
) => {

    if (
        !Array.isArray(results) ||
        results.length === 0
    ) {

        return {

            score: 0,

            accuracy: 0,

            level: "Beginner",

            levelText: "Cần củng cố",

            ability: "Cần củng cố",

            nextDifficulty: "Easy",

            subjects: []

        };

    }


    const score =
        calculateAverageScore(
            results
        );


    const accuracy =
        calculateAverageAccuracy(
            results
        );


    const level =
        getLevelByScore(
            score
        );


    return {

        score,

        accuracy,

        level,

        levelText:
            getLevelText(
                level
            ),

        ability:
            determineAbility(
                accuracy
            ),

        nextDifficulty:
            getNextDifficulty(
                score,
                accuracy
            ),

        subjects:
            evaluateSubjects(
                results
            )

    };

};


/**
 * ============================================================
 * SO SÁNH HAI KẾT QUẢ
 * ============================================================
 */

export const compareAbility = (
    currentScore,
    previousScore
) => {

    const current =
        Number(
            currentScore || 0
        );


    const previous =
        Number(
            previousScore || 0
        );


    const difference =
        Number(
            (
                current -
                previous
            ).toFixed(2)
        );


    if (difference > 0) {

        return {

            direction: "up",

            difference,

            text:
                `Tăng ${difference} điểm`

        };

    }


    if (difference < 0) {

        return {

            direction: "down",

            difference:

                Math.abs(
                    difference
                ),

            text:
                `Giảm ${
                    Math.abs(
                        difference
                    )
                } điểm`

        };

    }


    return {

        direction: "same",

        difference: 0,

        text:
            "Không thay đổi"

    };

};