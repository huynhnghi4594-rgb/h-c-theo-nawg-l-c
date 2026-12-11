import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";

const SUBJECT_ASSIGNMENTS_KEY = "@DOAN2_SUBJECT_ASSIGNMENTS";

const normalizeIdentifier = value =>
    String(value || "").trim().toLowerCase();

export const getSubjectAssignments = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/subjects/assignments");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.error("API GET SUBJECT ASSIGNMENTS ERROR:", error);
            return [];
        }
    }

    try {
        const data = await AsyncStorage.getItem(SUBJECT_ASSIGNMENTS_KEY);
        if (!data) return [];
        const assignments = JSON.parse(data);
        return Array.isArray(assignments)
            ? assignments.filter(
                assignment => assignment && typeof assignment === "object"
            )
            : [];
    } catch (error) {
        console.error("GET SUBJECT ASSIGNMENTS ERROR:", error);
        return [];
    }
};

export const getSubjectAssignmentsForStudent = async student => {
    const identifiers = new Set(
        [student?.classId, student?.classCode, student?.className]
            .map(normalizeIdentifier)
            .filter(Boolean)
    );

    if (identifiers.size === 0) {
        return [];
    }

    const assignments = await getSubjectAssignments();

    return assignments.filter(assignment =>
        [assignment?.classId, assignment?.classCode, assignment?.className]
            .map(normalizeIdentifier)
            .some(identifier => identifiers.has(identifier))
    );
};

export const assignSubjectToClass = async ({
    subjectId,
    classItem,
    teacherId
}) => {
    const normalizedSubjectId = String(subjectId || "").trim();
    const normalizedClassId = String(classItem?.id || "").trim();

    if (!normalizedSubjectId || !normalizedClassId) {
        return {
            success: false,
            message: "Thiếu môn học hoặc lớp để phân công."
        };
    }

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/subjects/assignments", {
                method: "POST",
                body: {
                    subjectId: normalizedSubjectId,
                    classId: normalizedClassId,
                    teacherId: teacherId ? String(teacherId) : undefined,
                },
            });
            return {
                success: true,
                message: res?.message || "Đã phân công môn học cho lớp.",
                data: res?.data,
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể lưu phân công môn học.",
            };
        }
    }

    try {
        const assignments = await getSubjectAssignments();
        const alreadyAssigned = assignments.some(
            assignment =>
                String(assignment.subjectId) === normalizedSubjectId &&
                String(assignment.classId) === normalizedClassId
        );

        if (alreadyAssigned) {
            return {
                success: true,
                message: "Môn học đã được phân công cho lớp này."
            };
        }

        assignments.push({
            id: `${normalizedSubjectId}:${normalizedClassId}`,
            subjectId: normalizedSubjectId,
            classId: normalizedClassId,
            classCode: String(classItem.classCode || ""),
            className: String(classItem.className || ""),
            teacherId: String(teacherId || ""),
            createdAt: new Date().toISOString()
        });

        await AsyncStorage.setItem(
            SUBJECT_ASSIGNMENTS_KEY,
            JSON.stringify(assignments)
        );

        return {
            success: true,
            message: "Đã phân công môn học cho lớp."
        };
    } catch (error) {
        console.error("ASSIGN SUBJECT TO CLASS ERROR:", error);
        return {
            success: false,
            message: "Không thể lưu phân công môn học."
        };
    }
};

export const removeSubjectFromClass = async (subjectId, classId) => {
    const normalizedSubjectId = String(subjectId || "").trim();
    const normalizedClassId = String(classId || "").trim();

    if (!normalizedSubjectId || !normalizedClassId) {
        return {
            success: false,
            message: "Thiếu môn học hoặc lớp để hủy phân công."
        };
    }

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(
                `/api/subjects/assignments/${encodeURIComponent(normalizedSubjectId)}/${encodeURIComponent(normalizedClassId)}`,
                { method: "DELETE" }
            );
            return {
                success: true,
                message: res?.message || "Đã hủy phân công môn học cho lớp.",
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể hủy phân công môn học.",
            };
        }
    }

    try {
        const assignments = await getSubjectAssignments();
        const remainingAssignments = assignments.filter(
            assignment =>
                !(
                    String(assignment.subjectId) === normalizedSubjectId &&
                    String(assignment.classId) === normalizedClassId
                )
        );

        await AsyncStorage.setItem(
            SUBJECT_ASSIGNMENTS_KEY,
            JSON.stringify(remainingAssignments)
        );

        return {
            success: true,
            message: "Đã hủy phân công môn học cho lớp."
        };
    } catch (error) {
        console.error("REMOVE SUBJECT ASSIGNMENT ERROR:", error);
        return {
            success: false,
            message: "Không thể hủy phân công môn học."
        };
    }
};

export {
    SUBJECT_ASSIGNMENTS_KEY
};
