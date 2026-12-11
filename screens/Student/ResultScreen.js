/**
 * ============================================================
 * ResultScreen.js
 * ------------------------------------------------------------
 * Màn hình kết quả bài kiểm tra năng lực
 *
 * Chức năng:
 * - Hiển thị môn học
 * - Hiển thị số câu đúng / tổng số câu
 * - Hiển thị phần trăm
 * - Xếp loại năng lực
 * - Hiển thị câu sai
 * - Hiển thị đáp án đúng
 * - Hiển thị giải thích
 * - Gợi ý lộ trình học tập thích ứng
 * - Chuyển sang LearningPathScreen
 * ============================================================
 */

import React from "react";

import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView
} from "react-native";


export default function ResultScreen({
    route,
    navigation
}) {

    // ========================================================
    // NHẬN DỮ LIỆU TỪ ExamScreen
    // ========================================================

    const params = route?.params || {};

    const score = Number(params.score) || 0;

    const total = Number(params.total) || 0;

    const percent = Number(params.percent) || 0;

    const level = params.level || "Yếu";

    const subject = params.subject || {
        id: 0,
        name: "Chưa xác định"
    };

    // Danh sách câu hỏi
    const examQuestions =
        params.examQuestions || [];

    // Các đáp án sinh viên đã chọn
    const answers =
        params.answers || {};


    // ========================================================
    // TÍNH SỐ CÂU SAI
    // ========================================================

    const wrongQuestions =
        examQuestions.filter(
            (question, index) => {

                return answers[index] !==
                    question.correctAnswer;

            }
        );


    // ========================================================
    // GỢI Ý THEO NĂNG LỰC
    // ========================================================

    const getSuggestion = () => {

        switch (level) {

            case "Giỏi":

                return (
                    "Bạn đã nắm khá tốt kiến thức. " +
                    "Hệ thống đề xuất bạn tiếp tục " +
                    "với các nội dung nâng cao."
                );


            case "Khá":

                return (
                    "Bạn có nền tảng khá tốt. " +
                    "Nên tiếp tục các bài trung cấp " +
                    "và bổ sung những nội dung còn yếu."
                );


            case "Trung bình":

                return (
                    "Bạn nên củng cố kiến thức nền " +
                    "và luyện tập thêm trước khi chuyển " +
                    "sang nội dung nâng cao."
                );


            default:

                return (
                    "Bạn nên học lại các kiến thức cơ bản " +
                    "và thực hiện lại bài đánh giá sau khi ôn tập."
                );

        }

    };


    // ========================================================
    // MÀU XẾP LOẠI
    // ========================================================

    const getLevelColor = () => {

        if (level === "Giỏi") {
            return "#28A745";
        }

        if (level === "Khá") {
            return "#2196F3";
        }

        if (level === "Trung bình") {
            return "#F39C12";
        }

        return "#DC3545";

    };


    // ========================================================
    // XEM LỘ TRÌNH
    // ========================================================

    const openLearningPath = () => {

        navigation.navigate(
            "LearningPath",
            {
                level: level,
                subject: subject,
                percent: percent
            }
        );

    };


    // ========================================================
    // QUAY VỀ TRANG CHỦ
    // ========================================================

    const goHome = () => {

        navigation.popToTop();

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >

                {/* ==================================================
                    TIÊU ĐỀ
                ================================================== */}

                <Text style={styles.title}>
                    KẾT QUẢ BÀI KIỂM TRA
                </Text>


                <Text style={styles.subtitle}>
                    Đánh giá năng lực học tập
                </Text>


                {/* ==================================================
                    MÔN HỌC
                ================================================== */}

                <View style={styles.card}>

                    <Text style={styles.label}>
                        Môn học
                    </Text>

                    <Text style={styles.subject}>
                        {subject.name}
                    </Text>

                </View>


                {/* ==================================================
                    ĐIỂM
                ================================================== */}

                <View style={styles.scoreCard}>

                    <Text style={styles.scoreLabel}>
                        KẾT QUẢ
                    </Text>

                    <Text style={styles.score}>
                        {score}/{total}
                    </Text>

                    <Text style={styles.percent}>
                        {percent}%
                    </Text>

                </View>


                {/* ==================================================
                    XẾP LOẠI
                ================================================== */}

                <View style={styles.card}>

                    <Text style={styles.label}>
                        Mức năng lực
                    </Text>

                    <Text
                        style={[
                            styles.level,
                            {
                                color: getLevelColor()
                            }
                        ]}
                    >
                        {level}
                    </Text>

                </View>


                {/* ==================================================
                    GỢI Ý
                ================================================== */}

                <View style={styles.suggestionCard}>

                    <Text style={styles.suggestionTitle}>
                        💡 Gợi ý học tập
                    </Text>

                    <Text style={styles.suggestionText}>
                        {getSuggestion()}
                    </Text>

                </View>


                {/* ==================================================
                    CÂU SAI
                ================================================== */}

                <View style={styles.wrongCard}>

                    <Text style={styles.sectionTitle}>
                        📝 CÂU TRẢ LỜI SAI
                    </Text>


                    {
                        wrongQuestions.length === 0 ? (

                            <Text style={styles.correctMessage}>
                                🎉 Chúc mừng! Bạn không có câu trả lời sai.
                            </Text>

                        ) : (

                            wrongQuestions.map(
                                (question, wrongIndex) => {

                                    const originalIndex =
                                        examQuestions.indexOf(
                                            question
                                        );

                                    const selectedIndex =
                                        answers[originalIndex];

                                    return (

                                        <View
                                            key={
                                                question.id ||
                                                originalIndex
                                            }
                                            style={styles.questionCard}
                                        >

                                            {/* Câu hỏi */}

                                            <Text
                                                style={styles.questionNumber}
                                            >
                                                Câu {originalIndex + 1}
                                            </Text>


                                            <Text
                                                style={styles.questionText}
                                            >
                                                {question.question}
                                            </Text>


                                            {/* Đáp án sinh viên chọn */}

                                            <Text
                                                style={styles.wrongAnswer}
                                            >
                                                ❌ Bạn chọn:
                                            </Text>

                                            <Text
                                                style={styles.answerText}
                                            >
                                                {
                                                    question.options?.[
                                                        selectedIndex
                                                    ] || "Chưa trả lời"
                                                }
                                            </Text>


                                            {/* Đáp án đúng */}

                                            <Text
                                                style={styles.correctAnswer}
                                            >
                                                ✅ Đáp án đúng:
                                            </Text>

                                            <Text
                                                style={styles.answerText}
                                            >
                                                {
                                                    question.options?.[
                                                        question.correctAnswer
                                                    ] || "Không xác định"
                                                }
                                            </Text>


                                            {/* Giải thích */}

                                            {
                                                question.explanation && (

                                                    <View
                                                        style={
                                                            styles.explanationBox
                                                        }
                                                    >

                                                        <Text
                                                            style={
                                                                styles.explanationTitle
                                                            }
                                                        >
                                                            💡 Giải thích
                                                        </Text>

                                                        <Text
                                                            style={
                                                                styles.explanationText
                                                            }
                                                        >
                                                            {
                                                                question.explanation
                                                            }
                                                        </Text>

                                                    </View>

                                                )
                                            }

                                        </View>

                                    );

                                }
                            )

                        )
                    }

                </View>


                {/* ==================================================
                    LỘ TRÌNH HỌC
                ================================================== */}

                <TouchableOpacity
                    style={styles.pathButton}
                    onPress={openLearningPath}
                >

                    <Text style={styles.buttonText}>
                        🧠 XEM LỘ TRÌNH HỌC TẬP
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    TRANG CHỦ
                ================================================== */}

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={goHome}
                >

                    <Text style={styles.homeText}>
                        ← VỀ TRANG CHỦ
                    </Text>

                </TouchableOpacity>

            </ScrollView>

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


    content: {

        padding: 20,

        paddingBottom: 40

    },


    title: {

        fontSize: 27,

        fontWeight: "bold",

        color: "#005BAC",

        textAlign: "center",

        marginTop: 10

    },


    subtitle: {

        textAlign: "center",

        color: "#777",

        marginTop: 5,

        marginBottom: 25

    },


    card: {

        backgroundColor: "#FFFFFF",

        padding: 20,

        borderRadius: 15,

        marginBottom: 15,

        elevation: 3

    },


    label: {

        fontSize: 15,

        color: "#777777",

        marginBottom: 8

    },


    subject: {

        fontSize: 23,

        fontWeight: "bold",

        color: "#222222"

    },


    scoreCard: {

        backgroundColor: "#FFFFFF",

        padding: 25,

        borderRadius: 15,

        marginBottom: 15,

        alignItems: "center",

        elevation: 3

    },


    scoreLabel: {

        fontSize: 14,

        color: "#777777",

        fontWeight: "bold"

    },


    score: {

        fontSize: 42,

        fontWeight: "bold",

        color: "#28A745",

        marginTop: 5

    },


    percent: {

        fontSize: 28,

        fontWeight: "bold",

        color: "#2196F3",

        marginTop: 5

    },


    level: {

        fontSize: 32,

        fontWeight: "bold"

    },


    suggestionCard: {

        backgroundColor: "#FFF8E1",

        borderWidth: 1,

        borderColor: "#FFE082",

        padding: 20,

        borderRadius: 15,

        marginBottom: 20

    },


    suggestionTitle: {

        fontSize: 18,

        fontWeight: "bold",

        marginBottom: 10

    },


    suggestionText: {

        fontSize: 16,

        color: "#555555",

        lineHeight: 24

    },


    wrongCard: {

        backgroundColor: "#FFFFFF",

        padding: 20,

        borderRadius: 15,

        marginBottom: 20,

        elevation: 3

    },


    sectionTitle: {

        fontSize: 20,

        fontWeight: "bold",

        color: "#333333",

        marginBottom: 15

    },


    correctMessage: {

        color: "#28A745",

        fontSize: 16,

        fontWeight: "bold",

        lineHeight: 24

    },


    questionCard: {

        backgroundColor: "#F8F9FA",

        borderRadius: 12,

        padding: 15,

        marginBottom: 15,

        borderWidth: 1,

        borderColor: "#E5E5E5"

    },


    questionNumber: {

        fontSize: 15,

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 8

    },


    questionText: {

        fontSize: 17,

        fontWeight: "600",

        color: "#222222",

        lineHeight: 25,

        marginBottom: 15

    },


    wrongAnswer: {

        color: "#DC3545",

        fontWeight: "bold",

        marginBottom: 4

    },


    correctAnswer: {

        color: "#28A745",

        fontWeight: "bold",

        marginTop: 12,

        marginBottom: 4

    },


    answerText: {

        fontSize: 15,

        color: "#555555",

        lineHeight: 22

    },


    explanationBox: {

        backgroundColor: "#EAF4FF",

        padding: 12,

        borderRadius: 10,

        marginTop: 15

    },


    explanationTitle: {

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 5

    },


    explanationText: {

        color: "#444444",

        lineHeight: 22

    },


    pathButton: {

        backgroundColor: "#005BAC",

        padding: 17,

        borderRadius: 12,

        alignItems: "center",

        marginBottom: 12

    },


    buttonText: {

        color: "#FFFFFF",

        fontSize: 16,

        fontWeight: "bold"

    },


    homeButton: {

        backgroundColor: "#28A745",

        padding: 17,

        borderRadius: 12,

        alignItems: "center"

    },


    homeText: {

        color: "#FFFFFF",

        fontSize: 16,

        fontWeight: "bold"

    }

});