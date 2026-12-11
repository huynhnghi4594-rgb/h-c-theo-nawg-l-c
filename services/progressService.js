/**
 * ============================================================
 * progressService.js
 * ------------------------------------------------------------
 * QUẢN LÝ TIẾN ĐỘ HỌC TẬP SINH VIÊN
 *
 * Chức năng:
 * - Lưu tiến độ học tập
 * - Cập nhật sau khi làm bài
 * - Tính điểm trung bình
 * - Tính tỷ lệ hoàn thành
 * - Xác định năng lực
 * - Lấy tiến độ theo sinh viên
 * - Lấy tiến độ theo môn
 * - Xóa tiến độ
 *
 * Dữ liệu lưu bằng AsyncStorage
 * ============================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";

import {
    getLevelByScore,
    calculateAccuracy,
    determineAbility
} from "./adaptiveEngine";


/**
 * ============================================================
 * STORAGE KEY
 * ============================================================
 */

const PROGRESS_KEY = "@DOAN2_PROGRESS";


/**
 * ============================================================
 * LẤY TOÀN BỘ TIẾN ĐỘ
 * ============================================================
 */

export const getProgress = async () => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/adaptive/progress");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getProgress error:", error);
            return [];
        }
    }

    try {

        const data =
            await AsyncStorage.getItem(
                PROGRESS_KEY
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
            "Lỗi lấy tiến độ:",
            error
        );

        return [];

    }

};


/**
 * ============================================================
 * LƯU TOÀN BỘ TIẾN ĐỘ
 * ============================================================
 */

export const saveProgress = async (
    progress
) => {

    try {

        if (!Array.isArray(progress)) {

            return false;

        }


        await AsyncStorage.setItem(

            PROGRESS_KEY,

            JSON.stringify(progress)

        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi lưu tiến độ:",
            error
        );

        return false;

    }

};


/**
 * ============================================================
 * TÌM TIẾN ĐỘ
 *
 * studentId + subjectId
 * ============================================================
 */

export const getStudentProgress = async (
    studentId,
    subjectId
) => {

    const progress =
        await getProgress();


    return (

        progress.find(

            item =>

                String(item.studentId) ===
                String(studentId)

                &&

                String(item.subjectId) ===
                String(subjectId)

        ) || null

    );

};


/**
 * ============================================================
 * LẤY TOÀN BỘ TIẾN ĐỘ CỦA SINH VIÊN
 * ============================================================
 */

export const getProgressByStudent = async (
    studentId
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(
                `/api/adaptive/progress?studentId=${encodeURIComponent(String(studentId || ""))}`
            );
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getProgressByStudent error:", error);
            return [];
        }
    }

    const progress =
        await getProgress();


    return progress.filter(

        item =>

            String(item.studentId) ===
            String(studentId)

    );

};


/**
 * ============================================================
 * LẤY TIẾN ĐỘ THEO MÔN
 * ============================================================
 */

export const getProgressBySubject = async (
    subjectId
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(
                `/api/adaptive/progress?subjectId=${encodeURIComponent(String(subjectId || ""))}`
            );
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getProgressBySubject error:", error);
            return [];
        }
    }

    const progress =
        await getProgress();


    return progress.filter(

        item =>

            String(item.subjectId) ===
            String(subjectId)

    );

};


/**
 * ============================================================
 * CẬP NHẬT TIẾN ĐỘ SAU KHI LÀM BÀI
 *
 * Gọi sau khi:
 *
 * Sinh viên nộp bài
 *        ↓
 * resultService
 *        ↓
 * progressService
 *        ↓
 * adaptiveEngine
 * ============================================================
 */

export const updateStudentProgress = async ({
    studentId,
    subjectId,
    score,
    correctCount = 0,
    totalQuestion = 0
}) => {

    try {

        if (
            studentId === undefined ||
            studentId === null
        ) {

            return null;

        }


        if (
            subjectId === undefined ||
            subjectId === null
        ) {

            return null;

        }


        const progress =
            await getProgress();


        const index =
            progress.findIndex(

                item =>

                    String(item.studentId) ===
                    String(studentId)

                    &&

                    String(item.subjectId) ===
                    String(subjectId)

            );


        const currentScore =
            Number(score || 0);


        const currentCorrect =
            Number(correctCount || 0);


        const currentTotal =
            Number(totalQuestion || 0);


        /**
         * ====================================================
         * TÍNH ACCURACY CỦA LẦN LÀM HIỆN TẠI
         * ====================================================
         */

        const accuracy =
            calculateAccuracy(

                currentCorrect,

                currentTotal

            );


        /**
         * ====================================================
         * XẾP NĂNG LỰC
         * ====================================================
         */

        const level =
            getLevelByScore(
                currentScore
            );


        const ability =
            determineAbility(
                accuracy
            );


        /**
         * ====================================================
         * SINH VIÊN CHƯA CÓ TIẾN ĐỘ
         * ====================================================
         */

        if (index === -1) {

            const newProgress = {

                id: Date.now(),

                studentId,

                subjectId,

                completedExams: 1,

                averageScore:
                    Number(
                        currentScore.toFixed(2)
                    ),

                lastScore:
                    currentScore,

                lastCorrectCount:
                    currentCorrect,

                lastTotalQuestion:
                    currentTotal,

                lastAccuracy:
                    accuracy,

                level,

                ability,

                updatedAt:
                    new Date().toISOString()

            };


            progress.push(
                newProgress
            );


            const saved =
                await saveProgress(
                    progress
                );


            if (!saved) {

                return null;

            }


            return newProgress;

        }


        /**
         * ====================================================
         * SINH VIÊN ĐÃ CÓ TIẾN ĐỘ
         * ====================================================
         */

        const item =
            progress[index];


        const completedExams =
            Number(
                item.completedExams || 0
            );


        const oldAverage =
            Number(
                item.averageScore || 0
            );


        /**
         * Điểm trung bình mới
         */

        const totalScore =

            (
                oldAverage *
                completedExams
            )
            +
            currentScore;


        const newCompletedExams =
            completedExams + 1;


        const newAverageScore =
            Number(

                (
                    totalScore /
                    newCompletedExams

                ).toFixed(2)

            );


        /**
         * Cập nhật
         */

        progress[index] = {

            ...item,

            completedExams:
                newCompletedExams,

            averageScore:
                newAverageScore,

            lastScore:
                currentScore,

            lastCorrectCount:
                currentCorrect,

            lastTotalQuestion:
                currentTotal,

            lastAccuracy:
                accuracy,

            level,

            ability,

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveProgress(
                progress
            );


        if (!saved) {

            return null;

        }


        return progress[index];

    } catch (error) {

        console.log(
            "Lỗi cập nhật tiến độ:",
            error
        );

        return null;

    }

};


/**
 * ============================================================
 * CẬP NHẬT TIẾN ĐỘ CHỈ BẰNG ĐIỂM
 *
 * Dùng trong trường hợp code cũ chỉ truyền:
 *
 * studentId
 * subjectId
 * score
 *
 * ============================================================
 */

export const updateProgressByScore = async ({
    studentId,
    subjectId,
    score
}) => {

    return updateStudentProgress({

        studentId,

        subjectId,

        score,

        correctCount: 0,

        totalQuestion: 0

    });

};


/**
 * ============================================================
 * LẤY ĐIỂM TRUNG BÌNH
 * ============================================================
 */

export const getAverageScore = async (
    studentId,
    subjectId
) => {

    const progress =
        await getStudentProgress(

            studentId,

            subjectId

        );


    if (!progress) {

        return 0;

    }


    return Number(
        progress.averageScore || 0
    );

};


/**
 * ============================================================
 * LẤY ĐIỂM GẦN NHẤT
 * ============================================================
 */

export const getLastScore = async (
    studentId,
    subjectId
) => {

    const progress =
        await getStudentProgress(

            studentId,

            subjectId

        );


    if (!progress) {

        return 0;

    }


    return Number(
        progress.lastScore || 0
    );

};


/**
 * ============================================================
 * LẤY LEVEL SINH VIÊN
 * ============================================================
 */

export const getStudentLevel = async (
    studentId,
    subjectId
) => {

    const progress =
        await getStudentProgress(

            studentId,

            subjectId

        );


    if (!progress) {

        return "Beginner";

    }


    if (progress.level) {

        return progress.level;

    }


    return getLevelByScore(

        progress.averageScore || 0

    );

};


/**
 * ============================================================
 * LẤY NĂNG LỰC SINH VIÊN
 * ============================================================
 */

export const getStudentAbility = async (
    studentId,
    subjectId
) => {

    const progress =
        await getStudentProgress(

            studentId,

            subjectId

        );


    if (!progress) {

        return "Cần củng cố";

    }


    return (

        progress.ability ||
        determineAbility(
            progress.lastAccuracy || 0
        )

    );

};


/**
 * ============================================================
 * LẤY SỐ BÀI ĐÃ HOÀN THÀNH
 * ============================================================
 */

export const getCompletedExamCount = async (
    studentId,
    subjectId
) => {

    const progress =
        await getStudentProgress(

            studentId,

            subjectId

        );


    if (!progress) {

        return 0;

    }


    return Number(
        progress.completedExams || 0
    );

};


/**
 * ============================================================
 * XÓA TIẾN ĐỘ CỦA MỘT SINH VIÊN
 * ============================================================
 */

export const clearStudentProgress = async (
    studentId
) => {

    try {

        const progress =
            await getProgress();


        const newProgress =
            progress.filter(

                item =>

                    String(item.studentId) !==
                    String(studentId)

            );


        return await saveProgress(
            newProgress
        );

    } catch (error) {

        console.log(
            "Lỗi xóa tiến độ sinh viên:",
            error
        );

        return false;

    }

};


/**
 * ============================================================
 * XÓA TIẾN ĐỘ CỦA MỘT MÔN
 * ============================================================
 */

export const clearSubjectProgress = async (
    subjectId
) => {

    try {

        const progress =
            await getProgress();


        const newProgress =
            progress.filter(

                item =>

                    String(item.subjectId) !==
                    String(subjectId)

            );


        return await saveProgress(
            newProgress
        );

    } catch (error) {

        console.log(
            "Lỗi xóa tiến độ môn:",
            error
        );

        return false;

    }

};


/**
 * ============================================================
 * XÓA TOÀN BỘ TIẾN ĐỘ
 * ============================================================
 */

export const clearProgress = async () => {

    try {

        await AsyncStorage.removeItem(
            PROGRESS_KEY
        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi xóa toàn bộ tiến độ:",
            error
        );

        return false;

    }

};