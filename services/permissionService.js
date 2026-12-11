import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, getToken, isApiConfigured } from "./apiClient";

const PERMISSION_KEY = "@adaptive_learning_permissions";

const DEFAULT_PERMISSIONS = {
    superadmin: {
        managePermissions: true,
        viewPermissions: true
    },
    teacher: {
        viewDashboard: true,
        viewStudents: true,
        manageStudents: true,
        manageStudentCode: true,
        manageStudentFaculty: true,
        manageStudentMajor: true,
        manageStudentClass: true,
        manageSubjects: true,
        viewQuestions: true,
        createQuestion: true,
        editQuestion: true,
        deleteQuestion: true,
        viewExams: true,
        createExam: true,
        editExam: true,
        deleteExam: true,
        assignExam: true,
        viewResults: true,
        viewStatistics: true,
        viewProgress: true
    },
    student: {
        viewDashboard: true,
        viewSubjects: true,
        viewExams: true,
        enterExamCode: true,
        takeExam: true,
        viewScore: true,
        viewResult: true,
        viewLearningPath: true,
        viewProgress: true,
        viewProfile: true,
        viewStudentCode: true,
        viewStudentFaculty: true,
        viewStudentMajor: true,
        viewStudentClass: true,
        viewStudents: false,
        manageStudents: false,
        manageStudentCode: false,
        manageStudentFaculty: false,
        manageStudentMajor: false,
        manageStudentClass: false,
        viewQuestions: false,
        createQuestion: false,
        editQuestion: false,
        deleteQuestion: false,
        createExam: false,
        editExam: false,
        deleteExam: false,
        assignExam: false,
        viewResults: false,
        viewStatistics: false
    }
};

export const getPermissions = async () => {
    if (isApiConfigured()) {
        try {
            const token = await getToken();
            if (token) {
                const res = await apiRequest("/api/permissions");
                if (res?.data && typeof res.data === "object") {
                    return {
                        superadmin: {
                            ...DEFAULT_PERMISSIONS.superadmin,
                            ...(res.data.superadmin || {})
                        },
                        teacher: {
                            ...DEFAULT_PERMISSIONS.teacher,
                            ...(res.data.teacher || {})
                        },
                        student: {
                            ...DEFAULT_PERMISSIONS.student,
                            ...(res.data.student || {})
                        }
                    };
                }
            }
        } catch (error) {
            console.log("API GET PERMISSIONS ERROR:", error);
        }
    }

    try {
        const data = await AsyncStorage.getItem(PERMISSION_KEY);

        if (!data) {
            await AsyncStorage.setItem(
                PERMISSION_KEY,
                JSON.stringify(DEFAULT_PERMISSIONS)
            );
            return DEFAULT_PERMISSIONS;
        }

        const savedPermissions = JSON.parse(data);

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
        console.log("GET PERMISSIONS ERROR:", error);
        return DEFAULT_PERMISSIONS;
    }
};

export const savePermissions = async (permissions) => {
    if (isApiConfigured()) {
        try {
            await apiRequest("/api/permissions", {
                method: "PUT",
                body: permissions
            });
            return true;
        } catch (error) {
            console.log("API SAVE PERMISSIONS ERROR:", error);
            return false;
        }
    }

    try {
        await AsyncStorage.setItem(
            PERMISSION_KEY,
            JSON.stringify(permissions)
        );
        return true;
    } catch (error) {
        console.log("SAVE PERMISSIONS ERROR:", error);
        return false;
    }
};

export const getRolePermissions = async (role) => {
    if (isApiConfigured()) {
        try {
            const token = await getToken();
            if (token) {
                const res = await apiRequest(`/api/permissions/${encodeURIComponent(role)}`);
                if (res?.data && typeof res.data === "object") {
                    return res.data;
                }
            }
        } catch (error) {
            console.log("API GET ROLE PERMISSIONS ERROR:", error);
        }
    }

    const permissions = await getPermissions();
    return permissions[role] || {};
};

export const hasPermission = async (role, permission) => {
    if (role === "superadmin") {
        return Boolean(DEFAULT_PERMISSIONS.superadmin[permission]);
    }

    const permissions = await getRolePermissions(role);
    return Boolean(permissions[permission]);
};

export const getDefaultPermissions = (role) => {
    return {
        ...(DEFAULT_PERMISSIONS[role] || {})
    };
};

export const resetPermissions = async () => {
    if (isApiConfigured()) {
        try {
            await apiRequest("/api/permissions/reset", {
                method: "POST"
            });
            return true;
        } catch (error) {
            console.log("API RESET PERMISSIONS ERROR:", error);
            return false;
        }
    }

    try {
        await AsyncStorage.setItem(
            PERMISSION_KEY,
            JSON.stringify(DEFAULT_PERMISSIONS)
        );
        return true;
    } catch (error) {
        console.log("RESET PERMISSIONS ERROR:", error);
        return false;
    }
};

export const clearPermissions = async () => {
    try {
        await AsyncStorage.removeItem(PERMISSION_KEY);
        return true;
    } catch (error) {
        console.log("CLEAR PERMISSIONS ERROR:", error);
        return false;
    }
};

export {
    DEFAULT_PERMISSIONS,
    PERMISSION_KEY
};
