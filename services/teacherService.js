/**
 * ==========================================================
 * teacherService.js
 * ----------------------------------------------------------
 * Quản lý giảng viên
 *
 * Chức năng:
 * - CRUD giảng viên
 * - Tìm kiếm
 * - Lọc theo khoa
 * - Lấy hồ sơ
 * - Quản lý mật khẩu
 * - Quản lý avatar
 * - Thống kê
 * ==========================================================
 */

import users from "../data/users";


/**
 * ==========================================================
 * Lấy toàn bộ giảng viên
 * ==========================================================
 */

export const getAllTeachers = () => {

    return users.filter(
        user => user.role === "teacher"
    );

};


/**
 * ==========================================================
 * Lấy giảng viên theo ID
 * ==========================================================
 */

export const getTeacherById = (id) => {

    return users.find(
        user =>
            user.role === "teacher" &&
            Number(user.id) === Number(id)
    ) || null;

};


/**
 * ==========================================================
 * Lấy giảng viên theo Username
 * ==========================================================
 */

export const getTeacherByUsername = (username) => {

    if (!username) {
        return null;
    }

    return users.find(
        user =>
            user.role === "teacher" &&
            String(user.username || "")
                .toLowerCase()
                .trim() ===
            String(username)
                .toLowerCase()
                .trim()
    ) || null;

};


/**
 * ==========================================================
 * Lấy giảng viên theo mã
 * ==========================================================
 */

export const getTeacherByCode = (code) => {

    if (!code) {
        return null;
    }

    return users.find(
        user =>
            user.role === "teacher" &&
            String(user.code || "")
                .toLowerCase()
                .trim() ===
            String(code)
                .toLowerCase()
                .trim()
    ) || null;

};


/**
 * ==========================================================
 * Thêm giảng viên
 * ==========================================================
 */

export const addTeacher = (teacher) => {

    if (!teacher) {
        return null;
    }

    const newTeacher = {

        id: Date.now(),

        role: "teacher",

        fullName:
            teacher.fullName ||
            teacher.fullname ||
            "",

        username:
            teacher.username || "",

        password:
            teacher.password || "123456",

        code:
            teacher.code || "",

        email:
            teacher.email || "",

        phone:
            teacher.phone || "",

        faculty:
            teacher.faculty || "",

        avatar:
            teacher.avatar || "",

        ...teacher

    };

    /*
     * Chuẩn hóa fullname -> fullName
     */
    if (
        !newTeacher.fullName &&
        newTeacher.fullname
    ) {

        newTeacher.fullName =
            newTeacher.fullname;

    }

    users.push(newTeacher);

    return newTeacher;

};


/**
 * ==========================================================
 * Cập nhật giảng viên
 * ==========================================================
 */

export const updateTeacher = (
    id,
    newData
) => {

    const index = users.findIndex(
        user =>
            user.role === "teacher" &&
            Number(user.id) === Number(id)
    );

    if (index === -1) {
        return null;
    }

    users[index] = {

        ...users[index],

        ...newData,

        id: users[index].id,

        role: "teacher"

    };

    /*
     * Chuẩn hóa tên
     */
    if (
        newData.fullname &&
        !newData.fullName
    ) {

        users[index].fullName =
            newData.fullname;

    }

    return users[index];

};


/**
 * ==========================================================
 * Xóa giảng viên
 * ==========================================================
 */

export const deleteTeacher = (id) => {

    const index = users.findIndex(
        user =>
            user.role === "teacher" &&
            Number(user.id) === Number(id)
    );

    if (index === -1) {
        return false;
    }

    users.splice(index, 1);

    return true;

};


/**
 * ==========================================================
 * Tìm kiếm giảng viên
 * ==========================================================
 */

export const searchTeacher = (
    keyword = ""
) => {

    const key =
        String(keyword)
            .toLowerCase()
            .trim();

    if (!key) {
        return getAllTeachers();
    }

    return getAllTeachers().filter(
        teacher => {

            const fullName =
                String(
                    teacher.fullName ||
                    teacher.fullname ||
                    ""
                ).toLowerCase();

            const username =
                String(
                    teacher.username || ""
                ).toLowerCase();

            const code =
                String(
                    teacher.code || ""
                ).toLowerCase();

            const email =
                String(
                    teacher.email || ""
                ).toLowerCase();

            const faculty =
                String(
                    teacher.faculty || ""
                ).toLowerCase();

            return (
                fullName.includes(key) ||
                username.includes(key) ||
                code.includes(key) ||
                email.includes(key) ||
                faculty.includes(key)
            );

        }
    );

};


/**
 * ==========================================================
 * Lấy giảng viên theo khoa
 * ==========================================================
 */

export const getTeachersByFaculty = (
    faculty
) => {

    if (!faculty) {
        return [];
    }

    return getAllTeachers().filter(
        teacher =>
            String(teacher.faculty || "")
                .toLowerCase()
                .trim() ===
            String(faculty)
                .toLowerCase()
                .trim()
    );

};


/**
 * ==========================================================
 * Lấy giảng viên theo môn học
 *
 * Dùng khi users.js có:
 *
 * subjects: [1, 2, 3]
 * ==========================================================
 */

export const getTeachersBySubject = (
    subjectId
) => {

    return getAllTeachers().filter(
        teacher =>
            Array.isArray(teacher.subjects) &&
            teacher.subjects.some(
                id =>
                    Number(id) ===
                    Number(subjectId)
            )
    );

};


/**
 * ==========================================================
 * Đếm tổng số giảng viên
 * ==========================================================
 */

export const countTeachers = () => {

    return getAllTeachers().length;

};


/**
 * ==========================================================
 * Kiểm tra giảng viên tồn tại
 * ==========================================================
 */

export const isTeacherExist = (
    id
) => {

    return getTeacherById(id) !== null;

};


/**
 * ==========================================================
 * Kiểm tra username tồn tại
 * ==========================================================
 */

export const isTeacherUsernameExist = (
    username
) => {

    return getTeacherByUsername(
        username
    ) !== null;

};


/**
 * ==========================================================
 * Kiểm tra mã giảng viên tồn tại
 * ==========================================================
 */

export const isTeacherCodeExist = (
    code
) => {

    return getTeacherByCode(
        code
    ) !== null;

};


/**
 * ==========================================================
 * Lấy danh sách lớp phụ trách
 * ==========================================================
 */

export const getTeacherClasses = (
    teacherId
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return [];
    }

    return Array.isArray(teacher.classes)
        ? teacher.classes
        : [];

};


/**
 * ==========================================================
 * Lấy danh sách sinh viên phụ trách
 * ==========================================================
 */

export const getTeacherStudents = (
    teacherId
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return [];
    }

    return Array.isArray(teacher.students)
        ? teacher.students
        : [];

};


/**
 * ==========================================================
 * Lấy danh sách bài kiểm tra
 * ==========================================================
 */

export const getTeacherAssignments = (
    teacherId
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return [];
    }

    return Array.isArray(teacher.assignments)
        ? teacher.assignments
        : [];

};


/**
 * ==========================================================
 * Lấy danh sách câu hỏi
 * ==========================================================
 */

export const getTeacherQuestions = (
    teacherId
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return [];
    }

    return Array.isArray(teacher.questions)
        ? teacher.questions
        : [];

};


/**
 * ==========================================================
 * Cập nhật mật khẩu
 * ==========================================================
 */

export const updateTeacherPassword = (
    teacherId,
    newPassword
) => {

    if (!newPassword) {
        return false;
    }

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return false;
    }

    teacher.password =
        newPassword;

    return true;

};


/**
 * ==========================================================
 * Cập nhật ảnh đại diện
 * ==========================================================
 */

export const updateTeacherAvatar = (
    teacherId,
    avatar
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return false;
    }

    teacher.avatar =
        avatar || "";

    return true;

};


/**
 * ==========================================================
 * Lấy hồ sơ giảng viên
 * ==========================================================
 */

export const getTeacherProfile = (
    teacherId
) => {

    return getTeacherById(
        teacherId
    );

};


/**
 * ==========================================================
 * Sắp xếp theo tên
 * ==========================================================
 */

export const sortTeacherByName = () => {

    return [...getAllTeachers()].sort(
        (a, b) => {

            const nameA =
                a.fullName ||
                a.fullname ||
                "";

            const nameB =
                b.fullName ||
                b.fullname ||
                "";

            return nameA.localeCompare(
                nameB,
                "vi"
            );

        }
    );

};


/**
 * ==========================================================
 * Sắp xếp theo khoa
 * ==========================================================
 */

export const sortTeacherByFaculty = () => {

    return [...getAllTeachers()].sort(
        (a, b) => {

            const facultyA =
                a.faculty || "";

            const facultyB =
                b.faculty || "";

            return facultyA.localeCompare(
                facultyB,
                "vi"
            );

        }
    );

};


/**
 * ==========================================================
 * Giảng viên mới nhất
 * ==========================================================
 */

export const getNewestTeachers = (
    amount = 5
) => {

    return [...getAllTeachers()]
        .sort(
            (a, b) =>
                Number(b.id || 0) -
                Number(a.id || 0)
        )
        .slice(0, amount);

};


/**
 * ==========================================================
 * Đếm giảng viên theo khoa
 * ==========================================================
 */

export const countTeacherByFaculty = (
    faculty
) => {

    return getTeachersByFaculty(
        faculty
    ).length;

};


/**
 * ==========================================================
 * Reset dữ liệu giảng viên
 * ==========================================================
 */

export const resetTeacherData = (
    teacherId
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return false;
    }

    teacher.avatar = "";

    teacher.password = "123456";

    return true;

};


/**
 * ==========================================================
 * Cập nhật danh sách môn giảng viên phụ trách
 * ==========================================================
 */

export const updateTeacherSubjects = (
    teacherId,
    subjectIds
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return false;
    }

    teacher.subjects =
        Array.isArray(subjectIds)
            ? subjectIds
            : [];

    return true;

};


/**
 * ==========================================================
 * Cập nhật danh sách lớp phụ trách
 * ==========================================================
 */

export const updateTeacherClasses = (
    teacherId,
    classIds
) => {

    const teacher =
        getTeacherById(teacherId);

    if (!teacher) {
        return false;
    }

    teacher.classes =
        Array.isArray(classIds)
            ? classIds
            : [];

    return true;

};


/**
 * ==========================================================
 * Xóa toàn bộ giảng viên
 *
 * Lưu ý:
 * Không xóa Super Admin và Sinh viên.
 * ==========================================================
 */

export const clearTeachers = () => {

    for (let i = users.length - 1; i >= 0; i--) {

        if (users[i].role === "teacher") {

            users.splice(i, 1);

        }

    }

};