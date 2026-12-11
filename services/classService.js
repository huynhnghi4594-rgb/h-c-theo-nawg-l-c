import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";

const CLASSES_KEY = "@DOAN2_CLASSES";

const normalizeText = (value) => {
    return String(value || "").trim().toLowerCase();
};

const createId = () => {
    return `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
};

const normalizeClass = (item = {}) => {
    return {
        id: item.id || createId(),
        classCode: String(item.classCode || "").trim(),
        className: String(item.className || "").trim(),
        facultyId: item.facultyId || "",
        faculty: item.faculty || item.facultyName || "",
        facultyName: item.facultyName || item.faculty || "",
        majorId: item.majorId || "",
        major: item.major || item.majorName || "",
        majorName: item.majorName || item.major || "",
        teacherId: item.teacherId || "",
        teacherCode: item.teacherCode || "",
        teacherUserId: item.teacherUserId || "",
        teacherName: item.teacherName || "",
        description: item.description || "",
        studentIds: Array.isArray(item.studentIds) ? item.studentIds : [],
        totalStudent: Array.isArray(item.studentIds)
            ? item.studentIds.length
            : Number(item.totalStudent || 0),
        status: item.status || "active",
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: item.updatedAt || new Date().toISOString(),
    };
};

export const getClasses = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/classes");
            return Array.isArray(res?.data) ? res.data.map(normalizeClass) : [];
        } catch (error) {
            console.log("API GET CLASSES ERROR:", error);
            return [];
        }
    }

    try {
        const data = await AsyncStorage.getItem(CLASSES_KEY);
        if (!data) return [];
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) return [];
        return parsed.map(normalizeClass);
    } catch (error) {
        console.log("GET CLASSES ERROR:", error);
        return [];
    }
};

export const saveClasses = async (classes) => {
    try {
        const normalized = Array.isArray(classes) ? classes.map(normalizeClass) : [];
        await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(normalized));
        return true;
    } catch (error) {
        console.log("SAVE CLASSES ERROR:", error);
        return false;
    }
};

export const getClassById = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/classes/${encodeURIComponent(id)}`);
            return res?.data ? normalizeClass(res.data) : null;
        } catch (error) {
            console.log("API GET CLASS BY ID ERROR:", error);
            return null;
        }
    }

    const classes = await getClasses();
    return classes.find(item => String(item.id) === String(id)) || null;
};

export const getClassByCode = async (classCode) => {
    const classes = await getClasses();
    const code = normalizeText(classCode);
    return classes.find(item => normalizeText(item.classCode) === code) || null;
};

export const isClassCodeExist = async (classCode, excludeId = null) => {
    const classes = await getClasses();
    const code = normalizeText(classCode);
    return classes.some((item) => {
        if (excludeId && String(item.id) === String(excludeId)) return false;
        return normalizeText(item.classCode) === code;
    });
};

export const isClassNameExist = async (className, excludeId = null) => {
    const classes = await getClasses();
    const name = normalizeText(className);
    return classes.some((item) => {
        if (excludeId && String(item.id) === String(excludeId)) return false;
        return normalizeText(item.className) === name;
    });
};

export const addClass = async (classData) => {
    const classCode = String(classData?.classCode || "").trim();
    const className = String(classData?.className || "").trim();

    if (!classCode) throw new Error("Mã lớp không được để trống");
    if (!className) throw new Error("Tên lớp không được để trống");

    if (isApiConfigured()) {
        const res = await apiRequest("/api/classes", {
            method: "POST",
            body: {
                ...classData,
                classCode,
                className,
            },
        });
        return normalizeClass(res?.data || {});
    }

    const classes = await getClasses();
    const codeExist = classes.some(
        item => normalizeText(item.classCode) === normalizeText(classCode)
    );
    if (codeExist) throw new Error("Mã lớp đã tồn tại");

    const newClass = normalizeClass({
        ...classData,
        id: createId(),
        classCode,
        className,
        studentIds: Array.isArray(classData?.studentIds) ? classData.studentIds : [],
        totalStudent: 0,
        status: classData?.status || "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    });

    classes.push(newClass);
    const saved = await saveClasses(classes);
    if (!saved) throw new Error("Không thể lưu lớp");
    return newClass;
};

export const updateClass = async (id, updateData) => {
    if (isApiConfigured()) {
        const res = await apiRequest(`/api/classes/${encodeURIComponent(id)}`, {
            method: "PUT",
            body: updateData,
        });
        return normalizeClass(res?.data || {});
    }

    const classes = await getClasses();
    const index = classes.findIndex(item => String(item.id) === String(id));
    if (index === -1) throw new Error("Không tìm thấy lớp");

    const currentClass = classes[index];
    const updatedClass = normalizeClass({
        ...currentClass,
        ...updateData,
        id: currentClass.id,
        createdAt: currentClass.createdAt,
        updatedAt: new Date().toISOString(),
    });

    classes[index] = updatedClass;
    await saveClasses(classes);
    return updatedClass;
};

export const deleteClass = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/classes/${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            return true;
        } catch (error) {
            console.log("API DELETE CLASS ERROR:", error);
            return false;
        }
    }

    try {
        const classes = await getClasses();
        const newClasses = classes.filter(item => String(item.id) !== String(id));
        await saveClasses(newClasses);
        return true;
    } catch (error) {
        console.log("DELETE CLASS ERROR:", error);
        return false;
    }
};

export const getClassesByFaculty = async (facultyId) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/classes?facultyId=${encodeURIComponent(facultyId)}`);
            return Array.isArray(res?.data) ? res.data.map(normalizeClass) : [];
        } catch (error) {
            console.log("API GET CLASSES BY FACULTY ERROR:", error);
            return [];
        }
    }

    const classes = await getClasses();
    return classes.filter(item => String(item.facultyId) === String(facultyId));
};

export const getClassesByMajor = async (majorId) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/classes?majorId=${encodeURIComponent(majorId)}`);
            return Array.isArray(res?.data) ? res.data.map(normalizeClass) : [];
        } catch (error) {
            console.log("API GET CLASSES BY MAJOR ERROR:", error);
            return [];
        }
    }

    const classes = await getClasses();
    return classes.filter(item => String(item.majorId) === String(majorId));
};

export const getClassesByTeacher = async (teacherId) => {
    const classes = await getClasses();
    const id = normalizeText(teacherId);
    return classes.filter(item =>
        normalizeText(item.teacherId) === id ||
        normalizeText(item.teacherCode) === id ||
        normalizeText(item.teacherUserId) === id
    );
};

export const getClassesByTeacherUser = async (user) => {
    const classes = await getClasses();
    const teacherIds = [
        user?.id,
        user?.userId,
        user?.code,
        user?.teacherCode,
        user?.username,
    ]
        .filter(Boolean)
        .map(normalizeText);

    return classes.filter((item) => {
        const classTeacherIds = [
            item?.teacherId,
            item?.teacherCode,
            item?.teacherUserId,
        ]
            .filter(Boolean)
            .map(normalizeText);

        return classTeacherIds.some(id => teacherIds.includes(id));
    });
};

export const searchClasses = async (keyword) => {
    if (isApiConfigured()) {
        try {
            const key = String(keyword || "").trim();
            const qs = key ? `?search=${encodeURIComponent(key)}` : "";
            const res = await apiRequest(`/api/classes${qs}`);
            return Array.isArray(res?.data) ? res.data.map(normalizeClass) : [];
        } catch (error) {
            console.log("API SEARCH CLASSES ERROR:", error);
            return [];
        }
    }

    const classes = await getClasses();
    const key = normalizeText(keyword);
    if (!key) return classes;

    return classes.filter((item) =>
        normalizeText(item.classCode).includes(key) ||
        normalizeText(item.className).includes(key) ||
        normalizeText(item.faculty).includes(key) ||
        normalizeText(item.major).includes(key)
    );
};

export const getAvailableClasses = async (facultyId, majorId) => {
    if (isApiConfigured()) {
        try {
            const params = new URLSearchParams();
            if (facultyId) params.set("facultyId", String(facultyId));
            if (majorId) params.set("majorId", String(majorId));
            const qs = params.toString() ? `?${params.toString()}` : "";
            const res = await apiRequest(`/api/classes/available${qs}`);
            return Array.isArray(res?.data) ? res.data.map(normalizeClass) : [];
        } catch (error) {
            console.log("API GET AVAILABLE CLASSES ERROR:", error);
            return [];
        }
    }

    const classes = await getClasses();
    return classes.filter((item) => {
        if (facultyId && String(item.facultyId) !== String(facultyId)) return false;
        if (majorId && String(item.majorId) !== String(majorId)) return false;
        return item.status !== "inactive";
    });
};

export const addStudentToClass = async (classId, studentId) => {
    if (isApiConfigured()) {
        const res = await apiRequest(`/api/classes/${encodeURIComponent(classId)}/students`, {
            method: "POST",
            body: { studentId },
        });
        return normalizeClass(res?.data || {});
    }

    const classes = await getClasses();
    const index = classes.findIndex(item => String(item.id) === String(classId));
    if (index === -1) throw new Error("Không tìm thấy lớp");

    const classItem = classes[index];
    const studentIds = Array.isArray(classItem.studentIds) ? [...classItem.studentIds] : [];

    if (!studentIds.some(id => String(id) === String(studentId))) {
        studentIds.push(studentId);
    }

    classes[index] = normalizeClass({
        ...classItem,
        studentIds,
        totalStudent: studentIds.length,
        updatedAt: new Date().toISOString(),
    });

    await saveClasses(classes);
    return classes[index];
};

export const removeStudentFromClass = async (classId, studentId) => {
    if (isApiConfigured()) {
        const res = await apiRequest(
            `/api/classes/${encodeURIComponent(classId)}/students/${encodeURIComponent(studentId)}`,
            { method: "DELETE" }
        );
        return res?.data ? normalizeClass(res.data) : null;
    }

    const classes = await getClasses();
    const index = classes.findIndex(item => String(item.id) === String(classId));
    if (index === -1) return null;

    const classItem = classes[index];
    const studentIds = Array.isArray(classItem.studentIds)
        ? classItem.studentIds.filter(id => String(id) !== String(studentId))
        : [];

    classes[index] = normalizeClass({
        ...classItem,
        studentIds,
        totalStudent: studentIds.length,
        updatedAt: new Date().toISOString(),
    });

    await saveClasses(classes);
    return classes[index];
};

export const countClasses = async () => {
    const classes = await getClasses();
    return classes.length;
};

export const sortClasses = async (sortBy = "className") => {
    const classes = await getClasses();
    return [...classes].sort((a, b) =>
        String(a?.[sortBy] || "").localeCompare(String(b?.[sortBy] || ""), "vi")
    );
};

export const clearClasses = async () => {
    try {
        await AsyncStorage.removeItem(CLASSES_KEY);
        return true;
    } catch (error) {
        console.log("CLEAR CLASSES ERROR:", error);
        return false;
    }
};

export const getClassOptions = async () => {
    const classes = await getClasses();
    return classes.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.classCode} - ${item.className}`,
        classCode: item.classCode,
        className: item.className,
        facultyId: item.facultyId,
        faculty: item.faculty,
        majorId: item.majorId,
        major: item.major,
        teacherId: item.teacherId,
        teacherCode: item.teacherCode,
        status: item.status,
    }));
};

export const getClassByTeacher = async (teacherId) => {
    return getClassesByTeacher(teacherId);
};

export {
    CLASSES_KEY,
    normalizeClass,
};
