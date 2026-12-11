/**
 * ============================================================
 * helpers.js
 * ------------------------------------------------------------
 * Các hàm tiện ích dùng chung trong project
 * ============================================================
 */


/**
 * ============================================================
 * CHUYỂN ĐIỂM SANG PHẦN TRĂM
 *
 * Ví dụ:
 *
 * score = 8
 * total = 10
 * => 80%
 *
 * score = 6.5
 * total = 10
 * => 65%
 * ============================================================
 */

export const calculatePercent = (
    score,
    total
) => {

    const currentScore =
        Number(score || 0);

    const totalScore =
        Number(total || 0);

    if (
        totalScore <= 0
    ) {

        return 0;

    }

    return Math.round(
        (
            currentScore /
            totalScore
        ) * 100
    );

};


/**
 * ============================================================
 * CHUYỂN PHẦN TRĂM SANG ĐIỂM THANG 10
 *
 * Ví dụ:
 *
 * 80%  => 8
 * 65%  => 6.5
 * ============================================================
 */

export const percentToScore = (
    percent
) => {

    const value =
        Number(percent || 0);

    return Number(
        (
            value / 10
        ).toFixed(2)
    );

};


/**
 * ============================================================
 * ĐỊNH DẠNG THỜI GIAN
 *
 * Input:
 * - Số giây
 *
 * Output:
 * - MM:SS
 *
 * Ví dụ:
 * 125 => 02:05
 * ============================================================
 */

export const formatTime = (
    seconds
) => {

    const totalSeconds =
        Math.max(
            0,
            Number(seconds || 0)
        );

    const minute =
        Math.floor(
            totalSeconds / 60
        );

    const remain =
        totalSeconds % 60;

    return (

        String(minute)
            .padStart(2, "0")

        +

        ":"

        +

        String(remain)
            .padStart(2, "0")

    );

};


/**
 * ============================================================
 * ĐỊNH DẠNG THỜI GIAN ĐẦY ĐỦ
 *
 * Input:
 * - Số giây
 *
 * Output:
 * - HH:MM:SS
 *
 * Ví dụ:
 * 3665 => 01:01:05
 * ============================================================
 */

export const formatTimeFull = (
    seconds
) => {

    const totalSeconds =
        Math.max(
            0,
            Number(seconds || 0)
        );

    const hour =
        Math.floor(
            totalSeconds / 3600
        );

    const minute =
        Math.floor(
            (
                totalSeconds % 3600
            ) / 60
        );

    const second =
        totalSeconds % 60;

    return (

        String(hour)
            .padStart(2, "0")

        +

        ":"

        +

        String(minute)
            .padStart(2, "0")

        +

        ":"

        +

        String(second)
            .padStart(2, "0")

    );

};


/**
 * ============================================================
 * SINH ID
 * ============================================================
 */

export const generateId = () => {

    return Date.now();

};


/**
 * ============================================================
 * LẤY NGÀY HIỆN TẠI
 * ============================================================
 */

export const getCurrentDate = () => {

    return new Date()
        .toLocaleDateString(
            "vi-VN"
        );

};


/**
 * ============================================================
 * LẤY GIỜ HIỆN TẠI
 * ============================================================
 */

export const getCurrentTime = () => {

    return new Date()
        .toLocaleTimeString(
            "vi-VN"
        );

};


/**
 * ============================================================
 * LẤY NGÀY + GIỜ HIỆN TẠI
 * ============================================================
 */

export const getCurrentDateTime = () => {

    return new Date()
        .toLocaleString(
            "vi-VN"
        );

};


/**
 * ============================================================
 * ĐỔI CHỮ ĐẦU THÀNH VIẾT HOA
 *
 * Ví dụ:
 * "sinh viên" => "Sinh viên"
 * ============================================================
 */

export const capitalize = (
    text
) => {

    if (
        !text ||
        typeof text !== "string"
    ) {

        return "";

    }

    return (

        text.charAt(0)
            .toUpperCase()

        +

        text.slice(1)

    );

};


/**
 * ============================================================
 * CHUẨN HÓA CHUỖI
 *
 * Dùng để tìm kiếm:
 *
 * "  Nguyễn Văn A  "
 * =>
 * "nguyễn văn a"
 * ============================================================
 */

export const normalizeText = (
    text
) => {

    if (
        text === null ||
        text === undefined
    ) {

        return "";

    }

    return String(text)
        .trim()
        .toLowerCase();

};


/**
 * ============================================================
 * KIỂM TRA CHUỖI CÓ CHỨA TỪ KHÓA
 * ============================================================
 */

export const includesText = (
    text,
    keyword
) => {

    const source =
        normalizeText(text);

    const search =
        normalizeText(keyword);

    if (!search) {

        return true;

    }

    return source.includes(
        search
    );

};


/**
 * ============================================================
 * GIỚI HẠN ĐIỂM TRONG KHOẢNG 0 - 10
 * ============================================================
 */

export const clampScore = (
    score
) => {

    const value =
        Number(score || 0);

    return Number(

        Math.min(
            10,
            Math.max(
                0,
                value
            )
        ).toFixed(2)

    );

};


/**
 * ============================================================
 * LÀM TRÒN ĐIỂM
 *
 * Giữ tối đa 2 chữ số thập phân.
 * ============================================================
 */

export const roundScore = (
    score
) => {

    return Number(
        Number(score || 0)
            .toFixed(2)
    );

};


/**
 * ============================================================
 * KIỂM TRA GIÁ TRỊ HỢP LỆ
 * ============================================================
 */

export const isValidNumber = (
    value
) => {

    return (
        value !== null &&
        value !== undefined &&
        value !== "" &&
        !Number.isNaN(
            Number(value)
        )
    );

};


/**
 * ============================================================
 * TẠO ID AN TOÀN HƠN
 *
 * Dùng khi tạo nhiều dữ liệu liên tiếp.
 * ============================================================
 */

export const generateUniqueId = () => {

    return (
        Date.now()
        +
        Math.floor(
            Math.random() * 1000
        )
    );

};