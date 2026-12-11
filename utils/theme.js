/**
 * ============================================================
 * theme.js
 * ------------------------------------------------------------
 * Quản lý giao diện chung của ứng dụng:
 *
 * - Màu sắc
 * - Font
 * - Khoảng cách
 * - Bo góc
 * - Shadow
 *
 * Khi muốn thay đổi giao diện toàn app,
 * chỉ cần chỉnh file này.
 * ============================================================
 */


/**
 * ============================================================
 * COLORS
 * ============================================================
 */

const COLORS = {

    // Màu chính
    primary: "#1976D2",

    // Màu phụ
    secondary: "#42A5F5",

    // Màu nền ứng dụng
    background: "#F5F7FA",

    // Màu nền Card
    card: "#FFFFFF",

    // Màu thành công
    success: "#4CAF50",

    // Màu cảnh báo
    warning: "#FF9800",

    // Màu lỗi
    danger: "#E53935",

    // Màu thông tin
    info: "#2196F3",

    // Chữ chính
    text: "#212121",

    // Chữ phụ
    gray: "#757575",

    // Chữ nhạt
    lightGray: "#9E9E9E",

    // Border
    border: "#DDDDDD",

    // Border nhạt
    lightBorder: "#EEEEEE",

    // Trắng
    white: "#FFFFFF",

    // Đen
    black: "#000000",

    // Màu nền input
    inputBackground: "#FFFFFF",

    // Màu nền disabled
    disabled: "#BDBDBD",

    // Màu chữ disabled
    disabledText: "#757575"

};


/**
 * ============================================================
 * FONT SIZE
 * ============================================================
 */

const FONT = {

    // Tiêu đề lớn
    title: 26,

    // Tiêu đề màn hình
    heading: 22,

    // Tiêu đề phụ
    subtitle: 20,

    // Nội dung chính
    body: 16,

    // Nội dung nhỏ
    small: 14,

    // Nội dung rất nhỏ
    tiny: 12

};


/**
 * ============================================================
 * FONT WEIGHT
 * ============================================================
 */

const FONT_WEIGHT = {

    regular: "400",

    medium: "500",

    semiBold: "600",

    bold: "700"

};


/**
 * ============================================================
 * SPACING
 * ============================================================
 */

const SPACING = {

    xs: 5,

    sm: 10,

    md: 15,

    lg: 20,

    xl: 30,

    xxl: 40

};


/**
 * ============================================================
 * RADIUS
 * ============================================================
 */

const RADIUS = {

    small: 8,

    medium: 15,

    large: 25,

    round: 999

};


/**
 * ============================================================
 * SHADOW
 * ============================================================
 */

const SHADOW = {

    elevation: 5,

    shadowColor: "#000000",

    shadowOffset: {

        width: 0,

        height: 2

    },

    shadowOpacity: 0.2,

    shadowRadius: 4

};


/**
 * ============================================================
 * BUTTON
 * ============================================================
 */

const BUTTON = {

    height: 48,

    minWidth: 100,

    paddingHorizontal: 20

};


/**
 * ============================================================
 * INPUT
 * ============================================================
 */

const INPUT = {

    height: 48,

    borderWidth: 1,

    paddingHorizontal: 15

};


/**
 * ============================================================
 * EXPORT
 * ============================================================
 */

export {

    COLORS,

    FONT,

    FONT_WEIGHT,

    SPACING,

    RADIUS,

    SHADOW,

    BUTTON,

    INPUT

};