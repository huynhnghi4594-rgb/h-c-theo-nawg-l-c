import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import {
    getUsers
} from "../../services/storageService";

import {
    getFaculties
} from "../../services/facultyService";


export default function SuperAdminDashboardScreen({
    navigation
}) {

    // ============================================================
    // STATE THỐNG KÊ
    // ============================================================

    const [studentCount, setStudentCount] = useState(0);

    const [teacherCount, setTeacherCount] = useState(0);

    const [facultyCount, setFacultyCount] = useState(0);

    const [majorCount, setMajorCount] = useState(0);


    // ============================================================
    // TẢI THỐNG KÊ
    // ============================================================

    const loadStatistics = async () => {

        try {

            // ----------------------------------------------------
            // LẤY USER
            // ----------------------------------------------------

            const users = await getUsers();

            const userList =
                Array.isArray(users)
                    ? users
                    : [];


            // ----------------------------------------------------
            // ĐẾM SINH VIÊN
            // ----------------------------------------------------

            const students =
                userList.filter(
                    item =>
                        item.role === "student"
                );


            // ----------------------------------------------------
            // ĐẾM GIẢNG VIÊN
            // ----------------------------------------------------

            const teachers =
                userList.filter(
                    item =>
                        item.role === "teacher"
                );


            setStudentCount(
                students.length
            );

            setTeacherCount(
                teachers.length
            );


            // ----------------------------------------------------
            // LẤY KHOA + NGÀNH
            // ----------------------------------------------------

            const faculties =
                await getFaculties();

            const facultyList =
                Array.isArray(faculties)
                    ? faculties
                    : [];


            setFacultyCount(
                facultyList.length
            );


            let totalMajors = 0;


            facultyList.forEach(
                faculty => {

                    if (
                        Array.isArray(
                            faculty.majors
                        )
                    ) {

                        totalMajors +=
                            faculty.majors.length;

                    }

                }
            );


            setMajorCount(
                totalMajors
            );


            console.log(
                "===== SUPER ADMIN STATISTICS ====="
            );

            console.log(
                "Tổng user:",
                userList.length
            );

            console.log(
                "Sinh viên:",
                students.length
            );

            console.log(
                "Giảng viên:",
                teachers.length
            );

            console.log(
                "Khoa:",
                facultyList.length
            );

            console.log(
                "Ngành:",
                totalMajors
            );

        } catch (error) {

            console.log(
                "LOAD DASHBOARD STATISTICS ERROR:",
                error
            );

        }

    };


    // ============================================================
    // TỰ ĐỘNG TẢI MỖI KHI VÀO LẠI DASHBOARD
    // ============================================================

    useFocusEffect(

        useCallback(() => {

            loadStatistics();

        }, [])

    );


    // ============================================================
    // ĐIỀU HƯỚNG
    // ============================================================

    const goTo = (screen) => {

        navigation.navigate(screen);

    };

    const statistics = [
        {
            title: "Sinh viên",
            count: studentCount,
            caption: "Hồ sơ đang quản lý",
            icon: "people-outline",
            color: "#2563EB",
            tint: "#EAF1FF",
            screen: "StudentManagement"
        },
        {
            title: "Giảng viên",
            count: teacherCount,
            caption: "Tài khoản giảng dạy",
            icon: "school-outline",
            color: "#7C3AED",
            tint: "#F2EBFF",
            screen: "TeacherManagement"
        },
        {
            title: "Khoa",
            count: facultyCount,
            caption: "Đơn vị đào tạo",
            icon: "business-outline",
            color: "#0891B2",
            tint: "#E5F8FC",
            screen: "FacultyManagement"
        },
        {
            title: "Ngành",
            count: majorCount,
            caption: "Chương trình đào tạo",
            icon: "library-outline",
            color: "#D97706",
            tint: "#FFF4E5",
            screen: "FacultyManagement"
        }
    ];


    // ============================================================
    // GIAO DIỆN
    // ============================================================

    return (

        <View style={styles.container}>

            <ScrollView

                contentContainerStyle={
                    styles.content
                }

                showsVerticalScrollIndicator={
                    false
                }

            >

                <View style={styles.hero}>
                    <View style={styles.heroOrbLarge} />
                    <View style={styles.heroOrbSmall} />
                    <View style={styles.heroCopy}>
                        <Text style={styles.heroEyebrow}>
                            SUPER ADMIN  /  CONTROL CENTER
                        </Text>
                        <Text style={styles.heroTitle}>
                            Trung tâm{"\n"}điều hành
                        </Text>
                        <Text style={styles.heroDescription}>
                            Theo dõi và quản lý toàn bộ hệ thống đào tạo.
                        </Text>
                        <View style={styles.heroBadge}>
                            <Ionicons
                                name="shield-checkmark"
                                size={14}
                                color="#BFE6FF"
                            />
                            <Text style={styles.heroBadgeText}>
                                QUẢN TRỊ HỆ THỐNG
                            </Text>
                        </View>
                    </View>
                    <View style={styles.heroIcon}>
                        <Ionicons
                            name="analytics-outline"
                            size={34}
                            color="#FFFFFF"
                        />
                    </View>
                </View>

                {/* ==================================================
                    THỐNG KÊ
                ================================================== */}

                <View style={styles.sectionHeading}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Tổng quan hệ thống
                        </Text>
                        <Text style={styles.sectionSubtitle}>
                            Chạm vào chỉ số để quản lý trực tiếp
                        </Text>
                    </View>
                    <Ionicons
                        name="stats-chart"
                        size={20}
                        color="#7B8AA3"
                    />
                </View>

                <View style={styles.statisticsGrid}>
                    {statistics.map(item => (
                        <TouchableOpacity
                            key={item.title}
                            accessibilityRole="button"
                            accessibilityLabel={`Mở quản lý ${item.title}`}
                            activeOpacity={0.82}
                            style={styles.statCard}
                            onPress={() => goTo(item.screen)}
                        >
                            <View style={styles.statCardTop}>
                                <View
                                    style={[
                                        styles.statIconWrap,
                                        { backgroundColor: item.tint }
                                    ]}
                                >
                                    <Ionicons
                                        name={item.icon}
                                        size={21}
                                        color={item.color}
                                    />
                                </View>
                                <View style={styles.statArrow}>
                                    <Ionicons
                                        name="arrow-up-outline"
                                        size={15}
                                        color={item.color}
                                    />
                                </View>
                            </View>
                            <Text style={styles.statNumber}>
                                {item.count}
                            </Text>
                            <Text style={styles.statTitle}>
                                {item.title}
                            </Text>
                            <Text style={styles.statCaption}>
                                {item.caption}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>


                {/* ==================================================
                    QUẢN LÝ
                ================================================== */}

                <View style={styles.managementHeading}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Khu vực quản trị
                        </Text>
                        <Text style={styles.sectionSubtitle}>
                            Các công cụ điều hành nhanh
                        </Text>
                    </View>
                    <View style={styles.shortcutCount}>
                        <Text style={styles.shortcutCountText}>06</Text>
                    </View>
                </View>


                <MenuCard
                    icon="shield-checkmark-outline"
                    iconColor="#7C3AED"
                    title="Phân quyền"
                    description="Cấp hoặc thu hồi quyền của Giảng viên và Sinh viên"
                    onPress={() =>
                        goTo("Permission")
                    }
                />


                <MenuCard
                    icon="business-outline"
                    iconColor="#0891B2"
                    title="Quản lý khoa"
                    description="Thêm, sửa, xóa và quản lý các khoa"
                    onPress={() =>
                        goTo("FacultyManagement")
                    }
                />


                <MenuCard
                    icon="library-outline"
                    iconColor="#D97706"
                    title="Quản lý ngành"
                    description="Quản lý ngành thuộc từng khoa"
                    onPress={() =>
                        goTo("FacultyManagement")
                    }
                />

                <MenuCard
                    icon="book-outline"
                    iconColor="#0F766E"
                    title="Quản lý môn học"
                    description="Thêm môn học và gắn với khoa, ngành"
                    onPress={() =>
                        goTo("SubjectManagement")
                    }
                />


                <MenuCard
                    icon="people-outline"
                    iconColor="#2563EB"
                    title="Quản lý sinh viên"
                    description="Xem và quản lý tài khoản sinh viên"
                    onPress={() =>
                        goTo("StudentManagement")
                    }
                />


                <MenuCard
                    icon="school-outline"
                    iconColor="#7C3AED"
                    title="Quản lý giảng viên"
                    description="Xem và quản lý tài khoản giảng viên"
                    onPress={() =>
                        goTo("TeacherManagement")
                    }
                />


            </ScrollView>

        </View>

    );

}


/* ============================================================
   MENU CARD
============================================================ */

function MenuCard({
    icon,
    iconColor = "#005BAC",
    title,
    description,
    onPress
}) {

    return (

        <TouchableOpacity

            style={styles.menuCard}

            onPress={onPress}

            activeOpacity={0.8}

        >

            <View style={styles.menuIcon}>

                <Ionicons
                    name={icon}
                    size={23}
                    color={iconColor}
                />

            </View>


            <View style={styles.menuContent}>

                <Text style={styles.menuTitle}>
                    {title}
                </Text>

                <Text style={styles.menuDescription}>
                    {description}
                </Text>

            </View>


            <View style={styles.arrow}>
                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color="#98A2B3"
                />
            </View>

        </TouchableOpacity>

    );

}


/* ============================================================
   STYLE
============================================================ */

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },

    content: {
        padding: 18,
        paddingBottom: 44
    },

    hero: {
        minHeight: 224,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        overflow: "hidden",
        position: "relative",
        padding: 22,
        marginBottom: 26,
        borderRadius: 24,
        backgroundColor: "#0B3470",
        elevation: 7,
        shadowColor: "#0B3470",
        shadowOffset: { width: 0, height: 7 },
        shadowOpacity: 0.22,
        shadowRadius: 14
    },
    heroOrbLarge: {
        position: "absolute",
        width: 210,
        height: 210,
        top: -92,
        right: -44,
        borderRadius: 105,
        backgroundColor: "rgba(73, 158, 255, 0.16)"
    },
    heroOrbSmall: {
        position: "absolute",
        width: 142,
        height: 142,
        right: 68,
        bottom: -96,
        borderRadius: 71,
        backgroundColor: "rgba(127, 196, 255, 0.12)"
    },
    heroCopy: {
        flex: 1,
        zIndex: 1
    },
    heroEyebrow: {
        color: "#A8CBF3",
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 1.4
    },
    heroTitle: {
        marginTop: 12,
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "800",
        lineHeight: 35,
        letterSpacing: -0.5
    },
    heroDescription: {
        maxWidth: 250,
        marginTop: 8,
        color: "#C9DDF5",
        fontSize: 13,
        lineHeight: 19
    },
    heroBadge: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        marginTop: 15,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.12)"
    },
    heroBadgeText: {
        color: "#E8F4FF",
        fontSize: 9,
        fontWeight: "700",
        letterSpacing: 0.7
    },
    heroIcon: {
        width: 60,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        marginLeft: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.2)",
        backgroundColor: "rgba(255,255,255,0.12)"
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14
    },
    sectionTitle: {
        marginTop: 0,
        marginBottom: 4,
        color: "#15243B",
        fontSize: 19,
        fontWeight: "800",
        letterSpacing: -0.2
    },
    sectionSubtitle: {
        color: "#7A879B",
        fontSize: 12
    },
    statisticsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginBottom: 26
    },
    statCard: {
        flexBasis: "48%",
        flexGrow: 1,
        minHeight: 158,
        padding: 15,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E8EDF5",
        borderRadius: 18,
        elevation: 2,
        shadowColor: "#16365C",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10
    },
    statCardTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
    },
    statIconWrap: {
        width: 38,
        height: 38,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 13
    },
    statArrow: {
        width: 26,
        height: 26,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 13,
        backgroundColor: "#F5F7FA"
    },
    statNumber: {
        color: "#12223A",
        fontSize: 31,
        fontWeight: "800",
        lineHeight: 36
    },
    menuTitle: {
        marginTop: 2,
        color: "#26364D",
        fontSize: 14,
        fontWeight: "700"
    },
    statTitle: {
        marginTop: 2,
        color: "#26364D",
        fontSize: 14,
        fontWeight: "700"
    },
    statCaption: {
        marginTop: 4,
        color: "#8591A3",
        fontSize: 11
    },
    managementHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14
    },
    shortcutCount: {
        width: 34,
        height: 30,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 10,
        backgroundColor: "#E9F1FC"
    },
    shortcutCountText: {
        color: "#005BAC",
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 0.5
    },
    menuCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#E8EDF5",
        borderRadius: 17,
        backgroundColor: "#FFFFFF",
        elevation: 1,
        shadowColor: "#16365C",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.05,
        shadowRadius: 8
    },
    menuIcon: {
        width: 46,
        height: 46,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 15,
        backgroundColor: "#F0F5FC"
    },
    menuContent: {
        flex: 1,
        marginLeft: 13
    },
    menuDescription: {
        marginTop: 4,
        color: "#7A879B",
        fontSize: 12,
        lineHeight: 17
    },
    arrow: {
        marginLeft: 8
    }
});