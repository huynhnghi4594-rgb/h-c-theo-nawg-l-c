/**
 * ============================================================
 * TeacherExamListScreen.js
 * ------------------------------------------------------------
 * Danh sách đề kiểm tra của giảng viên
 *
 * Chức năng:
 * - Xem danh sách đề kiểm tra
 * - Tạo đề mới
 * - Giao đề cho lớp
 * - Xóa đề
 * - Tự động cập nhật khi quay lại màn hình
 *
 * Luồng:
 *
 * TeacherHome
 *      ↓
 * TeacherExamList
 *      ↓
 * CreateExam
 *      ↓
 * TeacherExamList
 *      ↓
 * Chọn đề
 *      ↓
 * SelectClass
 * ============================================================
 */

import React, {
    useCallback,
    useState
} from "react";

import {
    SafeAreaView,
    Modal,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    FlatList,
    Alert,
    StyleSheet
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getExamByTeacher,
    getExams,
    deleteExam
} from "../../services/examService";

import {
    seedSampleExams
} from "../../services/sampleExamService";

import subjects from "../../data/subjects";


// ============================================================
// COMPONENT
// ============================================================

export default function TeacherExamListScreen({
    navigation,
    route,
    user,
    showAllExams = false,
    readOnly = false
}) {

    // ========================================================
    // GIẢNG VIÊN ĐANG ĐĂNG NHẬP
    // ========================================================

    const teacherId =
        route?.params?.teacherId ||
        user?.id ||
        user?.userId ||
        "";


    // ========================================================
    // STATE
    // ========================================================

    const [exams, setExams] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [selectedExam, setSelectedExam] =
        useState(null);


    // ========================================================
    // LẤY DANH SÁCH ĐỀ
    // ========================================================

    const loadExams = useCallback(async () => {

        try {

            setLoading(true);

            if (!showAllExams && !teacherId) {
                setExams([]);
                return;
            }

            const seedResult = await seedSampleExams();

            if (!seedResult.success) {
                Alert.alert(
                    "Không thể tải đề mẫu",
                    seedResult.message
                );
            }

            const data = showAllExams
                ? await getExams()
                : await getExamByTeacher(teacherId);

            setExams(
                Array.isArray(data)
                    ? [...data]
                    : []
            );

        }

        catch (error) {

            console.error(
                "Lỗi tải danh sách đề:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách đề kiểm tra."
            );
            setExams([]);

        }

        finally {

            setLoading(false);

        }

    }, [teacherId, showAllExams]);


    // ========================================================
    // TỰ ĐỘNG LOAD KHI MỞ LẠI MÀN HÌNH
    // ========================================================

    useFocusEffect(

        useCallback(() => {

            loadExams();

        }, [loadExams])

    );


    // ========================================================
    // LẤY TÊN MÔN HỌC
    // ========================================================

    const getSubjectName = (
        subjectId
    ) => {

        const subject =
            subjects.find(
                item =>
                    Number(item.id) ===
                    Number(subjectId)
            );

        return (
            subject?.name ||
            subject?.subjectName ||
            subject?.title ||
            `Môn ${subjectId}`
        );

    };


    // ========================================================
    // GIAO ĐỀ CHO LỚP
    // ========================================================

    const handleAssignExam = (
        exam
    ) => {

        if (!exam) {

            Alert.alert(
                "Lỗi",
                "Không tìm thấy đề kiểm tra."
            );

            return;

        }


        if (!exam.id) {

            Alert.alert(
                "Lỗi",
                "Đề kiểm tra chưa có mã đề."
            );

            return;

        }


        navigation.navigate("Assignment", {
            teacherId,
            examId: exam.id
        });

    };


    // ========================================================
    // XÓA ĐỀ
    // ========================================================

    const handleDeleteExam = (
        exam
    ) => {

        Alert.alert(

            "Xóa đề kiểm tra",

            `Bạn có chắc muốn xóa "${exam.title}" không?`,

            [

                {
                    text: "Hủy",

                    style: "cancel"

                },

                {

                    text: "Xóa",

                    style: "destructive",

                    onPress: () => {

                        try {

                            deleteExam(
                                exam.id
                            );

                            loadExams();

                            Alert.alert(
                                "Thành công",
                                "Đã xóa đề kiểm tra."
                            );

                        }

                        catch (error) {

                            console.log(
                                "Lỗi xóa đề:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                "Không thể xóa đề kiểm tra."
                            );

                        }

                    }

                }

            ]

        );

    };


    // ========================================================
    // TẠO ĐỀ MỚI
    // ========================================================

    const handleCreateExam = () => {

        navigation.navigate(
            "CreateExam",
            {
                teacherId
            }
        );

    };


    // ========================================================
    // RENDER MỘT ĐỀ
    // ========================================================

    const renderExam = ({
        item,
        index
    }) => {

        const isActive =
            item.status === "active";


        return (

            <View style={styles.card}>

                {/* ==================================================
                    HEADER CARD
                ================================================== */}

                <View style={styles.cardHeader}>

                    <View style={styles.numberCircle}>

                        <Text style={styles.numberText}>
                            {index + 1}
                        </Text>

                    </View>


                    <View style={styles.titleContainer}>

                        <Text
                            style={styles.examTitle}
                            numberOfLines={2}
                        >

                            {item.title ||
                                "Đề kiểm tra chưa có tên"}

                        </Text>


                        <Text style={styles.examId}>

                            Mã đề:{" "}
                            {item.id ?? "Chưa có"}

                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    THÔNG TIN ĐỀ
                ================================================== */}

                <View style={styles.infoContainer}>

                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            📚 Môn học
                        </Text>

                        <Text style={styles.infoValue}>

                            {getSubjectName(
                                item.subjectId
                            )}

                        </Text>

                    </View>


                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            ⏱ Thời gian
                        </Text>

                        <Text style={styles.infoValue}>

                            {item.duration ??
                                0} phút

                        </Text>

                    </View>


                    <View style={styles.infoItem}>

                        <Text style={styles.infoLabel}>
                            📝 Số câu
                        </Text>

                        <Text style={styles.infoValue}>

                            {item.totalQuestion ??
                                0} câu

                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    TRẠNG THÁI
                ================================================== */}

                <View style={styles.statusRow}>

                    <Text style={styles.statusLabel}>
                        Trạng thái:
                    </Text>


                    <View
                        style={[
                            styles.statusBadge,

                            isActive
                                ? styles.activeBadge
                                : styles.closedBadge
                        ]}
                    >

                        <Text
                            style={[
                                styles.statusText,

                                isActive
                                    ? styles.activeText
                                    : styles.closedText
                            ]}
                        >

                            {isActive
                                ? "Đang mở"
                                : "Đã đóng"}

                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    BUTTON GIAO ĐỀ
                ================================================== */}

                <TouchableOpacity

                    style={styles.assignButton}

                    onPress={() =>
                        handleAssignExam(item)
                    }

                >

                    <Text style={styles.assignButtonText}>

                        📤{" "}
                        GIAO ĐỀ THEO NGÀNH

                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    BUTTON XÓA
                ================================================== */}

                <TouchableOpacity

                    style={styles.deleteButton}

                    onPress={() =>
                        handleDeleteExam(item)
                    }

                >

                    <Text style={styles.deleteButtonText}>

                        🗑️ XÓA ĐỀ

                    </Text>

                </TouchableOpacity>

            </View>

        );

    };


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <SafeAreaView
                style={styles.container}
            >

                <View style={styles.loadingBox}>

                    <Text style={styles.loadingText}>

                        Đang tải danh sách đề...

                    </Text>

                </View>

            </SafeAreaView>

        );

    }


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
                    style={styles.backButton}
                    onPress={() =>
                        navigation.goBack()
                    }
                >

                    <Text style={styles.backText}>
                        ‹
                    </Text>

                </TouchableOpacity>


                <View style={styles.headerContent}>

                    <Text style={styles.headerTitle}>

                        ĐỀ KIỂM TRA

                    </Text>

                    <Text style={styles.headerSubtitle}>

                        Quản lý đề kiểm tra

                    </Text>

                </View>


                <TouchableOpacity
                    style={styles.headerAddButton}
                    onPress={
                        handleCreateExam
                    }
                >

                    <Text style={styles.headerAddText}>
                        +
                    </Text>

                </TouchableOpacity>

            </View>


            {/* ==================================================
                THỐNG KÊ
            ================================================== */}

            <View style={styles.statisticsCard}>

                <View>

                    <Text style={styles.statisticsLabel}>
                        Tổng số đề
                    </Text>

                    <Text style={styles.statisticsNumber}>
                        {exams.length}
                    </Text>

                </View>


                <View style={styles.statisticsIconBox}>

                    <Text style={styles.statisticsIcon}>
                        📝
                    </Text>

                </View>

            </View>


            {/* ==================================================
                TẠO ĐỀ MỚI
            ================================================== */}

            <TouchableOpacity

                style={styles.createButton}

                onPress={
                    handleCreateExam
                }

            >

                <Text style={styles.createButtonText}>

                    + TẠO ĐỀ KIỂM TRA MỚI

                </Text>

            </TouchableOpacity>


            {/* ==================================================
                DANH SÁCH
            ================================================== */}

            <FlatList

                data={exams}

                keyExtractor={(item, index) =>

                    String(
                        item?.id ??
                        `exam-${index}`
                    )

                }

                renderItem={
                    renderExam
                }

                contentContainerStyle={

                    exams.length === 0
                        ? styles.emptyContainer
                        : styles.listContainer

                }

                showsVerticalScrollIndicator={
                    false
                }

                refreshing={loading}

                onRefresh={
                    loadExams
                }

                ListEmptyComponent={

                    <View style={styles.emptyBox}>

                        <Text style={styles.emptyIcon}>
                            📝
                        </Text>


                        <Text style={styles.emptyTitle}>

                            Chưa có đề kiểm tra

                        </Text>


                        <Text style={styles.emptyText}>

                            Bạn chưa tạo đề kiểm tra nào.

                        </Text>


                        <TouchableOpacity

                            style={styles.emptyButton}

                            onPress={
                                handleCreateExam
                            }

                        >

                            <Text
                                style={
                                    styles.emptyButtonText
                                }
                            >

                                + Tạo đề đầu tiên

                            </Text>

                        </TouchableOpacity>

                    </View>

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

        backgroundColor: "#F5F7FA"

    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        height: 75,

        backgroundColor: "#005BAC",

        flexDirection: "row",

        alignItems: "center",

        paddingHorizontal: 12

    },


    backButton: {

        width: 45,

        height: 45,

        justifyContent: "center",

        alignItems: "center"

    },


    backText: {

        color: "#FFFFFF",

        fontSize: 40,

        fontWeight: "300",

        lineHeight: 40

    },


    headerContent: {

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

        marginTop: 3

    },


    headerAddButton: {

        width: 42,

        height: 42,

        borderRadius: 21,

        backgroundColor: "#FFFFFF",

        justifyContent: "center",

        alignItems: "center"

    },


    headerAddText: {

        color: "#005BAC",

        fontSize: 30,

        lineHeight: 32

    },


    // ========================================================
    // STATISTICS
    // ========================================================

    statisticsCard: {

        margin: 15,

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 18,

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "center",

        elevation: 2

    },


    statisticsLabel: {

        color: "#777777",

        fontSize: 14

    },


    statisticsNumber: {

        color: "#005BAC",

        fontSize: 30,

        fontWeight: "bold",

        marginTop: 3

    },


    statisticsIconBox: {

        width: 50,

        height: 50,

        borderRadius: 25,

        backgroundColor: "#EAF4FF",

        justifyContent: "center",

        alignItems: "center"

    },


    statisticsIcon: {

        fontSize: 25

    },


    // ========================================================
    // CREATE BUTTON
    // ========================================================

    createButton: {

        marginHorizontal: 15,

        marginBottom: 15,

        backgroundColor: "#008A55",

        paddingVertical: 15,

        borderRadius: 11,

        alignItems: "center",

        elevation: 2

    },


    createButtonText: {

        color: "#FFFFFF",

        fontSize: 15,

        fontWeight: "bold"

    },


    // ========================================================
    // LIST
    // ========================================================

    listContainer: {

        paddingHorizontal: 15,

        paddingBottom: 30

    },


    // ========================================================
    // CARD
    // ========================================================

    card: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 17,

        marginBottom: 15,

        elevation: 3

    },


    cardHeader: {

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 15

    },


    numberCircle: {

        width: 42,

        height: 42,

        borderRadius: 21,

        backgroundColor: "#EAF4FF",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 12

    },


    numberText: {

        color: "#005BAC",

        fontSize: 17,

        fontWeight: "bold"

    },


    titleContainer: {

        flex: 1

    },


    examTitle: {

        color: "#222222",

        fontSize: 18,

        fontWeight: "bold",

        lineHeight: 23

    },


    examId: {

        color: "#888888",

        fontSize: 12,

        marginTop: 4

    },


    // ========================================================
    // INFO
    // ========================================================

    infoContainer: {

        borderTopWidth: 1,

        borderBottomWidth: 1,

        borderColor: "#EEEEEE",

        paddingVertical: 12,

        marginBottom: 12

    },


    infoItem: {

        flexDirection: "row",

        justifyContent: "space-between",

        marginBottom: 7

    },


    infoLabel: {

        color: "#777777",

        fontSize: 13

    },


    infoValue: {

        color: "#333333",

        fontSize: 13,

        fontWeight: "600",

        maxWidth: "60%",

        textAlign: "right"

    },


    // ========================================================
    // STATUS
    // ========================================================

    statusRow: {

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 12

    },


    statusLabel: {

        color: "#666666",

        fontSize: 13,

        marginRight: 8

    },


    statusBadge: {

        paddingHorizontal: 10,

        paddingVertical: 5,

        borderRadius: 15

    },


    activeBadge: {

        backgroundColor: "#DFF5E5"

    },


    closedBadge: {

        backgroundColor: "#FFE0E0"

    },


    statusText: {

        fontSize: 12,

        fontWeight: "bold"

    },


    activeText: {

        color: "#008A55"

    },


    closedText: {

        color: "#D32F2F"

    },


    // ========================================================
    // ASSIGN
    // ========================================================

    assignButton: {

        backgroundColor: "#005BAC",

        paddingVertical: 13,

        borderRadius: 9,

        alignItems: "center",

        marginBottom: 8

    },


    assignButtonText: {

        color: "#FFFFFF",

        fontSize: 13,

        fontWeight: "bold"

    },


    // ========================================================
    // DELETE
    // ========================================================

    deleteButton: {

        backgroundColor: "#FFF5F5",

        borderWidth: 1,

        borderColor: "#D32F2F",

        paddingVertical: 12,

        borderRadius: 9,

        alignItems: "center"

    },


    deleteButtonText: {

        color: "#D32F2F",

        fontSize: 13,

        fontWeight: "bold"

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyContainer: {

        flexGrow: 1,

        justifyContent: "center",

        paddingHorizontal: 30

    },


    emptyBox: {

        backgroundColor: "#FFFFFF",

        borderRadius: 16,

        padding: 30,

        alignItems: "center",

        elevation: 2

    },


    emptyIcon: {

        fontSize: 50,

        marginBottom: 15

    },


    emptyTitle: {

        fontSize: 20,

        fontWeight: "bold",

        color: "#333333"

    },


    emptyText: {

        fontSize: 14,

        color: "#888888",

        marginTop: 7,

        textAlign: "center"

    },


    emptyButton: {

        backgroundColor: "#005BAC",

        paddingHorizontal: 22,

        paddingVertical: 12,

        borderRadius: 9,

        marginTop: 18

    },


    emptyButtonText: {

        color: "#FFFFFF",

        fontWeight: "bold"

    },


    // ========================================================
    // LOADING
    // ========================================================

    loadingBox: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center"

    },


    loadingText: {

        color: "#666666",

        fontSize: 16

    }

});