import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getRolePermissions
} from "../../services/permissionService";

import {
    getUsers
} from "../../services/storageService";


// ============================================================
// TEACHER HOME SCREEN
// ============================================================

export default function TeacherHomeScreen({
    navigation,
    user,
    onLogout
}) {

    // ========================================================
    // STATE
    // ========================================================

    const [permissions, setPermissions] =
        useState({});

    const [loadingPermission, setLoadingPermission] =
        useState(true);

    const [studentCount, setStudentCount] =
        useState(0);

    const [recentStudents, setRecentStudents] =
        useState([]);


    // ========================================================
    // TEACHER ID
    // ========================================================

    const teacherId =
        user?.id ||
        user?.userId ||
        user?.code ||
        user?.teacherCode ||
        user?.username ||
        null;


    // ========================================================
    // LOAD PERMISSION
    // ========================================================

    useEffect(() => {

        loadPermissions();

    }, []);


    const loadPermissions = async () => {

        try {

            setLoadingPermission(true);

            const data =
                await getRolePermissions("teacher");

            setPermissions(
                data || {}
            );

        }

        catch (error) {

            console.log(
                "LOAD TEACHER PERMISSION ERROR:",
                error
            );

            setPermissions({});

        }

        finally {

            setLoadingPermission(false);

        }

    };


    // ========================================================
    // KIỂM TRA QUYỀN
    // ========================================================

    const can = (permission) => {

        if (loadingPermission) {
            return false;
        }

        return (
            permissions?.[permission] === true
        );

    };

    const loadStudents = useCallback(async () => {
        try {
            const users = await getUsers();
            const studentList = (users || [])
                .filter(item => {
                    const role = String(item?.role || "")
                        .trim()
                        .toLowerCase();

                    return role === "student" || role === "sinhvien";
                })
                .sort((left, right) => {
                    const leftDate =
                        new Date(left.createdAt || 0).getTime() || 0;
                    const rightDate =
                        new Date(right.createdAt || 0).getTime() || 0;

                    return rightDate - leftDate;
                });

            setStudentCount(studentList.length);
            setRecentStudents(studentList.slice(0, 4));
        } catch (error) {
            console.log("LOAD TEACHER HOME STUDENTS ERROR:", error);
            setStudentCount(0);
            setRecentStudents([]);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (!loadingPermission && permissions?.viewStudents) {
                loadStudents();
            }
        }, [
            loadingPermission,
            permissions?.viewStudents,
            loadStudents
        ])
    );


    // ========================================================
    // KIỂM TRA GIẢNG VIÊN
    // ========================================================

    const checkTeacher = () => {

        if (!teacherId) {

            Alert.alert(
                "Lỗi",
                "Không xác định được tài khoản giảng viên."
            );

            return false;

        }

        return true;

    };


    // ========================================================
    // ĐIỀU HƯỚNG
    // ========================================================

    const goTo = (screenName) => {

        if (!checkTeacher()) {
            return;
        }

        navigation.navigate(
            screenName,
            {
                teacherId: teacherId,
                user: user
            }
        );

    };


    // ========================================================
    // ĐĂNG XUẤT
    // ========================================================

    const handleLogout = () => {

        Alert.alert(
            "Đăng xuất",
            "Bạn có chắc muốn đăng xuất không?",
            [
                {
                    text: "Hủy",
                    style: "cancel"
                },

                {
                    text: "Đăng xuất",
                    style: "destructive",

                    onPress: () => {

                        if (
                            typeof onLogout ===
                            "function"
                        ) {

                            onLogout();

                        }

                    }

                }

            ]
        );

    };


    // ========================================================
    // FUNCTION CARD
    // ========================================================

    const FunctionCard = ({
        icon,
        title,
        description,
        onPress,
        disabled = false
    }) => {

        return (

            <TouchableOpacity

                activeOpacity={0.8}

                style={[
                    styles.functionCard,
                    disabled &&
                    styles.functionCardDisabled
                ]}

                onPress={onPress}

                disabled={disabled}

            >

                <View style={styles.functionIcon}>

                    <Text style={styles.functionIconText}>
                        {icon}
                    </Text>

                </View>


                <View style={styles.functionContent}>

                    <Text style={styles.functionTitle}>
                        {title}
                    </Text>

                    <Text style={styles.functionDescription}>
                        {description}
                    </Text>

                </View>


                <Ionicons
                    name="chevron-forward-outline"
                    size={22}
                    color="#999999"
                />

            </TouchableOpacity>

        );

    };

    const ManagementSection = ({
        icon,
        title,
        description,
        children
    }) => (
        <View style={styles.managementGroup}>
            <View style={styles.managementGroupHeader}>
                <View style={styles.managementGroupIcon}>
                    <Ionicons
                        name={icon}
                        size={19}
                        color="#1769AA"
                    />
                </View>
                <View style={styles.managementGroupCopy}>
                    <Text style={styles.managementGroupTitle}>
                        {title}
                    </Text>
                    <Text style={styles.managementGroupDescription}>
                        {description}
                    </Text>
                </View>
            </View>
            {children}
        </View>
    );


    // ========================================================
    // STAT CARD
    // ========================================================

    const StatCard = ({
        icon,
        number,
        label,
        permission,
        onPress
    }) => {

        const enabled =
            !permission ||
            can(permission);

        return (

            <TouchableOpacity

                activeOpacity={0.8}

                style={[
                    styles.statCard,
                    !enabled &&
                    styles.statCardDisabled
                ]}

                disabled={!enabled}

                onPress={onPress}

            >

                <Text style={styles.statIcon}>
                    {icon}
                </Text>


                <Text style={styles.statNumber}>
                    {number}
                </Text>


                <Text style={styles.statLabel}>
                    {label}
                </Text>

            </TouchableOpacity>

        );

    };


    // ========================================================
    // USER NAME
    // ========================================================

    // ========================================================
    // RENDER
    // ========================================================

    return (

        <View style={styles.container}>

            <ScrollView

                showsVerticalScrollIndicator={false}

                contentContainerStyle={
                    styles.scrollContent
                }

            >

                {/* ==================================================
                    THỐNG KÊ
                ================================================== */}

                <Text style={styles.sectionTitle}>
                    Tổng quan
                </Text>


                <View style={styles.statsRow}>

                    <StatCard
                        icon="❓"
                        number="—"
                        label="Câu hỏi"
                        permission="viewQuestions"
                        onPress={() => {
                            goTo("QuestionManagement");
                        }}
                    />


                    <StatCard
                        icon="📝"
                        number="—"
                        label="Đề thi"
                        permission="viewExams"
                        onPress={() => {
                            goTo("TeacherExamList");
                        }}
                    />


                    <StatCard
                        icon="👨‍🎓"
                        number={
                            can("viewStudents")
                                ? studentCount
                                : "—"
                        }
                        label="Sinh viên"
                        permission="viewStudents"
                        onPress={() => {
                            goTo("StudentManagement");
                        }}
                    />

                </View>

                {can("viewStudents") && (
                    <View style={styles.studentPreview}>
                        <View style={styles.studentPreviewHeader}>
                            <View>
                                <Text style={styles.studentPreviewTitle}>
                                    Danh sách sinh viên
                                </Text>
                                <Text style={styles.studentPreviewSubtitle}>
                                    {studentCount} sinh viên trong hệ thống
                                </Text>
                            </View>
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => goTo("StudentManagement")}
                                style={styles.studentPreviewLink}
                            >
                                <Text style={styles.studentPreviewLinkText}>
                                    Xem tất cả
                                </Text>
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color="#1976D2"
                                />
                            </TouchableOpacity>
                        </View>

                        {recentStudents.length > 0 ? (
                            recentStudents.map(student => {
                                const name =
                                    student.fullName ||
                                    student.fullname ||
                                    student.name ||
                                    "Sinh viên";
                                const code =
                                    student.studentCode ||
                                    student.code ||
                                    student.username ||
                                    "Chưa có mã";
                                const major =
                                    student.major ||
                                    student.majorName ||
                                    student.majorId ||
                                    "Chưa có ngành";
                                const className =
                                    student.className ||
                                    student.classId ||
                                    "";

                                return (
                                    <TouchableOpacity
                                        key={String(
                                            student.id || code
                                        )}
                                        accessibilityRole="button"
                                        onPress={() =>
                                            goTo("StudentManagement")
                                        }
                                        style={styles.studentPreviewRow}
                                    >
                                        <View style={styles.studentPreviewAvatar}>
                                            <Text
                                                style={
                                                    styles.studentPreviewAvatarText
                                                }
                                            >
                                                {name.charAt(0).toUpperCase()}
                                            </Text>
                                        </View>
                                        <View style={styles.studentPreviewInfo}>
                                            <Text
                                                numberOfLines={1}
                                                style={styles.studentPreviewName}
                                            >
                                                {name}
                                            </Text>
                                            <Text
                                                numberOfLines={1}
                                                style={styles.studentPreviewMeta}
                                            >
                                                {code} · {major}
                                                {className
                                                    ? ` · ${className}`
                                                    : ""}
                                            </Text>
                                        </View>
                                        <Ionicons
                                            name="chevron-forward"
                                            size={17}
                                            color="#98A2B3"
                                        />
                                    </TouchableOpacity>
                                );
                            })
                        ) : (
                            <Text style={styles.studentPreviewEmpty}>
                                Chưa có sinh viên. Khi có tài khoản sinh viên,
                                danh sách sẽ hiển thị tại đây.
                            </Text>
                        )}
                    </View>
                )}


                {/* ==================================================
                    QUẢN LÝ
                ================================================== */}

                <Text style={styles.sectionTitle}>
                    Quản lý
                </Text>


                <ManagementSection
                    icon="people-outline"
                    title="Sinh viên & lớp học"
                    description="Quản lý người học và tổ chức lớp"
                >
                    {can("viewStudents") && (
                        <FunctionCard
                            icon="👨‍🎓"
                            title="Quản lý sinh viên"
                            description="Xem danh sách, khoa, ngành và lớp"
                            onPress={() => goTo("StudentManagement")}
                        />
                    )}
                    <FunctionCard
                        icon="🏫"
                        title="Quản lý lớp"
                        description="Tạo, tìm kiếm và quản lý các lớp học"
                        onPress={() => goTo("ClassManagement")}
                    />
                </ManagementSection>

                {can("manageSubjects") && (
                    <ManagementSection
                        icon="book-outline"
                        title="Môn học"
                        description="Phân công môn học cho lớp được phụ trách"
                    >
                        <FunctionCard
                            icon="📚"
                            title="Quản lý môn học"
                            description="Chọn môn và phân công cho các lớp của bạn"
                            onPress={() =>
                                goTo("SubjectManagement")
                            }
                        />
                    </ManagementSection>
                )}

                {(can("viewQuestions") ||
                    can("createExam") ||
                    can("viewExams")) && (
                    <ManagementSection
                        icon="library-outline"
                        title="Câu hỏi & đề thi"
                        description="Chuẩn bị nội dung và quản lý đề"
                    >
                        {can("viewQuestions") && (
                            <FunctionCard
                                icon="❓"
                                title="Quản lý câu hỏi"
                                description="Tạo và quản lý ngân hàng câu hỏi"
                                onPress={() =>
                                    goTo("QuestionManagement")
                                }
                            />
                        )}
                        {can("createExam") && (
                            <FunctionCard
                                icon="📝"
                                title="Tạo đề thi"
                                description="Tạo đề từ ngân hàng câu hỏi"
                                onPress={() => goTo("CreateExam")}
                            />
                        )}
                        {can("viewExams") && (
                            <FunctionCard
                                icon="📋"
                                title="Danh sách đề"
                                description="Xem và quản lý các đề đã tạo"
                                onPress={() =>
                                    goTo("TeacherExamList")
                                }
                            />
                        )}
                    </ManagementSection>
                )}

                {(can("assignExam") || can("viewResults")) && (
                    <ManagementSection
                        icon="stats-chart-outline"
                        title="Giao đề & kết quả"
                        description="Phân phối bài và theo dõi tiến độ"
                    >
                        {can("assignExam") && (
                            <FunctionCard
                                icon="📤"
                                title="Giao đề"
                                description="Giao đề theo khoa và ngành"
                                onPress={() => goTo("Assignment")}
                            />
                        )}
                        {can("viewResults") && (
                            <FunctionCard
                                icon="📊"
                                title="Kết quả sinh viên"
                                description="Xem điểm và kết quả làm bài"
                                onPress={() => goTo("StudentResult")}
                            />
                        )}
                        {can("viewResults") && (
                            <FunctionCard
                                icon="📄"
                                title="Bài làm sinh viên"
                                description="Xem chi tiết bài làm đã nộp"
                                onPress={() => goTo("StudentAnswer")}
                            />
                        )}
                    </ManagementSection>
                )}


                {/* ==================================================
                    ĐĂNG XUẤT
                ================================================== */}

                <TouchableOpacity

                    style={styles.logoutButton}

                    activeOpacity={0.8}

                    onPress={handleLogout}

                >

                    <Ionicons
                        name="log-out-outline"
                        size={21}
                        color="#D32F2F"
                    />

                    <Text style={styles.logoutText}>
                        ĐĂNG XUẤT
                    </Text>

                </TouchableOpacity>


            </ScrollView>

        </View>

    );

}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor: "#F3F6FA"

    },


    scrollContent: {

        padding: 16,

        paddingBottom: 40

    },


    // ========================================================
    // SECTION
    // ========================================================

    sectionTitle: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#222222",

        marginBottom: 12,

        marginTop: 2

    },


    // ========================================================
    // STATISTICS
    // ========================================================

    statsRow: {

        flexDirection: "row",

        gap: 10,

        marginBottom: 24

    },


    statCard: {

        flex: 1,

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        paddingVertical: 17,

        alignItems: "center",

        elevation: 2,

        shadowColor: "#000",

        shadowOpacity: 0.07,

        shadowRadius: 4,

        shadowOffset: {

            width: 0,

            height: 2

        }

    },


    statCardDisabled: {

        opacity: 0.45

    },


    statIcon: {

        fontSize: 23,

        marginBottom: 5

    },


    statNumber: {

        fontSize: 21,

        fontWeight: "bold",

        color: "#0068B7"

    },


    statLabel: {

        fontSize: 12,

        color: "#666666",

        marginTop: 3,

        textAlign: "center"

    },

    studentPreview: {
        backgroundColor: "#FFFFFF",
        borderColor: "#E5EAF1",
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 24,
        paddingHorizontal: 15,
        paddingVertical: 14
    },

    studentPreviewHeader: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8
    },

    studentPreviewTitle: {
        color: "#1C2B3A",
        fontSize: 16,
        fontWeight: "700"
    },

    studentPreviewSubtitle: {
        color: "#788596",
        fontSize: 12,
        marginTop: 3
    },

    studentPreviewLink: {
        alignItems: "center",
        flexDirection: "row",
        paddingVertical: 6
    },

    studentPreviewLinkText: {
        color: "#1976D2",
        fontSize: 12,
        fontWeight: "700"
    },

    studentPreviewRow: {
        alignItems: "center",
        borderTopColor: "#EEF1F5",
        borderTopWidth: 1,
        flexDirection: "row",
        minHeight: 62,
        paddingVertical: 9
    },

    studentPreviewAvatar: {
        alignItems: "center",
        backgroundColor: "#EAF3FF",
        borderRadius: 20,
        height: 40,
        justifyContent: "center",
        marginRight: 11,
        width: 40
    },

    studentPreviewAvatarText: {
        color: "#1769AA",
        fontSize: 15,
        fontWeight: "700"
    },

    studentPreviewInfo: {
        flex: 1,
        marginRight: 8
    },

    studentPreviewName: {
        color: "#243447",
        fontSize: 13,
        fontWeight: "700"
    },

    studentPreviewMeta: {
        color: "#7A8796",
        fontSize: 11,
        marginTop: 4
    },

    studentPreviewEmpty: {
        borderTopColor: "#EEF1F5",
        borderTopWidth: 1,
        color: "#7A8796",
        fontSize: 12,
        lineHeight: 18,
        paddingTop: 12
    },

    managementGroup: {
        backgroundColor: "#EEF4FA",
        borderColor: "#E2EAF3",
        borderRadius: 18,
        borderWidth: 1,
        marginBottom: 15,
        padding: 12
    },

    managementGroupHeader: {
        alignItems: "center",
        flexDirection: "row",
        marginBottom: 10,
        paddingHorizontal: 2
    },

    managementGroupIcon: {
        alignItems: "center",
        backgroundColor: "#DCEBFA",
        borderRadius: 12,
        height: 38,
        justifyContent: "center",
        marginRight: 10,
        width: 38
    },

    managementGroupCopy: {
        flex: 1
    },

    managementGroupTitle: {
        color: "#173B5E",
        fontSize: 14,
        fontWeight: "800"
    },

    managementGroupDescription: {
        color: "#708196",
        fontSize: 11,
        marginTop: 3
    },

    // ========================================================
    // FUNCTION CARD
    // ========================================================

    functionCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        minHeight: 78,

        paddingHorizontal: 15,

        marginBottom: 11,

        flexDirection: "row",

        alignItems: "center",

        elevation: 2,

        shadowColor: "#000",

        shadowOpacity: 0.06,

        shadowRadius: 4,

        shadowOffset: {

            width: 0,

            height: 2

        }

    },


    functionCardDisabled: {

        opacity: 0.5

    },


    functionIcon: {

        width: 48,

        height: 48,

        borderRadius: 13,

        backgroundColor: "#EEF7FF",

        justifyContent: "center",

        alignItems: "center"

    },


    functionIconText: {

        fontSize: 23

    },


    functionContent: {

        flex: 1,

        marginLeft: 13,

        marginRight: 8

    },


    functionTitle: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#222222"

    },


    functionDescription: {

        fontSize: 12,

        color: "#777777",

        marginTop: 4,

        lineHeight: 17

    },


    // ========================================================
    // LOGOUT
    // ========================================================

    logoutButton: {

        height: 54,

        borderRadius: 12,

        borderWidth: 1,

        borderColor: "#E0BABA",

        backgroundColor: "#FFF7F7",

        flexDirection: "row",

        justifyContent: "center",

        alignItems: "center",

        marginTop: 15

    },


    logoutText: {

        color: "#D32F2F",

        fontSize: 15,

        fontWeight: "bold",

        marginLeft: 8

    }

});
