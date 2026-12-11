/**
 * ============================================================
 * notificationService.js
 * ------------------------------------------------------------
 * QUẢN LÝ THÔNG BÁO
 *
 * Chức năng:
 *
 * - Lấy thông báo
 * - Thêm thông báo
 * - Cập nhật thông báo
 * - Xóa thông báo
 * - Đánh dấu đã đọc
 * - Đánh dấu tất cả đã đọc
 * - Lấy thông báo chưa đọc
 * - Tìm kiếm
 * - Lọc theo người nhận
 * - Đếm thông báo
 * - Đếm thông báo chưa đọc
 * - Xóa toàn bộ
 *
 * Dữ liệu được lưu bằng AsyncStorage.
 *
 * ============================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";


// ============================================================
// STORAGE KEY
// ============================================================

const NOTIFICATIONS_KEY =
    "@DOAN2_NOTIFICATIONS";


// ============================================================
// DỮ LIỆU MẪU
// ============================================================

const DEFAULT_NOTIFICATIONS = [

    {
        id: 1,

        title:
            "Thông báo bài kiểm tra",

        message:
            "Bạn có bài kiểm tra Java lúc 08:00",

        receiver:
            "student",

        receiverId:
            null,

        type:
            "exam",

        isRead:
            false,

        createdAt:
            new Date().toISOString()

    },


    {
        id: 2,

        title:
            "Thông báo hệ thống",

        message:
            "Giảng viên vừa đăng tài liệu mới.",

        receiver:
            "student",

        receiverId:
            null,

        type:
            "system",

        isRead:
            false,

        createdAt:
            new Date().toISOString()

    }

];


// ============================================================
// LẤY TOÀN BỘ THÔNG BÁO
// ============================================================

export const getNotifications = async () => {

    try {

        const data =
            await AsyncStorage.getItem(
                NOTIFICATIONS_KEY
            );


        if (!data) {

            return DEFAULT_NOTIFICATIONS;

        }


        const notifications =
            JSON.parse(data);


        if (!Array.isArray(notifications)) {

            return [];

        }


        return notifications;

    } catch (error) {

        console.log(
            "Lỗi lấy thông báo:",
            error
        );

        return [];

    }

};


// ============================================================
// LƯU TOÀN BỘ THÔNG BÁO
// ============================================================

export const saveNotifications = async (
    notifications
) => {

    try {

        await AsyncStorage.setItem(

            NOTIFICATIONS_KEY,

            JSON.stringify(
                notifications
            )

        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi lưu thông báo:",
            error
        );

        return false;

    }

};


// ============================================================
// LẤY THÔNG BÁO THEO ID
// ============================================================

export const getNotificationById = async (
    id
) => {

    const notifications =
        await getNotifications();


    return (

        notifications.find(

            item =>
                String(item.id) ===
                String(id)

        ) || null

    );

};


// ============================================================
// THÊM THÔNG BÁO
// ============================================================

export const addNotification = async (
    notification
) => {

    try {

        if (!notification) {

            return null;

        }


        const notifications =
            await getNotifications();


        const newNotification = {

            id:
                Date.now(),

            title:
                notification.title ||
                "Thông báo",

            message:
                notification.message ||
                "",

            receiver:
                notification.receiver ||
                "all",

            receiverId:
                notification.receiverId ||
                null,

            type:
                notification.type ||
                "system",

            isRead:
                false,

            createdAt:
                new Date().toISOString(),

            ...notification,

            // Không cho dữ liệu bên ngoài
            // ghi đè các giá trị quan trọng

            id:
                Date.now(),

            isRead:
                false,

            createdAt:
                new Date().toISOString()

        };


        notifications.unshift(
            newNotification
        );


        const saved =
            await saveNotifications(
                notifications
            );


        if (!saved) {

            return null;

        }


        return newNotification;

    } catch (error) {

        console.log(
            "Lỗi thêm thông báo:",
            error
        );

        return null;

    }

};


// ============================================================
// CẬP NHẬT THÔNG BÁO
// ============================================================

export const updateNotification = async (
    id,
    data
) => {

    try {

        const notifications =
            await getNotifications();


        const index =
            notifications.findIndex(

                item =>
                    String(item.id) ===
                    String(id)

            );


        if (index === -1) {

            return null;

        }


        notifications[index] = {

            ...notifications[index],

            ...data,

            id:
                notifications[index].id

        };


        const saved =
            await saveNotifications(
                notifications
            );


        if (!saved) {

            return null;

        }


        return notifications[index];

    } catch (error) {

        console.log(
            "Lỗi cập nhật thông báo:",
            error
        );

        return null;

    }

};


// ============================================================
// XÓA THÔNG BÁO
// ============================================================

export const deleteNotification = async (
    id
) => {

    try {

        const notifications =
            await getNotifications();


        const newNotifications =
            notifications.filter(

                item =>
                    String(item.id) !==
                    String(id)

            );


        const saved =
            await saveNotifications(
                newNotifications
            );


        return saved;

    } catch (error) {

        console.log(
            "Lỗi xóa thông báo:",
            error
        );

        return false;

    }

};


// ============================================================
// ĐÁNH DẤU ĐÃ ĐỌC
// ============================================================

export const markAsRead = async (
    id
) => {

    return await updateNotification(

        id,

        {
            isRead: true
        }

    );

};


// ============================================================
// ĐÁNH DẤU CHƯA ĐỌC
// ============================================================

export const markAsUnread = async (
    id
) => {

    return await updateNotification(

        id,

        {
            isRead: false
        }

    );

};


// ============================================================
// ĐÁNH DẤU TẤT CẢ ĐÃ ĐỌC
// ============================================================

export const markAllAsRead = async (
    receiver = null,
    receiverId = null
) => {

    try {

        const notifications =
            await getNotifications();


        const updated =
            notifications.map(

                item => {

                    // Không truyền receiver
                    // => đánh dấu tất cả

                    if (
                        !receiver &&
                        !receiverId
                    ) {

                        return {

                            ...item,

                            isRead: true

                        };

                    }


                    // Lọc theo receiver

                    const matchReceiver =
                        !receiver ||
                        item.receiver ===
                            receiver;


                    // Lọc theo receiverId

                    const matchReceiverId =
                        !receiverId ||
                        String(
                            item.receiverId
                        ) ===
                        String(
                            receiverId
                        );


                    if (
                        matchReceiver &&
                        matchReceiverId
                    ) {

                        return {

                            ...item,

                            isRead: true

                        };

                    }


                    return item;

                }

            );


        return await saveNotifications(
            updated
        );

    } catch (error) {

        console.log(
            "Lỗi đánh dấu tất cả đã đọc:",
            error
        );

        return false;

    }

};


// ============================================================
// LẤY THÔNG BÁO CHƯA ĐỌC
// ============================================================

export const getUnreadNotifications =
async (
    receiver = null,
    receiverId = null
) => {

    const notifications =
        await getNotifications();


    return notifications.filter(

        item => {

            if (item.isRead) {

                return false;

            }


            const matchReceiver =
                !receiver ||
                item.receiver ===
                    receiver;


            const matchReceiverId =
                !receiverId ||
                String(
                    item.receiverId
                ) ===
                String(
                    receiverId
                );


            return (
                matchReceiver &&
                matchReceiverId
            );

        }

    );

};


// ============================================================
// LẤY THÔNG BÁO THEO NGƯỜI NHẬN
// ============================================================
//
// Ví dụ:
//
// getNotificationsByReceiver("student")
//
// hoặc:
//
// getNotificationsByReceiver(
//     "student",
//     10
// )
//
// ============================================================

export const getNotificationsByReceiver =
async (
    receiver,
    receiverId = null
) => {

    const notifications =
        await getNotifications();


    return notifications.filter(

        item => {

            const matchReceiver =
                item.receiver ===
                receiver;


            if (!receiverId) {

                return matchReceiver;

            }


            return (

                matchReceiver &&

                (
                    item.receiverId === null ||

                    String(
                        item.receiverId
                    ) ===
                    String(
                        receiverId
                    )
                )

            );

        }

    );

};


// ============================================================
// LẤY THÔNG BÁO CHO SINH VIÊN
// ============================================================

export const getNotificationsForStudent =
async (
    studentId
) => {

    return await getNotificationsByReceiver(

        "student",

        studentId

    );

};


// ============================================================
// LẤY THÔNG BÁO CHO GIẢNG VIÊN
// ============================================================

export const getNotificationsForTeacher =
async (
    teacherId
) => {

    return await getNotificationsByReceiver(

        "teacher",

        teacherId

    );

};


// ============================================================
// TÌM KIẾM THÔNG BÁO
// ============================================================

export const searchNotification = async (
    keyword
) => {

    const notifications =
        await getNotifications();


    const search =
        String(
            keyword || ""
        )
            .trim()
            .toLowerCase();


    if (!search) {

        return notifications;

    }


    return notifications.filter(

        item => {

            const title =
                String(
                    item.title || ""
                )
                    .toLowerCase();


            const message =
                String(
                    item.message || ""
                )
                    .toLowerCase();


            return (

                title.includes(search) ||

                message.includes(search)

            );

        }

    );

};


// ============================================================
// LỌC THEO LOẠI
// ============================================================

export const getNotificationsByType =
async (
    type
) => {

    const notifications =
        await getNotifications();


    return notifications.filter(

        item =>
            item.type === type

    );

};


// ============================================================
// ĐẾM TOÀN BỘ THÔNG BÁO
// ============================================================

export const countNotification =
async (
    receiver = null,
    receiverId = null
) => {

    const notifications =
        receiver

            ? await getNotificationsByReceiver(
                receiver,
                receiverId
            )

            : await getNotifications();


    return notifications.length;

};


// ============================================================
// ĐẾM THÔNG BÁO CHƯA ĐỌC
// ============================================================

export const countUnread = async (
    receiver = null,
    receiverId = null
) => {

    const notifications =
        await getUnreadNotifications(

            receiver,

            receiverId

        );


    return notifications.length;

};


// ============================================================
// XÓA TẤT CẢ THÔNG BÁO
// ============================================================

export const clearNotifications = async () => {

    try {

        await AsyncStorage.removeItem(
            NOTIFICATIONS_KEY
        );


        return true;

    } catch (error) {

        console.log(
            "Lỗi xóa tất cả thông báo:",
            error
        );

        return false;

    }

};


// ============================================================
// TẠO THÔNG BÁO BÀI KIỂM TRA
// ============================================================
//
// Dùng khi giảng viên giao bài.
//
// ============================================================

export const createExamNotification =
async ({
    studentId,
    examTitle,
    startTime
}) => {

    return await addNotification({

        title:
            "Bài kiểm tra mới",

        message:
            `Bạn có bài kiểm tra "${examTitle}"` +
            (
                startTime
                    ? ` bắt đầu lúc ${startTime}.`
                    : "."
            ),

        receiver:
            "student",

        receiverId:
            studentId,

        type:
            "exam"

    });

};


// ============================================================
// TẠO THÔNG BÁO HỆ THỐNG
// ============================================================

export const createSystemNotification =
async ({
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

        type:
            "system"

    });

};


// ============================================================
// TẠO THÔNG BÁO KẾT QUẢ
// ============================================================

export const createResultNotification =
async ({
    studentId,
    score,
    level
}) => {

    return await addNotification({

        title:
            "Kết quả bài kiểm tra",

        message:
            `Bạn đã hoàn thành bài kiểm tra ` +
            `với điểm ${score}. ` +
            `Năng lực: ${level}.`,

        receiver:
            "student",

        receiverId:
            studentId,

        type:
            "result"

    });

};