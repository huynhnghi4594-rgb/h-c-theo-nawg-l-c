/**
 * ============================================================
 * assignmentService.js
 * ------------------------------------------------------------
 * QUẢN LÝ BÀI ĐƯỢC GIAO
 *
 * GIẢNG VIÊN:
 * Tạo đề
 *    ↓
 * Chọn lớp
 *    ↓
 * Chọn môn
 *    ↓
 * Đặt thời gian
 *    ↓
 * Giao bài
 *
 * SINH VIÊN:
 * Đăng nhập
 *    ↓
 * Chọn môn
 *    ↓
 * Xem bài được giao
 *    ↓
 * Làm bài
 *    ↓
 * Nộp bài
 * ============================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";


// ============================================================
// STORAGE KEY
// ============================================================

const ASSIGNMENTS_KEY = "@DOAN2_ASSIGNMENTS";
const ASSIGNMENT_PROGRESS_KEY =
    "@DOAN2_ASSIGNMENT_PROGRESS";


// ============================================================
// LẤY TOÀN BỘ BÀI GIAO
// ============================================================

export const getAssignments = async () => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/assignments");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API getAssignments error:", error);
            return [];
        }
    }

    try {

        const data =
            await AsyncStorage.getItem(
                ASSIGNMENTS_KEY
            );

        if (!data) {
            return [];
        }

        const assignments =
            JSON.parse(data);

        return Array.isArray(assignments)
            ? assignments
            : [];

    } catch (error) {

        console.log(
            "Lỗi lấy danh sách bài giao:",
            error
        );

        return [];

    }

};


// ============================================================
// LƯU TOÀN BỘ BÀI GIAO
// ============================================================

export const saveAssignments = async (
    assignments
) => {

    try {

        if (!Array.isArray(assignments)) {

            return false;

        }

        await AsyncStorage.setItem(

            ASSIGNMENTS_KEY,

            JSON.stringify(assignments)

        );

        return true;

    } catch (error) {

        console.log(
            "Lỗi lưu bài giao:",
            error
        );

        return false;

    }

};


// ============================================================
// TẠO BÀI GIAO
// ============================================================

export const createAssignment = async (
    assignment
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/assignments", {
                method: "POST",
                body: assignment
            });
            return {
                success: true,
                assignment: res?.data || null,
                data: res?.data || null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể giao bài."
            };
        }
    }

    try {

        if (!assignment) {

            return {
                success: false,
                message: "Dữ liệu bài giao không hợp lệ."
            };

        }


        // ----------------------------------------------------
        // KIỂM TRA DỮ LIỆU BẮT BUỘC
        // ----------------------------------------------------

        if (
            assignment.examId === undefined ||
            assignment.examId === null ||
            assignment.examId === ""
        ) {

            return {
                success: false,
                message: "Chưa chọn đề kiểm tra."
            };

        }


        if (
            assignment.teacherId === undefined ||
            assignment.teacherId === null ||
            assignment.teacherId === ""
        ) {

            return {
                success: false,
                message: "Chưa xác định giảng viên."
            };

        }


        const hasClassTarget =
            assignment.classId !== undefined &&
            assignment.classId !== null &&
            assignment.classId !== "";

        const hasMajorTarget =
            assignment.facultyId !== undefined &&
            assignment.facultyId !== null &&
            assignment.facultyId !== "" &&
            assignment.majorId !== undefined &&
            assignment.majorId !== null &&
            assignment.majorId !== "";

        if (!hasClassTarget && !hasMajorTarget) {

            return {
                success: false,
                message: "Chưa chọn lớp hoặc ngành."
            };

        }


        if (
            assignment.subjectId === undefined ||
            assignment.subjectId === null ||
            assignment.subjectId === ""
        ) {

            return {
                success: false,
                message: "Chưa chọn môn học."
            };

        }


        const assignments =
            await getAssignments();


        // ----------------------------------------------------
        // KHÔNG CHO GIAO TRÙNG
        // ----------------------------------------------------

        const existed =
            assignments.find(item => {
                if (
                    String(item.examId) !==
                    String(assignment.examId)
                ) {
                    return false;
                }

                if (hasMajorTarget) {
                    return (
                        String(item.facultyId) ===
                            String(assignment.facultyId) &&
                        String(item.majorId) ===
                            String(assignment.majorId)
                    );
                }

                return (
                    String(item.classId) ===
                    String(assignment.classId)
                );
            });


        if (existed) {

            return {

                success: false,

                message:
                    "Đề này đã được giao cho đối tượng đã chọn."

            };

        }


        // ----------------------------------------------------
        // TẠO ID
        // ----------------------------------------------------

        const newAssignment = {

            id:
                Date.now(),

            examId:
                assignment.examId,

            teacherId:
                assignment.teacherId,

            classId:
                hasClassTarget
                    ? assignment.classId
                    : null,

            facultyId:
                hasMajorTarget
                    ? assignment.facultyId
                    : null,

            facultyName:
                assignment.facultyName || "",

            majorId:
                hasMajorTarget
                    ? assignment.majorId
                    : null,

            majorName:
                assignment.majorName || "",

            subjectId:
                assignment.subjectId,

            title:
                assignment.title ||
                "Bài kiểm tra",

            duration:
                Number(
                    assignment.duration || 30
                ),

            startTime:
                assignment.startTime || null,

            endTime:
                assignment.endTime || null,

            status:
                "assigned",

            createdAt:
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString()

        };


        assignments.push(
            newAssignment
        );


        const saved =
            await saveAssignments(
                assignments
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu bài giao."

            };

        }


        return {

            success: true,

            assignment:
                newAssignment,

            message:
                "Giao bài thành công."

        };

    } catch (error) {

        console.log(
            "Lỗi createAssignment:",
            error
        );

        return {

            success: false,

            message:
                "Không thể giao bài."

        };

    }

};


// ============================================================
// LẤY BÀI THEO ID
// ============================================================

export const getAssignmentById = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/assignments/${id}`);
            return res?.data || null;
        } catch (error) {
            console.log("API getAssignmentById error:", error);
            return null;
        }
    }

    const assignments =
        await getAssignments();

    return (

        assignments.find(

            item =>
                String(item.id) ===
                String(id)

        ) || null

    );

};


// ============================================================
// LẤY BÀI THEO ĐỀ
// ============================================================

export const getAssignmentsByExam = async (
    examId
) => {

    const assignments =
        await getAssignments();

    return assignments.filter(

        item =>
            String(item.examId) ===
            String(examId)

    );

};


// ============================================================
// LẤY BÀI THEO GIẢNG VIÊN
// ============================================================

export const getAssignmentsByTeacher = async (
    teacherId
) => {

    const assignments =
        await getAssignments();

    return assignments.filter(

        item =>
            String(item.teacherId) ===
            String(teacherId)

    );

};


// ============================================================
// LẤY BÀI THEO LỚP
// ============================================================

export const getAssignmentsByClass = async (
    classId
) => {

    const assignments =
        await getAssignments();

    return assignments.filter(

        item =>
            String(item.classId) ===
            String(classId)

    );

};


// ============================================================
// LẤY BÀI THEO MÔN
// ============================================================

export const getAssignmentsBySubject = async (
    subjectId
) => {

    const assignments =
        await getAssignments();

    return assignments.filter(

        item =>
            String(item.subjectId) ===
            String(subjectId)

    );

};


// ============================================================
// LẤY BÀI THEO LỚP + MÔN
// ============================================================

export const getAssignmentsByClassAndSubject =
async (
    classId,
    subjectId
) => {

    const assignments =
        await getAssignments();

    return assignments.filter(

        item =>

            String(item.classId) ===
            String(classId)

            &&

            String(item.subjectId) ===
            String(subjectId)

            &&

            item.status === "assigned"

    );

};


// ============================================================
// LẤY BÀI CHO SINH VIÊN
// ============================================================

export const getAssignmentsForStudent = async (
    student
) => {

    if (!student) {
        return [];
    }

    const classId =
        student.classId ??
        student.className;

    const assignments =
        await getAssignments();


    return assignments.filter(item => {
        if (item.status !== "assigned") {
            return false;
        }

        const matchesClass =
            classId !== undefined &&
            classId !== null &&
            classId !== "" &&
            item.classId !== undefined &&
            item.classId !== null &&
            String(item.classId) === String(classId);

        const matchesMajor =
            student.majorId !== undefined &&
            student.majorId !== null &&
            student.majorId !== "" &&
            item.majorId !== undefined &&
            item.majorId !== null &&
            String(item.majorId) === String(student.majorId) &&
            (
                !item.facultyId ||
                (
                    student.facultyId &&
                    String(item.facultyId) ===
                        String(student.facultyId)
                )
            );

        return matchesClass || matchesMajor;
    });

};


// ============================================================
// LẤY BÀI CHO SINH VIÊN THEO MÔN
// ============================================================

export const getAssignmentsForStudentBySubject =
async (
    student,
    subjectId
) => {

    if (!student) {
        return [];
    }


    const assignments =
        await getAssignmentsForStudent(student);

    return assignments.filter(
        item =>
            String(item.subjectId) ===
            String(subjectId)
    );

};


export const getStudentAssignmentProgress = async (
    studentId
) => {
    if (!studentId) {
        return {};
    }

    const data = await AsyncStorage.getItem(
        ASSIGNMENT_PROGRESS_KEY
    );

    if (!data) {
        return {};
    }

    const progressEntries = JSON.parse(data);

    if (!Array.isArray(progressEntries)) {
        throw new Error(
            "Dữ liệu tiến độ bài làm không hợp lệ."
        );
    }

    return progressEntries.reduce((progress, entry) => {
        if (String(entry.studentId) === String(studentId)) {
            progress[String(entry.examId)] = entry.status;
        }

        return progress;
    }, {});
};


export const updateStudentAssignmentProgress = async (
    studentId,
    examId,
    status
) => {
    if (
        !studentId ||
        examId === undefined ||
        examId === null ||
        !["in_progress", "completed"].includes(status)
    ) {
        return {
            success: false,
            message: "Thông tin tiến độ bài làm không hợp lệ."
        };
    }

    try {
        const data = await AsyncStorage.getItem(
            ASSIGNMENT_PROGRESS_KEY
        );
        const progressEntries = data
            ? JSON.parse(data)
            : [];

        if (!Array.isArray(progressEntries)) {
            throw new Error(
                "Dữ liệu tiến độ bài làm không hợp lệ."
            );
        }

        const existingIndex = progressEntries.findIndex(
            entry =>
                String(entry.studentId) === String(studentId) &&
                String(entry.examId) === String(examId)
        );
        const entry = {
            studentId,
            examId,
            status,
            updatedAt: new Date().toISOString()
        };

        if (existingIndex >= 0) {
            progressEntries[existingIndex] = entry;
        } else {
            progressEntries.push(entry);
        }

        await AsyncStorage.setItem(
            ASSIGNMENT_PROGRESS_KEY,
            JSON.stringify(progressEntries)
        );

        return {
            success: true,
            message: "Đã cập nhật trạng thái bài làm."
        };
    } catch (error) {
        console.log(
            "UPDATE STUDENT ASSIGNMENT PROGRESS ERROR:",
            error
        );

        return {
            success: false,
            message: "Không thể lưu trạng thái bài làm."
        };
    }
};


// ============================================================
// KIỂM TRA ĐỀ ĐÃ GIAO CHO LỚP
// ============================================================

export const isAssignedToClass = async (
    examId,
    classId
) => {

    const assignments =
        await getAssignments();

    return assignments.some(

        item =>

            String(item.examId) ===
            String(examId)

            &&

            String(item.classId) ===
            String(classId)

            &&

            item.status === "assigned"

    );

};


// ============================================================
// KIỂM TRA ĐÃ ĐẾN GIỜ LÀM CHƯA
// ============================================================

export const hasAssignmentStarted = async (
    id
) => {

    const assignment =
        await getAssignmentById(id);


    if (!assignment) {
        return false;
    }


    if (!assignment.startTime) {
        return true;
    }


    const start =
        new Date(
            assignment.startTime
        );


    return new Date() >= start;

};


// ============================================================
// KIỂM TRA ĐÃ HẾT HẠN CHƯA
// ============================================================

export const isAssignmentExpired = async (
    id
) => {

    const assignment =
        await getAssignmentById(id);


    if (!assignment) {
        return true;
    }


    if (!assignment.endTime) {
        return false;
    }


    const end =
        new Date(
            assignment.endTime
        );


    return new Date() > end;

};


// ============================================================
// KIỂM TRA BÀI CÓ THỂ LÀM
// ============================================================

export const isAssignmentAvailable = async (
    id
) => {

    const assignment =
        await getAssignmentById(id);


    if (!assignment) {
        return false;
    }


    if (
        assignment.status !==
        "assigned"
    ) {

        return false;

    }


    const now =
        new Date();


    // --------------------------------------------------------
    // CHƯA TỚI GIỜ
    // --------------------------------------------------------

    if (assignment.startTime) {

        const start =
            new Date(
                assignment.startTime
            );


        if (now < start) {
            return false;
        }

    }


    // --------------------------------------------------------
    // ĐÃ HẾT HẠN
    // --------------------------------------------------------

    if (assignment.endTime) {

        const end =
            new Date(
                assignment.endTime
            );


        if (now > end) {
            return false;
        }

    }


    return true;

};


// ============================================================
// MỞ BÀI
// ============================================================

export const openAssignment = async (
    id
) => {

    try {

        const assignments =
            await getAssignments();


        const index =
            assignments.findIndex(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy bài giao."

            };

        }


        assignments[index] = {

            ...assignments[index],

            status:
                "assigned",

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveAssignments(
                assignments
            );


        return {

            success: saved,

            message:
                saved
                    ? "Đã mở bài."
                    : "Không thể mở bài."

        };

    } catch (error) {

        console.log(
            "Lỗi mở bài:",
            error
        );

        return {

            success: false,

            message:
                "Không thể mở bài."

        };

    }

};


// ============================================================
// ĐÓNG BÀI
// ============================================================

export const closeAssignment = async (
    id
) => {

    try {

        const assignments =
            await getAssignments();


        const index =
            assignments.findIndex(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy bài giao."

            };

        }


        assignments[index] = {

            ...assignments[index],

            status:
                "closed",

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveAssignments(
                assignments
            );


        return {

            success: saved,

            message:
                saved
                    ? "Đã đóng bài."
                    : "Không thể đóng bài."

        };

    } catch (error) {

        console.log(
            "Lỗi đóng bài:",
            error
        );

        return {

            success: false,

            message:
                "Không thể đóng bài."

        };

    }

};


// ============================================================
// CẬP NHẬT BÀI GIAO
// ============================================================

export const updateAssignment = async (
    id,
    data
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/assignments/${id}`, {
                method: "PUT",
                body: data
            });
            return {
                success: true,
                assignment: res?.data || null,
                data: res?.data || null,
                message: "Cập nhật thành công."
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể cập nhật bài giao."
            };
        }
    }

    try {

        const assignments =
            await getAssignments();


        const index =
            assignments.findIndex(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy bài giao."

            };

        }


        assignments[index] = {

            ...assignments[index],

            ...data,

            id:
                assignments[index].id,

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveAssignments(
                assignments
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

            assignment:
                assignments[index],

            message:
                "Cập nhật thành công."

        };

    } catch (error) {

        console.log(
            "Lỗi cập nhật bài giao:",
            error
        );

        return {

            success: false,

            message:
                "Không thể cập nhật bài giao."

        };

    }

};


// ============================================================
// XÓA BÀI GIAO
// ============================================================

export const deleteAssignment = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/assignments/${id}`, { method: "DELETE" });
            return {
                success: true,
                message: "Đã xóa bài giao."
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể xóa bài giao."
            };
        }
    }

    try {

        const assignments =
            await getAssignments();


        const exists =
            assignments.some(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (!exists) {

            return {

                success: false,

                message:
                    "Không tìm thấy bài giao."

            };

        }


        const newAssignments =
            assignments.filter(

                item =>
                    String(item.id) !==
                    String(id)

            );


        const saved =
            await saveAssignments(
                newAssignments
            );


        return {

            success: saved,

            message:
                saved
                    ? "Xóa bài giao thành công."
                    : "Không thể xóa bài giao."

        };

    } catch (error) {

        console.log(
            "Lỗi xóa bài giao:",
            error
        );

        return {

            success: false,

            message:
                "Không thể xóa bài giao."

        };

    }

};


// ============================================================
// ĐẾM BÀI GIAO CỦA GIẢNG VIÊN
// ============================================================

export const countAssignmentsByTeacher =
async (
    teacherId
) => {

    const list =
        await getAssignmentsByTeacher(
            teacherId
        );

    return list.length;

};


// ============================================================
// ĐẾM BÀI GIAO CỦA LỚP
// ============================================================

export const countAssignmentsByClass =
async (
    classId
) => {

    const list =
        await getAssignmentsByClass(
            classId
        );

    return list.length;

};


// ============================================================
// XÓA TOÀN BỘ BÀI GIAO
// ============================================================

export const clearAssignments = async () => {

    try {

        await AsyncStorage.removeItem(
            ASSIGNMENTS_KEY
        );

        return true;

    } catch (error) {

        console.log(
            "Lỗi xóa toàn bộ bài giao:",
            error
        );

        return false;

    }

};