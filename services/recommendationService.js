/**
 * ============================================================
 * recommendationService.js
 * ------------------------------------------------------------
 * Dịch vụ đề xuất học tập.
 *
 * Dựa trên:
 * - Điểm số
 * - Năng lực sinh viên
 * - Độ khó tiếp theo
 *
 * Kết quả:
 * - Level hiện tại
 * - Độ khó bài tiếp theo
 * - Loại hoạt động
 * - Tiêu đề
 * - Thông báo
 * ============================================================
 */

import {
    getLevelByScore,
    getNextDifficulty
} from "./adaptiveEngine";

import {
    getNextLearningStep
} from "./learningPathService";


// ============================================================
// LẤY ĐỀ XUẤT HỌC TẬP
// ============================================================

export const getRecommendation = ({
    score = 0
} = {}) => {

    // --------------------------------------------------------
    // Chuẩn hóa điểm
    // --------------------------------------------------------

    const numericScore =
        Number(score);


    const safeScore =
        Number.isFinite(
            numericScore
        )
            ? Math.max(
                0,
                Math.min(
                    10,
                    numericScore
                )
            )
            : 0;


    // --------------------------------------------------------
    // Xác định năng lực hiện tại
    // --------------------------------------------------------

    const level =
        getLevelByScore(
            safeScore
        );


    // --------------------------------------------------------
    // Xác định độ khó tiếp theo
    // --------------------------------------------------------

    const difficulty =
        getNextDifficulty(
            safeScore
        );


    // --------------------------------------------------------
    // Xác định bước học tiếp theo
    // --------------------------------------------------------

    const step =
        getNextLearningStep(
            safeScore
        );


    // --------------------------------------------------------
    // Tạo kết quả
    // --------------------------------------------------------

    return {

        score:
            safeScore,

        level,

        difficulty,

        type:
            step.type,

        title:
            step.title,

        message:
            getMessage(
                difficulty,
                level
            )

    };

};


// ============================================================
// TẠO THÔNG BÁO ĐỀ XUẤT
// ============================================================

const getMessage = (
    difficulty,
    level
) => {

    // --------------------------------------------------------
    // Beginner
    // --------------------------------------------------------

    if (
        level === "Beginner"
    ) {

        return (
            "Bạn cần củng cố kiến thức nền tảng. " +
            "Hãy ôn lại lý thuyết và luyện các bài tập cơ bản."
        );

    }


    // --------------------------------------------------------
    // Basic
    // --------------------------------------------------------

    if (
        level === "Basic"
    ) {

        return (
            "Bạn đã nắm được kiến thức cơ bản. " +
            "Hãy tiếp tục luyện tập để cải thiện kết quả."
        );

    }


    // --------------------------------------------------------
    // Intermediate
    // --------------------------------------------------------

    if (
        level === "Intermediate"
    ) {

        return (
            "Bạn đang có nền tảng khá tốt. " +
            "Hãy luyện thêm các bài tập mức độ trung bình."
        );

    }


    // --------------------------------------------------------
    // Advanced
    // --------------------------------------------------------

    if (
        level === "Advanced"
    ) {

        return (
            "Bạn có năng lực tốt. " +
            "Bạn có thể thử các bài tập khó và nội dung nâng cao."
        );

    }


    // --------------------------------------------------------
    // Excellent
    // --------------------------------------------------------

    if (
        level === "Excellent"
    ) {

        return (
            "Bạn có năng lực xuất sắc. " +
            "Hãy tiếp tục thử các bài tập nâng cao để phát triển hơn."
        );

    }


    // --------------------------------------------------------
    // Dự phòng theo difficulty
    // --------------------------------------------------------

    if (
        difficulty === "Easy"
    ) {

        return (
            "Bạn nên ôn lại kiến thức cơ bản trước khi làm bài tiếp theo."
        );

    }


    if (
        difficulty === "Medium"
    ) {

        return (
            "Bạn nên tiếp tục luyện tập để củng cố kiến thức."
        );

    }


    if (
        difficulty === "Hard"
    ) {

        return (
            "Bạn có thể thử các bài tập nâng cao."
        );

    }


    return (
        "Tiếp tục học tập và luyện tập để cải thiện năng lực."
    );

};


// ============================================================
// LẤY THÔNG BÁO NGẮN
// ============================================================
//
// Dùng khi UI chỉ cần một câu thông báo.
// ============================================================

export const getRecommendationMessage = (
    score
) => {

    const recommendation =
        getRecommendation({
            score
        });


    return recommendation.message;

};


// ============================================================
// LẤY ĐỘ KHÓ TIẾP THEO
// ============================================================

export const getRecommendedDifficulty = (
    score
) => {

    return getNextDifficulty(
        score
    );

};


// ============================================================
// LẤY LEVEL HIỆN TẠI
// ============================================================

export const getRecommendedLevel = (
    score
) => {

    return getLevelByScore(
        score
    );

};


// ============================================================
// KIỂM TRA CÓ NÊN HỌC NÂNG CAO
// ============================================================

export const shouldLearnAdvanced = (
    score
) => {

    const level =
        getLevelByScore(
            score
        );


    return (
        level === "Advanced" ||
        level === "Excellent"
    );

};


// ============================================================
// LẤY TOÀN BỘ THÔNG TIN ĐỀ XUẤT
// ============================================================

export const getLearningRecommendation = ({
    score = 0
} = {}) => {

    const recommendation =
        getRecommendation({
            score
        });


    return {

        score:
            recommendation.score,

        level:
            recommendation.level,

        difficulty:
            recommendation.difficulty,

        type:
            recommendation.type,

        title:
            recommendation.title,

        message:
            recommendation.message

    };

};