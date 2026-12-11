import AsyncStorage from "@react-native-async-storage/async-storage";


// ============================================================
// KEY LƯU QUYỀN
// ============================================================

const PERMISSION_KEY = "@adaptive_learning_permissions";


// ============================================================
// QUYỀN MẶC ĐỊNH
// ============================================================

const DEFAULT_PERMISSIONS = {

    // ========================================================
    // SUPER ADMIN
    // ========================================================
    // Super Admin chỉ quản lý quyền.
    // Không quản lý sinh viên, không tạo đề, không làm bài.
    // ========================================================

    superadmin: {

        managePermissions: true,
        viewPermissions: true

    },


    // ========================================================
    // GIẢNG VIÊN
    // ========================================================

    teacher: {

        // ----------------------------------------------------
        // TRANG CHỦ GIẢNG VIÊN
        // ----------------------------------------------------

        viewDashboard: true,


        // ----------------------------------------------------
        // QUẢN LÝ SINH VIÊN
        // ----------------------------------------------------

        viewStudents: true,
        manageStudents: true,

        // Có thể quản lý:
        // - Mã sinh viên
        // - Khoa
        // - Ngành
        // - Lớp

        manageStudentCode: true,
        manageStudentFaculty: true,
        manageStudentMajor: true,
        manageStudentClass: true,

        // ----------------------------------------------------
        // PHÂN CÔNG MÔN HỌC
        // ----------------------------------------------------

        manageSubjects: true,


        // ----------------------------------------------------
        // QUẢN LÝ CÂU HỎI
        // ----------------------------------------------------

        viewQuestions: true,
        createQuestion: true,
        editQuestion: true,
        deleteQuestion: true,


        // ----------------------------------------------------
        // TẠO / QUẢN LÝ ĐỀ THI
        // ----------------------------------------------------

        viewExams: true,
        createExam: true,
        editExam: true,
        deleteExam: true,


        // ----------------------------------------------------
        // GIAO ĐỀ
        // ----------------------------------------------------

        assignExam: true,


        // ----------------------------------------------------
        // XEM KẾT QUẢ
        // ----------------------------------------------------

        viewResults: true,
        viewStatistics: true,


        // ----------------------------------------------------
        // XEM TIẾN ĐỘ SINH VIÊN
        // ----------------------------------------------------

        viewProgress: true

    },


    // ========================================================
    // SINH VIÊN
    // ========================================================

    student: {

        // ----------------------------------------------------
        // TRANG CHỦ
        // ----------------------------------------------------

        viewDashboard: true,


        // ----------------------------------------------------
        // MÔN HỌC
        // ----------------------------------------------------

        viewSubjects: true,


        // ----------------------------------------------------
        // ĐỀ THI
        // ----------------------------------------------------

        viewExams: true,


        // ----------------------------------------------------
        // NHẬP MÃ ĐỀ
        // ----------------------------------------------------

        enterExamCode: true,


        // ----------------------------------------------------
        // LÀM BÀI
        // ----------------------------------------------------

        takeExam: true,


        // ----------------------------------------------------
        // KẾT QUẢ / ĐIỂM
        // ----------------------------------------------------

        viewScore: true,
        viewResult: true,


        // ----------------------------------------------------
        // LỘ TRÌNH HỌC TẬP THÍCH ỨNG
        // ----------------------------------------------------

        viewLearningPath: true,


        // ----------------------------------------------------
        // TIẾN ĐỘ HỌC TẬP
        // ----------------------------------------------------

        viewProgress: true,


        // ----------------------------------------------------
        // THÔNG TIN CÁ NHÂN
        // ----------------------------------------------------

        viewProfile: true,


        // ----------------------------------------------------
        // THÔNG TIN SINH VIÊN
        // ----------------------------------------------------

        viewStudentCode: true,
        viewStudentFaculty: true,
        viewStudentMajor: true,
        viewStudentClass: true,


        // ====================================================
        // SINH VIÊN KHÔNG ĐƯỢC QUẢN LÝ CÁC CHỨC NĂNG
        // CỦA GIẢNG VIÊN
        // ====================================================

        viewStudents: false,
        manageStudents: false,

        manageStudentCode: false,
        manageStudentFaculty: false,
        manageStudentMajor: false,
        manageStudentClass: false,


        // ----------------------------------------------------
        // CÂU HỎI
        // ----------------------------------------------------

        viewQuestions: false,
        createQuestion: false,
        editQuestion: false,
        deleteQuestion: false,


        // ----------------------------------------------------
        // ĐỀ THI
        // ----------------------------------------------------

        createExam: false,
        editExam: false,
        deleteExam: false,


        // ----------------------------------------------------
        // GIAO ĐỀ
        // ----------------------------------------------------

        assignExam: false,


        // ----------------------------------------------------
        // THỐNG KÊ / KẾT QUẢ TOÀN BỘ
        // ----------------------------------------------------

        viewResults: false,
        viewStatistics: false

    }

};


// ============================================================
// LẤY TOÀN BỘ QUYỀN
// ============================================================

export const getPermissions = async () => {

    try {

        const data = await AsyncStorage.getItem(
            PERMISSION_KEY
        );


        // ----------------------------------------------------
        // Chưa có dữ liệu
        // ----------------------------------------------------

        if (!data) {

            await AsyncStorage.setItem(
                PERMISSION_KEY,
                JSON.stringify(DEFAULT_PERMISSIONS)
            );

            return DEFAULT_PERMISSIONS;
        }


        const savedPermissions = JSON.parse(data);


        // ----------------------------------------------------
        // Gộp quyền đã lưu với quyền mặc định
        // ----------------------------------------------------

        return {

            superadmin: {
                ...DEFAULT_PERMISSIONS.superadmin,
                ...(savedPermissions.superadmin || {})
            },

            teacher: {
                ...DEFAULT_PERMISSIONS.teacher,
                ...(savedPermissions.teacher || {})
            },

            student: {
                ...DEFAULT_PERMISSIONS.student,
                ...(savedPermissions.student || {})
            }

        };

    } catch (error) {

        console.log(
            "GET PERMISSIONS ERROR:",
            error
        );

        return DEFAULT_PERMISSIONS;
    }
};


// ============================================================
// LƯU QUYỀN
// ============================================================

export const savePermissions = async (
    permissions
) => {

    try {

        await AsyncStorage.setItem(
            PERMISSION_KEY,
            JSON.stringify(permissions)
        );

        return true;

    } catch (error) {

        console.log(
            "SAVE PERMISSIONS ERROR:",
            error
        );

        return false;
    }
};


// ============================================================
// LẤY QUYỀN THEO ROLE
// ============================================================

export const getRolePermissions = async (
    role
) => {

    const permissions =
        await getPermissions();

    return permissions[role] || {};
};


// ============================================================
// KIỂM TRA QUYỀN
// ============================================================

export const hasPermission = async (
    role,
    permission
) => {

    // --------------------------------------------------------
    // Super Admin
    // --------------------------------------------------------

    if (role === "superadmin") {

        return Boolean(
            DEFAULT_PERMISSIONS.superadmin[permission]
        );
    }


    // --------------------------------------------------------
    // Teacher / Student
    // --------------------------------------------------------

    const permissions =
        await getRolePermissions(role);


    return Boolean(
        permissions[permission]
    );
};


// ============================================================
// LẤY QUYỀN MẶC ĐỊNH
// ============================================================

export const getDefaultPermissions = (
    role
) => {

    return {
        ...(DEFAULT_PERMISSIONS[role] || {})
    };
};


// ============================================================
// RESET QUYỀN
// ============================================================

export const resetPermissions = async () => {

    try {

        await AsyncStorage.setItem(
            PERMISSION_KEY,
            JSON.stringify(DEFAULT_PERMISSIONS)
        );

        return true;

    } catch (error) {

        console.log(
            "RESET PERMISSIONS ERROR:",
            error
        );

        return false;
    }
};


// ============================================================
// XÓA QUYỀN
// ============================================================

export const clearPermissions = async () => {

    try {

        await AsyncStorage.removeItem(
            PERMISSION_KEY
        );

        return true;

    } catch (error) {

        console.log(
            "CLEAR PERMISSIONS ERROR:",
            error
        );

        return false;
    }
};


// ============================================================
// EXPORT
// ============================================================

export {
    DEFAULT_PERMISSIONS,
    PERMISSION_KEY
};