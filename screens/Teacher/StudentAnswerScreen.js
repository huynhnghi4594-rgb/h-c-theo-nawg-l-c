/**
 * ============================================================
 * StudentAnswerScreen.js
 * ------------------------------------------------------------
 * Màn hình trả lời câu hỏi của sinh viên
 *
 * Chức năng:
 * - Hiển thị câu hỏi
 * - Hiển thị 4 đáp án A/B/C/D
 * - Sinh viên chọn đáp án
 * - Hiển thị đáp án đang chọn
 * - Xác nhận đáp án
 * - Trả kết quả về ExamScreen
 *
 * Luồng:
 *
 * StudentAssignmentScreen
 *        ↓
 * ExamScreen
 *        ↓
 * StudentAnswerScreen
 *        ↓
 * Chọn đáp án
 *        ↓
 * Xác nhận
 *        ↓
 * ExamScreen
 *        ↓
 * Câu tiếp theo
 *        ↓
 * ResultScreen
 * ============================================================
 */

import React, { useState } from "react";

import {
    SafeAreaView,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView
} from "react-native";


export default function StudentAnswerScreen({
    navigation,
    route
}) {

    // ========================================================
    // NHẬN DỮ LIỆU TỪ EXAM SCREEN
    // ========================================================

    const question =
        route?.params?.question || null;

    const examId =
        route?.params?.examId || null;

    const questionIndex =
        Number(route?.params?.questionIndex || 0);

    const totalQuestions =
        Number(route?.params?.totalQuestions || 1);


    // ========================================================
    // ĐÁP ÁN ĐÃ CHỌN
    // ========================================================

    const [selectedAnswer, setSelectedAnswer] =
        useState(null);


    // ========================================================
    // KIỂM TRA CÂU HỎI
    // ========================================================

    if (!question) {

        return (

            <SafeAreaView style={styles.container}>

                <View style={styles.emptyBox}>

                    <Text style={styles.emptyIcon}>
                        ❓
                    </Text>

                    <Text style={styles.emptyTitle}>
                        Không tìm thấy câu hỏi
                    </Text>

                    <Text style={styles.emptyText}>
                        Dữ liệu câu hỏi không tồn tại
                        hoặc đã bị thay đổi.
                    </Text>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() =>
                            navigation.goBack()
                        }
                    >

                        <Text style={styles.buttonText}>
                            QUAY LẠI
                        </Text>

                    </TouchableOpacity>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // LẤY NỘI DUNG CÂU HỎI
    // ========================================================

    const questionText =
        question.question ||
        question.content ||
        "Chưa có nội dung câu hỏi";


    // ========================================================
    // LẤY DANH SÁCH ĐÁP ÁN
    // ========================================================

    const options =
        question.options || {};


    // ========================================================
    // CHỌN ĐÁP ÁN
    // ========================================================

    const handleSelectAnswer = (answer) => {

        setSelectedAnswer(answer);

    };


    // ========================================================
    // XÁC NHẬN ĐÁP ÁN
    // ========================================================

    const handleSubmitAnswer = () => {

        if (!selectedAnswer) {

            Alert.alert(
                "Chưa chọn đáp án",
                "Vui lòng chọn một đáp án trước khi xác nhận."
            );

            return;

        }


        // ----------------------------------------------------
        // Lấy đáp án đúng
        //
        // Hỗ trợ nhiều tên thuộc tính:
        // correctAnswer
        // answer
        // correct
        // ----------------------------------------------------

        const correctAnswer =
            question.correctAnswer ||
            question.answer ||
            question.correct ||
            null;


        // ----------------------------------------------------
        // Kiểm tra đúng / sai
        // ----------------------------------------------------

        const isCorrect =
            correctAnswer !== null &&
            String(selectedAnswer).toUpperCase() ===
            String(correctAnswer).toUpperCase();


        // ----------------------------------------------------
        // Quay lại ExamScreen
        // ----------------------------------------------------

        navigation.navigate(

            "ExamScreen",

            {

                examId:

                    examId,

                questionId:

                    question.id,

                questionIndex:

                    questionIndex,

                totalQuestions:

                    totalQuestions,

                selectedAnswer:

                    selectedAnswer,

                isCorrect:

                    isCorrect

            }

        );

    };


    // ========================================================
    // COMPONENT ĐÁP ÁN
    // ========================================================

    const AnswerButton = ({
        letter,
        text
    }) => {

        const selected =
            selectedAnswer === letter;


        return (

            <TouchableOpacity

                style={[
                    styles.answerButton,

                    selected &&
                    styles.selectedAnswer
                ]}

                onPress={() =>
                    handleSelectAnswer(letter)
                }

                activeOpacity={0.8}

            >

                {/* ------------------------------------------
                    VÒNG A/B/C/D
                ------------------------------------------ */}

                <View
                    style={[
                        styles.answerCircle,

                        selected &&
                        styles.selectedCircle
                    ]}
                >

                    <Text
                        style={[
                            styles.answerLetter,

                            selected &&
                            styles.selectedLetter
                        ]}
                    >

                        {letter}

                    </Text>

                </View>


                {/* ------------------------------------------
                    NỘI DUNG ĐÁP ÁN
                ------------------------------------------ */}

                <Text
                    style={[
                        styles.answerText,

                        selected &&
                        styles.selectedText
                    ]}
                >

                    {text || "Chưa có đáp án"}

                </Text>

            </TouchableOpacity>

        );

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >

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
                            Làm bài kiểm tra
                        </Text>

                        <Text style={styles.headerSubtitle}>

                            Câu {questionIndex + 1}
                            {" / "}
                            {totalQuestions}

                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    TIẾN ĐỘ
                ================================================== */}

                <View style={styles.progressBox}>

                    <View style={styles.progressHeader}>

                        <Text style={styles.progressLabel}>
                            Tiến độ
                        </Text>

                        <Text style={styles.progressNumber}>

                            {questionIndex + 1}
                            /
                            {totalQuestions}

                        </Text>

                    </View>


                    <View style={styles.progressBackground}>

                        <View
                            style={[
                                styles.progressFill,

                                {
                                    width:
                                        `${Math.min(
                                            100,
                                            ((questionIndex + 1) /
                                                totalQuestions) *
                                                100
                                        )}%`
                                }
                            ]}
                        />

                    </View>

                </View>


                {/* ==================================================
                    CÂU HỎI
                ================================================== */}

                <View style={styles.questionCard}>

                    <Text style={styles.questionNumber}>

                        CÂU {questionIndex + 1}

                    </Text>


                    <Text style={styles.questionText}>

                        {questionText}

                    </Text>

                </View>


                {/* ==================================================
                    HƯỚNG DẪN
                ================================================== */}

                <Text style={styles.selectTitle}>

                    Chọn một đáp án

                </Text>


                {/* ==================================================
                    ĐÁP ÁN A
                ================================================== */}

                <AnswerButton
                    letter="A"
                    text={options.A}
                />


                {/* ==================================================
                    ĐÁP ÁN B
                ================================================== */}

                <AnswerButton
                    letter="B"
                    text={options.B}
                />


                {/* ==================================================
                    ĐÁP ÁN C
                ================================================== */}

                <AnswerButton
                    letter="C"
                    text={options.C}
                />


                {/* ==================================================
                    ĐÁP ÁN D
                ================================================== */}

                <AnswerButton
                    letter="D"
                    text={options.D}
                />


                {/* ==================================================
                    TRẠNG THÁI
                ================================================== */}

                {selectedAnswer && (

                    <View style={styles.selectedInfo}>

                        <Text style={styles.selectedInfoText}>

                            ✓ Bạn đã chọn đáp án{" "}

                            <Text style={styles.bold}>
                                {selectedAnswer}
                            </Text>

                        </Text>

                    </View>

                )}


                {/* ==================================================
                    NÚT XÁC NHẬN
                ================================================== */}

                <TouchableOpacity

                    style={[
                        styles.submitButton,

                        !selectedAnswer &&
                        styles.disabledButton
                    ]}

                    onPress={
                        handleSubmitAnswer
                    }

                    disabled={
                        !selectedAnswer
                    }

                    activeOpacity={0.8}

                >

                    <Text style={styles.submitText}>

                        XÁC NHẬN ĐÁP ÁN

                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    HỦY
                ================================================== */}

                <TouchableOpacity

                    style={styles.cancelButton}

                    onPress={() =>
                        navigation.goBack()
                    }

                >

                    <Text style={styles.cancelText}>
                        Quay lại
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

        backgroundColor: "#F4F7FB"

    },


    scrollContent: {

        paddingBottom: 40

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

        fontSize: 18,

        fontWeight: "bold"

    },


    headerSubtitle: {

        color: "#DCEEFF",

        fontSize: 12,

        marginTop: 3

    },


    // ========================================================
    // PROGRESS
    // ========================================================

    progressBox: {

        backgroundColor: "#FFFFFF",

        margin: 15,

        padding: 15,

        borderRadius: 12,

        elevation: 2

    },


    progressHeader: {

        flexDirection: "row",

        justifyContent: "space-between",

        marginBottom: 9

    },


    progressLabel: {

        fontSize: 13,

        color: "#666666"

    },


    progressNumber: {

        fontSize: 13,

        fontWeight: "bold",

        color: "#005BAC"

    },


    progressBackground: {

        height: 8,

        backgroundColor: "#E6EAF0",

        borderRadius: 10,

        overflow: "hidden"

    },


    progressFill: {

        height: "100%",

        backgroundColor: "#005BAC",

        borderRadius: 10

    },


    // ========================================================
    // QUESTION
    // ========================================================

    questionCard: {

        backgroundColor: "#FFFFFF",

        marginHorizontal: 15,

        padding: 20,

        borderRadius: 15,

        elevation: 2

    },


    questionNumber: {

        fontSize: 13,

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 12

    },


    questionText: {

        fontSize: 20,

        lineHeight: 29,

        fontWeight: "bold",

        color: "#222222"

    },


    // ========================================================
    // SELECT TITLE
    // ========================================================

    selectTitle: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#333333",

        marginHorizontal: 15,

        marginTop: 22,

        marginBottom: 10

    },


    // ========================================================
    // ANSWER
    // ========================================================

    answerButton: {

        marginHorizontal: 15,

        marginBottom: 12,

        padding: 15,

        backgroundColor: "#FFFFFF",

        borderWidth: 1,

        borderColor: "#DDE2E8",

        borderRadius: 12,

        flexDirection: "row",

        alignItems: "center",

        elevation: 1

    },


    selectedAnswer: {

        backgroundColor: "#EAF4FF",

        borderColor: "#005BAC",

        borderWidth: 2

    },


    answerCircle: {

        width: 38,

        height: 38,

        borderRadius: 19,

        backgroundColor: "#F0F2F5",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 13

    },


    selectedCircle: {

        backgroundColor: "#005BAC"

    },


    answerLetter: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#555555"

    },


    selectedLetter: {

        color: "#FFFFFF"

    },


    answerText: {

        flex: 1,

        fontSize: 16,

        lineHeight: 23,

        color: "#333333"

    },


    selectedText: {

        color: "#005BAC",

        fontWeight: "bold"

    },


    // ========================================================
    // SELECTED INFO
    // ========================================================

    selectedInfo: {

        marginHorizontal: 15,

        marginTop: 3,

        padding: 12,

        backgroundColor: "#E8F5E9",

        borderRadius: 10

    },


    selectedInfoText: {

        color: "#2E7D32",

        fontSize: 14

    },


    bold: {

        fontWeight: "bold"

    },


    // ========================================================
    // SUBMIT
    // ========================================================

    submitButton: {

        marginHorizontal: 15,

        marginTop: 20,

        backgroundColor: "#008A55",

        padding: 17,

        borderRadius: 12,

        alignItems: "center",

        elevation: 2

    },


    disabledButton: {

        backgroundColor: "#AAB2BB"

    },


    submitText: {

        color: "#FFFFFF",

        fontSize: 16,

        fontWeight: "bold"

    },


    // ========================================================
    // CANCEL
    // ========================================================

    cancelButton: {

        marginHorizontal: 15,

        marginTop: 10,

        padding: 14,

        alignItems: "center"

    },


    cancelText: {

        color: "#005BAC",

        fontSize: 15,

        fontWeight: "bold"

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyBox: {

        margin: 20,

        marginTop: 100,

        backgroundColor: "#FFFFFF",

        padding: 30,

        borderRadius: 15,

        alignItems: "center",

        elevation: 3

    },


    emptyIcon: {

        fontSize: 45,

        marginBottom: 10

    },


    emptyTitle: {

        fontSize: 20,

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


    backButton: {

        backgroundColor: "#005BAC",

        paddingHorizontal: 30,

        paddingVertical: 13,

        borderRadius: 10,

        marginTop: 20

    },


    buttonText: {

        color: "#FFFFFF",

        fontWeight: "bold"

    }

});