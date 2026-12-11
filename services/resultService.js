/**
 * ============================================================
 * resultService.js
 * ------------------------------------------------------------
 * Quản lý KẾT QUẢ BÀI THI
 *
 * Luồng:
 *
 * Sinh viên
 *    ↓
 * Làm bài
 *    ↓
 * Nộp bài
 *    ↓
 * Máy chấm
 *    ↓
 * Lưu kết quả
 *    ↓
 * Xét năng lực
 * ============================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";


// ============================================================
// KEY
// ============================================================

const RESULTS_KEY = "@DOAN2_RESULTS";


// ============================================================
// LẤY TOÀN BỘ KẾT QUẢ
// ============================================================

export const getResults = async () => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/results");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getResults error:", error);
            return [];
        }
    }

    try {

        const data =
            await AsyncStorage.getItem(
                RESULTS_KEY
            );

        if (!data) {

            return [];

        }

        const results =
            JSON.parse(data);

        return Array.isArray(results)
            ? results
            : [];

    } catch (error) {

        console.log(
            "Lỗi lấy kết quả:",
            error
        );

        return [];

    }

};


// ============================================================
// LƯU TOÀN BỘ KẾT QUẢ
// ============================================================

export const saveResults = async (
    results
) => {

    try {

        await AsyncStorage.setItem(

            RESULTS_KEY,

            JSON.stringify(results)

        );

        return true;

    } catch (error) {

        console.log(
            "Lỗi lưu kết quả:",
            error
        );

        return false;

    }

};


// ============================================================
// CHẤM BÀI
// ============================================================

export const gradeExam = (

    questions = [],

    answers = {}

) => {

    let correctCount = 0;

    let totalPoint = 0;

    let earnedPoint = 0;


    questions.forEach(question => {

        const point =
            Number(question.point ?? 1);

        totalPoint += point;


        const studentAnswer =
            answers[question.id];


        /*
         * correctAnswer có thể là:
         *
         * 0 / 1 / 2 / 3
         * hoặc chuỗi đáp án
         *
         * So sánh trực tiếp để phù hợp
         * với dữ liệu hiện tại.
         */

        if (
            studentAnswer !== undefined &&
            studentAnswer === question.correctAnswer
        ) {

            correctCount++;

            earnedPoint += point;

        }

    });


    const score =
        totalPoint > 0

            ? (
                earnedPoint /
                totalPoint
            ) * 10

            : 0;


    return {

        correctCount,

        totalQuestion:
            questions.length,

        totalPoint,

        earnedPoint,

        score:
            Number(score.toFixed(2))

    };

};


// ============================================================
// XẾP NĂNG LỰC
// ============================================================

export const calculateLevel = (
    score
) => {

    const value =
        Number(score || 0);


    if (value >= 8) {

        return "Giỏi";

    }


    if (value >= 6.5) {

        return "Khá";

    }


    return "Trung bình";

};


// ============================================================
// TẠO KẾT QUẢ
// ============================================================

export const createResult = async (
    data
) => {

    if (isApiConfigured()) {
        try {
            if (!data?.examId && !data?.attemptId) {
                return {
                    success: false,
                    message: "Thiếu examId hoặc attemptId."
                };
            }

            let attemptId = data.attemptId;
            if (!attemptId) {
                const started = await apiRequest("/api/attempts/start", {
                    method: "POST",
                    body: {
                        examId: data.examId,
                        assignmentId: data.assignmentId ?? null
                    }
                });
                attemptId = started?.data?.attempt?.id;
            }

            if (!attemptId) {
                return {
                    success: false,
                    message: "Không thể khởi tạo lượt làm bài trên máy chủ."
                };
            }

            const submitted = await apiRequest(`/api/attempts/${attemptId}/submit`, {
                method: "POST",
                body: { answers: data.answers || {} }
            });

            return {
                success: true,
                result: submitted?.data?.result || null,
                data: submitted?.data || null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể lưu kết quả."
            };
        }
    }

    try {

        if (!data) {

            return {

                success: false,

                message:
                    "Dữ liệu kết quả không hợp lệ."

            };

        }


        const results =
            await getResults();


        const score =
            Number(data.score || 0);


        const level =
            calculateLevel(score);


        // ----------------------------------------------------
        // Kiểm tra đã tồn tại kết quả
        // ----------------------------------------------------

        const existed =
            results.some(

                item =>

                    item.studentId ===
                        data.studentId &&

                    item.examId ===
                        data.examId

            );


        if (existed) {

            return {

                success: false,

                message:
                    "Sinh viên đã có kết quả bài thi này."

            };

        }


        // ----------------------------------------------------
        // Tạo kết quả
        // ----------------------------------------------------

        const result = {

            id:
                Date.now(),

            studentId:
                data.studentId,

            examId:
                data.examId,

            assignmentId:
                data.assignmentId || null,

            subjectId:
                data.subjectId || null,

            classId:
                data.classId || null,

            className:
                data.className || "",

            teacherId:
                data.teacherId || null,

            answers:
                data.answers || {},

            correctCount:
                Number(data.correctCount || 0),

            totalQuestion:
                Number(data.totalQuestion || 0),

            totalPoint:
                Number(data.totalPoint || 0),

            earnedPoint:
                Number(data.earnedPoint || 0),

            score,

            level,

            submittedAt:
                new Date().toISOString(),

            submittedBy:
                data.submittedBy || "student",

            autoSubmitted:
                Boolean(data.autoSubmitted)

        };


        // ----------------------------------------------------
        // Lưu
        // ----------------------------------------------------

        results.push(result);


        const saved =
            await saveResults(results);


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu kết quả."

            };

        }


        return {

            success: true,

            result

        };

    } catch (error) {

        console.log(
            "Lỗi tạo kết quả:",
            error
        );

        return {

            success: false,

            message:
                "Không thể lưu kết quả."

        };

    }

};


// ============================================================
// LẤY KẾT QUẢ THEO ID
// ============================================================

export const getResultById = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/results/${id}`);
            return res?.data || null;
        } catch (error) {
            console.log("API getResultById error:", error);
            return null;
        }
    }

    const results =
        await getResults();


    return (

        results.find(
            item => item.id === id
        ) || null

    );

};


// ============================================================
// THEO SINH VIÊN
// ============================================================

export const getResultsByStudent = async (
    studentId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.studentId === studentId

    );

};


// ============================================================
// THEO BÀI THI
// ============================================================

export const getResultsByExam = async (
    examId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.examId === examId

    );

};


// ============================================================
// THEO BÀI GIAO
// ============================================================

export const getResultsByAssignment = async (
    assignmentId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.assignmentId === assignmentId

    );

};


// ============================================================
// THEO LỚP
// ============================================================

export const getResultsByClass = async (
    classId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.classId === classId

    );

};


// ============================================================
// THEO MÔN
// ============================================================

export const getResultsBySubject = async (
    subjectId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.subjectId === subjectId

    );

};


// ============================================================
// THEO GIẢNG VIÊN
// ============================================================

export const getResultsByTeacher = async (
    teacherId
) => {

    const results =
        await getResults();


    return results.filter(

        item =>
            item.teacherId === teacherId

    );

};


// ============================================================
// GIẢNG VIÊN XEM KẾT QUẢ SINH VIÊN
// ============================================================

export const getStudentExamResult = async (

    studentId,

    examId

) => {

    const results =
        await getResults();


    return (

        results.find(

            item =>

                item.studentId === studentId &&

                item.examId === examId

        ) || null

    );

};


// ============================================================
// KIỂM TRA SINH VIÊN ĐÃ LÀM BÀI
// ============================================================

export const hasStudentCompletedExam = async (

    studentId,

    examId

) => {

    const result =
        await getStudentExamResult(

            studentId,

            examId

        );


    return result !== null;

};


// ============================================================
// TÍNH ĐIỂM TRUNG BÌNH
// ============================================================

export const getAverageScore = async (
    studentId
) => {

    const results =
        await getResultsByStudent(
            studentId
        );


    if (results.length === 0) {

        return 0;

    }


    const total =
        results.reduce(

            (sum, item) =>

                sum +
                Number(item.score || 0),

            0

        );


    return Number(

        (
            total /
            results.length
        ).toFixed(2)

    );

};


// ============================================================
// LẤY NĂNG LỰC HIỆN TẠI
// ============================================================

export const getStudentLevel = async (
    studentId
) => {

    const average =
        await getAverageScore(
            studentId
        );


    return calculateLevel(
        average
    );

};


// ============================================================
// LẤY KẾT QUẢ MỚI NHẤT
// ============================================================

export const getLatestResult = async (
    studentId
) => {

    const results =
        await getResultsByStudent(
            studentId
        );


    if (results.length === 0) {

        return null;

    }


    return [...results].sort(

        (a, b) =>

            new Date(b.submittedAt) -
            new Date(a.submittedAt)

    )[0];

};


// ============================================================
// XÓA KẾT QUẢ
// ============================================================

export const deleteResult = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/results/${id}`, { method: "DELETE" });
            return {
                success: true,
                message: "Xóa kết quả thành công."
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể xóa kết quả."
            };
        }
    }

    try {

        const results =
            await getResults();


        const existed =
            results.some(

                item =>
                    item.id === id

            );


        if (!existed) {

            return {

                success: false,

                message:
                    "Không tìm thấy kết quả."

            };

        }


        const newResults =
            results.filter(

                item =>
                    item.id !== id

            );


        const saved =
            await saveResults(
                newResults
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể xóa kết quả."

            };

        }


        return {

            success: true,

            message:
                "Xóa kết quả thành công."

        };

    } catch (error) {

        console.log(
            "Lỗi xóa kết quả:",
            error
        );

        return {

            success: false,

            message:
                "Không thể xóa kết quả."

        };

    }

};


// ============================================================
// XÓA TOÀN BỘ
// ============================================================

export const clearResults = async () => {

    try {

        await AsyncStorage.removeItem(
            RESULTS_KEY
        );

        return true;

    } catch (error) {

        console.log(
            "Lỗi xóa kết quả:",
            error
        );

        return false;

    }

};