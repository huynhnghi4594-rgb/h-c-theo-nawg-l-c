/**
 * ==========================================================
 * studentService.js
 * ----------------------------------------------------------
 * Quản lý sinh viên
 *
 * Dữ liệu:
 * - Sinh viên cố định: data/users.js
 * - Sinh viên đăng ký: AsyncStorage thông qua storageService
 *
 * Chức năng:
 * - CRUD
 * - Tìm kiếm
 * - Lọc theo lớp
 * - Lọc theo khoa
 * - Lọc theo học lực
 * - Thống kê
 * - Xếp hạng
 * ==========================================================
 */

import users from "../data/users";

import {
    getUsers,
    addUser,
    updateUser as updateStoredUser,
    removeUser
} from "./storageService";


// ==========================================================
// LẤY TẤT CẢ SINH VIÊN
// ==========================================================

export const getAllStudents = async () => {

    try {

        const registeredUsers =
            await getUsers();

        const fixedStudents =
            Array.isArray(users)
                ? users.filter(
                    user =>
                        user.role === "student"
                )
                : [];


        const storedStudents =
            Array.isArray(registeredUsers)
                ? registeredUsers.filter(
                    user =>
                        user.role === "student"
                )
                : [];


        // --------------------------------------------------
        // Gộp dữ liệu và tránh trùng ID
        // --------------------------------------------------

        const allStudents = [
            ...fixedStudents
        ];


        storedStudents.forEach(student => {

            const exists =
                allStudents.some(
                    item =>
                        String(item.id) ===
                        String(student.id)
                );


            if (!exists) {

                allStudents.push(student);

            }

        });


        return allStudents;

    } catch (error) {

        console.log(
            "Lỗi lấy danh sách sinh viên:",
            error
        );

        return [];

    }

};


// ==========================================================
// LẤY SINH VIÊN THEO ID
// ==========================================================

export const getStudentById = async (id) => {

    const students =
        await getAllStudents();


    return (

        students.find(

            student =>
                String(student.id) ===
                String(id)

        ) || null

    );

};


// ==========================================================
// LẤY SINH VIÊN THEO USERNAME
// ==========================================================

export const getStudentByUsername = async (
    username
) => {

    const students =
        await getAllStudents();


    return (

        students.find(

            student =>
                String(student.username)
                    .toLowerCase() ===
                String(username)
                    .toLowerCase()

        ) || null

    );

};


// ==========================================================
// LẤY SINH VIÊN THEO MÃ
// ==========================================================

export const getStudentByCode = async (
    code
) => {

    const students =
        await getAllStudents();


    return (

        students.find(

            student =>
                String(student.code)
                    .toLowerCase() ===
                String(code)
                    .toLowerCase()

        ) || null

    );

};


// ==========================================================
// THÊM SINH VIÊN
// ==========================================================

export const addStudent = async (
    student
) => {

    try {

        if (!student) {

            return {

                success: false,

                message:
                    "Thông tin sinh viên không hợp lệ."

            };

        }


        const newStudent = {

            id:
                student.id ||
                Date.now().toString(),

            role: "student",

            score:
                Number(student.score || 0),

            level:
                student.level ||
                "Trung bình",

            ...student,

            role: "student"

        };


        const result =
            await addUser(
                newStudent
            );


        return result;

    } catch (error) {

        console.log(
            "Lỗi thêm sinh viên:",
            error
        );

        return {

            success: false,

            message:
                "Không thể thêm sinh viên."

        };

    }

};


// ==========================================================
// CẬP NHẬT SINH VIÊN
// ==========================================================

export const updateStudent = async (
    id,
    newData
) => {

    try {

        const student =
            await getStudentById(id);


        if (!student) {

            return {

                success: false,

                message:
                    "Không tìm thấy sinh viên."

            };

        }


        // --------------------------------------------------
        // Sinh viên trong data/users.js
        // --------------------------------------------------

        const storedUsers =
            await getUsers();


        const storedStudent =
            storedUsers.find(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (!storedStudent) {

            return {

                success: false,

                message:
                    "Sinh viên này nằm trong dữ liệu cố định và không thể cập nhật bằng storageService."

            };

        }


        const result =
            await updateStoredUser(
                storedStudent.code,
                newData
            );


        return result;

    } catch (error) {

        console.log(
            "Lỗi cập nhật sinh viên:",
            error
        );

        return {

            success: false,

            message:
                "Không thể cập nhật sinh viên."

        };

    }

};


// ==========================================================
// XÓA SINH VIÊN
// ==========================================================

export const deleteStudent = async (
    id
) => {

    try {

        const storedUsers =
            await getUsers();


        const student =
            storedUsers.find(

                item =>
                    String(item.id) ===
                    String(id) &&
                    item.role === "student"

            );


        if (!student) {

            return {

                success: false,

                message:
                    "Không tìm thấy sinh viên hoặc sinh viên thuộc dữ liệu mặc định."

            };

        }


        if (!student.code) {

            return {

                success: false,

                message:
                    "Sinh viên không có mã tài khoản."

            };

        }


        return await removeUser(
            student.code
        );

    } catch (error) {

        console.log(
            "Lỗi xóa sinh viên:",
            error
        );

        return {

            success: false,

            message:
                "Không thể xóa sinh viên."

        };

    }

};


// ==========================================================
// TÌM KIẾM SINH VIÊN
// ==========================================================

export const searchStudent = async (
    keyword
) => {

    const students =
        await getAllStudents();


    const text =
        String(keyword || "")
            .trim()
            .toLowerCase();


    if (!text) {

        return students;

    }


    return students.filter(student => {

        const fullName =
            String(
                student.fullName || ""
            ).toLowerCase();


        const username =
            String(
                student.username || ""
            ).toLowerCase();


        const code =
            String(
                student.code || ""
            ).toLowerCase();


        const className =
            String(
                student.className || ""
            ).toLowerCase();


        return (

            fullName.includes(text) ||

            username.includes(text) ||

            code.includes(text) ||

            className.includes(text)

        );

    });

};


// ==========================================================
// LỌC THEO LỚP
// ==========================================================

export const getStudentsByClass = async (
    className
) => {

    const students =
        await getAllStudents();


    return students.filter(

        student =>
            String(student.className)
                .toLowerCase() ===
            String(className)
                .toLowerCase()

    );

};


// ==========================================================
// LỌC THEO KHOA
// ==========================================================

export const getStudentsByFaculty = async (
    faculty
) => {

    const students =
        await getAllStudents();


    return students.filter(

        student =>
            String(student.faculty)
                .toLowerCase() ===
            String(faculty)
                .toLowerCase()

    );

};


// ==========================================================
// CẬP NHẬT ĐIỂM
// ==========================================================

export const updateStudentScore = async (
    id,
    score,
    level
) => {

    const student =
        await getStudentById(id);


    if (!student) {

        return {

            success: false,

            message:
                "Không tìm thấy sinh viên."

        };

    }


    let studentLevel =
        level;


    if (!studentLevel) {

        const numericScore =
            Number(score || 0);


        if (numericScore >= 8) {

            studentLevel = "Giỏi";

        } else if (
            numericScore >= 6.5
        ) {

            studentLevel = "Khá";

        } else {

            studentLevel = "Trung bình";

        }

    }


    return await updateStudent(
        id,
        {
            score:
                Number(score || 0),

            level:
                studentLevel
        }
    );

};


// ==========================================================
// CẬP NHẬT HỌC LỰC
// ==========================================================

export const updateStudentLevel = async (
    id,
    level
) => {

    return await updateStudent(
        id,
        {
            level
        }
    );

};


// ==========================================================
// LẤY SINH VIÊN THEO HỌC LỰC
// ==========================================================

export const getStudentsByLevel = async (
    level
) => {

    const students =
        await getAllStudents();


    return students.filter(

        student =>
            student.level === level

    );

};


// ==========================================================
// ĐẾM SINH VIÊN
// ==========================================================

export const countStudents = async () => {

    const students =
        await getAllStudents();

    return students.length;

};


// ==========================================================
// ĐẾM SINH VIÊN GIỎI
// ==========================================================

export const countExcellentStudents = async () => {

    const students =
        await getStudentsByLevel(
            "Giỏi"
        );

    return students.length;

};


// ==========================================================
// ĐẾM SINH VIÊN KHÁ
// ==========================================================

export const countGoodStudents = async () => {

    const students =
        await getStudentsByLevel(
            "Khá"
        );

    return students.length;

};


// ==========================================================
// ĐẾM SINH VIÊN TRUNG BÌNH
// ==========================================================

export const countAverageStudents = async () => {

    const students =
        await getStudentsByLevel(
            "Trung bình"
        );

    return students.length;

};


// ==========================================================
// ĐIỂM TRUNG BÌNH SINH VIÊN
// ==========================================================

export const getAverageStudentScore = async () => {

    const students =
        await getAllStudents();


    if (students.length === 0) {

        return 0;

    }


    const total =
        students.reduce(

            (sum, student) =>

                sum +
                Number(
                    student.score || 0
                ),

            0

        );


    return Number(

        (
            total /
            students.length

        ).toFixed(2)

    );

};


// ==========================================================
// RESET ĐIỂM
// ==========================================================

export const resetStudentScore = async (
    id
) => {

    return await updateStudent(
        id,
        {
            score: 0,
            level: "Trung bình"
        }
    );

};


// ==========================================================
// KIỂM TRA SINH VIÊN TỒN TẠI
// ==========================================================

export const isStudentExist = async (
    id
) => {

    const student =
        await getStudentById(id);

    return student !== null;

};


// ==========================================================
// LẤY SINH VIÊN THEO KHOẢNG ĐIỂM
// ==========================================================

export const getStudentsByScore = async (
    min,
    max
) => {

    const students =
        await getAllStudents();


    return students.filter(

        student => {

            const score =
                Number(
                    student.score || 0
                );

            return (
                score >= min &&
                score <= max
            );

        }

    );

};


// ==========================================================
// SINH VIÊN ĐIỂM CAO NHẤT
// ==========================================================

export const getHighestScoreStudent = async () => {

    const students =
        await getAllStudents();


    if (students.length === 0) {

        return null;

    }


    return students.reduce(

        (best, current) =>

            Number(current.score || 0) >
            Number(best.score || 0)

                ? current
                : best

    );

};


// ==========================================================
// SINH VIÊN ĐIỂM THẤP NHẤT
// ==========================================================

export const getLowestScoreStudent = async () => {

    const students =
        await getAllStudents();


    if (students.length === 0) {

        return null;

    }


    return students.reduce(

        (worst, current) =>

            Number(current.score || 0) <
            Number(worst.score || 0)

                ? current
                : worst

    );

};


// ==========================================================
// TOP SINH VIÊN
// ==========================================================

export const getTopStudents = async (
    amount = 5
) => {

    const students =
        await getAllStudents();


    return [...students]

        .sort(

            (a, b) =>

                Number(b.score || 0) -
                Number(a.score || 0)

        )

        .slice(0, amount);

};


// ==========================================================
// XẾP HẠNG SINH VIÊN
// ==========================================================

export const getStudentRank = async (
    studentId
) => {

    const students =
        await getAllStudents();


    const ranking =
        [...students].sort(

            (a, b) =>

                Number(b.score || 0) -
                Number(a.score || 0)

        );


    const index =
        ranking.findIndex(

            student =>
                String(student.id) ===
                String(studentId)

        );


    return index === -1
        ? 0
        : index + 1;

};


// ==========================================================
// SẮP XẾP THEO ĐIỂM
// ==========================================================

export const sortStudentByScore = async () => {

    const students =
        await getAllStudents();


    return [...students].sort(

        (a, b) =>

            Number(b.score || 0) -
            Number(a.score || 0)

    );

};


// ==========================================================
// SẮP XẾP THEO TÊN
// ==========================================================

export const sortStudentByName = async () => {

    const students =
        await getAllStudents();


    return [...students].sort(

        (a, b) =>

            String(a.fullName || "")
                .localeCompare(
                    String(
                        b.fullName || ""
                    )
                )

    );

};


// ==========================================================
// SẮP XẾP THEO LỚP
// ==========================================================

export const sortStudentByClass = async () => {

    const students =
        await getAllStudents();


    return [...students].sort(

        (a, b) =>

            String(a.className || "")
                .localeCompare(
                    String(
                        b.className || ""
                    )
                )

    );

};