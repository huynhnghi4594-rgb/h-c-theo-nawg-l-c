/**
 * ============================================================
 * autoSubmitService.js
 * ------------------------------------------------------------
 * Xử lý:
 *
 * - Chuẩn bị đề cho sinh viên
 * - Nộp bài thủ công
 * - Tự động nộp khi hết giờ
 * - Chấm điểm thông qua resultService
 * - Kiểm tra thời gian
 * - Kiểm tra sinh viên đã nộp
 * - Tính thời gian còn lại
 *
 * LUỒNG:
 *
 * Student
 *    ↓
 * Assignment
 *    ↓
 * Exam
 *    ↓
 * Questions
 *    ↓
 * Làm bài
 *    ↓
 * Hết giờ / Nộp bài
 *    ↓
 * autoSubmitService
 *    ↓
 * resultService
 *    ↓
 * Chấm điểm + Lưu kết quả
 * ============================================================
 */

import {
    gradeExam,
    createResult,
    hasStudentCompletedExam
} from "./resultService";

import {
    getExamById
} from "./examService";

import {
    getQuestionsByIds
} from "./questionService";

import {
    getAssignmentById
} from "./assignmentService";


// ============================================================
// HÀM CHUYỂN ID VỀ STRING ĐỂ SO SÁNH AN TOÀN
// ============================================================

const sameId = (a, b) => {

    if (
        a === null ||
        a === undefined ||
        b === null ||
        b === undefined
    ) {

        return false;

    }

    return (
        String(a) ===
        String(b)
    );

};


// ============================================================
// NỘP BÀI
// ============================================================

export const submitExam = async ({
    studentId,
    examId,
    assignmentId,
    subjectId,
    classId,
    questions,
    answers,
    autoSubmitted = false
}) => {

    try {

        // ====================================================
        // KIỂM TRA DỮ LIỆU
        // ====================================================

        if (!studentId) {

            return {

                success: false,

                message:
                    "Không xác định được sinh viên."

            };

        }


        if (!examId) {

            return {

                success: false,

                message:
                    "Không xác định được đề kiểm tra."

            };

        }


        // ====================================================
        // KIỂM TRA SINH VIÊN ĐÃ NỘP CHƯA
        // ====================================================

        const completed =
            await hasStudentCompletedExam(
                studentId,
                examId
            );


        if (completed) {

            return {

                success: false,

                message:
                    "Bạn đã nộp bài này rồi."

            };

        }


        // ====================================================
        // LẤY ĐỀ
        // ====================================================

        const exam =
            getExamById(
                examId
            );


        if (!exam) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề kiểm tra."

            };

        }


        // ====================================================
        // LẤY ASSIGNMENT NẾU CÓ
        // ====================================================

        let assignment = null;


        if (assignmentId) {

            assignment =
                await getAssignmentById(
                    assignmentId
                );


            if (!assignment) {

                return {

                    success: false,

                    message:
                        "Không tìm thấy bài được giao."

                };

            }


            // ----------------------------------------------
            // Kiểm tra assignment có đúng đề không
            // ----------------------------------------------

            if (
                !sameId(
                    assignment.examId,
                    examId
                )
            ) {

                return {

                    success: false,

                    message:
                        "Bài được giao không khớp với đề kiểm tra."

                };

            }


            // ----------------------------------------------
            // Kiểm tra bài đã đóng chưa
            // ----------------------------------------------

            if (
                assignment.status ===
                "closed"
            ) {

                return {

                    success: false,

                    message:
                        "Bài kiểm tra đã bị đóng."

                };

            }

        }


        // ====================================================
        // XÁC ĐỊNH THÔNG TIN
        // ====================================================

        const finalSubjectId =
            subjectId ??
            assignment?.subjectId ??
            exam.subjectId ??
            null;


        const finalClassId =
            classId ??
            assignment?.classId ??
            null;


        // ====================================================
        // KIỂM TRA CÂU HỎI
        // ====================================================

        if (
            !Array.isArray(questions) ||
            questions.length === 0
        ) {

            return {

                success: false,

                message:
                    "Bài kiểm tra không có câu hỏi."

            };

        }


        // ====================================================
        // CHUẨN HÓA ANSWERS
        // ====================================================

        const finalAnswers =
            answers &&
            typeof answers === "object"
                ? answers
                : {};


        // ====================================================
        // CHẤM BÀI
        // ====================================================

        const grading =
            gradeExam(
                questions,
                finalAnswers
            );


        if (!grading) {

            return {

                success: false,

                message:
                    "Không thể chấm bài."

            };

        }


        // ====================================================
        // LƯU KẾT QUẢ
        // ====================================================

        const result =
            await createResult({

                studentId,

                examId,

                assignmentId:
                    assignmentId ??
                    null,

                subjectId:
                    finalSubjectId,

                classId:
                    finalClassId,

                answers:
                    finalAnswers,

                correctCount:
                    Number(
                        grading.correctCount || 0
                    ),

                totalQuestion:
                    Number(
                        grading.totalQuestion ||
                        questions.length ||
                        0
                    ),

                score:
                    Number(
                        grading.score || 0
                    ),

                submittedBy:
                    autoSubmitted
                        ? "system"
                        : "student",

                autoSubmitted:

                    Boolean(
                        autoSubmitted
                    )

            });


        // ====================================================
        // KIỂM TRA LƯU KẾT QUẢ
        // ====================================================

        if (
            !result ||
            result.success !== true
        ) {

            return {

                success: false,

                message:
                    result?.message ||
                    "Không thể lưu kết quả."

            };

        }


        // ====================================================
        // TRẢ KẾT QUẢ
        // ====================================================

        return {

            success: true,

            result:
                result.result,

            score:
                Number(
                    grading.score || 0
                ),

            correctCount:
                Number(
                    grading.correctCount || 0
                ),

            totalQuestion:
                Number(
                    grading.totalQuestion ||
                    questions.length ||
                    0
                ),

            level:
                result.result?.level ||
                null,

            autoSubmitted:
                Boolean(
                    autoSubmitted
                )

        };

    }

    catch (error) {

        console.log(
            "Lỗi submitExam:",
            error
        );

        return {

            success: false,

            message:
                "Không thể nộp bài."

        };

    }

};


// ============================================================
// TỰ ĐỘNG NỘP BÀI
// ============================================================

export const autoSubmitExam = async ({
    studentId,
    examId,
    assignmentId,
    subjectId,
    classId,
    questions,
    answers
}) => {

    return submitExam({

        studentId,

        examId,

        assignmentId,

        subjectId,

        classId,

        questions,

        answers,

        autoSubmitted:
            true

    });

};


// ============================================================
// NỘP BÀI THỦ CÔNG
// ============================================================

export const manualSubmitExam = async ({
    studentId,
    examId,
    assignmentId,
    subjectId,
    classId,
    questions,
    answers
}) => {

    return submitExam({

        studentId,

        examId,

        assignmentId,

        subjectId,

        classId,

        questions,

        answers,

        autoSubmitted:
            false

    });

};


// ============================================================
// KIỂM TRA CÓ THỂ NỘP BÀI KHÔNG
// ============================================================

export const canSubmitExam = async (
    studentId,
    examId
) => {

    try {

        if (
            !studentId ||
            !examId
        ) {

            return false;

        }


        const completed =
            await hasStudentCompletedExam(
                studentId,
                examId
            );


        return !completed;

    }

    catch (error) {

        console.log(
            "Lỗi canSubmitExam:",
            error
        );

        return false;

    }

};


// ============================================================
// CHUẨN BỊ ĐỀ CHO SINH VIÊN
// ============================================================

export const prepareExam = async ({
    examId,
    assignmentId
}) => {

    try {

        // ====================================================
        // LẤY ĐỀ
        // ====================================================

        const exam =
            getExamById(
                examId
            );


        if (!exam) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề."

            };

        }


        // ====================================================
        // LẤY ASSIGNMENT
        // ====================================================

        let assignment = null;


        if (assignmentId) {

            assignment =
                await getAssignmentById(
                    assignmentId
                );


            if (!assignment) {

                return {

                    success: false,

                    message:
                        "Không tìm thấy bài được giao."

                };

            }


            // ----------------------------------------------
            // Assignment phải thuộc đúng exam
            // ----------------------------------------------

            if (
                !sameId(
                    assignment.examId,
                    examId
                )
            ) {

                return {

                    success: false,

                    message:
                        "Bài được giao không thuộc đề này."

                };

            }


            // ----------------------------------------------
            // Kiểm tra trạng thái
            // ----------------------------------------------

            if (
                assignment.status !==
                "assigned"
            ) {

                return {

                    success: false,

                    message:
                        "Bài kiểm tra hiện không mở."

                };

            }


            // ----------------------------------------------
            // Chưa tới giờ
            // ----------------------------------------------

            if (
                assignment.startTime
            ) {

                const start =
                    new Date(
                        assignment.startTime
                    );


                if (
                    Number.isNaN(
                        start.getTime()
                    )
                ) {

                    return {

                        success: false,

                        message:
                            "Thời gian bắt đầu không hợp lệ."

                    };

                }


                if (
                    new Date() < start
                ) {

                    return {

                        success: false,

                        message:
                            "Chưa tới thời gian làm bài."

                    };

                }

            }


            // ----------------------------------------------
            // Đã hết hạn
            // ----------------------------------------------

            if (
                assignment.endTime
            ) {

                const end =
                    new Date(
                        assignment.endTime
                    );


                if (
                    Number.isNaN(
                        end.getTime()
                    )
                ) {

                    return {

                        success: false,

                        message:
                            "Thời gian kết thúc không hợp lệ."

                    };

                }


                if (
                    new Date() >= end
                ) {

                    return {

                        success: false,

                        message:
                            "Bài kiểm tra đã hết thời gian."

                    };

                }

            }

        }


        // ====================================================
        // LẤY CÂU HỎI
        // ====================================================

        let questions = [];


        if (
            Array.isArray(
                exam.questionIds
            ) &&
            exam.questionIds.length > 0
        ) {

            questions =
                getQuestionsByIds(
                    exam.questionIds
                );

        }


        // ====================================================
        // KHÔNG CÓ CÂU HỎI
        // ====================================================

        if (
            !Array.isArray(questions) ||
            questions.length === 0
        ) {

            return {

                success: false,

                message:
                    "Đề chưa có câu hỏi."

            };

        }


        // ====================================================
        // GIỚI HẠN SỐ CÂU THEO ĐỀ
        // ====================================================

        const totalQuestion =
            Number(
                exam.totalQuestion || 0
            );


        if (
            totalQuestion > 0 &&
            questions.length >
            totalQuestion
        ) {

            questions =
                questions.slice(
                    0,
                    totalQuestion
                );

        }


        // ====================================================
        // TRẢ DỮ LIỆU
        // ====================================================

        return {

            success: true,

            exam,

            assignment,

            questions,

            totalQuestion:
                questions.length,

            duration:
                Number(
                    assignment?.duration ??
                    exam.duration ??
                    30
                )

        };

    }

    catch (error) {

        console.log(
            "Lỗi prepareExam:",
            error
        );

        return {

            success: false,

            message:
                "Không thể mở đề."

        };

    }

};


// ============================================================
// KIỂM TRA ĐỀ ĐÃ HẾT HẠN
// ============================================================

export const isExamExpired = (
    endTime
) => {

    if (!endTime) {

        return false;

    }


    const end =
        new Date(
            endTime
        );


    if (
        Number.isNaN(
            end.getTime()
        )
    ) {

        return true;

    }


    return (
        new Date() >= end
    );

};


// ============================================================
// TÍNH THỜI GIAN CÒN LẠI
// ============================================================

export const getRemainingTime = (
    endTime
) => {

    if (!endTime) {

        return null;

    }


    const end =
        new Date(
            endTime
        );


    if (
        Number.isNaN(
            end.getTime()
        )
    ) {

        return 0;

    }


    const remaining =
        end.getTime() -
        Date.now();


    if (
        remaining <= 0
    ) {

        return 0;

    }


    return remaining;

};


// ============================================================
// MILLISECOND → MM:SS
// ============================================================

export const formatRemainingTime = (
    milliseconds
) => {

    if (
        milliseconds === null ||
        milliseconds === undefined ||
        milliseconds <= 0
    ) {

        return "00:00";

    }


    const totalSeconds =
        Math.floor(
            milliseconds / 1000
        );


    const minutes =
        Math.floor(
            totalSeconds / 60
        );


    const seconds =
        totalSeconds % 60;


    return (

        String(minutes)
            .padStart(2, "0")

        +

        ":"

        +

        String(seconds)
            .padStart(2, "0")

    );

};