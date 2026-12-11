import users from "../data/users";
import { apiRequest, isApiConfigured } from "./apiClient";
import {
    getUsers,
    saveUsers
} from "./storageService";

const normalizeId = (id) => {
    if (id === null || id === undefined) {
        return null;
    }
    return String(id);
};

const isSuperAdmin = (account) => {
    return account?.role === "superadmin";
};

export const getAccounts = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/accounts");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET ACCOUNTS ERROR:", error);
            return [];
        }
    }

    try {
        const registeredUsers = await getUsers();
        const localUsers = Array.isArray(registeredUsers) ? registeredUsers : [];
        const map = new Map();

        users.forEach(account => {
            if (account?.username) {
                map.set(String(account.username).toLowerCase(), account);
            }
        });

        localUsers.forEach(account => {
            if (account?.username) {
                map.set(String(account.username).toLowerCase(), account);
            }
        });

        return Array.from(map.values());
    } catch (error) {
        console.log("Lỗi lấy danh sách tài khoản:", error);
        return Array.isArray(users) ? [...users] : [];
    }
};

export const getAccountById = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`);
            return res?.data || null;
        } catch (error) {
            console.log("API GET ACCOUNT BY ID ERROR:", error);
            return null;
        }
    }

    const accounts = await getAccounts();
    const targetId = normalizeId(id);

    return (
        accounts.find(
            account => normalizeId(account.id) === targetId
        ) || null
    );
};

export const getAccountByUsername = async (username) => {
    if (!username) return null;

    const keyword = String(username).trim().toLowerCase();
    if (!keyword) return null;

    const accounts = await getAccounts();

    return (
        accounts.find(
            account =>
                String(account?.username || "").trim().toLowerCase() === keyword
        ) || null
    );
};

export const isUsernameExist = async (username, ignoreId = null) => {
    if (!username) return false;

    const keyword = String(username).trim().toLowerCase();
    const accounts = await getAccounts();
    const ignore =
        ignoreId !== null && ignoreId !== undefined
            ? normalizeId(ignoreId)
            : null;

    return accounts.some(account => {
        const sameUsername =
            String(account?.username || "").trim().toLowerCase() === keyword;
        const sameId =
            ignore !== null && normalizeId(account?.id) === ignore;
        return sameUsername && !sameId;
    });
};

export const addAccount = async (account) => {
    if (isApiConfigured()) {
        try {
            if (!account || account.role === "superadmin" || !account.username) {
                return null;
            }
            const res = await apiRequest("/api/accounts", {
                method: "POST",
                body: account,
            });
            return res?.data || null;
        } catch (error) {
            console.log("API ADD ACCOUNT ERROR:", error);
            return null;
        }
    }

    try {
        if (!account) return null;
        if (account.role === "superadmin") {
            console.log("Không thể tạo Super Admin.");
            return null;
        }
        if (!account.username) return null;

        const exists = await isUsernameExist(account.username);
        if (exists) {
            console.log("Username đã tồn tại.");
            return null;
        }

        const registeredUsers = await getUsers();
        const list = Array.isArray(registeredUsers) ? registeredUsers : [];

        const newAccount = {
            id: Date.now(),
            ...account,
            status: account.status || "active",
            createdAt: account.createdAt || new Date().toISOString()
        };

        list.push(newAccount);
        const saved = await saveUsers(list);
        if (!saved) return null;
        return newAccount;
    } catch (error) {
        console.log("Lỗi thêm tài khoản:", error);
        return null;
    }
};

export const updateAccount = async (id, data) => {
    if (isApiConfigured()) {
        try {
            if (!data) return null;
            const res = await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "PUT",
                body: data,
            });
            return res?.data || null;
        } catch (error) {
            console.log("API UPDATE ACCOUNT ERROR:", error);
            return null;
        }
    }

    try {
        if (!data) return null;
        const account = await getAccountById(id);
        if (!account) return null;
        if (isSuperAdmin(account)) return null;

        if (data.username && data.username !== account.username) {
            const exists = await isUsernameExist(data.username, id);
            if (exists) {
                console.log("Username đã tồn tại.");
                return null;
            }
        }

        const registeredUsers = await getUsers();
        const list = Array.isArray(registeredUsers) ? registeredUsers : [];
        const index = list.findIndex(
            item => normalizeId(item.id) === normalizeId(id)
        );

        if (index === -1) {
            const newAccount = { ...account, ...data, id: account.id };
            list.push(newAccount);
            const saved = await saveUsers(list);
            return saved ? newAccount : null;
        }

        list[index] = { ...list[index], ...data, id: list[index].id };
        const saved = await saveUsers(list);
        return saved ? list[index] : null;
    } catch (error) {
        console.log("Lỗi cập nhật tài khoản:", error);
        return null;
    }
};

export const deleteAccount = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/accounts/${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            return true;
        } catch (error) {
            console.log("API DELETE ACCOUNT ERROR:", error);
            return false;
        }
    }

    try {
        const account = await getAccountById(id);
        if (!account || isSuperAdmin(account)) return false;

        const registeredUsers = await getUsers();
        const list = Array.isArray(registeredUsers) ? registeredUsers : [];
        const newUsers = list.filter(
            item => normalizeId(item.id) !== normalizeId(id)
        );

        if (newUsers.length === list.length) return false;
        return await saveUsers(newUsers);
    } catch (error) {
        console.log("Lỗi xóa tài khoản:", error);
        return false;
    }
};

export const searchAccount = async (keyword) => {
    if (isApiConfigured()) {
        try {
            const search = String(keyword || "").trim();
            const qs = search ? `?search=${encodeURIComponent(search)}` : "";
            const res = await apiRequest(`/api/accounts${qs}`);
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API SEARCH ACCOUNT ERROR:", error);
            return [];
        }
    }

    const accounts = await getAccounts();
    const search = String(keyword || "").trim().toLowerCase();
    if (!search) return accounts;

    return accounts.filter(account => {
        const fullname = String(
            account?.fullname || account?.fullName || account?.name || ""
        ).toLowerCase();
        const username = String(account?.username || "").toLowerCase();
        const code = String(
            account?.code || account?.studentCode || account?.studentId || account?.teacherCode || ""
        ).toLowerCase();
        const email = String(account?.email || "").toLowerCase();

        return (
            fullname.includes(search) ||
            username.includes(search) ||
            code.includes(search) ||
            email.includes(search)
        );
    });
};

export const getAccountByRole = async (role) => {
    if (!role) return [];

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts?role=${encodeURIComponent(role)}`);
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET ACCOUNT BY ROLE ERROR:", error);
            return [];
        }
    }

    const accounts = await getAccounts();
    return accounts.filter(account => account?.role === role);
};

export const countAccount = async () => {
    const accounts = await getAccounts();
    return accounts.length;
};

export const countStudent = async () => {
    const accounts = await getAccountByRole("student");
    return accounts.length;
};

export const countTeacher = async () => {
    const accounts = await getAccountByRole("teacher");
    return accounts.length;
};

export const countSuperAdmin = async () => {
    const accounts = await getAccountByRole("superadmin");
    return accounts.length;
};

export const changePassword = async (id, newPassword) => {
    if (!newPassword) return false;
    const password = String(newPassword).trim();
    if (password.length < 4) return false;

    const account = await getAccountById(id);
    if (!account || isSuperAdmin(account)) return false;

    const result = await updateAccount(id, { password });
    return !!result;
};

export const lockAccount = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/accounts/${encodeURIComponent(id)}/status`, {
                method: "PATCH",
                body: { status: "locked" },
            });
            return true;
        } catch (error) {
            console.log("API LOCK ACCOUNT ERROR:", error);
            return false;
        }
    }

    const account = await getAccountById(id);
    if (!account || isSuperAdmin(account)) return false;
    const result = await updateAccount(id, { status: "locked" });
    return !!result;
};

export const unlockAccount = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/accounts/${encodeURIComponent(id)}/status`, {
                method: "PATCH",
                body: { status: "active" },
            });
            return true;
        } catch (error) {
            console.log("API UNLOCK ACCOUNT ERROR:", error);
            return false;
        }
    }

    const account = await getAccountById(id);
    if (!account || isSuperAdmin(account)) return false;
    const result = await updateAccount(id, { status: "active" });
    return !!result;
};

export const isAccountLocked = async (id) => {
    const account = await getAccountById(id);
    if (!account) return false;
    return account.status === "locked";
};

export const getAccountsByStatus = async (status) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/accounts?status=${encodeURIComponent(status)}`);
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET ACCOUNTS BY STATUS ERROR:", error);
            return [];
        }
    }

    const accounts = await getAccounts();
    return accounts.filter(account => account?.status === status);
};
