/**
 * ============================================================
 * authService.js
 * ------------------------------------------------------------
 * Xử lý:
 * - Đăng nhập
 * - Đăng ký
 * - Đăng xuất
 * - Lấy người đang đăng nhập
 * - Kiểm tra đăng nhập
 * - Đổi mật khẩu
 *
 * Quy tắc:
 * - Super Admin: data/users.js
 * - Teacher + Student: AsyncStorage
 * ============================================================
 */

import defaultUsers from "../data/users";

import {
    getUsers,
    addUser,
    saveUsers,
    saveCurrentUser,
    getCurrentStoredUser,
    removeCurrentUser
} from "./storageService";

import {
    apiRequest,
    clearToken,
    getToken,
    isApiConfigured,
    setToken
} from "./apiClient";


// ============================================================
// USER HIỆN TẠI
// ============================================================

let currentUser = null;


// ============================================================
// CHUYỂN USER VỀ FORMAT THỐNG NHẤT
// ============================================================

const normalizeUser = (user) => {

    if (!user) {
        return null;
    }

    return {

        ...user,

        // Tên hiển thị
        name:
            user.name ||
            user.fullName ||
            user.fullname ||
            user.username ||
            "Người dùng",

        fullName:
            user.fullName ||
            user.fullname ||
            user.name ||
            user.username ||
            "",

        // Mã tài khoản
        code:
            user.code ||
            user.studentCode ||
            user.teacherCode ||
            user.username ||
            "",

        // Role
        role:
            user.role || "",

        // Trạng thái
        status:
            user.status || "active"

    };

};


// ============================================================
// KIỂM TRA TÀI KHOẢN CÓ BỊ KHÓA KHÔNG
// ============================================================

const isAccountLocked = (user) => {

    return (
        user?.status === "locked"
    );

};


// ============================================================
// ĐĂNG NHẬP
// ============================================================

export const login = async (
    code,
    password,
    role = null
) => {

    try {

        // ----------------------------------------------------
        // KIỂM TRA INPUT
        // ----------------------------------------------------

        if (
            !code ||
            !password
        ) {

            return {

                success: false,

                message:
                    "Vui lòng nhập đầy đủ thông tin."

            };

        }


        const loginCode =
            String(code)
                .trim()
                .toLowerCase();


        const loginPassword =
            String(password);


        // ====================================================
        // API MODE (khi EXPO_PUBLIC_API_URL được cấu hình)
        // ====================================================

        if (isApiConfigured()) {

            try {

                const response =
                    await apiRequest(
                        "/api/auth/login",
                        {
                            method: "POST",
                            body: {
                                code: String(code).trim(),
                                password: loginPassword
                            }
                        }
                    );

                const rawUser =
                    response?.user ||
                    response?.data?.user;

                const token =
                    response?.token ||
                    response?.data?.token;

                if (!rawUser) {

                    return {
                        success: false,
                        message:
                            response?.message ||
                            "Sai mã tài khoản hoặc mật khẩu."
                    };

                }

                const user =
                    normalizeUser(rawUser);

                if (isAccountLocked(user)) {

                    return {
                        success: false,
                        message:
                            "Tài khoản của bạn đang bị khóa."
                    };

                }

                if (token) {
                    await setToken(token);
                }

                await saveCurrentUser(user);

                currentUser = user;

                return {
                    success: true,
                    user,
                    token
                };

            } catch (apiError) {

                return {
                    success: false,
                    message:
                        apiError?.message ||
                        "Sai mã tài khoản, mật khẩu hoặc loại tài khoản."
                };

            }

        }


        // ====================================================
        // 1. KIỂM TRA USER MẶC ĐỊNH
        // ====================================================

        const defaultUser =
            defaultUsers.find(
                item => {

                    const itemCode =
                        String(
                            item.code ||
                            item.username ||
                            ""
                        )
                            .trim()
                            .toLowerCase();

                    return (

                        itemCode === loginCode &&

                        String(
                            item.password || ""
                        ) === loginPassword &&

                        (!role || item.role === role)

                    );

                }
            );


        if (defaultUser) {

            const user =
                normalizeUser(
                    defaultUser
                );


            if (isAccountLocked(user)) {

                return {

                    success: false,

                    message:
                        "Tài khoản đã bị khóa."

                };

            }


            currentUser = user;


            return {

                success: true,

                user

            };

        }


        // ====================================================
        // 2. KIỂM TRA USER ĐĂNG KÝ
        // ====================================================

        const users =
            await getUsers();


        const foundUser =
            users.find(
                item => {

                    const itemCode =
                        String(
                            item.code ||
                            item.username ||
                            ""
                        )
                            .trim()
                            .toLowerCase();

                    return (

                        itemCode === loginCode &&

                        String(
                            item.password || ""
                        ) === loginPassword &&

                        (!role || item.role === role)

                    );

                }
            );


        // ====================================================
        // KHÔNG TÌM THẤY
        // ====================================================

        if (!foundUser) {

            return {

                success: false,

                message:
                    "Sai mã tài khoản hoặc mật khẩu."

            };

        }


        // ====================================================
        // KIỂM TRA KHÓA
        // ====================================================

        const user =
            normalizeUser(
                foundUser
            );


        if (isAccountLocked(user)) {

            return {

                success: false,

                message:
                    "Tài khoản của bạn đang bị khóa."

            };

        }


        // ====================================================
        // ĐĂNG NHẬP THÀNH CÔNG
        // ====================================================

        currentUser = user;


        return {

            success: true,

            user

        };

    }

    catch (error) {

        console.log(
            "Lỗi đăng nhập:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi xảy ra khi đăng nhập."

        };

    }

};


// ============================================================
// ĐĂNG XUẤT
// ============================================================

export const logout = () => {

    currentUser = null;

    clearToken().catch(() => {});

    removeCurrentUser().catch(() => {});

    return true;

};


// ============================================================
// LẤY USER HIỆN TẠI
// ============================================================

export const getCurrentUser = async () => {

    if (currentUser) {
        return currentUser;
    }

    if (isApiConfigured()) {

        try {

            const token =
                await getToken();

            if (token) {

                const response =
                    await apiRequest(
                        "/api/auth/me"
                    );

                const rawUser =
                    response?.user ||
                    response?.data?.user ||
                    response;

                if (rawUser && (rawUser.id || rawUser.code || rawUser.username)) {

                    currentUser =
                        normalizeUser(rawUser);

                    await saveCurrentUser(
                        currentUser
                    );

                    return currentUser;

                }

            }

        } catch (error) {

            console.log(
                "GET /api/auth/me ERROR:",
                error
            );

        }

    }

    const storedUser =
        await getCurrentStoredUser();

    if (storedUser) {
        currentUser =
            normalizeUser(storedUser);
    }

    return currentUser;

};


// ============================================================
// KIỂM TRA ĐÃ ĐĂNG NHẬP
// ============================================================

export const isLogin = () => {

    return currentUser !== null;

};


// ============================================================
// ĐĂNG KÝ
// ============================================================

export const register = async (
    user
) => {

    try {

        if (!user) {

            return {

                success: false,

                message:
                    "Không có dữ liệu tài khoản."

            };

        }


        // ====================================================
        // TỰ ĐĂNG KÝ CHỈ CẤP QUYỀN SINH VIÊN
        // ====================================================

        if (user.role && user.role !== "student") {

            return {

                success: false,

                message:
                    "Chỉ Super Admin mới được cấp tài khoản giảng viên hoặc quản trị."

            };

        }

        const safeRole = "student";


        // ====================================================
        // CHUẨN HÓA DỮ LIỆU
        // ====================================================

        const code =
            String(
                user.code ||
                user.studentCode ||
                user.teacherCode ||
                ""
            )
                .trim();


        const password =
            String(
                user.password || ""
            );


        const fullName =
            String(
                user.fullName ||
                user.fullname ||
                user.name ||
                ""
            )
                .trim();


        if (
            !code ||
            !password ||
            !fullName
        ) {

            return {

                success: false,

                message:
                    "Vui lòng nhập đầy đủ thông tin."

            };

        }


        // ====================================================
        // API MODE
        // ====================================================

        if (isApiConfigured()) {

            try {

                const response =
                    await apiRequest(
                        "/api/auth/register",
                        {
                            method: "POST",
                            body: {
                                code,
                                username: code,
                                password,
                                fullName,
                                role: safeRole,
                                email: user.email || "",
                                facultyId: user.facultyId || null,
                                majorId: user.majorId || null,
                                faculty: user.faculty || "",
                                classId: user.classId || null,
                                className: user.className || ""
                            }
                        }
                    );

                const rawUser =
                    response?.user ||
                    response?.data?.user;

                return {
                    success: true,
                    user: normalizeUser(
                        rawUser || {
                            code,
                            username: code,
                            fullName,
                            name: fullName,
                            role: safeRole
                        }
                    ),
                    message:
                        response?.message ||
                        "Tạo tài khoản thành công."
                };

            } catch (apiError) {

                return {
                    success: false,
                    message:
                        apiError?.message ||
                        "Không thể tạo tài khoản."
                };

            }

        }


        // ====================================================
        // LẤY DANH SÁCH USER
        // ====================================================

        const users =
            await getUsers();


        // ====================================================
        // KIỂM TRA MÃ ĐÃ TỒN TẠI
        // ====================================================

        const existed =
            users.find(
                item => {

                    const itemCode =
                        String(
                            item.code ||
                            item.username ||
                            ""
                        )
                            .trim()
                            .toLowerCase();

                    return (
                        itemCode ===
                        code.toLowerCase()
                    );

                }
            );


        if (existed) {

            return {

                success: false,

                message:
                    "Mã tài khoản đã tồn tại."

            };

        }


        // ====================================================
        // TẠO USER
        // ====================================================

        const newUser = {

            id:
                Date.now(),

            code,

            username:
                code,

            password,

            role:
                user.role,

            name:
                fullName,

            fullName,

            email:
                user.email || "",

            faculty:
                user.faculty || "",

            // ------------------------------------------------
            // Sinh viên có classId
            // ------------------------------------------------

            classId:
                user.classId ||
                null,

            className:
                user.className || "",

            status:
                "active",

            createdAt:
                new Date().toISOString()

        };


        // ====================================================
        // LƯU
        // ====================================================

        const saved =
            await addUser(
                newUser
            );


        if (!saved?.success) {

            return {

                success: false,

                message:
                    saved?.message ||
                    "Không thể lưu tài khoản."

            };

        }


        return {

            success: true,

            user:
                normalizeUser(
                    newUser
                ),

            message:
                "Tạo tài khoản thành công."

        };

    }

    catch (error) {

        console.log(
            "Lỗi đăng ký:",
            error
        );

        return {

            success: false,

            message:
                "Không thể tạo tài khoản."

        };

    }

};


// ============================================================
// ĐỔI MẬT KHẨU
// ============================================================

export const changePassword = async (
    code,
    oldPassword,
    newPassword
) => {

    try {

        if (
            !code ||
            !oldPassword ||
            !newPassword
        ) {

            return {

                success: false,

                message:
                    "Vui lòng nhập đầy đủ thông tin."

            };

        }


        if (
            String(newPassword).length < 6
        ) {

            return {

                success: false,

                message:
                    "Mật khẩu mới phải có ít nhất 6 ký tự."

            };

        }


        // ====================================================
        // API MODE
        // ====================================================

        if (isApiConfigured()) {

            try {

                const response =
                    await apiRequest(
                        "/api/auth/change-password",
                        {
                            method: "POST",
                            body: {
                                code: String(code).trim(),
                                oldPassword: String(oldPassword),
                                newPassword: String(newPassword)
                            }
                        }
                    );

                return {
                    success: true,
                    message:
                        response?.message ||
                        "Đổi mật khẩu thành công."
                };

            } catch (apiError) {

                return {
                    success: false,
                    message:
                        apiError?.message ||
                        "Không thể đổi mật khẩu."
                };

            }

        }


        // ====================================================
        // KHÔNG ĐỔI MẬT KHẨU SUPER ADMIN
        // ====================================================

        const defaultUser =
            defaultUsers.find(
                item => {

                    const itemCode =
                        String(
                            item.code ||
                            item.username ||
                            ""
                        )
                            .toLowerCase();

                    return (

                        itemCode ===
                        String(code)
                            .trim()
                            .toLowerCase()

                        &&

                        item.role ===
                        "superadmin"

                    );

                }
            );


        if (defaultUser) {

            return {

                success: false,

                message:
                    "Không thể đổi mật khẩu Super Admin tại đây."

            };

        }


        // ====================================================
        // USER ĐĂNG KÝ
        // ====================================================

        const users =
            await getUsers();


        const index =
            users.findIndex(
                item => {

                    const itemCode =
                        String(
                            item.code ||
                            item.username ||
                            ""
                        )
                            .trim()
                            .toLowerCase();

                    return (

                        itemCode ===
                        String(code)
                            .trim()
                            .toLowerCase()

                        &&

                        String(
                            item.password || ""
                        ) ===
                        String(oldPassword)

                    );

                }
            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Mã tài khoản hoặc mật khẩu cũ không đúng."

            };

        }


        // ====================================================
        // CẬP NHẬT
        // ====================================================

        users[index] = {

            ...users[index],

            password:
                String(newPassword)

        };


        const saved =
            await saveUsers(
                users
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu mật khẩu mới."

            };

        }


        // Nếu đang đăng nhập user này
        if (
            currentUser &&
            String(
                currentUser.code
            ).toLowerCase() ===
            String(code)
                .trim()
                .toLowerCase()
        ) {

            currentUser = {

                ...currentUser,

                password:
                    String(newPassword)

            };

        }


        return {

            success: true,

            message:
                "Đổi mật khẩu thành công."

        };

    }

    catch (error) {

        console.log(
            "Lỗi đổi mật khẩu:",
            error
        );

        return {

            success: false,

            message:
                "Không thể đổi mật khẩu."

        };

    }

};