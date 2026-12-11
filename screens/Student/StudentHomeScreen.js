/**
 * ============================================================
 * StudentHomeScreen.js
 * ------------------------------------------------------------
 * Trang chính SINH VIÊN
 *
 * Luồng:
 *
 * Đăng nhập
 *      ↓
 * StudentHome
 *      ↓
 * ┌───────────────────────────────┐
 * │ Thông tin sinh viên           │
 * │ Năng lực hiện tại             │
 * │ Điểm gần nhất                 │
 * └───────────────────────────────┘
 *
 *      ↓
 *
 * ┌───────────────────────────────┐
 * │ Làm bài                       │
 * │ Lộ trình học tập              │
 * │ Tiến độ học tập               │
 * │ Môn học                       │
 * └───────────────────────────────┘
 *
 * ============================================================
 */

import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    RefreshControl
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getCurrentStoredUser
} from "../../services/storageService";

import {
    getAssignmentsForStudent
} from "../../services/assignmentService";

import {
    getSubjects
} from "../../services/subjectService";

import {
    getSubjectAssignmentsForStudent
} from "../../services/subjectAssignmentService";


export default function StudentHomeScreen({
    navigation,
    onLogout
}) {

    // ========================================================
    // STATE
    // ========================================================

    const [user, setUser] = useState(null);

    const [subjects, setSubjects] =
        useState([]);

    const [assignmentCount, setAssignmentCount] =
        useState(0);

    const [refreshing, setRefreshing] =
        useState(false);


    // ========================================================
    // LOAD DATA
    // ========================================================

    const loadData = async () => {

        try {

            // ------------------------------------------------
            // USER HIỆN TẠI
            // ------------------------------------------------

            const currentUser =
                await getCurrentStoredUser();

            setUser(currentUser);


            // ------------------------------------------------
            // MÔN HỌC
            // ------------------------------------------------

            const [
                subjectData,
                subjectAssignments
            ] = await Promise.all([
                getSubjects(),
                getSubjectAssignmentsForStudent(currentUser)
            ]);

            const assignedSubjectIds = new Set(
                subjectAssignments.map(
                    assignment => String(assignment.subjectId)
                )
            );

            setSubjects(
                (Array.isArray(subjectData) ? subjectData : [])
                    .filter(subject =>
                        subject.status !== "inactive" &&
                        assignedSubjectIds.has(String(subject.id))
                    )
            );


            // ------------------------------------------------
            // BÀI ĐƯỢC GIAO
            // ------------------------------------------------

            const assignments =
                await getAssignmentsForStudent(
                    currentUser
                );

            setAssignmentCount(assignments.length);

        } catch (error) {

            console.log(
                "STUDENT HOME LOAD ERROR:",
                error
            );

        }

    };


    // ========================================================
    // LOAD LẠI MỖI KHI QUAY VỀ TRANG CHỦ
    // ========================================================

    useFocusEffect(

        useCallback(() => {

            loadData();

        }, [])

    );


    // ========================================================
    // REFRESH
    // ========================================================

    const handleRefresh = async () => {

        setRefreshing(true);

        await loadData();

        setRefreshing(false);

    };


    // ========================================================
    // TÊN SINH VIÊN
    // ========================================================

    const studentName =
        user?.fullName ||
        user?.name ||
        user?.username ||
        "Sinh viên";


    // ========================================================
    // MÃ SINH VIÊN
    // ========================================================

   const studentCode =
    user?.studentCode ||
    user?.code ||
    user?.username ||
    "Chưa có";


    // ========================================================
    // LỚP
    // ========================================================

    const className =
        user?.className ||
        user?.classId ||
        "Chưa có";


    // ========================================================
    // KHOA
    // ========================================================

    const facultyName =
        user?.facultyName ||
        user?.facultyId ||
        "Chưa có";


    // ========================================================
    // CHỌN MÔN HỌC
    // ========================================================

    const handleSubjects = () => {

        navigation.navigate(
            "Subjects"
        );

    };


    // ========================================================
    // LÀM BÀI
    // ========================================================

    const handleExams = () => {

        navigation.navigate(
            "ExamList"
        );

    };


    // ========================================================
    // LỘ TRÌNH
    // ========================================================

    const handleLearningPath = () => {

        navigation.navigate(
            "LearningPath"
        );

    };


    // ========================================================
    // TIẾN ĐỘ
    // ========================================================

    const handleProgress = () => {

        navigation.navigate(
            "Progress"
        );

    };


    // ========================================================
    // PROFILE
    // ========================================================

    const handleProfile = () => {

        navigation.navigate(
            "Profile"
        );

    };


    // ========================================================
    // LOGOUT
    // ========================================================

    const handleLogout = async () => {

        if (onLogout) {

            await onLogout();

        }

    };


    // ========================================================
    // RENDER
    // ========================================================

    return (

        <View style={styles.container}>

            <ScrollView

                showsVerticalScrollIndicator={false}

                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                    />
                }

                contentContainerStyle={
                    styles.scrollContent
                }

            >

                {/* ==================================================
                    HEADER
                ================================================== */}

                <View style={styles.header}>

                    <View style={styles.headerLeft}>

                        <Text style={styles.welcome}>
                            Xin chào 👋
                        </Text>

                        <Text style={styles.studentName}>
                            {studentName}
                        </Text>

                        <Text style={styles.roleText}>
                            SINH VIÊN
                        </Text>

                    </View>


                </View>


                {/* ==================================================
                    THÔNG TIN SINH VIÊN
                ================================================== */}

                <View style={styles.studentInfoCard}>

                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            MÃ SINH VIÊN
                        </Text>

                        <Text style={styles.infoValue}>
                            {studentCode}
                        </Text>

                    </View>


                    <View style={styles.infoDivider} />


                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            LỚP
                        </Text>

                        <Text style={styles.infoValue}>
                            {className}
                        </Text>

                    </View>


                    <View style={styles.infoDivider} />


                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            KHOA
                        </Text>

                        <Text
                            style={styles.infoValue}
                            numberOfLines={1}
                        >
                            {facultyName}
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    NĂNG LỰC
                ================================================== */}

                <View style={styles.levelCard}>

                    <View style={styles.levelContent}>

                        <Text style={styles.levelSmallTitle}>
                            NĂNG LỰC HIỆN TẠI
                        </Text>

                        <Text style={styles.levelText}>
                            Chưa đánh giá
                        </Text>

                        <Text style={styles.levelDescription}>
                            Hãy hoàn thành bài kiểm tra đầu tiên
                            để hệ thống xác định năng lực của bạn.
                        </Text>

                    </View>


                    <View style={styles.levelIconContainer}>

                        <Text style={styles.levelIcon}>
                            ⭐
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    THỐNG KÊ
                ================================================== */}

                <Text style={styles.sectionTitle}>
                    Tổng quan học tập
                </Text>


                <View style={styles.statisticsRow}>

                    {/* MÔN */}

                    <View style={styles.statCard}>

                        <View style={styles.statIconBox}>
                            <Text style={styles.statIcon}>
                                📚
                            </Text>
                        </View>

                        <Text style={styles.statNumber}>
                            {subjects.length}
                        </Text>

                        <Text style={styles.statLabel}>
                            Môn học
                        </Text>

                    </View>


                    {/* BÀI ĐƯỢC GIAO */}

                    <View style={styles.statCard}>

                        <View style={styles.statIconBox}>
                            <Text style={styles.statIcon}>
                                📝
                            </Text>
                        </View>

                        <Text style={styles.statNumber}>
                            {assignmentCount}
                        </Text>

                        <Text style={styles.statLabel}>
                            Bài được giao
                        </Text>

                    </View>


                    {/* TIẾN ĐỘ */}

                    <View style={styles.statCard}>

                        <View style={styles.statIconBox}>
                            <Text style={styles.statIcon}>
                                📈
                            </Text>
                        </View>

                        <Text style={styles.statNumber}>
                            0%
                        </Text>

                        <Text style={styles.statLabel}>
                            Tiến độ
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    CHỨC NĂNG CHÍNH
                ================================================== */}

                <Text style={styles.sectionTitle}>
                    Chức năng học tập
                </Text>


                {/* ==================================================
                    LÀM BÀI
                ================================================== */}

                <TouchableOpacity
                    style={styles.mainCard}
                    onPress={handleExams}
                    activeOpacity={0.85}
                >

                    <View style={styles.mainIconBox}>

                        <Text style={styles.mainIcon}>
                            📝
                        </Text>

                    </View>


                    <View style={styles.cardContent}>

                        <Text style={styles.mainCardTitle}>
                            Làm bài
                        </Text>

                        <Text style={styles.mainCardDescription}>
                            Xem và làm các đề thi được giao
                        </Text>

                    </View>


                    <Text style={styles.arrow}>
                        ›
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    LỘ TRÌNH
                ================================================== */}

                <TouchableOpacity
                    style={styles.normalCard}
                    onPress={handleLearningPath}
                    activeOpacity={0.8}
                >

                    <View style={styles.iconBox}>

                        <Text style={styles.icon}>
                            🧭
                        </Text>

                    </View>


                    <View style={styles.cardContent}>

                        <Text style={styles.cardTitle}>
                            Lộ trình học tập
                        </Text>

                        <Text style={styles.cardDescription}>
                            Xem lộ trình được đề xuất theo năng lực
                        </Text>

                    </View>


                    <Text style={styles.arrow}>
                        ›
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    TIẾN ĐỘ
                ================================================== */}

                <TouchableOpacity
                    style={styles.normalCard}
                    onPress={handleProgress}
                    activeOpacity={0.8}
                >

                    <View style={styles.iconBox}>

                        <Text style={styles.icon}>
                            📈
                        </Text>

                    </View>


                    <View style={styles.cardContent}>

                        <Text style={styles.cardTitle}>
                            Tiến độ học tập
                        </Text>

                        <Text style={styles.cardDescription}>
                            Theo dõi kết quả và quá trình học
                        </Text>

                    </View>


                    <Text style={styles.arrow}>
                        ›
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    MÔN HỌC
                ================================================== */}

                <TouchableOpacity
                    style={styles.normalCard}
                    onPress={handleSubjects}
                    activeOpacity={0.8}
                >

                    <View style={styles.iconBox}>

                        <Text style={styles.icon}>
                            📚
                        </Text>

                    </View>


                    <View style={styles.cardContent}>

                        <Text style={styles.cardTitle}>
                            Môn học
                        </Text>

                        <Text style={styles.cardDescription}>
                            Xem các môn học của bạn
                        </Text>

                    </View>


                    <Text style={styles.arrow}>
                        ›
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    DANH SÁCH MÔN HỌC
                ================================================== */}

                <View style={styles.subjectHeader}>

                    <Text style={styles.sectionTitleNoMargin}>
                        Môn học
                    </Text>

                    <TouchableOpacity
                        onPress={handleSubjects}
                    >

                        <Text style={styles.viewAll}>
                            Xem tất cả
                        </Text>

                    </TouchableOpacity>

                </View>


                {
                    subjects.length === 0

                        ?

                        (

                            <View style={styles.emptyCard}>

                                <Text style={styles.emptyIcon}>
                                    📚
                                </Text>

                                <Text style={styles.emptyTitle}>
                                    Chưa có môn học
                                </Text>

                                <Text style={styles.emptyText}>
                                    Hiện chưa có môn học nào được
                                    đăng ký cho sinh viên.
                                </Text>

                            </View>

                        )

                        :

                        (

                            subjects
                                .slice(0, 5)
                                .map((subject) => {

                                    const subjectName =
                                        subject.subjectName ||
                                        subject.name ||
                                        "Môn học";

                                    const subjectCode =
                                        subject.subjectCode ||
                                        subject.code ||
                                        "Chưa có mã môn";

                                    return (

                                        <TouchableOpacity

                                            key={String(subject.id)}

                                            style={
                                                styles.subjectCard
                                            }

                                            activeOpacity={0.8}

                                            onPress={() =>
                                                navigation.navigate(
                                                    "ExamList",
                                                    {
                                                        subjectId:
                                                            subject.id,
                                                        subjectName:
                                                            subjectName
                                                    }
                                                )
                                            }

                                        >

                                            <View
                                                style={
                                                    styles.subjectIconBox
                                                }
                                            >

                                                <Text
                                                    style={
                                                        styles.subjectIcon
                                                    }
                                                >
                                                    📖
                                                </Text>

                                            </View>


                                            <View
                                                style={
                                                    styles.subjectContent
                                                }
                                            >

                                                <Text
                                                    style={
                                                        styles.subjectName
                                                    }
                                                >
                                                    {subjectName}
                                                </Text>

                                                <Text
                                                    style={
                                                        styles.subjectCode
                                                    }
                                                >
                                                    {subjectCode}
                                                </Text>

                                            </View>


                                            <Text
                                                style={
                                                    styles.subjectArrow
                                                }
                                            >
                                                ›
                                            </Text>

                                        </TouchableOpacity>

                                    );

                                })

                        )
                }


                {/* ==================================================
                    FOOTER
                ================================================== */}

                <TouchableOpacity
                    style={styles.profileButton}
                    onPress={handleProfile}
                >

                    <Text style={styles.profileIcon}>
                        👤
                    </Text>

                    <Text style={styles.profileText}>
                        Thông tin cá nhân
                    </Text>

                </TouchableOpacity>


                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >

                    <Text style={styles.logoutIcon}>
                        🚪
                    </Text>

                    <Text style={styles.logoutText}>
                        Đăng xuất
                    </Text>

                </TouchableOpacity>


                <View style={styles.bottomSpace} />

            </ScrollView>

        </View>

    );

}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    // ========================================================
    // CONTAINER
    // ========================================================

    container: {
        flex: 1,
        backgroundColor: "#F3F6FA"
    },

    scrollContent: {
        paddingBottom: 30
    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {
        backgroundColor: "#1976D2",
        paddingTop: 25,
        paddingHorizontal: 20,
        paddingBottom: 25,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    headerLeft: {
        flex: 1
    },

    welcome: {
        color: "#DDEEFF",
        fontSize: 14,
        marginBottom: 3
    },

    studentName: {
        color: "#FFFFFF",
        fontSize: 24,
        fontWeight: "800"
    },

    roleText: {
        color: "#DDEEFF",
        fontSize: 11,
        fontWeight: "700",
        marginTop: 5,
        letterSpacing: 1
    },

    // ========================================================
    // INFO
    // ========================================================

    studentInfoCard: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 15,
        marginTop: -5,
        borderRadius: 15,
        padding: 15,
        flexDirection: "row",
        alignItems: "center",
        elevation: 3
    },

    infoItem: {
        flex: 1
    },

    infoDivider: {
        width: 1,
        height: 35,
        backgroundColor: "#E5E7EB",
        marginHorizontal: 8
    },

    infoLabel: {
        color: "#8A94A6",
        fontSize: 9,
        fontWeight: "700",
        marginBottom: 4
    },

    infoValue: {
        color: "#172B4D",
        fontSize: 12,
        fontWeight: "700"
    },


    // ========================================================
    // LEVEL
    // ========================================================

    levelCard: {
        marginHorizontal: 15,
        marginTop: 18,
        backgroundColor: "#1976D2",
        borderRadius: 18,
        padding: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    levelContent: {
        flex: 1,
        paddingRight: 10
    },

    levelSmallTitle: {
        color: "#DDEEFF",
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 0.5
    },

    levelText: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "800",
        marginTop: 5
    },

    levelDescription: {
        color: "#E5F1FF",
        fontSize: 12,
        lineHeight: 18,
        marginTop: 6
    },

    levelIconContainer: {
        width: 65,
        height: 65,
        borderRadius: 33,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center"
    },

    levelIcon: {
        fontSize: 34
    },


    // ========================================================
    // SECTION
    // ========================================================

    sectionTitle: {
        marginHorizontal: 15,
        marginTop: 23,
        marginBottom: 12,
        color: "#172B4D",
        fontSize: 18,
        fontWeight: "800"
    },

    sectionTitleNoMargin: {
        color: "#172B4D",
        fontSize: 18,
        fontWeight: "800"
    },


    // ========================================================
    // STATISTICS
    // ========================================================

    statisticsRow: {
        flexDirection: "row",
        marginHorizontal: 15,
        gap: 10
    },

    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        paddingVertical: 15,
        alignItems: "center",
        elevation: 2
    },

    statIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#EEF5FF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 7
    },

    statIcon: {
        fontSize: 19
    },

    statNumber: {
        color: "#1976D2",
        fontSize: 21,
        fontWeight: "800"
    },

    statLabel: {
        color: "#7A8494",
        fontSize: 11,
        marginTop: 3,
        textAlign: "center"
    },


    // ========================================================
    // MAIN CARD
    // ========================================================

    mainCard: {
        marginHorizontal: 15,
        marginBottom: 10,
        backgroundColor: "#1976D2",
        borderRadius: 16,
        padding: 17,
        flexDirection: "row",
        alignItems: "center",
        elevation: 3
    },

    mainIconBox: {
        width: 52,
        height: 52,
        borderRadius: 13,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center"
    },

    mainIcon: {
        fontSize: 26
    },

    mainCardTitle: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "800"
    },

    mainCardDescription: {
        color: "#DDEEFF",
        fontSize: 12,
        marginTop: 4
    },


    // ========================================================
    // NORMAL CARD
    // ========================================================

    normalCard: {
        marginHorizontal: 15,
        marginBottom: 10,
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        elevation: 2
    },

    iconBox: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: "#EEF5FF",
        justifyContent: "center",
        alignItems: "center"
    },

    icon: {
        fontSize: 25
    },

    cardContent: {
        flex: 1,
        marginLeft: 14
    },

    cardTitle: {
        color: "#172B4D",
        fontSize: 16,
        fontWeight: "750"
    },

    cardDescription: {
        color: "#7A8494",
        fontSize: 12,
        marginTop: 4
    },

    arrow: {
        color: "#A0A7B2",
        fontSize: 30,
        marginLeft: 8
    },


    // ========================================================
    // SUBJECT HEADER
    // ========================================================

    subjectHeader: {
        marginHorizontal: 15,
        marginTop: 12,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    viewAll: {
        color: "#1976D2",
        fontSize: 13,
        fontWeight: "700"
    },


    // ========================================================
    // SUBJECT CARD
    // ========================================================

    subjectCard: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 15,
        marginBottom: 10,
        borderRadius: 14,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        elevation: 1
    },

    subjectIconBox: {
        width: 45,
        height: 45,
        borderRadius: 11,
        backgroundColor: "#EEF5FF",
        justifyContent: "center",
        alignItems: "center"
    },

    subjectIcon: {
        fontSize: 22
    },

    subjectContent: {
        flex: 1,
        marginLeft: 13
    },

    subjectName: {
        color: "#172B4D",
        fontSize: 15,
        fontWeight: "700"
    },

    subjectCode: {
        color: "#8A94A6",
        fontSize: 12,
        marginTop: 3
    },

    subjectArrow: {
        color: "#1976D2",
        fontSize: 28
    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyCard: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 15,
        borderRadius: 15,
        padding: 25,
        alignItems: "center"
    },

    emptyIcon: {
        fontSize: 35,
        marginBottom: 8
    },

    emptyTitle: {
        color: "#172B4D",
        fontSize: 16,
        fontWeight: "700"
    },

    emptyText: {
        color: "#8A94A6",
        fontSize: 12,
        textAlign: "center",
        marginTop: 5,
        lineHeight: 18
    },


    // ========================================================
    // PROFILE / LOGOUT
    // ========================================================

    profileButton: {
        marginHorizontal: 15,
        marginTop: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 13,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center"
    },

    profileIcon: {
        fontSize: 20,
        marginRight: 8
    },

    profileText: {
        color: "#172B4D",
        fontSize: 15,
        fontWeight: "700"
    },

    logoutButton: {
        marginHorizontal: 15,
        marginTop: 10,
        backgroundColor: "#FFF0F0",
        borderRadius: 13,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center"
    },

    logoutIcon: {
        fontSize: 20,
        marginRight: 8
    },

    logoutText: {
        color: "#D32F2F",
        fontSize: 15,
        fontWeight: "700"
    },

    bottomSpace: {
        height: 30
    }

});