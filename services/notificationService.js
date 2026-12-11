import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";

const NOTIFICATIONS_KEY = "@DOAN2_NOTIFICATIONS";

const DEFAULT_NOTIFICATIONS = [
    {
        id: 1,
        title: "Thông báo bài kiểm tra",
        message: "Bạn có bài kiểm tra Java lúc 08:00",
        receiver: "student",
        receiverId: null,
        type: "exam",
        isRead: false,
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        title: "Thông báo hệ thống",
        message: "Giảng viên vừa đăng tài liệu mới.",
        receiver: "student",
        receiverId: null,
        type: "system",
        isRead: false,
        createdAt: new Date().toISOString()
    }
];

export const getNotifications = async () => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/notifications");
            return Array.isArray(res?.data) ? res.data : [];
        } catch (error) {
            console.log("API GET NOTIFICATIONS ERROR:", error);
            return [];
        }
    }

    try {
        const data = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
        if (!data) return DEFAULT_NOTIFICATIONS;
        const notifications = JSON.parse(data);
        return Array.isArray(notifications) ? notifications : [];
    } catch (error) {
        console.log("Lỗi lấy thông báo:", error);
        return [];
    }
};

export const saveNotifications = async (notifications) => {
    try {
        await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
        return true;
    } catch (error) {
        console.log("Lỗi lưu thông báo:", error);
        return false;
    }
};

export const getNotificationById = async (id) => {
    const notifications = await getNotifications();
    return notifications.find(item => String(item.id) === String(id)) || null;
};

export const addNotification = async (notification) => {
    if (!notification) return null;

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/notifications", {
                method: "POST",
                body: {
                    title: notification.title || "Thông báo",
                    message: notification.message || "",
                    receiver: notification.receiver || "all",
                    receiverId: notification.receiverId || null,
                    type: notification.type || "system",
                },
            });
            return res?.data || null;
        } catch (error) {
            console.log("API ADD NOTIFICATION ERROR:", error);
            return null;
        }
    }

    try {
        const notifications = await getNotifications();
        const newNotification = {
            title: notification.title || "Thông báo",
            message: notification.message || "",
            receiver: notification.receiver || "all",
            receiverId: notification.receiverId || null,
            type: notification.type || "system",
            ...notification,
            id: Date.now(),
            isRead: false,
            createdAt: new Date().toISOString()
        };

        notifications.unshift(newNotification);
        const saved = await saveNotifications(notifications);
        return saved ? newNotification : null;
    } catch (error) {
        console.log("Lỗi thêm thông báo:", error);
        return null;
    }
};

export const updateNotification = async (id, data) => {
    if (isApiConfigured() && data && typeof data.isRead === "boolean") {
        return data.isRead ? markAsRead(id) : markAsUnread(id);
    }

    try {
        const notifications = await getNotifications();
        const index = notifications.findIndex(item => String(item.id) === String(id));
        if (index === -1) return null;

        notifications[index] = {
            ...notifications[index],
            ...data,
            id: notifications[index].id
        };

        const saved = await saveNotifications(notifications);
        return saved ? notifications[index] : null;
    } catch (error) {
        console.log("Lỗi cập nhật thông báo:", error);
        return null;
    }
};

export const deleteNotification = async (id) => {
    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/notifications/${encodeURIComponent(id)}`, {
                method: "DELETE",
            });
            return true;
        } catch (error) {
            console.log("API DELETE NOTIFICATION ERROR:", error);
            return false;
        }
    }

    try {
        const notifications = await getNotifications();
        const newNotifications = notifications.filter(item => String(item.id) !== String(id));
        return await saveNotifications(newNotifications);
    } catch (error) {
        console.log("Lỗi xóa thông báo:", error);
        return false;
    }
};

export const markAsRead = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, {
                method: "PATCH",
            });
            return res?.data || null;
        } catch (error) {
            console.log("API MARK READ ERROR:", error);
            return null;
        }
    }

    return await updateNotification(id, { isRead: true });
};

export const markAsUnread = async (id) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/notifications/${encodeURIComponent(id)}/unread`, {
                method: "PATCH",
            });
            return res?.data || null;
        } catch (error) {
            console.log("API MARK UNREAD ERROR:", error);
            return null;
        }
    }

    return await updateNotification(id, { isRead: false });
};

export const markAllAsRead = async (receiver = null, receiverId = null) => {
    if (isApiConfigured()) {
        try {
            await apiRequest("/api/notifications/read-all", {
                method: "PATCH",
            });
            return true;
        } catch (error) {
            console.log("API MARK ALL READ ERROR:", error);
            return false;
        }
    }

    try {
        const notifications = await getNotifications();
        const updated = notifications.map(item => {
            if (!receiver && !receiverId) {
                return { ...item, isRead: true };
            }
            const matchReceiver = !receiver || item.receiver === receiver;
            const matchReceiverId =
                !receiverId || String(item.receiverId) === String(receiverId);

            if (matchReceiver && matchReceiverId) {
                return { ...item, isRead: true };
            }
            return item;
        });

        return await saveNotifications(updated);
    } catch (error) {
        console.log("Lỗi đánh dấu tất cả đã đọc:", error);
        return false;
    }
};

export const getUnreadNotifications = async (receiver = null, receiverId = null) => {
    const notifications = await getNotifications();
    return notifications.filter(item => {
        if (item.isRead) return false;
        const matchReceiver = !receiver || item.receiver === receiver;
        const matchReceiverId =
            !receiverId || String(item.receiverId) === String(receiverId);
        return matchReceiver && matchReceiverId;
    });
};

export const getNotificationsByReceiver = async (receiver, receiverId = null) => {
    const notifications = await getNotifications();
    return notifications.filter(item => {
        const matchReceiver = item.receiver === receiver || item.receiver === "all";
        if (!receiverId) return matchReceiver;
        return (
            matchReceiver &&
            (item.receiverId === null || String(item.receiverId) === String(receiverId))
        );
    });
};

export const getNotificationsForStudent = async (studentId) => {
    return await getNotificationsByReceiver("student", studentId);
};

export const getNotificationsForTeacher = async (teacherId) => {
    return await getNotificationsByReceiver("teacher", teacherId);
};

export const searchNotification = async (keyword) => {
    const notifications = await getNotifications();
    const search = String(keyword || "").trim().toLowerCase();
    if (!search) return notifications;

    return notifications.filter(item => {
        const title = String(item.title || "").toLowerCase();
        const message = String(item.message || "").toLowerCase();
        return title.includes(search) || message.includes(search);
    });
};

export const getNotificationsByType = async (type) => {
    const notifications = await getNotifications();
    return notifications.filter(item => item.type === type);
};

export const countNotification = async (receiver = null, receiverId = null) => {
    const notifications = receiver
        ? await getNotificationsByReceiver(receiver, receiverId)
        : await getNotifications();
    return notifications.length;
};

export const countUnread = async (receiver = null, receiverId = null) => {
    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/notifications/unread-count");
            if (typeof res?.count === "number") return res.count;
        } catch (error) {
            console.log("API COUNT UNREAD ERROR:", error);
        }
    }

    const notifications = await getUnreadNotifications(receiver, receiverId);
    return notifications.length;
};

export const clearNotifications = async () => {
    try {
        await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
        return true;
    } catch (error) {
        console.log("Lỗi xóa tất cả thông báo:", error);
        return false;
    }
};

export const createExamNotification = async ({ studentId, examTitle, startTime }) => {
    return await addNotification({
        title: "Bài kiểm tra mới",
        message:
            `Bạn có bài kiểm tra "${examTitle}"` +
            (startTime ? ` bắt đầu lúc ${startTime}.` : "."),
        receiver: "student",
        receiverId: studentId,
        type: "exam"
    });
};

export const createSystemNotification = async ({
    receiver = "all",
    receiverId = null,
    title = "Thông báo hệ thống",
    message = ""
}) => {
    return await addNotification({
        title,
        message,
        receiver,
        receiverId,
        type: "system"
    });
};

export const createResultNotification = async ({ studentId, score, level }) => {
    return await addNotification({
        title: "Kết quả bài kiểm tra",
        message: `Bạn đã hoàn thành bài kiểm tra với điểm ${score}. Năng lực: ${level}.`,
        receiver: "student",
        receiverId: studentId,
        type: "result"
    });
};

export {
    NOTIFICATIONS_KEY,
    DEFAULT_NOTIFICATIONS
};
