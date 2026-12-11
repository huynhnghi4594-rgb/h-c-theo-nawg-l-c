/**
 * ============================================================
 * accountService.js
 * ------------------------------------------------------------
 * Quản lý tài khoản
 *
 * Chức năng:
 * - Lấy danh sách tài khoản
 * - Tìm kiếm tài khoản
 * - Lọc theo quyền
 * - Thêm tài khoản
 * - Sửa tài khoản
 * - Xóa tài khoản
 * - Khóa / mở khóa
 * - Đổi mật khẩu
 *
 * Quy tắc:
 * - Super Admin mẫu lấy từ data/users.js
 * - Student / Teacher đăng ký lưu AsyncStorage
 * - Không cho sửa / xóa / khóa Super Admin
 * ============================================================
 */

import users from "../data/users";

import {
    getUsers,
    saveUsers
} from "./storageService";


// ============================================================
// HỖ TRỢ
// ============================================================

const normalizeId = (id) => {

    if (
        id === null ||
        id === undefined
    ) {
        return null;
    }

    return String(id);

};


const isSuperAdmin = (account) => {

    return (
        account?.role === "superadmin"
    );

};


// ============================================================
// LẤY TẤT CẢ TÀI KHOẢN
// ============================================================

export const getAccounts = async () => {

    try {

        const registeredUsers =
            await getUsers();

        const localUsers =
            Array.isArray(registeredUsers)
                ? registeredUsers
                : [];


        /*
         * Gộp:
         * - users.js
         * - tài khoản đăng ký
         *
         * Nếu trùng username thì ưu tiên
         * tài khoản trong AsyncStorage.
         */

        const map =
            new Map();


        // ---------------------------------------------
        // Tài khoản mẫu
        // ---------------------------------------------

        users.forEach(account => {

            if (account?.username) {

                map.set(
                    String(
                        account.username
                    ).toLowerCase(),
                    account
                );

            }

        });


        // ---------------------------------------------
        // Tài khoản lưu AsyncStorage
        // ---------------------------------------------

        localUsers.forEach(account => {

            if (account?.username) {

                map.set(
                    String(
                        account.username
                    ).toLowerCase(),
                    account
                );

            }

        });


        return Array.from(
            map.values()
        );

    } catch (error) {

        console.log(
            "Lỗi lấy danh sách tài khoản:",
            error
        );

        return Array.isArray(users)
            ? [...users]
            : [];

    }

};


// ============================================================
// LẤY TÀI KHOẢN THEO ID
// ============================================================

export const getAccountById = async (
    id
) => {

    const accounts =
        await getAccounts();

    const targetId =
        normalizeId(id);


    return (
        accounts.find(
            account =>
                normalizeId(
                    account.id
                ) === targetId
        ) || null
    );

};


// ============================================================
// LẤY TÀI KHOẢN THEO USERNAME
// ============================================================

export const getAccountByUsername = async (
    username
) => {

    if (!username) {

        return null;

    }


    const keyword =
        String(username)
            .trim()
            .toLowerCase();


    if (!keyword) {

        return null;

    }


    const accounts =
        await getAccounts();


    return (
        accounts.find(
            account =>
                String(
                    account?.username || ""
                )
                    .trim()
                    .toLowerCase() ===
                keyword
        ) || null
    );

};


// ============================================================
// KIỂM TRA USERNAME ĐÃ TỒN TẠI
// ============================================================

export const isUsernameExist = async (
    username,
    ignoreId = null
) => {

    if (!username) {

        return false;

    }


    const keyword =
        String(username)
            .trim()
            .toLowerCase();


    const accounts =
        await getAccounts();


    const ignore =
        ignoreId !== null &&
        ignoreId !== undefined
            ? normalizeId(ignoreId)
            : null;


    return accounts.some(account => {

        const sameUsername =
            String(
                account?.username || ""
            )
                .trim()
                .toLowerCase() ===
            keyword;


        const sameId =
            ignore !== null &&
            normalizeId(
                account?.id
            ) === ignore;


        return (
            sameUsername &&
            !sameId
        );

    });

};


// ============================================================
// THÊM TÀI KHOẢN
// ============================================================

export const addAccount = async (
    account
) => {

    try {

        if (!account) {

            return null;

        }


        // Không cho tạo Super Admin

        if (
            account.role ===
            "superadmin"
        ) {

            console.log(
                "Không thể tạo Super Admin."
            );

            return null;

        }


        if (!account.username) {

            return null;

        }


        // Kiểm tra username

        const exists =
            await isUsernameExist(
                account.username
            );


        if (exists) {

            console.log(
                "Username đã tồn tại."
            );

            return null;

        }


        const registeredUsers =
            await getUsers();


        const list =
            Array.isArray(
                registeredUsers
            )
                ? registeredUsers
                : [];


        const newAccount = {

            id: Date.now(),

            ...account,

            status:
                account.status ||
                "active",

            createdAt:
                account.createdAt ||
                new Date().toISOString()

        };


        list.push(
            newAccount
        );


        const saved =
            await saveUsers(
                list
            );


        if (!saved) {

            return null;

        }


        return newAccount;

    } catch (error) {

        console.log(
            "Lỗi thêm tài khoản:",
            error
        );

        return null;

    }

};


// ============================================================
// CẬP NHẬT TÀI KHOẢN
// ============================================================

export const updateAccount = async (
    id,
    data
) => {

    try {

        if (!data) {

            return null;

        }


        const account =
            await getAccountById(id);


        if (!account) {

            return null;

        }


        // Không cho sửa Super Admin

        if (
            isSuperAdmin(account)
        ) {

            return null;

        }


        // Nếu thay username
        // thì kiểm tra trùng

        if (
            data.username &&
            data.username !==
                account.username
        ) {

            const exists =
                await isUsernameExist(
                    data.username,
                    id
                );


            if (exists) {

                console.log(
                    "Username đã tồn tại."
                );

                return null;

            }

        }


        const registeredUsers =
            await getUsers();


        const list =
            Array.isArray(
                registeredUsers
            )
                ? registeredUsers
                : [];


        const index =
            list.findIndex(
                item =>
                    normalizeId(
                        item.id
                    ) ===
                    normalizeId(id)
            );


        /*
         * Nếu tài khoản chưa nằm trong
         * AsyncStorage nhưng không phải
         * Super Admin, thêm bản sao vào.
         */

        if (index === -1) {

            const newAccount = {

                ...account,

                ...data,

                id: account.id

            };


            list.push(
                newAccount
            );


            const saved =
                await saveUsers(
                    list
                );


            if (!saved) {

                return null;

            }


            return newAccount;

        }


        // Cập nhật

        list[index] = {

            ...list[index],

            ...data,

            id:
                list[index].id

        };


        const saved =
            await saveUsers(
                list
            );


        if (!saved) {

            return null;

        }


        return list[index];

    } catch (error) {

        console.log(
            "Lỗi cập nhật tài khoản:",
            error
        );

        return null;

    }

};


// ============================================================
// XÓA TÀI KHOẢN
// ============================================================

export const deleteAccount = async (
    id
) => {

    try {

        const account =
            await getAccountById(id);


        if (!account) {

            return false;

        }


        // Không cho xóa Super Admin

        if (
            isSuperAdmin(account)
        ) {

            return false;

        }


        const registeredUsers =
            await getUsers();


        const list =
            Array.isArray(
                registeredUsers
            )
                ? registeredUsers
                : [];


        const newUsers =
            list.filter(
                item =>
                    normalizeId(
                        item.id
                    ) !==
                    normalizeId(id)
            );


        // Không có gì để xóa

        if (
            newUsers.length ===
            list.length
        ) {

            return false;

        }


        return await saveUsers(
            newUsers
        );

    } catch (error) {

        console.log(
            "Lỗi xóa tài khoản:",
            error
        );

        return false;

    }

};


// ============================================================
// TÌM KIẾM TÀI KHOẢN
// ============================================================

export const searchAccount = async (
    keyword
) => {

    const accounts =
        await getAccounts();


    const search =
        String(
            keyword || ""
        )
            .trim()
            .toLowerCase();


    if (!search) {

        return accounts;

    }


    return accounts.filter(
        account => {

            const fullname =
                String(
                    account?.fullname ||
                    account?.fullName ||
                    account?.name ||
                    ""
                )
                    .toLowerCase();


            const username =
                String(
                    account?.username ||
                    ""
                )
                    .toLowerCase();


            const code =
                String(
                    account?.code ||
                    account?.studentCode ||
                    account?.studentId ||
                    account?.teacherCode ||
                    ""
                )
                    .toLowerCase();


            const email =
                String(
                    account?.email ||
                    ""
                )
                    .toLowerCase();


            return (

                fullname.includes(
                    search
                ) ||

                username.includes(
                    search
                ) ||

                code.includes(
                    search
                ) ||

                email.includes(
                    search
                )

            );

        }
    );

};


// ============================================================
// LỌC THEO ROLE
// ============================================================

export const getAccountByRole = async (
    role
) => {

    if (!role) {

        return [];

    }


    const accounts =
        await getAccounts();


    return accounts.filter(
        account =>
            account?.role === role
    );

};


// ============================================================
// ĐẾM TỔNG TÀI KHOẢN
// ============================================================

export const countAccount = async () => {

    const accounts =
        await getAccounts();

    return accounts.length;

};


// ============================================================
// ĐẾM STUDENT
// ============================================================

export const countStudent = async () => {

    const accounts =
        await getAccountByRole(
            "student"
        );

    return accounts.length;

};


// ============================================================
// ĐẾM TEACHER
// ============================================================

export const countTeacher = async () => {

    const accounts =
        await getAccountByRole(
            "teacher"
        );

    return accounts.length;

};


// ============================================================
// ĐẾM SUPER ADMIN
// ============================================================

export const countSuperAdmin = async () => {

    const accounts =
        await getAccountByRole(
            "superadmin"
        );

    return accounts.length;

};


// ============================================================
// ĐỔI MẬT KHẨU
// ============================================================

export const changePassword = async (
    id,
    newPassword
) => {

    if (!newPassword) {

        return false;

    }


    const password =
        String(newPassword).trim();


    if (password.length < 4) {

        return false;

    }


    const account =
        await getAccountById(id);


    if (!account) {

        return false;

    }


    // Không cho đổi mật khẩu Super Admin

    if (
        isSuperAdmin(account)
    ) {

        return false;

    }


    const result =
        await updateAccount(

            id,

            {
                password
            }

        );


    return !!result;

};


// ============================================================
// KHÓA TÀI KHOẢN
// ============================================================

export const lockAccount = async (
    id
) => {

    const account =
        await getAccountById(id);


    if (!account) {

        return false;

    }


    if (
        isSuperAdmin(account)
    ) {

        return false;

    }


    const result =
        await updateAccount(

            id,

            {
                status: "locked"
            }

        );


    return !!result;

};


// ============================================================
// MỞ KHÓA TÀI KHOẢN
// ============================================================

export const unlockAccount = async (
    id
) => {

    const account =
        await getAccountById(id);


    if (!account) {

        return false;

    }


    if (
        isSuperAdmin(account)
    ) {

        return false;

    }


    const result =
        await updateAccount(

            id,

            {
                status: "active"
            }

        );


    return !!result;

};


// ============================================================
// KIỂM TRA TÀI KHOẢN BỊ KHÓA
// ============================================================

export const isAccountLocked = async (
    id
) => {

    const account =
        await getAccountById(id);


    if (!account) {

        return false;

    }


    return (
        account.status ===
        "locked"
    );

};


// ============================================================
// LẤY TÀI KHOẢN THEO TRẠNG THÁI
// ============================================================

export const getAccountsByStatus = async (
    status
) => {

    const accounts =
        await getAccounts();


    return accounts.filter(
        account =>
            account?.status === status
    );

};