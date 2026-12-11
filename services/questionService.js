/**
 * ============================================================
 * questionService.js
 * ------------------------------------------------------------
 * QUẢN LÝ CÂU HỎI
 *
 * Chức năng:
 * - CRUD câu hỏi
 * - Lưu AsyncStorage
 * - Theo môn
 * - Theo giáo viên
 * - Theo chương
 * - Theo độ khó
 * - Theo trạng thái
 * - Tìm kiếm
 * - Kiểm tra đáp án
 * - Random câu hỏi
 * - Random theo độ khó
 * - Lấy nhiều câu hỏi theo ID
 * - Nhân bản câu hỏi
 * - Thống kê
 * ============================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";


/**
 * ============================================================
 * STORAGE KEY
 * ============================================================
 */

const QUESTIONS_KEY =
    "@DOAN2_QUESTIONS";


/**
 * ============================================================
 * HÀM SO SÁNH ID
 *
 * Tránh lỗi:
 *
 * 1 !== "1"
 *
 * ============================================================
 */

const sameId = (a, b) => {

    return String(a) === String(b);

};


/**
 * ============================================================
 * LẤY TOÀN BỘ CÂU HỎI
 * ============================================================
 */

export const getAllQuestions = async () => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/questions");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getAllQuestions error:", error);
            return [];
        }
    }

    try {

        const data =
            await AsyncStorage.getItem(
                QUESTIONS_KEY
            );


        if (!data) {

            return [];

        }


        const parsed =
            JSON.parse(data);


        if (!Array.isArray(parsed)) {

            return [];

        }


        return parsed;

    } catch (error) {

        console.log(
            "Lỗi lấy câu hỏi:",
            error
        );

        return [];

    }

};


/**
 * ============================================================
 * LƯU TOÀN BỘ CÂU HỎI
 * ============================================================
 */

export const saveQuestions = async (
    questions
) => {

    try {

        if (!Array.isArray(questions)) {

            return false;

        }


        await AsyncStorage.setItem(

            QUESTIONS_KEY,

            JSON.stringify(questions)

        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi lưu câu hỏi:",
            error
        );

        return false;

    }

};


/**
 * ============================================================
 * TẠO CÂU HỎI
 *
 * question có thể gồm:
 *
 * {
 *   subjectId,
 *   teacherId,
 *   chapterId,
 *   question,
 *   options,
 *   correctAnswer,
 *   difficulty,
 *   point,
 *   status
 * }
 * ============================================================
 */

export const createQuestion = async (
    question
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/questions", {
                method: "POST",
                body: question
            });
            return {
                success: true,
                question: res?.data || null,
                data: res?.data || null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể tạo câu hỏi."
            };
        }
    }

    try {

        if (!question) {

            return {

                success: false,

                message:
                    "Dữ liệu câu hỏi không hợp lệ."

            };

        }


        if (!question.question) {

            return {

                success: false,

                message:
                    "Vui lòng nhập nội dung câu hỏi."

            };

        }


        if (
            question.subjectId ===
            undefined ||

            question.subjectId ===
            null
        ) {

            return {

                success: false,

                message:
                    "Chưa chọn môn học."

            };

        }


        const questions =
            await getAllQuestions();


        const newQuestion = {

            id:
                Date.now(),

            question:
                question.question,

            subjectId:
                question.subjectId,

            teacherId:
                question.teacherId ||
                null,

            chapterId:
                question.chapterId ||
                null,

            options:
                Array.isArray(
                    question.options
                )
                    ? question.options
                    : [],

            correctAnswer:
                question.correctAnswer ||
                "",

            difficulty:
                question.difficulty ||
                "Easy",

            point:
                Number(
                    question.point || 1
                ),

            status:
                question.status ||
                "active",

            createdAt:
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString()

        };


        questions.push(
            newQuestion
        );


        const saved =
            await saveQuestions(
                questions
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu câu hỏi."

            };

        }


        return {

            success: true,

            question:
                newQuestion,

            message:
                "Tạo câu hỏi thành công."

        };

    } catch (error) {

        console.log(
            "Lỗi tạo câu hỏi:",
            error
        );

        return {

            success: false,

            message:
                "Không thể tạo câu hỏi."

        };

    }

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO ID
 * ============================================================
 */

export const getQuestionById = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/questions/${id}`);
            return res?.data || null;
        } catch (error) {
            console.log("API getQuestionById error:", error);
            return null;
        }
    }

    const questions =
        await getAllQuestions();


    return (

        questions.find(

            item =>
                sameId(
                    item.id,
                    id
                )

        ) || null

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO MÔN
 * ============================================================
 */

export const getQuestionBySubject = async (
    subjectId
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>
            sameId(
                item.subjectId,
                subjectId
            )

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO ĐỘ KHÓ
 * ============================================================
 */

export const getQuestionByDifficulty = async (
    difficulty
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>
            String(
                item.difficulty || ""
            ).toLowerCase() ===
            String(
                difficulty || ""
            ).toLowerCase()

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO MÔN + ĐỘ KHÓ
 * ============================================================
 */

export const getQuestionsBySubjectAndDifficulty =
async (
    subjectId,
    difficulty
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>

            sameId(
                item.subjectId,
                subjectId
            )

            &&

            String(
                item.difficulty || ""
            ).toLowerCase() ===
            String(
                difficulty || ""
            ).toLowerCase()

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO GIÁO VIÊN
 * ============================================================
 */

export const getQuestionByTeacher = async (
    teacherId
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>
            sameId(
                item.teacherId,
                teacherId
            )

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO CHƯƠNG
 * ============================================================
 */

export const getQuestionByChapter = async (
    chapterId
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>
            sameId(
                item.chapterId,
                chapterId
            )

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO TRẠNG THÁI
 * ============================================================
 */

export const getQuestionByStatus = async (
    status
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>

            String(
                item.status || ""
            ).toLowerCase() ===
            String(
                status || ""
            ).toLowerCase()

    );

};


/**
 * ============================================================
 * LẤY CÂU HỎI THEO ĐIỂM
 * ============================================================
 */

export const getQuestionByPoint = async (
    point
) => {

    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>
            Number(item.point || 0) ===
            Number(point || 0)

    );

};


/**
 * ============================================================
 * TÌM KIẾM CÂU HỎI
 *
 * Tìm theo:
 * - Nội dung
 * - Đáp án
 * - Mã môn
 * - Mã chương
 * ============================================================
 */

export const searchQuestion = async (
    keyword
) => {

    const questions =
        await getAllQuestions();


    const search =
        String(
            keyword || ""
        )
            .trim()
            .toLowerCase();


    if (!search) {

        return questions;

    }


    return questions.filter(
        item => {

            const content =
                String(
                    item.question || ""
                )
                    .toLowerCase();


            const subject =
                String(
                    item.subjectId || ""
                )
                    .toLowerCase();


            const chapter =
                String(
                    item.chapterId || ""
                )
                    .toLowerCase();


            return (

                content.includes(
                    search
                )

                ||

                subject.includes(
                    search
                )

                ||

                chapter.includes(
                    search
                )

            );

        }
    );

};


/**
 * ============================================================
 * CẬP NHẬT CÂU HỎI
 * ============================================================
 */

export const updateQuestion = async (
    id,
    newData
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/questions/${id}`, {
                method: "PUT",
                body: newData
            });
            return {
                success: true,
                question: res?.data || null,
                data: res?.data || null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể cập nhật câu hỏi."
            };
        }
    }

    try {

        const questions =
            await getAllQuestions();


        const index =
            questions.findIndex(

                item =>
                    sameId(
                        item.id,
                        id
                    )

            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy câu hỏi."

            };

        }


        questions[index] = {

            ...questions[index],

            ...newData,

            id:
                questions[index].id,

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveQuestions(
                questions
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu thay đổi."

            };

        }


        return {

            success: true,

            question:
                questions[index],

            message:
                "Cập nhật câu hỏi thành công."

        };

    } catch (error) {

        console.log(
            "Lỗi cập nhật câu hỏi:",
            error
        );

        return {

            success: false,

            message:
                "Không thể cập nhật câu hỏi."

        };

    }

};


/**
 * ============================================================
 * XÓA CÂU HỎI
 * ============================================================
 */

export const deleteQuestion = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/questions/${id}`, { method: "DELETE" });
            return {
                success: true,
                message: "Đã xóa câu hỏi."
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể xóa câu hỏi."
            };
        }
    }

    try {

        const questions =
            await getAllQuestions();


        const existed =
            questions.some(

                item =>
                    sameId(
                        item.id,
                        id
                    )

            );


        if (!existed) {

            return {

                success: false,

                message:
                    "Không tìm thấy câu hỏi."

            };

        }


        const newQuestions =
            questions.filter(

                item =>
                    !sameId(
                        item.id,
                        id
                    )

            );


        const saved =
            await saveQuestions(
                newQuestions
            );


        return {

            success: saved,

            message:
                saved
                    ? "Xóa câu hỏi thành công."
                    : "Không thể xóa câu hỏi."

        };

    } catch (error) {

        console.log(
            "Lỗi xóa câu hỏi:",
            error
        );

        return {

            success: false,

            message:
                "Không thể xóa câu hỏi."

        };

    }

};


/**
 * ============================================================
 * KIỂM TRA ĐÁP ÁN
 * ============================================================
 */

export const checkAnswer = async (
    questionId,
    answer
) => {

    const question =
        await getQuestionById(
            questionId
        );


    if (!question) {

        return false;

    }


    return String(
        question.correctAnswer
    )
        .trim()
        .toLowerCase() ===
        String(
            answer || ""
        )
            .trim()
            .toLowerCase();

};


/**
 * ============================================================
 * LẤY ĐÁP ÁN ĐÚNG
 * ============================================================
 */

export const getCorrectAnswer = async (
    id
) => {

    const question =
        await getQuestionById(
            id
        );


    return question
        ? question.correctAnswer
        : null;

};


/**
 * ============================================================
 * KIỂM TRA CÂU HỎI TỒN TẠI
 * ============================================================
 */

export const isQuestionExist = async (
    id
) => {

    const question =
        await getQuestionById(
            id
        );


    return !!question;

};


/**
 * ============================================================
 * ĐẾM TOÀN BỘ CÂU HỎI
 * ============================================================
 */

export const countQuestion = async () => {

    const questions =
        await getAllQuestions();


    return questions.length;

};


/**
 * ============================================================
 * ĐẾM THEO MÔN
 * ============================================================
 */

export const countQuestionBySubject = async (
    subjectId
) => {

    const questions =
        await getQuestionBySubject(
            subjectId
        );


    return questions.length;

};


/**
 * ============================================================
 * ĐẾM THEO GIÁO VIÊN
 * ============================================================
 */

export const countQuestionByTeacher = async (
    teacherId
) => {

    const questions =
        await getQuestionByTeacher(
            teacherId
        );


    return questions.length;

};


/**
 * ============================================================
 * ĐẾM THEO ĐỘ KHÓ
 * ============================================================
 */

export const countQuestionByDifficulty = async (
    difficulty
) => {

    const questions =
        await getQuestionByDifficulty(
            difficulty
        );


    return questions.length;

};


/**
 * ============================================================
 * ĐẾM EASY
 * ============================================================
 */

export const countEasyQuestion = async () => {

    return countQuestionByDifficulty(
        "Easy"
    );

};


/**
 * ============================================================
 * ĐẾM MEDIUM
 * ============================================================
 */

export const countMediumQuestion = async () => {

    return countQuestionByDifficulty(
        "Medium"
    );

};


/**
 * ============================================================
 * ĐẾM HARD
 * ============================================================
 */

export const countHardQuestion = async () => {

    return countQuestionByDifficulty(
        "Hard"
    );

};


/**
 * ============================================================
 * ĐẾM THEO MÔN + ĐỘ KHÓ
 * ============================================================
 */

export const countQuestionBySubjectAndDifficulty =
async (
    subjectId,
    difficulty
) => {

    const questions =
        await getQuestionsBySubjectAndDifficulty(

            subjectId,

            difficulty

        );


    return questions.length;

};


/**
 * ============================================================
 * TRỘN CÂU HỎI
 * ============================================================
 */

export const shuffleQuestions = (
    list = []
) => {

    const result =
        [...list];


    for (
        let i = result.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            result[i],
            result[j]
        ] = [

            result[j],
            result[i]

        ];

    }


    return result;

};


/**
 * ============================================================
 * LẤY NGẪU NHIÊN N CÂU
 *
 * Đây là hàm được dùng trong:
 *
 * autoSubmitService.js
 *
 * getRandomQuestions(
 *     exam.subjectId,
 *     exam.totalQuestion
 * )
 * ============================================================
 */

export const getRandomQuestions = async (
    subjectId,
    amount
) => {

    const questions =
        await getQuestionBySubject(
            subjectId
        );


    const number =
        Math.max(
            0,
            Number(amount || 0)
        );


    return shuffleQuestions(
        questions
    ).slice(
        0,
        number
    );

};


/**
 * ============================================================
 * LẤY NGẪU NHIÊN THEO ĐỘ KHÓ
 * ============================================================
 */

export const getRandomQuestionByDifficulty =
async (
    subjectId,
    difficulty,
    amount
) => {

    const questions =
        await getQuestionsBySubjectAndDifficulty(

            subjectId,

            difficulty

        );


    const number =
        Math.max(
            0,
            Number(amount || 0)
        );


    return shuffleQuestions(
        questions
    ).slice(
        0,
        number
    );

};


/**
 * ============================================================
 * LẤY NHIỀU CÂU HỎI THEO ID
 *
 * Dùng trong:
 *
 * exam.questionIds
 *        ↓
 * getQuestionsByIds()
 * ============================================================
 */

export const getQuestionsByIds = async (
    ids = []
) => {

    if (!Array.isArray(ids)) {

        return [];

    }


    const questions =
        await getAllQuestions();


    return questions.filter(

        item =>

            ids.some(

                id =>
                    sameId(
                        item.id,
                        id
                    )

            )

    );

};


/**
 * ============================================================
 * NHÂN BẢN CÂU HỎI
 * ============================================================
 */

export const duplicateQuestion = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/questions/${id}/duplicate`, {
                method: "POST"
            });
            return {
                success: true,
                question: res?.data || null,
                data: res?.data || null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể nhân bản câu hỏi."
            };
        }
    }

    try {

        const question =
            await getQuestionById(
                id
            );


        if (!question) {

            return {

                success: false,

                message:
                    "Không tìm thấy câu hỏi."

            };

        }


        const questions =
            await getAllQuestions();


        const newQuestion = {

            ...question,

            id:
                Date.now(),

            createdAt:
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString()

        };


        questions.push(
            newQuestion
        );


        const saved =
            await saveQuestions(
                questions
            );


        return {

            success: saved,

            question:
                saved
                    ? newQuestion
                    : null,

            message:
                saved
                    ? "Nhân bản câu hỏi thành công."
                    : "Không thể nhân bản câu hỏi."

        };

    } catch (error) {

        console.log(
            "Lỗi nhân bản câu hỏi:",
            error
        );

        return {

            success: false,

            message:
                "Không thể nhân bản câu hỏi."

        };

    }

};


/**
 * ============================================================
 * XÓA TOÀN BỘ CÂU HỎI
 * ============================================================
 */

export const clearQuestions = async () => {

    try {

        await AsyncStorage.removeItem(
            QUESTIONS_KEY
        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi xóa toàn bộ câu hỏi:",
            error
        );

        return false;

    }

};