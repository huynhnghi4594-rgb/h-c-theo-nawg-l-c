import React, {
    useCallback,
    useState
} from "react";

import {
    ActivityIndicator,
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Alert
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getCurrentStoredUser
} from "../../services/storageService";

import {
    getResultsByStudent
} from "../../services/resultService";


const formatResultDate = (rawDate) => {
    if (!rawDate) {
        return "Chưa rõ ngày";
    }

    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) {
        return String(rawDate);
    }

    const day = String(parsed.getDate()).padStart(2, "0");
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const year = parsed.getFullYear();
    return `${day}/${month}/${year}`;
};


// ==========================================
// PROGRESS SCREEN
// ==========================================

export default function ProgressScreen({
    navigation,
    route
}) {

    const [user, setUser] = useState(null);

    const [results, setResults] = useState([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] =
        useState(false);


    // ==========================================
    // LOAD DATA
    // ==========================================

    const loadData = async () => {
        try {

            const currentUser =
                await getCurrentStoredUser();

            setUser(currentUser);

            if (!currentUser?.id) {
                setResults([]);
                return;
            }

            const studentResults =
                await getResultsByStudent(currentUser.id);

            const sortedResults = (
                Array.isArray(studentResults) ? studentResults : []
            )
                .slice()
                .sort((a, b) => {
                    const timeA = new Date(
                        a?.submittedAt || a?.createdAt || 0
                    ).getTime();
                    const timeB = new Date(
                        b?.submittedAt || b?.createdAt || 0
                    ).getTime();
                    return timeB - timeA;
                })
                .map((item, idx) => ({
                    id: item?.id || `${item?.examId || "res"}-${idx}`,
                    examName:
                        item?.exam?.title ||
                        item?.examTitle ||
                        item?.examName ||
                        item?.exam?.examCode ||
                        "Bài kiểm tra",
                    subject:
                        item?.subject?.name ||
                        item?.subjectName ||
                        item?.subject ||
                        "Môn học",
                    score: Number(item?.score || 0),
                    date: formatResultDate(
                        item?.submittedAt || item?.createdAt || item?.date
                    ),
                }));

            setResults(sortedResults);

        } catch (error) {

            console.log(
                "LOAD PROGRESS ERROR:",
                error
            );
            setResults([]);

        } finally {
            setLoading(false);
        }
    };


    // ==========================================
    // LOAD KHI MỞ SCREEN
    // ==========================================

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );


    // ==========================================
    // REFRESH
    // ==========================================

    const onRefresh = async () => {

        setRefreshing(true);

        await loadData();

        setRefreshing(false);
    };


    // ==========================================
    // TÍNH ĐIỂM TRUNG BÌNH
    // ==========================================

    const totalScore = results.reduce(
        (total, item) =>
            total + Number(item.score || 0),
        0
    );

    const averageScore =
        results.length > 0
            ? totalScore / results.length
            : 0;


    // ==========================================
    // SỐ BÀI ĐÃ HOÀN THÀNH
    // ==========================================

    const completedCount =
        results.length;


    // ==========================================
    // TIẾN ĐỘ
    // ==========================================

    const progress =
        Math.min(
            completedCount / 10,
            1
        );


    // ==========================================
    // XÁC ĐỊNH LEVEL
    // ==========================================

    let currentLevel = "Chưa đánh giá";
    let levelDescription =
        "Bạn chưa làm bài kiểm tra nào. Hãy hoàn thành bài kiểm tra đầu tiên để hệ thống đánh giá năng lực.";

    if (completedCount > 0) {
        if (averageScore >= 8) {

            currentLevel = "Nâng cao";

            levelDescription =
                "Bạn có năng lực học tập tốt và có thể tiếp tục với nội dung nâng cao.";

        } else if (averageScore >= 6.5) {

            currentLevel = "Khá";

            levelDescription =
                "Bạn đã nắm được phần lớn kiến thức và có thể tiếp tục phát triển kỹ năng.";

        } else if (averageScore >= 5) {

            currentLevel = "Trung bình";

            levelDescription =
                "Bạn đã nắm được kiến thức cơ bản. Hãy luyện tập thêm để nâng cao kết quả.";

        } else {

            currentLevel = "Cần củng cố";

            levelDescription =
                "Bạn đang ở giai đoạn củng cố kiến thức nền tảng.";

        }
    }


    // ==========================================
    // GỢI Ý
    // ==========================================

    let suggestion =
        "Hãy vào mục Đề thi hoặc Nhập mã đề để làm bài kiểm tra đầu tiên và nhận lộ trình học tập phù hợp.";

    if (completedCount > 0) {
        if (averageScore >= 8) {

            suggestion =
                "Bạn có thể học các nội dung nâng cao như AI, Machine Learning và Mobile Development.";

        } else if (averageScore >= 6.5) {

            suggestion =
                "Bạn nên luyện thêm Cấu trúc dữ liệu và Cơ sở dữ liệu để nâng cao năng lực.";

        } else {

            suggestion =
                "Hãy tiếp tục luyện tập các kiến thức cơ bản để cải thiện độ chính xác.";

        }
    }


    // ==========================================
    // TÊN SINH VIÊN
    // ==========================================

    const studentName =
        user?.fullName ||
        user?.username ||
        "Sinh viên";


    // ==========================================
    // XEM LỘ TRÌNH
    // ==========================================

    const handleLearningPath = () => {

        navigation.navigate(
            "LearningPath",
            {
                percent: completedCount > 0
                    ? Math.round(averageScore * 10)
                    : 0
            }
        );
    };


    // ==========================================
    // RENDER
    // ==========================================

    return (
        <View style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={false}

                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                    />
                }
            >

                {/* ==================================
                    HEADER
                ================================== */}

                <View style={styles.header}>

                    <Text style={styles.headerTitle}>
                        Tiến độ học tập
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Theo dõi quá trình học tập của bạn
                    </Text>

                </View>


                {/* ==================================
                    WELCOME
                ================================== */}

                <View style={styles.welcomeCard}>

                    <Text style={styles.welcomeTitle}>
                        Xin chào, {studentName}! 👋
                    </Text>

                    <Text style={styles.welcomeText}>
                        Hãy tiếp tục cố gắng để hoàn thành
                        lộ trình học tập của bạn.
                    </Text>

                </View>


                {/* ==================================
                    THỐNG KÊ
                ================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Tổng quan
                    </Text>

                    <View style={styles.statisticsRow}>

                        {/* ĐIỂM TB */}

                        <View style={styles.statCard}>

                            <Text style={styles.statIcon}>
                                📊
                            </Text>

                            <Text style={styles.statValue}>
                                {averageScore.toFixed(1)}
                            </Text>

                            <Text style={styles.statLabel}>
                                Điểm trung bình
                            </Text>

                        </View>


                        {/* BÀI ĐÃ LÀM */}

                        <View style={styles.statCard}>

                            <Text style={styles.statIcon}>
                                📝
                            </Text>

                            <Text style={styles.statValue}>
                                {completedCount}
                            </Text>

                            <Text style={styles.statLabel}>
                                Bài đã hoàn thành
                            </Text>

                        </View>

                    </View>

                </View>


                {/* ==================================
                    TIẾN ĐỘ
                ================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Tiến độ hoàn thành
                    </Text>

                    <View style={styles.card}>

                        <View style={styles.progressHeader}>

                            <Text style={styles.cardTitle}>
                                Lộ trình học tập
                            </Text>

                            <Text style={styles.progressPercent}>
                                {Math.round(
                                    progress * 100
                                )}%
                            </Text>

                        </View>


                        <View style={styles.progressBackground}>

                            <View
                                style={[
                                    styles.progressFill,
                                    {
                                        width:
                                            `${Math.round(
                                                progress * 100
                                            )}%`
                                    }
                                ]}
                            />

                        </View>


                        <Text style={styles.progressText}>
                            Đã hoàn thành {completedCount}/10 bài học
                        </Text>

                    </View>

                </View>


                {/* ==================================
                    LEVEL
                ================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Năng lực hiện tại
                    </Text>

                    <View style={styles.levelCard}>

                        <View style={styles.levelIconBox}>

                            <Text style={styles.levelIcon}>
                                ⭐
                            </Text>

                        </View>

                        <View style={styles.levelContent}>

                            <Text style={styles.levelLabel}>
                                Trình độ
                            </Text>

                            <Text style={styles.levelTitle}>
                                {currentLevel}
                            </Text>

                            <Text style={styles.levelDescription}>
                                {levelDescription}
                            </Text>

                        </View>

                    </View>

                </View>


                {/* ==================================
                    GỢI Ý
                ================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Gợi ý học tập
                    </Text>

                    <View style={styles.suggestionCard}>

                        <Text style={styles.suggestionIcon}>
                            💡
                        </Text>

                        <Text style={styles.suggestionText}>
                            {suggestion}
                        </Text>

                    </View>

                </View>


                {/* ==================================
                    KẾT QUẢ GẦN ĐÂY
                ================================== */}

                <View style={styles.section}>

                    <Text style={styles.sectionTitle}>
                        Kết quả gần đây
                    </Text>

                    {loading ? (
                        <View style={styles.emptyCard}>
                            <ActivityIndicator size="small" color="#1976D2" />
                            <Text style={styles.emptyText}>
                                Đang tải dữ liệu tiến độ...
                            </Text>
                        </View>
                    ) : results.length === 0 ? (
                        <View style={styles.emptyCard}>
                            <Text style={styles.emptyTitle}>
                                Chưa có kết quả bài thi nào
                            </Text>
                            <Text style={styles.emptyText}>
                                Tài khoản mới chưa có lịch sử làm bài. Hãy làm bài kiểm tra đầu tiên để cập nhật tiến độ.
                            </Text>
                            <TouchableOpacity
                                style={styles.startExamButton}
                                onPress={() => navigation.navigate("ExamList")}
                            >
                                <Text style={styles.startExamButtonText}>
                                    Làm bài kiểm tra ngay
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        results.map(item => (

                            <View
                                key={item.id}
                                style={styles.resultCard}
                            >

                                <View style={styles.resultLeft}>

                                    <Text style={styles.resultName}>
                                        {item.examName}
                                    </Text>

                                    <Text style={styles.resultSubject}>
                                        {item.subject}
                                    </Text>

                                    <Text style={styles.resultDate}>
                                        {item.date}
                                    </Text>

                                </View>


                                <View style={styles.scoreBox}>

                                    <Text style={styles.scoreValue}>
                                        {Number(item.score).toFixed(1)}
                                    </Text>

                                    <Text style={styles.scoreLabel}>
                                        / 10
                                    </Text>

                                </View>

                            </View>

                        ))
                    )}

                </View>


                {/* ==================================
                    BUTTON LỘ TRÌNH
                ================================== */}

                <TouchableOpacity
                    style={styles.learningButton}
                    onPress={handleLearningPath}
                >

                    <Text style={styles.learningButtonText}>
                        Xem lộ trình học tập
                    </Text>

                </TouchableOpacity>


                {/* ==================================
                    FOOTER
                ================================== */}

                <View style={styles.footer}>

                    <Text style={styles.footerText}>
                        Adaptive Learning Path
                    </Text>

                    <Text style={styles.footerSubText}>
                        Học tập thích ứng theo năng lực
                    </Text>

                </View>

            </ScrollView>

        </View>
    );
}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F3F6FA",
    },


    // ========================================
    // HEADER
    // ========================================

    header: {
        backgroundColor: "#1976D2",
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 24,
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 26,
        fontWeight: "700",
        marginBottom: 6,
    },

    headerSubtitle: {
        color: "#E3F2FD",
        fontSize: 14,
    },


    // ========================================
    // WELCOME
    // ========================================

    welcomeCard: {
        margin: 16,
        padding: 18,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        elevation: 3,
    },

    welcomeTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 8,
    },

    welcomeText: {
        fontSize: 14,
        lineHeight: 21,
        color: "#6B7280",
    },


    // ========================================
    // SECTION
    // ========================================

    section: {
        paddingHorizontal: 16,
        marginBottom: 18,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 12,
    },


    // ========================================
    // STATISTICS
    // ========================================

    statisticsRow: {
        flexDirection: "row",
        gap: 12,
    },

    statCard: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 18,
        elevation: 2,
    },

    statIcon: {
        fontSize: 28,
        marginBottom: 8,
    },

    statValue: {
        fontSize: 25,
        fontWeight: "700",
        color: "#1976D2",
        marginBottom: 4,
    },

    statLabel: {
        fontSize: 13,
        color: "#6B7280",
    },


    // ========================================
    // CARD
    // ========================================

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 18,
        elevation: 2,
    },

    cardTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1F2937",
    },


    // ========================================
    // PROGRESS
    // ========================================

    progressHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    progressPercent: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1976D2",
    },

    progressBackground: {
        height: 10,
        backgroundColor: "#E5E7EB",
        borderRadius: 10,
        overflow: "hidden",
    },

    progressFill: {
        height: 10,
        backgroundColor: "#1976D2",
        borderRadius: 10,
    },

    progressText: {
        marginTop: 10,
        fontSize: 13,
        color: "#6B7280",
    },


    // ========================================
    // LEVEL
    // ========================================

    levelCard: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 18,
        elevation: 2,
    },

    levelIconBox: {
        width: 55,
        height: 55,
        borderRadius: 28,
        backgroundColor: "#FFF3CD",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },

    levelIcon: {
        fontSize: 27,
    },

    levelContent: {
        flex: 1,
    },

    levelLabel: {
        fontSize: 13,
        color: "#6B7280",
    },

    levelTitle: {
        fontSize: 21,
        fontWeight: "700",
        color: "#1976D2",
        marginTop: 2,
        marginBottom: 4,
    },

    levelDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: "#6B7280",
    },


    // ========================================
    // SUGGESTION
    // ========================================

    suggestionCard: {
        flexDirection: "row",
        backgroundColor: "#E3F2FD",
        borderRadius: 14,
        padding: 18,
        alignItems: "flex-start",
    },

    suggestionIcon: {
        fontSize: 25,
        marginRight: 12,
    },

    suggestionText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 21,
        color: "#1F2937",
    },


    // ========================================
    // RESULT
    // ========================================

    resultCard: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        elevation: 2,
        alignItems: "center",
    },

    resultLeft: {
        flex: 1,
    },

    resultName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 4,
    },

    resultSubject: {
        fontSize: 13,
        color: "#1976D2",
        marginBottom: 3,
    },

    resultDate: {
        fontSize: 12,
        color: "#9CA3AF",
    },

    scoreBox: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 55,
    },

    scoreValue: {
        fontSize: 23,
        fontWeight: "700",
        color: "#1976D2",
    },

    scoreLabel: {
        fontSize: 11,
        color: "#9CA3AF",
    },

    emptyCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 20,
        alignItems: "center",
        elevation: 2,
    },

    emptyTitle: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1F2937",
        marginBottom: 6,
    },

    emptyText: {
        fontSize: 13,
        lineHeight: 19,
        color: "#6B7280",
        textAlign: "center",
    },

    startExamButton: {
        marginTop: 14,
        backgroundColor: "#1976D2",
        borderRadius: 10,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },

    startExamButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
    },


    // ========================================
    // LEARNING BUTTON
    // ========================================

    learningButton: {
        marginHorizontal: 16,
        marginBottom: 20,
        backgroundColor: "#1976D2",
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: "center",
        elevation: 3,
    },

    learningButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },


    // ========================================
    // FOOTER
    // ========================================

    footer: {
        alignItems: "center",
        paddingTop: 8,
        paddingBottom: 30,
    },

    footerText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#1976D2",
    },

    footerSubText: {
        marginTop: 4,
        fontSize: 12,
        color: "#9CA3AF",
    },

});