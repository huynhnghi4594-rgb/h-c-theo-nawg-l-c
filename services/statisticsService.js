/**
 * ==========================================================
 * statisticsService.js
 * ----------------------------------------------------------
 * Chức năng:
 * - Thống kê hệ thống
 * - Dashboard Super Admin
 * - Thống kê sinh viên
 * - Thống kê giảng viên
 * - Thống kê môn học
 * - Thống kê kết quả
 * ==========================================================
 */

import {
    getUsers
} from "./storageService";

import {
    getResults
} from "./resultService";


// ==========================================================
// TỔNG SỐ SINH VIÊN
// ==========================================================

export const totalStudents = async () => {

    const users =
        await getUsers();

    return users.filter(

        item =>
            item.role === "student"

    ).length;

};


// ==========================================================
// TỔNG SỐ GIẢNG VIÊN
// ==========================================================

export const totalTeachers = async () => {

    const users =
        await getUsers();

    return users.filter(

        item =>
            item.role === "teacher"

    ).length;

};


// ==========================================================
// TỔNG SỐ SUPER ADMIN
// ==========================================================

export const totalAdmins = async () => {

    const users =
        await getUsers();

    return users.filter(

        item =>
            item.role === "superadmin"

    ).length;

};


// ==========================================================
// TỔNG SỐ MÔN HỌC
// ==========================================================
//
// Hiện tại subjects vẫn lấy từ data/subjects.js.
// Nếu sau này subjects lưu AsyncStorage thì đổi
// sang subjectService.
// ==========================================================

export const totalSubjects = async () => {

    try {

        const module =
            await import("../data/subjects");

        const subjects =
            module.default || module.subjects || [];

        return subjects.length;

    } catch (error) {

        console.log(
            "Lỗi lấy môn học:",
            error
        );

        return 0;

    }

};


// ==========================================================
// LẤY TOÀN BỘ KẾT QUẢ
// ==========================================================

export const getAllStatisticsResults = async () => {

    return await getResults();

};


// ==========================================================
// TỔNG SỐ BÀI ĐÃ LÀM
// ==========================================================

export const totalExams = async () => {

    const results =
        await getResults();

    return results.length;

};


// ==========================================================
// ĐIỂM TRUNG BÌNH TOÀN HỆ THỐNG
// ==========================================================

export const averageScore = async () => {

    const results =
        await getResults();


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


// ==========================================================
// ĐẾM KẾT QUẢ GIỎI
// ==========================================================

export const excellentStudents = async () => {

    const results =
        await getResults();

    return results.filter(

        item =>
            item.level === "Giỏi"

    ).length;

};


// ==========================================================
// ĐẾM KẾT QUẢ KHÁ
// ==========================================================

export const goodStudents = async () => {

    const results =
        await getResults();

    return results.filter(

        item =>
            item.level === "Khá"

    ).length;

};


// ==========================================================
// ĐẾM KẾT QUẢ TRUNG BÌNH
// ==========================================================

export const averageStudents = async () => {

    const results =
        await getResults();

    return results.filter(

        item =>
            item.level === "Trung bình"

    ).length;

};


// ==========================================================
// ĐẾM KẾT QUẢ CHƯA ĐẠT
// ==========================================================

export const failedStudents = async () => {

    const results =
        await getResults();

    return results.filter(

        item =>
            Number(item.score || 0) < 6.5

    ).length;

};


// ==========================================================
// ĐẾM KẾT QUẢ ĐẠT
// ==========================================================

export const passedStudents = async () => {

    const results =
        await getResults();

    return results.filter(

        item =>
            Number(item.score || 0) >= 6.5

    ).length;

};


// ==========================================================
// TỶ LỆ ĐẠT
// ==========================================================

export const passRate = async () => {

    const results =
        await getResults();


    if (results.length === 0) {

        return 0;

    }


    const passed =
        results.filter(

            item =>
                Number(item.score || 0) >= 6.5

        ).length;


    return Number(

        (
            passed /
            results.length *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỶ LỆ KHÔNG ĐẠT
// ==========================================================

export const failRate = async () => {

    const results =
        await getResults();


    if (results.length === 0) {

        return 0;

    }


    const failed =
        results.filter(

            item =>
                Number(item.score || 0) < 6.5

        ).length;


    return Number(

        (
            failed /
            results.length *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// THỐNG KÊ THEO MÔN HỌC
// ==========================================================

export const statisticBySubject = async (
    subjectId
) => {

    const results =
        await getResults();


    const subjectResults =
        results.filter(

            item =>
                item.subjectId === subjectId

        );


    if (subjectResults.length === 0) {

        return {

            total: 0,

            averageScore: 0,

            excellent: 0,

            good: 0,

            average: 0,

            failed: 0

        };

    }


    const totalScore =
        subjectResults.reduce(

            (sum, item) =>

                sum +
                Number(item.score || 0),

            0

        );


    return {

        total:
            subjectResults.length,

        averageScore:
            Number(

                (
                    totalScore /
                    subjectResults.length

                ).toFixed(2)

            ),

        excellent:
            subjectResults.filter(

                item =>
                    item.level === "Giỏi"

            ).length,

        good:
            subjectResults.filter(

                item =>
                    item.level === "Khá"

            ).length,

        average:
            subjectResults.filter(

                item =>
                    item.level === "Trung bình"

            ).length,

        failed:
            subjectResults.filter(

                item =>
                    Number(item.score || 0) < 6.5

            ).length

    };

};


// ==========================================================
// THỐNG KÊ THEO SINH VIÊN
// ==========================================================

export const statisticByStudent = async (
    studentId
) => {

    const results =
        await getResults();


    const studentResults =
        results.filter(

            item =>
                item.studentId === studentId

        );


    if (studentResults.length === 0) {

        return {

            total: 0,

            averageScore: 0,

            highestScore: 0,

            lowestScore: 0,

            level: "Trung bình",

            results: []

        };

    }


    const scores =
        studentResults.map(

            item =>
                Number(item.score || 0)

        );


    const totalScore =
        scores.reduce(

            (sum, score) =>
                sum + score,

            0

        );


    const average =
        Number(

            (
                totalScore /
                scores.length

            ).toFixed(2)

        );


    return {

        total:
            studentResults.length,

        averageScore:
            average,

        highestScore:
            Math.max(...scores),

        lowestScore:
            Math.min(...scores),

        level:
            average >= 8
                ? "Giỏi"
                : average >= 6.5
                    ? "Khá"
                    : "Trung bình",

        results:
            studentResults

    };

};


// ==========================================================
// THỐNG KÊ THEO GIẢNG VIÊN
// ==========================================================

export const statisticByTeacher = async (
    teacherId
) => {

    const results =
        await getResults();


    const teacherResults =
        results.filter(

            item =>
                item.teacherId === teacherId

        );


    if (teacherResults.length === 0) {

        return {

            total: 0,

            averageScore: 0,

            excellent: 0,

            good: 0,

            average: 0

        };

    }


    const totalScore =
        teacherResults.reduce(

            (sum, item) =>

                sum +
                Number(item.score || 0),

            0

        );


    return {

        total:
            teacherResults.length,

        averageScore:
            Number(

                (
                    totalScore /
                    teacherResults.length

                ).toFixed(2)

            ),

        excellent:
            teacherResults.filter(

                item =>
                    item.level === "Giỏi"

            ).length,

        good:
            teacherResults.filter(

                item =>
                    item.level === "Khá"

            ).length,

        average:
            teacherResults.filter(

                item =>
                    item.level === "Trung bình"

            ).length

    };

};


// ==========================================================
// THỐNG KÊ THEO LỚP
// ==========================================================

export const statisticByClass = async (
    classId
) => {

    const results =
        await getResults();


    const classResults =
        results.filter(

            item =>
                item.classId === classId

        );


    if (classResults.length === 0) {

        return {

            total: 0,

            averageScore: 0,

            excellent: 0,

            good: 0,

            average: 0

        };

    }


    const totalScore =
        classResults.reduce(

            (sum, item) =>

                sum +
                Number(item.score || 0),

            0

        );


    return {

        total:
            classResults.length,

        averageScore:
            Number(

                (
                    totalScore /
                    classResults.length

                ).toFixed(2)

            ),

        excellent:
            classResults.filter(

                item =>
                    item.level === "Giỏi"

            ).length,

        good:
            classResults.filter(

                item =>
                    item.level === "Khá"

            ).length,

        average:
            classResults.filter(

                item =>
                    item.level === "Trung bình"

            ).length

    };

};


// ==========================================================
// SỐ SINH VIÊN ĐÃ CÓ KẾT QUẢ
// ==========================================================

export const totalStudentsWithResults = async () => {

    const results =
        await getResults();


    return new Set(

        results.map(
            item => item.studentId
        )

    ).size;

};


// ==========================================================
// SỐ MÔN ĐÃ CÓ KẾT QUẢ
// ==========================================================

export const totalSubjectsWithResults = async () => {

    const results =
        await getResults();


    return new Set(

        results.map(
            item => item.subjectId
        )

    ).size;

};


// ==========================================================
// DASHBOARD SUPER ADMIN
// ==========================================================

export const dashboardData = async () => {

    const [

        totalStudent,

        totalTeacher,

        totalAdmin,

        totalSubject,

        totalExam,

        avgScore,

        excellent,

        good,

        average,

        failed,

        passed,

        pass,

        fail

    ] = await Promise.all([

        totalStudents(),

        totalTeachers(),

        totalAdmins(),

        totalSubjects(),

        totalExams(),

        averageScore(),

        excellentStudents(),

        goodStudents(),

        averageStudents(),

        failedStudents(),

        passedStudents(),

        passRate(),

        failRate()

    ]);


    return {

        totalStudent,

        totalTeacher,

        totalAdmin,

        totalSubject,

        totalExam,

        averageScore: avgScore,

        excellent,

        good,

        average,

        failed,

        passed,

        passRate: pass,

        failRate: fail

    };

};


// ==========================================================
// XÓA / RESET THỐNG KÊ
// ==========================================================
//
// Không cần xóa riêng statistics.
// Thống kê được tính trực tiếp từ dữ liệu hiện tại.
// ==========================================================

export const clearStatistics = async () => {

    return true;

};