import users from "../data/users";
import { apiRequest, isApiConfigured } from "./apiClient";

export const getAllTeachers = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/accounts?role=teacher");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET TEACHERS ERROR:", error);
            return [];
        }
    }

    return users.filter(user => user.role === "teacher");
};

export const getTeacherById = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`);
            return res?.data?.role === "teacher" ? res.data : res?.data || null;
        } catch (error) {
            console.log("API GET TEACHER BY ID ERROR:", error);
            return null;
        }
    }

    return (
        users.find(
            user =>
                user.role === "teacher" &&
                String(user.id) === String(id)
        ) || null
    );
};

export const getTeacherByUsername = async (username) => {
    if (!username) return null;
    const teachers = await getAllTeachers();
    return (
        teachers.find(
            user =>
                String(user.username || "").toLowerCase().trim() ===
                String(username).toLowerCase().trim()
        ) || null
    );
};

export const getTeacherByCode = async (code) => {
    if (!code) return null;
    const teachers = await getAllTeachers();
    return (
        teachers.find(
            user =>
                String(user.code || "").toLowerCase().trim() ===
                String(code).toLowerCase().trim()
        ) || null
    );
};

export const addTeacher = async (teacher) => {
    if (!teacher) return null;

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/accounts", {
                method: "POST",
                body: { ...teacher, role: "teacher" },
            });
            return res?.data || null;
        } catch (error) {
            console.log("API ADD TEACHER ERROR:", error);
            return null;
        }
    }

    const newTeacher = {
        id: Date.now(),
        role: "teacher",
        fullName: teacher.fullName || teacher.fullname || "",
        username: teacher.username || "",
        password: teacher.password || "123456",
        code: teacher.code || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        faculty: teacher.faculty || "",
        avatar: teacher.avatar || "",
        ...teacher
    };

    if (!newTeacher.fullName && newTeacher.fullname) {
        newTeacher.fullName = newTeacher.fullname;
    }

    users.push(newTeacher);
    return newTeacher;
};

export const updateTeacher = async (id, newData) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "PUT",
                body: newData,
            });
            return res?.data || null;
        } catch (error) {
            console.log("API UPDATE TEACHER ERROR:", error);
            return null;
        }
    }

    const index = users.findIndex(
        user => user.role === "teacher" && String(user.id) === String(id)
    );

    if (index === -1) return null;

    users[index] = {
        ...users[index],
        ...newData,
        id: users[index].id,
        role: "teacher"
    };

    if (newData?.fullname && !newData?.fullName) {
        users[index].fullName = newData.fullname;
    }

    return users[index];
};

export const deleteTeacher = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            return true;
        } catch (error) {
            console.log("API DELETE TEACHER ERROR:", error);
            return false;
        }
    }

    const index = users.findIndex(
        user => user.role === "teacher" && String(user.id) === String(id)
    );

    if (index === -1) return false;
    users.splice(index, 1);
    return true;
};

export const searchTeacher = async (keyword = "") => {
    if (isApiConfigured()) {
        try {
            const key = String(keyword || "").trim();
            const qs = key ? `&search=${encodeURIComponent(key)}` : "";
            const res = await apiRequest(`/api/accounts?role=teacher${qs}`);
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API SEARCH TEACHER ERROR:", error);
            return [];
        }
    }

    const key = String(keyword).toLowerCase().trim();
    const teachers = await getAllTeachers();
    if (!key) return teachers;

    return teachers.filter(teacher => {
        const fullName = String(teacher.fullName || teacher.fullname || "").toLowerCase();
        const username = String(teacher.username || "").toLowerCase();
        const code = String(teacher.code || "").toLowerCase();
        const email = String(teacher.email || "").toLowerCase();
        const faculty = String(teacher.faculty || teacher.facultyName || "").toLowerCase();

        return (
            fullName.includes(key) ||
            username.includes(key) ||
            code.includes(key) ||
            email.includes(key) ||
            faculty.includes(key)
        );
    });
};

export const getTeachersByFaculty = async (faculty) => {
    if (!faculty) return [];
    const teachers = await getAllTeachers();
    const target = String(faculty).toLowerCase().trim();
    return teachers.filter(
        teacher =>
            String(teacher.faculty || teacher.facultyName || "").toLowerCase().trim() === target ||
            String(teacher.facultyId || "").toLowerCase().trim() === target
    );
};

export const getTeachersBySubject = async (subjectId) => {
    const teachers = await getAllTeachers();
    return teachers.filter(
        teacher =>
            Array.isArray(teacher.subjects) &&
            teacher.subjects.some(id => String(id) === String(subjectId))
    );
};

export const countTeachers = async () => {
    const teachers = await getAllTeachers();
    return teachers.length;
};

export const isTeacherExist = async (id) => {
    return (await getTeacherById(id)) !== null;
};

export const isTeacherUsernameExist = async (username) => {
    return (await getTeacherByUsername(username)) !== null;
};

export const isTeacherCodeExist = async (code) => {
    return (await getTeacherByCode(code)) !== null;
};

export const getTeacherClasses = async (teacherId) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return [];
    return Array.isArray(teacher.classes) ? teacher.classes : [];
};

export const getTeacherStudents = async (teacherId) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return [];
    return Array.isArray(teacher.students) ? teacher.students : [];
};

export const getTeacherAssignments = async (teacherId) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return [];
    return Array.isArray(teacher.assignments) ? teacher.assignments : [];
};

export const getTeacherQuestions = async (teacherId) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return [];
    return Array.isArray(teacher.questions) ? teacher.questions : [];
};

export const updateTeacherPassword = async (teacherId, newPassword) => {
    if (!newPassword) return false;
    if (isApiConfigured()) {
        return Boolean(await updateTeacher(teacherId, { password: newPassword }));
    }
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return false;
    teacher.password = newPassword;
    return true;
};

export const updateTeacherAvatar = async (teacherId, avatar) => {
    if (isApiConfigured()) {
        return Boolean(await updateTeacher(teacherId, { avatar: avatar || "" }));
    }
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return false;
    teacher.avatar = avatar || "";
    return true;
};

export const getTeacherProfile = async (teacherId) => {
    return getTeacherById(teacherId);
};

export const sortTeacherByName = async () => {
    const teachers = await getAllTeachers();
    return [...teachers].sort((a, b) => {
        const nameA = a.fullName || a.fullname || "";
        const nameB = b.fullName || b.fullname || "";
        return nameA.localeCompare(nameB, "vi");
    });
};

export const sortTeacherByFaculty = async () => {
    const teachers = await getAllTeachers();
    return [...teachers].sort((a, b) => {
        const facultyA = a.faculty || a.facultyName || "";
        const facultyB = b.faculty || b.facultyName || "";
        return facultyA.localeCompare(facultyB, "vi");
    });
};

export const getNewestTeachers = async (amount = 5) => {
    const teachers = await getAllTeachers();
    return [...teachers]
        .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
        .slice(0, amount);
};

export const countTeacherByFaculty = async (faculty) => {
    const teachers = await getTeachersByFaculty(faculty);
    return teachers.length;
};

export const resetTeacherData = async (teacherId) => {
    if (isApiConfigured()) {
        return Boolean(await updateTeacher(teacherId, { avatar: "", password: "123456" }));
    }
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return false;
    teacher.avatar = "";
    teacher.password = "123456";
    return true;
};

export const updateTeacherSubjects = async (teacherId, subjectIds) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return false;
    teacher.subjects = Array.isArray(subjectIds) ? subjectIds : [];
    return true;
};

export const updateTeacherClasses = async (teacherId, classIds) => {
    const teacher = await getTeacherById(teacherId);
    if (!teacher) return false;
    teacher.classes = Array.isArray(classIds) ? classIds : [];
    return true;
};

export const clearTeachers = () => {
    for (let i = users.length - 1; i >= 0; i--) {
        if (users[i].role === "teacher") {
            users.splice(i, 1);
        }
    }
};
