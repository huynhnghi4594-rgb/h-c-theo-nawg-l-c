import React, {
    useCallback,
    useState
} from "react";

import {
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


// ==========================================
// DỮ LIỆU KẾT QUẢ MẪU
// ==========================================

const results = [
    {
        id: 1,
        examName: "Kiểm tra HTML & CSS",
        subject: "Lập trình Web",
        score: 8.5,
        date: "20/08/2026",
    },
    {
        id: 2,
        examName: "Kiểm tra Cơ sở dữ liệu",
        subject: "Cơ sở dữ liệu",
        score: 7.5,
        date: "18/08/2026",
    },
    {
        id: 3,
        examName: "Kiểm tra Logic lập trình",
        subject: "Logic lập trình",
        score: 6.5,
        date: "15/08/2026",
    },
];


// ==========================================
// PROGRESS SCREEN
// ==========================================

export default function ProgressScreen({
    navigation,
    route
}) {

    const [user, setUser] = useState(null);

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

        } catch (error) {

            console.log(
                "LOAD PROGRESS ERROR:",
                error
            );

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

    let currentLevel = "Cơ bản";
    let levelDescription =
        "Bạn đang ở giai đoạn củng cố kiến thức nền tảng.";

    if (averageScore >= 8) {

        currentLevel = "Nâng cao";

        levelDescription =
            "Bạn có năng lực học tập tốt và có thể tiếp tục với nội dung nâng cao.";

    } else if (averageScore >= 5) {

        currentLevel = "Khá";

        levelDescription =
            "Bạn đã nắm được phần lớn kiến thức và có thể tiếp tục phát triển kỹ năng.";

    }


    // ==========================================
    // GỢI Ý
    // ==========================================

    let suggestion =
        "Hãy tiếp tục luyện tập các kiến thức cơ bản.";

    if (averageScore >= 8) {

        suggestion =
            "Bạn có thể học các nội dung nâng cao như AI, Machine Learning và Mobile Development.";

    } else if (averageScore >= 5) {

        suggestion =
            "Bạn nên luyện thêm Cấu trúc dữ liệu và Cơ sở dữ liệu để nâng cao năng lực.";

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
            "LearningPath"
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

                    {results.map(item => (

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
                                    {item.score}
                                </Text>

                                <Text style={styles.scoreLabel}>
                                    / 10
                                </Text>

                            </View>

                        </View>

                    ))}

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