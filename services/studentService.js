import users from "../data/users";
import { apiRequest, isApiConfigured } from "./apiClient";
import {
    getUsers,
    addUser,
    updateUser as updateStoredUser,
    removeUser
} from "./storageService";

export const getAllStudents = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/accounts?role=student");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET STUDENTS ERROR:", error);
            return [];
        }
    }

    try {
        const registeredUsers = await getUsers();
        const fixedStudents = Array.isArray(users)
            ? users.filter(user => user.role === "student")
            : [];
        const storedStudents = Array.isArray(registeredUsers)
            ? registeredUsers.filter(user => user.role === "student")
            : [];

        const allStudents = [...fixedStudents];
        storedStudents.forEach(student => {
            const exists = allStudents.some(
                item => String(item.id) === String(student.id)
            );
            if (!exists) {
                allStudents.push(student);
            }
        });

        return allStudents;
    } catch (error) {
        console.log("Lỗi lấy danh sách sinh viên:", error);
        return [];
    }
};

export const getStudentById = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`);
            return res?.data?.role === "student" ? res.data : res?.data || null;
        } catch (error) {
            console.log("API GET STUDENT BY ID ERROR:", error);
            return null;
        }
    }

    const students = await getAllStudents();
    return students.find(student => String(student.id) === String(id)) || null;
};

export const getStudentByUsername = async (username) => {
    const students = await getAllStudents();
    return (
        students.find(
            student =>
                String(student.username || "").toLowerCase() ===
                String(username || "").toLowerCase()
        ) || null
    );
};

export const getStudentByCode = async (code) => {
    const students = await getAllStudents();
    return (
        students.find(
            student =>
                String(student.code || "").toLowerCase() ===
                String(code || "").toLowerCase()
        ) || null
    );
};

export const addStudent = async (student) => {
    if (isApiConfigured()) {
        try {
            if (!student) {
                return { success: false, message: "Thông tin sinh viên không hợp lệ." };
            }
            const res = await apiRequest("/api/accounts", {
                method: "POST",
                body: { ...student, role: "student" },
            });
            return {
                success: true,
                user: res?.data,
                message: res?.message || "Thêm sinh viên thành công.",
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể thêm sinh viên.",
            };
        }
    }

    try {
        if (!student) {
            return { success: false, message: "Thông tin sinh viên không hợp lệ." };
        }

        const newStudent = {
            id: student.id || Date.now().toString(),
            score: Number(student.score || 0),
            level: student.level || "Trung bình",
            ...student,
            role: "student"
        };

        return await addUser(newStudent);
    } catch (error) {
        console.log("Lỗi thêm sinh viên:", error);
        return { success: false, message: "Không thể thêm sinh viên." };
    }
};

export const updateStudent = async (id, newData) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "PUT",
                body: newData,
            });
            return {
                success: true,
                user: res?.data,
                message: res?.message || "Cập nhật sinh viên thành công.",
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể cập nhật sinh viên.",
            };
        }
    }

    try {
        const student = await getStudentById(id);
        if (!student) {
            return { success: false, message: "Không tìm thấy sinh viên." };
        }

        const storedUsers = await getUsers();
        const storedStudent = storedUsers.find(
            item => String(item.id) === String(id)
        );

        if (!storedStudent) {
            return {
                success: false,
                message:
                    "Sinh viên này nằm trong dữ liệu cố định và không thể cập nhật bằng storageService."
            };
        }

        return await updateStoredUser(storedStudent.code, newData);
    } catch (error) {
        console.log("Lỗi cập nhật sinh viên:", error);
        return { success: false, message: "Không thể cập nhật sinh viên." };
    }
};

export const deleteStudent = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            return {
                success: true,
                message: res?.message || "Xóa sinh viên thành công.",
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể xóa sinh viên.",
            };
        }
    }

    try {
        const storedUsers = await getUsers();
        const student = storedUsers.find(
            item => String(item.id) === String(id) && item.role === "student"
        );

        if (!student) {
            return {
                success: false,
                message: "Không tìm thấy sinh viên hoặc sinh viên thuộc dữ liệu mặc định."
            };
        }

        if (!student.code) {
            return { success: false, message: "Sinh viên không có mã tài khoản." };
        }

        return await removeUser(student.code);
    } catch (error) {
        console.log("Lỗi xóa sinh viên:", error);
        return { success: false, message: "Không thể xóa sinh viên." };
    }
};

export const searchStudent = async (keyword) => {
    if (isApiConfigured()) {
        try {
            const text = String(keyword || "").trim();
            const qs = text ? `&search=${encodeURIComponent(text)}` : "";
            const res = await apiRequest(`/api/accounts?role=student${qs}`);
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API SEARCH STUDENT ERROR:", error);
            return [];
        }
    }

    const students = await getAllStudents();
    const text = String(keyword || "").trim().toLowerCase();
    if (!text) return students;

    return students.filter(student => {
        const fullName = String(student.fullName || "").toLowerCase();
        const username = String(student.username || "").toLowerCase();
        const code = String(student.code || "").toLowerCase();
        const className = String(student.className || "").toLowerCase();

        return (
            fullName.includes(text) ||
            username.includes(text) ||
            code.includes(text) ||
            className.includes(text)
        );
    });
};

export const getStudentsByClass = async (className) => {
    const students = await getAllStudents();
    const key = String(className || "").toLowerCase();
    return students.filter(
        student =>
            String(student.className || "").toLowerCase() === key ||
            String(student.classId || "").toLowerCase() === key
    );
};

export const getStudentsByFaculty = async (faculty) => {
    const students = await getAllStudents();
    const key = String(faculty || "").toLowerCase();
    return students.filter(
        student =>
            String(student.faculty || student.facultyName || "").toLowerCase() === key ||
            String(student.facultyId || "").toLowerCase() === key
    );
};

export const updateStudentScore = async (id, score, level) => {
    const student = await getStudentById(id);
    if (!student) {
        return { success: false, message: "Không tìm thấy sinh viên." };
    }

    let studentLevel = level;
    if (!studentLevel) {
        const numericScore = Number(score || 0);
        if (numericScore >= 8) studentLevel = "Giỏi";
        else if (numericScore >= 6.5) studentLevel = "Khá";
        else studentLevel = "Trung bình";
    }

    return await updateStudent(id, {
        score: Number(score || 0),
        level: studentLevel
    });
};

export const updateStudentLevel = async (id, level) => {
    return await updateStudent(id, { level });
};

export const getStudentsByLevel = async (level) => {
    const students = await getAllStudents();
    return students.filter(student => student.level === level);
};

export const countStudents = async () => {
    const students = await getAllStudents();
    return students.length;
};

export const countExcellentStudents = async () => {
    const students = await getStudentsByLevel("Giỏi");
    return students.length;
};

export const countGoodStudents = async () => {
    const students = await getStudentsByLevel("Khá");
    return students.length;
};

export const countAverageStudents = async () => {
    const students = await getStudentsByLevel("Trung bình");
    return students.length;
};

export const getAverageStudentScore = async () => {
    const students = await getAllStudents();
    if (students.length === 0) return 0;

    const total = students.reduce(
        (sum, student) => sum + Number(student.score || 0),
        0
    );

    return Number((total / students.length).toFixed(2));
};

export const resetStudentScore = async (id) => {
    return await updateStudent(id, { score: 0, level: "Trung bình" });
};

export const isStudentExist = async (id) => {
    const student = await getStudentById(id);
    return student !== null;
};

export const getStudentsByScore = async (min, max) => {
    const students = await getAllStudents();
    return students.filter(student => {
        const score = Number(student.score || 0);
        return score >= min && score <= max;
    });
};

export const getHighestScoreStudent = async () => {
    const students = await getAllStudents();
    if (students.length === 0) return null;
    return students.reduce((best, current) =>
        Number(current.score || 0) > Number(best.score || 0) ? current : best
    );
};

export const getLowestScoreStudent = async () => {
    const students = await getAllStudents();
    if (students.length === 0) return null;
    return students.reduce((worst, current) =>
        Number(current.score || 0) < Number(worst.score || 0) ? current : worst
    );
};

export const getTopStudents = async (amount = 5) => {
    const students = await getAllStudents();
    return [...students]
        .sort((a, b) => Number(b.score || 0) - Number(a.score || 0))
        .slice(0, amount);
};

export const getStudentRank = async (studentId) => {
    const students = await getAllStudents();
    const ranking = [...students].sort(
        (a, b) => Number(b.score || 0) - Number(a.score || 0)
    );
    const index = ranking.findIndex(
        student => String(student.id) === String(studentId)
    );
    return index === -1 ? 0 : index + 1;
};

export const sortStudentByScore = async () => {
    const students = await getAllStudents();
    return [...students].sort(
        (a, b) => Number(b.score || 0) - Number(a.score || 0)
    );
};

export const sortStudentByName = async () => {
    const students = await getAllStudents();
    return [...students].sort((a, b) =>
        String(a.fullName || "").localeCompare(String(b.fullName || ""))
    );
};

export const sortStudentByClass = async () => {
    const students = await getAllStudents();
    return [...students].sort((a, b) =>
        String(a.className || "").localeCompare(String(b.className || ""))
    );
};
