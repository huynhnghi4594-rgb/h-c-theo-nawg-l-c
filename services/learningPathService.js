/**
 * ============================================================
 * learningPathService.js
 * ------------------------------------------------------------
 * Quản lý lộ trình học tập thích ứng cho sinh viên.
 *
 * Luồng:
 *
 * Sinh viên làm bài
 *       ↓
 * resultService
 *       ↓
 * adaptiveEngine
 *       ↓
 * learningPathService
 *       ↓
 * Xác định năng lực
 *       ↓
 * Đề xuất nội dung tiếp theo
 *
 * Mức độ:
 * - Beginner
 * - Basic
 * - Intermediate
 * - Advanced
 * - Excellent
 *
 * Độ khó tiếp theo:
 * - Easy
 * - Medium
 * - Hard
 * ============================================================
 */

import {
    getLevelByScore,
    calculateAccuracy,
    determineAbility,
    getNextDifficulty,
    evaluateDifficulty
} from "./adaptiveEngine";


// ============================================================
// TẠO ID
// ============================================================

const generateId = () => {

    return (
        Date.now() +
        Math.floor(
            Math.random() * 1000
        )
    );

};


// ============================================================
// TẠO LỘ TRÌNH HỌC TẬP
// ============================================================

export const createLearningPath = ({
    studentId,
    subjectId,
    score = 0,
    correctCount = 0,
    totalQuestion = 0,
    difficultyStats = {}
}) => {

    const numericScore =
        Number(score || 0);


    const numericCorrect =
        Number(correctCount || 0);


    const numericTotal =
        Number(totalQuestion || 0);


    // --------------------------------------------------------
    // Tính tỷ lệ đúng
    // --------------------------------------------------------

    const accuracy =
        calculateAccuracy(
            numericCorrect,
            numericTotal
        );


    // --------------------------------------------------------
    // Xác định trình độ
    // --------------------------------------------------------

    const level =
        getLevelByScore(
            numericScore
        );


    // --------------------------------------------------------
    // Đánh giá năng lực
    // --------------------------------------------------------

    const ability =
        determineAbility(
            accuracy
        );


    // --------------------------------------------------------
    // Xác định độ khó tiếp theo
    // --------------------------------------------------------

    const nextDifficulty =
        getNextDifficulty(
            numericScore
        );


    // --------------------------------------------------------
    // Phân tích theo độ khó
    // --------------------------------------------------------

    const difficulty =
        evaluateDifficulty(
            difficultyStats
        );


    // --------------------------------------------------------
    // Nội dung đề xuất
    // --------------------------------------------------------

    let recommendation;


    switch (nextDifficulty) {

        case "Easy":

            recommendation =
                "Ôn lại kiến thức nền tảng và luyện các câu hỏi cơ bản.";

            break;


        case "Medium":

            recommendation =
                "Tiếp tục luyện tập các nội dung ở mức độ trung bình.";

            break;


        case "Hard":

            recommendation =
                "Bạn có thể chuyển sang các nội dung và câu hỏi nâng cao.";

            break;


        default:

            recommendation =
                "Tiếp tục học tập và luyện tập.";

    }


    // --------------------------------------------------------
    // Tạo lộ trình
    // --------------------------------------------------------

    return {

        id:
            generateId(),

        studentId:
            studentId || null,

        subjectId:
            subjectId || null,

        score:
            numericScore,

        correctCount:
            numericCorrect,

        totalQuestion:
            numericTotal,

        accuracy,

        currentLevel:
            level,

        ability,

        nextDifficulty,

        difficulty,

        recommendation,

        createdAt:
            new Date().toISOString()

    };

};


// ============================================================
// TẠO LỘ TRÌNH TỪ KẾT QUẢ BÀI THI
// ============================================================
//
// Có thể truyền trực tiếp object result từ resultService.
//
// Ví dụ:
//
// createLearningPathFromResult(result);
//
// ============================================================

export const createLearningPathFromResult = (
    result
) => {

    if (!result) {

        return null;

    }


    return createLearningPath({

        studentId:
            result.studentId,

        subjectId:
            result.subjectId,

        score:
            result.score,

        correctCount:
            result.correctCount,

        totalQuestion:
            result.totalQuestion,

        difficultyStats:
            result.difficultyStats || {}

    });

};


// ============================================================
// LẤY BƯỚC HỌC TIẾP THEO
// ============================================================

export const getNextLearningStep = (
    score = 0
) => {

    const numericScore =
        Number(score || 0);


    const difficulty =
        getNextDifficulty(
            numericScore
        );


    // --------------------------------------------------------
    // EASY
    // --------------------------------------------------------

    if (
        difficulty === "Easy"
    ) {

        return {

            type:
                "review",

            difficulty:
                "Easy",

            title:
                "Ôn tập kiến thức cơ bản",

            description:
                "Củng cố lại kiến thức nền tảng trước khi học nội dung khó hơn."

        };

    }


    // --------------------------------------------------------
    // MEDIUM
    // --------------------------------------------------------

    if (
        difficulty === "Medium"
    ) {

        return {

            type:
                "practice",

            difficulty:
                "Medium",

            title:
                "Luyện tập kiến thức",

            description:
                "Luyện thêm các câu hỏi mức độ trung bình để nâng cao năng lực."

        };

    }


    // --------------------------------------------------------
    // HARD
    // --------------------------------------------------------

    return {

        type:
            "advanced",

        difficulty:
            "Hard",

        title:
            "Học kiến thức nâng cao",

        description:
            "Tiếp tục với các nội dung và câu hỏi có độ khó cao."

    };

};


// ============================================================
// LẤY BƯỚC HỌC THEO KẾT QUẢ
// ============================================================

export const getNextLearningStepFromResult = (
    result
) => {

    if (!result) {

        return {

            type:
                "review",

            difficulty:
                "Easy",

            title:
                "Ôn tập kiến thức cơ bản",

            description:
                "Chưa có kết quả để đánh giá năng lực."

        };

    }


    return getNextLearningStep(
        result.score
    );

};


// ============================================================
// LẤY MỨC ĐỘ HIỆN TẠI
// ============================================================

export const getCurrentLevel = (
    score
) => {

    return getLevelByScore(
        Number(score || 0)
    );

};


// ============================================================
// LẤY ĐỘ KHÓ TIẾP THEO
// ============================================================

export const getRecommendedDifficulty = (
    score
) => {

    return getNextDifficulty(
        Number(score || 0)
    );

};


// ============================================================
// TẠO TÓM TẮT NĂNG LỰC
// ============================================================

export const getAbilitySummary = ({
    score = 0,
    correctCount = 0,
    totalQuestion = 0
}) => {

    const numericScore =
        Number(score || 0);


    const accuracy =
        calculateAccuracy(
            correctCount,
            totalQuestion
        );


    return {

        score:
            numericScore,

        correctCount:
            Number(correctCount || 0),

        totalQuestion:
            Number(totalQuestion || 0),

        accuracy,

        level:
            getLevelByScore(
                numericScore
            ),

        ability:
            determineAbility(
                accuracy
            ),

        nextDifficulty:
            getNextDifficulty(
                numericScore
            )

    };

};


// ============================================================
// TẠO LỘ TRÌNH MẶC ĐỊNH
// ============================================================
//
// Dùng khi sinh viên chưa làm bài nào.
//
// ============================================================

export const createDefaultLearningPath = ({
    studentId,
    subjectId
}) => {

    return {

        id:
            generateId(),

        studentId:
            studentId || null,

        subjectId:
            subjectId || null,

        score:
            0,

        correctCount:
            0,

        totalQuestion:
            0,

        accuracy:
            0,

        currentLevel:
            "Beginner",

        ability:
            "Cần củng cố",

        nextDifficulty:
            "Easy",

        difficulty:
            {},

        recommendation:
            "Bắt đầu học các kiến thức nền tảng.",

        createdAt:
            new Date().toISOString()

    };

};