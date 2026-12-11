/**
 * ==========================================================
 * reportService.js
 * ----------------------------------------------------------
 * BÁO CÁO - THỐNG KÊ KẾT QUẢ HỌC TẬP
 *
 * Đồng bộ với adaptiveEngine.js
 *
 * Thang điểm:
 *
 * 9.0 - 10.0  -> Excellent
 * 8.0 - 8.9   -> Advanced
 * 6.5 - 7.9   -> Intermediate
 * 5.0 - 6.4   -> Basic
 * < 5.0       -> Beginner
 *
 * ==========================================================
 */

import { getResults } from "./resultService";

import {
    getLevelByScore
} from "./adaptiveEngine";


// ==========================================================
// HÀM LẤY KẾT QUẢ AN TOÀN
// ==========================================================

const getAllResults = () => {

    const results = getResults();

    return Array.isArray(results)
        ? results
        : [];

};


// ==========================================================
// CHUẨN HÓA ĐIỂM
// ==========================================================

const getScore = (item) => {

    const score = Number(
        item?.score || 0
    );

    return Number.isFinite(score)
        ? score
        : 0;

};


// ==========================================================
// XẾP LOẠI
// ==========================================================

export const getLevelFromScore = (
    score
) => {

    return getLevelByScore(score);

};


// ==========================================================
// BÁO CÁO TỔNG QUAN
// ==========================================================

export const getReport = () => {

    return {

        totalExam:
            getTotalExam(),

        totalStudents:
            getTotalStudents(),

        totalSubjects:
            getTotalSubjects(),

        totalClasses:
            getTotalClasses(),

        totalTeachers:
            getTotalTeachers(),

        excellent:
            getExcellentCount(),

        advanced:
            getAdvancedCount(),

        intermediate:
            getIntermediateCount(),

        basic:
            getBasicCount(),

        beginner:
            getBeginnerCount(),

        averageScore:
            getAverageScore(),

        highestScore:
            getHighestScore(),

        lowestScore:
            getLowestScore(),

        passRate:
            getPassRate(),

        failRate:
            getFailRate()

    };

};


// ==========================================================
// BÁO CÁO THEO MÔN
// ==========================================================

export const getReportBySubject = (
    subjectId
) => {

    const results =
        getAllResults().filter(

            item =>
                String(item.subjectId) ===
                String(subjectId)

        );


    return {

        subjectId,

        total:
            results.length,

        excellent:
            results.filter(

                item =>
                    getLevelByScore(
                        getScore(item)
                    ) === "Excellent"

            ).length,

        advanced:
            results.filter(

                item =>
                    getLevelByScore(
                        getScore(item)
                    ) === "Advanced"

            ).length,

        intermediate:
            results.filter(

                item =>
                    getLevelByScore(
                        getScore(item)
                    ) === "Intermediate"

            ).length,

        basic:
            results.filter(

                item =>
                    getLevelByScore(
                        getScore(item)
                    ) === "Basic"

            ).length,

        beginner:
            results.filter(

                item =>
                    getLevelByScore(
                        getScore(item)
                    ) === "Beginner"

            ).length,

        averageScore:
            calculateAverageScore(results),

        highestScore:
            calculateHighestScore(results),

        lowestScore:
            calculateLowestScore(results)

    };

};


// ==========================================================
// BÁO CÁO THEO SINH VIÊN
// ==========================================================

export const getReportByStudent = (
    studentId
) => {

    return getAllResults().filter(

        item =>
            String(item.studentId) ===
            String(studentId)

    );

};


// ==========================================================
// BÁO CÁO THEO LỚP
// ==========================================================

export const getReportByClass = (
    classId
) => {

    return getAllResults().filter(

        item =>

            String(
                item.classId ??
                item.className
            ) ===
            String(classId)

    );

};


// ==========================================================
// BÁO CÁO THEO GIẢNG VIÊN
// ==========================================================

export const getReportByTeacher = (
    teacherId
) => {

    return getAllResults().filter(

        item =>
            String(item.teacherId) ===
            String(teacherId)

    );

};


// ==========================================================
// TỔNG SỐ BÀI ĐÃ LÀM
// ==========================================================

export const getTotalExam = () => {

    return getAllResults().length;

};


// ==========================================================
// EXCELLENT
// ==========================================================

export const getExcellentCount = () => {

    return getAllResults().filter(

        item =>
            getLevelByScore(
                getScore(item)
            ) === "Excellent"

    ).length;

};


// ==========================================================
// ADVANCED
// ==========================================================

export const getAdvancedCount = () => {

    return getAllResults().filter(

        item =>
            getLevelByScore(
                getScore(item)
            ) === "Advanced"

    ).length;

};


// ==========================================================
// INTERMEDIATE
// ==========================================================

export const getIntermediateCount = () => {

    return getAllResults().filter(

        item =>
            getLevelByScore(
                getScore(item)
            ) === "Intermediate"

    ).length;

};


// ==========================================================
// BASIC
// ==========================================================

export const getBasicCount = () => {

    return getAllResults().filter(

        item =>
            getLevelByScore(
                getScore(item)
            ) === "Basic"

    ).length;

};


// ==========================================================
// BEGINNER
// ==========================================================

export const getBeginnerCount = () => {

    return getAllResults().filter(

        item =>
            getLevelByScore(
                getScore(item)
            ) === "Beginner"

    ).length;

};


// ==========================================================
// ĐIỂM TRUNG BÌNH
// ==========================================================

export const calculateAverageScore = (
    results
) => {

    if (
        !results ||
        results.length === 0
    ) {

        return 0;

    }


    const total =
        results.reduce(

            (sum, item) =>

                sum + getScore(item),

            0

        );


    return Number(

        (
            total /
            results.length

        ).toFixed(2)

    );

};


export const getAverageScore = () => {

    return calculateAverageScore(
        getAllResults()
    );

};


// ==========================================================
// ĐIỂM CAO NHẤT
// ==========================================================

export const calculateHighestScore = (
    results
) => {

    if (
        !results ||
        results.length === 0
    ) {

        return 0;

    }


    return Math.max(

        ...results.map(
            item => getScore(item)
        )

    );

};


export const getHighestScore = () => {

    return calculateHighestScore(
        getAllResults()
    );

};


// ==========================================================
// ĐIỂM THẤP NHẤT
// ==========================================================

export const calculateLowestScore = (
    results
) => {

    if (
        !results ||
        results.length === 0
    ) {

        return 0;

    }


    return Math.min(

        ...results.map(
            item => getScore(item)
        )

    );

};


export const getLowestScore = () => {

    return calculateLowestScore(
        getAllResults()
    );

};


// ==========================================================
// TỶ LỆ ĐẠT
//
// Basic trở lên = đạt
// Điểm >= 5
// ==========================================================

export const getPassRate = () => {

    const results =
        getAllResults();


    if (results.length === 0) {

        return 0;

    }


    const passed =
        results.filter(

            item =>
                getScore(item) >= 5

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

export const getFailRate = () => {

    const results =
        getAllResults();


    if (results.length === 0) {

        return 0;

    }


    const failed =
        results.filter(

            item =>
                getScore(item) < 5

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
// MÀU HIỂN THỊ
// ==========================================================

export const getLevelColor = (
    level
) => {

    switch (level) {

        case "Excellent":
            return "#4CAF50";

        case "Advanced":
            return "#2196F3";

        case "Intermediate":
            return "#FF9800";

        case "Basic":
            return "#FFC107";

        case "Beginner":
            return "#F44336";

        default:
            return "#9E9E9E";

    }

};


// ==========================================================
// NHẬN XÉT
// ==========================================================

export const getLevelRemark = (
    level
) => {

    switch (level) {

        case "Excellent":

            return (
                "Xuất sắc! " +
                "Có thể tiếp tục học nội dung nâng cao."
            );


        case "Advanced":

            return (
                "Năng lực tốt. " +
                "Nên luyện thêm các bài khó."
            );


        case "Intermediate":

            return (
                "Nắm được kiến thức khá tốt. " +
                "Nên tiếp tục luyện tập."
            );


        case "Basic":

            return (
                "Đã nắm kiến thức cơ bản. " +
                "Cần luyện tập thêm."
            );


        case "Beginner":

            return (
                "Cần củng cố lại kiến thức nền tảng."
            );


        default:

            return "Chưa có nhận xét.";

    }

};


// ==========================================================
// TOP SINH VIÊN
// ==========================================================

export const getTopStudents = (
    amount = 5
) => {

    return [...getAllResults()]

        .sort(

            (a, b) =>
                getScore(b) -
                getScore(a)

        )

        .slice(
            0,
            amount
        );

};


// ==========================================================
// SINH VIÊN ĐIỂM CAO NHẤT
// ==========================================================

export const getBestStudent = () => {

    const results =
        getAllResults();


    if (results.length === 0) {

        return null;

    }


    return results.reduce(

        (best, current) =>

            getScore(current) >
            getScore(best)

                ? current
                : best

    );

};


// ==========================================================
// SINH VIÊN ĐIỂM THẤP NHẤT
// ==========================================================

export const getWorstStudent = () => {

    const results =
        getAllResults();


    if (results.length === 0) {

        return null;

    }


    return results.reduce(

        (worst, current) =>

            getScore(current) <
            getScore(worst)

                ? current
                : worst

    );

};


// ==========================================================
// DASHBOARD
// ==========================================================

export const getDashboardReport = () => {

    return getReport();

};


// ==========================================================
// TỶ LỆ EXCELLENT
// ==========================================================

export const getExcellentRate = () => {

    const total =
        getTotalExam();


    if (total === 0) {

        return 0;

    }


    return Number(

        (
            getExcellentCount() /
            total *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỶ LỆ ADVANCED
// ==========================================================

export const getAdvancedRate = () => {

    const total =
        getTotalExam();


    if (total === 0) {

        return 0;

    }


    return Number(

        (
            getAdvancedCount() /
            total *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỶ LỆ INTERMEDIATE
// ==========================================================

export const getIntermediateRate = () => {

    const total =
        getTotalExam();


    if (total === 0) {

        return 0;

    }


    return Number(

        (
            getIntermediateCount() /
            total *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỶ LỆ BASIC
// ==========================================================

export const getBasicRate = () => {

    const total =
        getTotalExam();


    if (total === 0) {

        return 0;

    }


    return Number(

        (
            getBasicCount() /
            total *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỶ LỆ BEGINNER
// ==========================================================

export const getBeginnerRate = () => {

    const total =
        getTotalExam();


    if (total === 0) {

        return 0;

    }


    return Number(

        (
            getBeginnerCount() /
            total *
            100

        ).toFixed(2)

    );

};


// ==========================================================
// TỔNG SỐ SINH VIÊN
// ==========================================================

export const getTotalStudents = () => {

    return [

        ...new Set(

            getAllResults().map(

                item =>
                    item.studentId

            )

        )

    ].filter(

        item =>
            item !== undefined &&
            item !== null

    ).length;

};


// ==========================================================
// TỔNG SỐ MÔN
// ==========================================================

export const getTotalSubjects = () => {

    return [

        ...new Set(

            getAllResults().map(

                item =>
                    item.subjectId

            )

        )

    ].filter(

        item =>
            item !== undefined &&
            item !== null

    ).length;

};


// ==========================================================
// TỔNG SỐ LỚP
// ==========================================================

export const getTotalClasses = () => {

    return [

        ...new Set(

            getAllResults().map(

                item =>

                    item.classId ??
                    item.className

            )

        )

    ].filter(

        item =>
            item !== undefined &&
            item !== null

    ).length;

};


// ==========================================================
// TỔNG SỐ GIẢNG VIÊN
// ==========================================================

export const getTotalTeachers = () => {

    return [

        ...new Set(

            getAllResults().map(

                item =>
                    item.teacherId

            )

        )

    ].filter(

        item =>
            item !== undefined &&
            item !== null

    ).length;

};


// ==========================================================
// PHÂN BỐ ĐIỂM
// ==========================================================

export const getScoreDistribution = () => {

    const results =
        getAllResults();


    return {

        excellent:
            getExcellentCount(),

        advanced:
            getAdvancedCount(),

        intermediate:
            getIntermediateCount(),

        basic:
            getBasicCount(),

        beginner:
            getBeginnerCount()

    };

};


// ==========================================================
// XẾP HẠNG KẾT QUẢ
// ==========================================================

export const getStudentRanking = () => {

    return [...getAllResults()]

        .sort(

            (a, b) =>

                getScore(b) -
                getScore(a)

        )

        .map(

            (item, index) => ({

                rank:
                    index + 1,

                ...item

            })

        );

};


// ==========================================================
// XẾP HẠNG MÔN
// ==========================================================

export const getSubjectRanking = () => {

    const map = {};


    getAllResults().forEach(

        item => {

            const subjectId =
                item.subjectId;


            if (
                subjectId === undefined ||
                subjectId === null
            ) {

                return;

            }


            if (!map[subjectId]) {

                map[subjectId] = {

                    subjectId,

                    total: 0,

                    score: 0

                };

            }


            map[subjectId].total++;

            map[subjectId].score +=
                getScore(item);

        }

    );


    return Object.values(map)

        .map(item => ({

            ...item,

            averageScore:
                Number(

                    (
                        item.score /
                        item.total

                    ).toFixed(2)

                )

        }))

        .sort(

            (a, b) =>

                b.averageScore -
                a.averageScore

        );

};


// ==========================================================
// TÓM TẮT BÁO CÁO
// ==========================================================

export const getReportSummary = () => {

    return {

        dashboard:
            getDashboardReport(),

        distribution:
            getScoreDistribution(),

        topStudents:
            getTopStudents(5),

        bestStudent:
            getBestStudent(),

        worstStudent:
            getWorstStudent(),

        subjectRanking:
            getSubjectRanking()

    };

};


// ==========================================================
// XUẤT BÁO CÁO
// ==========================================================

export const exportReport = () => {

    return JSON.stringify(

        getReportSummary(),

        null,

        2

    );

};


// ==========================================================
// LÀM MỚI
// ==========================================================

export const refreshReport = () => {

    return getReportSummary();

};


// ==========================================================
// KIỂM TRA CÓ BÁO CÁO
// ==========================================================

export const hasReport = () => {

    return getAllResults().length > 0;

};


// ==========================================================
// ĐẾM SINH VIÊN ĐẠT
// ==========================================================

export const getPassedStudentCount = () => {

    return getAllResults().filter(

        item =>
            getScore(item) >= 5

    ).length;

};


// ==========================================================
// ĐẾM SINH VIÊN CHƯA ĐẠT
// ==========================================================

export const getFailedStudentCount = () => {

    return getAllResults().filter(

        item =>
            getScore(item) < 5

    ).length;

};


// ==========================================================
// XÓA BÁO CÁO
// ==========================================================
//
// Không xóa trực tiếp ở reportService.
// Dữ liệu thật nằm trong resultService.
// ==========================================================

export const clearReport = () => {

    return {

        success: false,

        message:
            "Báo cáo chỉ đọc. " +
            "Hãy xóa dữ liệu trong resultService."

    };

};