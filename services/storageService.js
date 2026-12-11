import AsyncStorage from "@react-native-async-storage/async-storage";
import defaultUsers from "../data/users";

const USERS_KEY = "@adaptive_learning_users";
const CURRENT_USER_KEY = "@adaptive_learning_current_user";
const LEGACY_USERS_KEY = "users";
const LEGACY_USERS_MIGRATED_KEY =
    "@adaptive_learning_users_legacy_migrated";

// ==========================================
// SUPER ADMIN MẶC ĐỊNH
// ==========================================

const DEFAULT_SUPER_ADMIN =
    defaultUsers.find(
        user => user.role === "superadmin"
    ) || null;

const migrateLegacyUsers = async (users) => {
    const alreadyMigrated =
        await AsyncStorage.getItem(
            LEGACY_USERS_MIGRATED_KEY
        );

    if (alreadyMigrated === "true") {
        return users;
    }

    const data =
        await AsyncStorage.getItem(
            LEGACY_USERS_KEY
        );

    if (!data) {
        return users;
    }

    let legacyUsers;

    try {
        legacyUsers = JSON.parse(data);
    } catch (error) {
        console.log("LEGACY USERS JSON ERROR:", error);
        return users;
    }

    if (!Array.isArray(legacyUsers)) {
        return users;
    }

    const getIdentity = (user) =>
        String(
            user?.code ||
            user?.username ||
            user?.studentCode ||
            user?.teacherCode ||
            user?.id ||
            JSON.stringify(user)
        )
            .trim()
            .toLowerCase();

    const mergedUsers = [...users];
    const identities = new Set(
        mergedUsers.map(getIdentity)
    );

    legacyUsers.forEach(user => {
        const identity = getIdentity(user);

        if (!identities.has(identity)) {
            mergedUsers.push(user);
            identities.add(identity);
        }
    });

    await AsyncStorage.setItem(
        USERS_KEY,
        JSON.stringify(mergedUsers)
    );

    await AsyncStorage.setItem(
        LEGACY_USERS_MIGRATED_KEY,
        "true"
    );

    await AsyncStorage.removeItem(
        LEGACY_USERS_KEY
    );

    return mergedUsers;
};

// ==========================================
// LẤY DANH SÁCH USER
// ==========================================

export const getUsers = async () => {
    try {
        const data = await AsyncStorage.getItem(USERS_KEY);

        let users = [];

        if (data) {
            try {
                users = JSON.parse(data);
            } catch (parseError) {
                console.log(
                    "USERS JSON ERROR:",
                    parseError
                );
            }
        }

        // Đảm bảo users luôn là mảng
        if (!Array.isArray(users)) {
            users = [];
        }

        users = await migrateLegacyUsers(users);

        // ==========================================
        // KIỂM TRA SUPER ADMIN
        // ==========================================

        if (DEFAULT_SUPER_ADMIN) {
            users = [
                DEFAULT_SUPER_ADMIN,
                ...users.filter(
                    user =>
                        user?.role !== "superadmin"
                )
            ];
        }

        await AsyncStorage.setItem(
            USERS_KEY,
            JSON.stringify(users)
        );

        return users;

    } catch (error) {
        console.log(
            "GET USERS ERROR:",
            error
        );

        return DEFAULT_SUPER_ADMIN
            ? [DEFAULT_SUPER_ADMIN]
            : [];
    }
};

// ==========================================
// LƯU DANH SÁCH USER
// ==========================================

export const saveUsers = async (users) => {
    try {
        if (!Array.isArray(users)) {
            return false;
        }

        await AsyncStorage.setItem(
            USERS_KEY,
            JSON.stringify(users)
        );

        return true;

    } catch (error) {
        console.log(
            "SAVE USERS ERROR:",
            error
        );

        return false;
    }
};

// ==========================================
// THÊM USER
// ==========================================

export const addUser = async (newUser) => {
    try {
        // Kiểm tra dữ liệu
        if (!newUser) {
            return {
                success: false,
                message: "Dữ liệu tài khoản không hợp lệ.",
            };
        }

        // Chỉ cho đăng ký sinh viên / giảng viên
        if (
            newUser.role !== "student" &&
            newUser.role !== "teacher"
        ) {
            return {
                success: false,
                message:
                    "Chỉ được đăng ký Sinh viên hoặc Giảng viên.",
            };
        }

        const users = await getUsers();

        // ==========================================
        // KIỂM TRA USERNAME TRÙNG
        // ==========================================

        const username = String(
            newUser.username ||
            newUser.code ||
            newUser.studentCode ||
            newUser.teacherCode ||
            ""
        ).trim();

        const password = String(
            newUser.password || ""
        );

        const fullName = String(
            newUser.fullName ||
            newUser.fullname ||
            newUser.name ||
            ""
        ).trim();

        if (!username || !password || !fullName) {
            return {
                success: false,
                message:
                    "Vui lòng nhập mã tài khoản, mật khẩu và họ tên.",
            };
        }

        const usernameExists = users.some(
            user => {
                const existingUsername =
                    user?.username ||
                    user?.code ||
                    user?.studentCode ||
                    user?.teacherCode ||
                    "";

                return String(existingUsername)
                    .trim()
                    .toLowerCase() === username.toLowerCase();
            }
        );

        if (usernameExists) {
            return {
                success: false,
                message: "Mã tài khoản đã tồn tại.",
            };
        }

        // ==========================================
        // TẠO USER
        // ==========================================

        const user = {
            ...newUser,

            id:
                newUser.id ||
                Date.now().toString(),

            username,

            code:
                newUser.code ||
                newUser.studentCode ||
                newUser.teacherCode ||
                username,

            fullName,

            status: "active",

            createdAt:
                newUser.createdAt ||
                new Date().toISOString(),
        };

        // Thêm vào danh sách
        users.push(user);

        // Lưu
        const saved = await saveUsers(users);

        if (!saved) {
            return {
                success: false,
                message: "Không thể lưu tài khoản.",
            };
        }

        return {
            success: true,
            user,
        };

    } catch (error) {
        console.log(
            "ADD USER ERROR:",
            error
        );

        return {
            success: false,
            message:
                "Có lỗi xảy ra khi tạo tài khoản.",
        };
    }
};

// ==========================================
// LƯU USER HIỆN TẠI
// ==========================================

export const saveCurrentUser = async (user) => {
    try {
        if (!user) {
            return false;
        }

        await AsyncStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(user)
        );

        return true;

    } catch (error) {
        console.log(
            "SAVE CURRENT USER ERROR:",
            error
        );

        return false;
    }
};

// ==========================================
// LẤY USER HIỆN TẠI
// ==========================================

export const getCurrentStoredUser = async () => {
    try {
        const data =
            await AsyncStorage.getItem(
                CURRENT_USER_KEY
            );

        // Chưa đăng nhập
        if (!data) {
            return null;
        }

        try {
            return JSON.parse(data);

        } catch (parseError) {
            console.log(
                "CURRENT USER JSON ERROR:",
                parseError
            );

            return null;
        }

    } catch (error) {
        console.log(
            "GET CURRENT USER ERROR:",
            error
        );

        return null;
    }
};

// ==========================================
// ĐĂNG XUẤT
// ==========================================

export const removeCurrentUser = async () => {
    try {
        await AsyncStorage.removeItem(
            CURRENT_USER_KEY
        );

        return true;

    } catch (error) {
        console.log(
            "REMOVE CURRENT USER ERROR:",
            error
        );

        return false;
    }
};

// ==========================================
// XÓA TOÀN BỘ USER
// DÙNG KHI TEST
// ==========================================

export const clearUsers = async () => {
    try {
        await AsyncStorage.removeItem(
            USERS_KEY
        );

        await AsyncStorage.removeItem(
            LEGACY_USERS_KEY
        );

        await AsyncStorage.removeItem(
            LEGACY_USERS_MIGRATED_KEY
        );

        await AsyncStorage.removeItem(
            CURRENT_USER_KEY
        );

        return true;

    } catch (error) {
        console.log(
            "CLEAR USERS ERROR:",
            error
        );

        return false;
    }
};
// ==========================================
// TƯƠNG THÍCH VỚI CÁC MÀN HÌNH CŨ
// ==========================================

export const getStoredUsers = getUsers;

export const saveStoredUsers = saveUsers;
