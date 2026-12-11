/**
 * ==========================================================
 * StudentResultScreen.js
 * ----------------------------------------------------------
 * Giáo viên xem kết quả học tập của một sinh viên
 *
 * Chức năng:
 * - Hiển thị thông tin sinh viên
 * - Hiển thị tổng số bài đã làm
 * - Hiển thị điểm trung bình
 * - Hiển thị từng kết quả kiểm tra
 * - Hiển thị số câu đúng
 * - Hiển thị phần trăm
 * - Hiển thị xếp loại
 * - Hiển thị ngày làm bài
 * ==========================================================
 */

import React, {
    useMemo
} from "react";

import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity
} from "react-native";

import results from "../../data/results";

import subjects from "../../data/subjects";


export default function StudentResultScreen({
    route,
    navigation
}) {

    // ========================================================
    // NHẬN SINH VIÊN
    // ========================================================

    const student =
        route?.params?.student || null;


    // ========================================================
    // KIỂM TRA DỮ LIỆU
    // ========================================================

    if (!student) {

        return (

            <SafeAreaView style={styles.container}>

                <View style={styles.emptyBox}>

                    <Text style={styles.emptyIcon}>
                        👤
                    </Text>

                    <Text style={styles.emptyTitle}>
                        Không tìm thấy sinh viên
                    </Text>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() =>
                            navigation.goBack()
                        }
                    >

                        <Text style={styles.backText}>
                            QUAY LẠI
                        </Text>

                    </TouchableOpacity>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // LẤY MÃ SINH VIÊN
    // ========================================================

    const studentId =
        student.studentId ||
        student.id ||
        student.code;


    // ========================================================
    // LỌC KẾT QUẢ
    // ========================================================

    const studentResults = useMemo(() => {

        if (!Array.isArray(results)) {
            return [];
        }

        return results.filter(item => {

            const resultStudentId =
                item.studentId ||
                item.studentCode ||
                item.userId;

            return String(resultStudentId) ===
                String(studentId);

        });

    }, [studentId]);


    // ========================================================
    // TỔNG SỐ BÀI
    // ========================================================

    const totalTests =
        studentResults.length;


    // ========================================================
    // TÍNH ĐIỂM TRUNG BÌNH
    // ========================================================

    const averagePercent = useMemo(() => {

        if (studentResults.length === 0) {
            return 0;
        }

        const totalPercent =
            studentResults.reduce(
                (sum, item) => {

                    const percent =
                        Number(
                            item.percent || 0
                        );

                    return sum + percent;

                },
                0
            );

        return Math.round(
            totalPercent /
            studentResults.length
        );

    }, [studentResults]);


    // ========================================================
    // XẾP LOẠI CHUNG
    // ========================================================

    const getLevel = (percent) => {

        if (percent >= 80) {
            return "Giỏi";
        }

        if (percent >= 65) {
            return "Khá";
        }

        if (percent >= 50) {
            return "Trung bình";
        }

        return "Yếu";

    };


    const overallLevel =
        getLevel(averagePercent);


    // ========================================================
    // MÀU XẾP LOẠI
    // ========================================================

    const getLevelColor = (level) => {

        switch (level) {

            case "Giỏi":
                return "#4CAF50";

            case "Khá":
                return "#2196F3";

            case "Trung bình":
                return "#FF9800";

            case "Yếu":
                return "#F44336";

            default:
                return "#777777";

        }

    };


    // ========================================================
    // LẤY TÊN MÔN
    // ========================================================

    const getSubjectName = (
        item
    ) => {

        // Nếu result đã có tên môn
        if (item.subject) {
            return item.subject;
        }

        if (item.subjectName) {
            return item.subjectName;
        }

        // Nếu chỉ có subjectId
        const subject =
            Array.isArray(subjects)
                ? subjects.find(
                    subjectItem =>
                        String(subjectItem.id) ===
                        String(item.subjectId)
                )
                : null;

        return (
            subject?.name ||
            subject?.title ||
            `Môn ${item.subjectId || ""}`
        );

    };


    // ========================================================
    // RENDER KẾT QUẢ
    // ========================================================

    const renderResult = ({
        item,
        index
    }) => {

        const percent =
            Number(item.percent || 0);

        const level =
            item.level ||
            getLevel(percent);


        return (

            <View style={styles.resultCard}>

                {/* ==========================================
                    HEADER
                ========================================== */}

                <View style={styles.resultHeader}>

                    <View style={styles.resultHeaderLeft}>

                        <Text style={styles.resultNumber}>

                            Bài kiểm tra {index + 1}

                        </Text>

                        <Text style={styles.subject}>

                            {getSubjectName(item)}

                        </Text>

                    </View>


                    <View
                        style={[
                            styles.levelBadge,
                            {
                                backgroundColor:
                                    getLevelColor(level)
                            }
                        ]}
                    >

                        <Text style={styles.levelBadgeText}>

                            {level}

                        </Text>

                    </View>

                </View>


                {/* ==========================================
                    ĐIỂM
                ========================================== */}

                <View style={styles.scoreRow}>

                    <View style={styles.scoreBox}>

                        <Text style={styles.scoreLabel}>
                            Điểm
                        </Text>

                        <Text style={styles.scoreValue}>

                            {item.score ?? 0}
                            /
                            {item.total ?? 0}

                        </Text>

                    </View>


                    <View style={styles.scoreBox}>

                        <Text style={styles.scoreLabel}>
                            Phần trăm
                        </Text>

                        <Text style={styles.percentValue}>

                            {percent}%

                        </Text>

                    </View>

                </View>


                {/* ==========================================
                    THÔNG TIN
                ========================================== */}

                <View style={styles.infoBox}>

                    {item.correct !== undefined && (

                        <Text style={styles.infoText}>

                            ✓ Số câu đúng:{" "}

                            <Text style={styles.bold}>
                                {item.correct}
                            </Text>

                        </Text>

                    )}


                    {item.total !== undefined && (

                        <Text style={styles.infoText}>

                            📝 Tổng số câu:{" "}

                            <Text style={styles.bold}>
                                {item.total}
                            </Text>

                        </Text>

                    )}


                    <Text style={styles.infoText}>

                        📅 Ngày làm:{" "}

                        <Text style={styles.bold}>

                            {item.date ||
                                item.createdAt ||
                                "Chưa có"}

                        </Text>

                    </Text>

                </View>

            </View>

        );

    };


    // ========================================================
    // EMPTY
    // ========================================================

    const renderEmpty = () => {

        return (

            <View style={styles.emptyResult}>

                <Text style={styles.emptyIcon}>
                    📊
                </Text>

                <Text style={styles.emptyTitle}>
                    Chưa có kết quả
                </Text>

                <Text style={styles.emptyText}>

                    Sinh viên này chưa thực hiện
                    bài kiểm tra nào.

                </Text>

            </View>

        );

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView style={styles.container}>

            {/* ==================================================
                HEADER
            ================================================== */}

            <View style={styles.header}>

                <TouchableOpacity
                    style={styles.headerBack}
                    onPress={() =>
                        navigation.goBack()
                    }
                >

                    <Text style={styles.headerBackText}>
                        ‹
                    </Text>

                </TouchableOpacity>


                <View style={styles.headerCenter}>

                    <Text style={styles.headerTitle}>
                        Kết quả sinh viên
                    </Text>

                    <Text style={styles.headerSubtitle}>

                        {student.fullName ||
                            student.name ||
                            student.username ||
                            "Sinh viên"}

                    </Text>

                </View>

            </View>


            {/* ==================================================
                THÔNG TIN SINH VIÊN
            ================================================== */}

            <View style={styles.studentCard}>

                <View style={styles.avatar}>

                    <Text style={styles.avatarText}>
                        👤
                    </Text>

                </View>


                <View style={styles.studentInfo}>

                    <Text style={styles.studentName}>

                        {student.fullName ||
                            student.name ||
                            student.username ||
                            "Sinh viên"}

                    </Text>


                    <Text style={styles.studentText}>

                        MSSV:{" "}

                        {student.studentId ||
                            student.code ||
                            student.id ||
                            "Chưa có"}

                    </Text>


                    <Text style={styles.studentText}>

                        Lớp:{" "}

                        {student.className ||
                            student.classId ||
                            "Chưa có"}

                    </Text>

                </View>

            </View>


            {/* ==================================================
                THỐNG KÊ
            ================================================== */}

            <View style={styles.statistics}>

                {/* ------------------------------------------
                    SỐ BÀI
                ------------------------------------------ */}

                <View style={styles.statCard}>

                    <Text style={styles.statNumber}>

                        {totalTests}

                    </Text>

                    <Text style={styles.statLabel}>

                        Bài đã làm

                    </Text>

                </View>


                {/* ------------------------------------------
                    ĐIỂM TB
                ------------------------------------------ */}

                <View style={styles.statCard}>

                    <Text
                        style={[
                            styles.statNumber,
                            {
                                color: "#2196F3"
                            }
                        ]}
                    >

                        {averagePercent}%

                    </Text>

                    <Text style={styles.statLabel}>

                        Điểm trung bình

                    </Text>

                </View>


                {/* ------------------------------------------
                    XẾP LOẠI
                ------------------------------------------ */}

                <View style={styles.statCard}>

                    <Text
                        style={[
                            styles.statNumber,
                            {
                                color:
                                    getLevelColor(
                                        overallLevel
                                    )
                            }
                        ]}
                    >

                        {overallLevel}

                    </Text>

                    <Text style={styles.statLabel}>

                        Xếp loại

                    </Text>

                </View>

            </View>


            {/* ==================================================
                TIÊU ĐỀ
            ================================================== */}

            <View style={styles.sectionHeader}>

                <Text style={styles.sectionTitle}>
                    Lịch sử bài kiểm tra
                </Text>

                <Text style={styles.sectionCount}>

                    {totalTests} bài

                </Text>

            </View>


            {/* ==================================================
                DANH SÁCH KẾT QUẢ
            ================================================== */}

            <FlatList

                data={studentResults}

                keyExtractor={(item, index) =>

                    String(
                        item.id ||
                        item.resultId ||
                        `${studentId}-${index}`
                    )

                }

                renderItem={
                    renderResult
                }

                ListEmptyComponent={
                    renderEmpty
                }

                contentContainerStyle={
                    styles.listContent
                }

                showsVerticalScrollIndicator={
                    false
                }

            />

        </SafeAreaView>

    );

}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor: "#F4F7FB"

    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        height: 70,

        backgroundColor: "#005BAC",

        flexDirection: "row",

        alignItems: "center",

        paddingHorizontal: 15

    },


    headerBack: {

        width: 40,

        height: 40,

        justifyContent: "center",

        alignItems: "center"

    },


    headerBackText: {

        color: "#FFFFFF",

        fontSize: 38,

        fontWeight: "300",

        lineHeight: 38

    },


    headerCenter: {

        flex: 1,

        marginLeft: 5

    },


    headerTitle: {

        color: "#FFFFFF",

        fontSize: 19,

        fontWeight: "bold"

    },


    headerSubtitle: {

        color: "#DCEEFF",

        fontSize: 12,

        marginTop: 2

    },


    // ========================================================
    // STUDENT CARD
    // ========================================================

    studentCard: {

        backgroundColor: "#FFFFFF",

        margin: 15,

        padding: 18,

        borderRadius: 15,

        flexDirection: "row",

        alignItems: "center",

        elevation: 2

    },


    avatar: {

        width: 58,

        height: 58,

        borderRadius: 29,

        backgroundColor: "#EAF4FF",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 15

    },


    avatarText: {

        fontSize: 28

    },


    studentInfo: {

        flex: 1

    },


    studentName: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#222222",

        marginBottom: 6

    },


    studentText: {

        fontSize: 13,

        color: "#666666",

        marginBottom: 3

    },


    // ========================================================
    // STATISTICS
    // ========================================================

    statistics: {

        flexDirection: "row",

        marginHorizontal: 15,

        gap: 8

    },


    statCard: {

        flex: 1,

        backgroundColor: "#FFFFFF",

        paddingVertical: 15,

        paddingHorizontal: 5,

        borderRadius: 12,

        alignItems: "center",

        elevation: 2

    },


    statNumber: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#005BAC",

        textAlign: "center"

    },


    statLabel: {

        fontSize: 11,

        color: "#777777",

        marginTop: 5,

        textAlign: "center"

    },


    // ========================================================
    // SECTION
    // ========================================================

    sectionHeader: {

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "center",

        marginHorizontal: 15,

        marginTop: 20,

        marginBottom: 8

    },


    sectionTitle: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#222222"

    },


    sectionCount: {

        color: "#005BAC",

        fontSize: 13,

        fontWeight: "bold"

    },


    // ========================================================
    // LIST
    // ========================================================

    listContent: {

        paddingHorizontal: 15,

        paddingBottom: 30

    },


    // ========================================================
    // RESULT CARD
    // ========================================================

    resultCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 17,

        marginBottom: 12,

        elevation: 2

    },


    resultHeader: {

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "flex-start",

        marginBottom: 15

    },


    resultHeaderLeft: {

        flex: 1,

        paddingRight: 10

    },


    resultNumber: {

        color: "#777777",

        fontSize: 12,

        marginBottom: 5

    },


    subject: {

        color: "#005BAC",

        fontSize: 18,

        fontWeight: "bold"

    },


    levelBadge: {

        paddingHorizontal: 12,

        paddingVertical: 6,

        borderRadius: 15

    },


    levelBadgeText: {

        color: "#FFFFFF",

        fontSize: 12,

        fontWeight: "bold"

    },


    // ========================================================
    // SCORE
    // ========================================================

    scoreRow: {

        flexDirection: "row",

        gap: 10

    },


    scoreBox: {

        flex: 1,

        backgroundColor: "#F5F7FA",

        borderRadius: 10,

        padding: 12

    },


    scoreLabel: {

        fontSize: 12,

        color: "#777777",

        marginBottom: 4

    },


    scoreValue: {

        fontSize: 22,

        fontWeight: "bold",

        color: "#4CAF50"

    },


    percentValue: {

        fontSize: 22,

        fontWeight: "bold",

        color: "#2196F3"

    },


    // ========================================================
    // INFO
    // ========================================================

    infoBox: {

        marginTop: 13,

        paddingTop: 12,

        borderTopWidth: 1,

        borderTopColor: "#EEEEEE"

    },


    infoText: {

        fontSize: 13,

        color: "#666666",

        marginBottom: 5

    },


    bold: {

        fontWeight: "bold",

        color: "#333333"

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyResult: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 35,

        alignItems: "center",

        marginTop: 15

    },


    emptyBox: {

        margin: 20,

        marginTop: 100,

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 30,

        alignItems: "center",

        elevation: 3

    },


    emptyIcon: {

        fontSize: 45,

        marginBottom: 10

    },


    emptyTitle: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#222222",

        textAlign: "center"

    },


    emptyText: {

        color: "#777777",

        textAlign: "center",

        marginTop: 8,

        lineHeight: 20

    },


    // ========================================================
    // BACK BUTTON
    // ========================================================

    backButton: {

        backgroundColor: "#005BAC",

        paddingHorizontal: 30,

        paddingVertical: 13,

        borderRadius: 10,

        marginTop: 20

    },


    backText: {

        color: "#FFFFFF",

        fontWeight: "bold"

    }

});