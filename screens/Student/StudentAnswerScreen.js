/**
 * ==========================================================
 * StudentAnswerScreen.js
 * ----------------------------------------------------------
 * Màn hình sinh viên làm bài kiểm tra
 *
 * Chức năng:
 * - Nhận đề thi từ ExamList / mã đề
 * - Xáo trộn thứ tự câu hỏi
 * - Xáo trộn đáp án
 * - Chọn đáp án
 * - Chuyển câu
 * - Hiển thị thời gian
 * - Nộp bài
 * - Tự động nộp khi hết giờ
 * - Gửi kết quả sang ResultScreen
 * - Lưu chi tiết câu trả lời để xem câu sai
 * ==========================================================
 */

import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView
} from "react-native";

import questions from "../../data/questions";


/**
 * ----------------------------------------------------------
 * Hàm xáo trộn mảng
 * Fisher-Yates Shuffle
 * ----------------------------------------------------------
 */
const shuffleArray = (array) => {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [
            result[i],
            result[j]
        ] = [
            result[j],
            result[i]
        ];

    }

    return result;
};


export default function StudentAnswerScreen({
    navigation,
    route
}) {

    /**
     * ------------------------------------------------------
     * Nhận dữ liệu từ màn hình trước
     *
     * Có thể nhận:
     *
     * subject
     * quiz
     * questions
     * exam
     * ------------------------------------------------------
     */

    const params = route?.params || {};

    const subject = params.subject || {
        id: 1,
        name: "Bài kiểm tra"
    };


    /**
     * ------------------------------------------------------
     * Lấy danh sách câu hỏi
     *
     * Nếu màn hình trước truyền questions
     * thì sử dụng danh sách đó.
     *
     * Nếu không thì lấy theo subject.id
     * ------------------------------------------------------
     */

    const originalQuestions =
        Array.isArray(params.questions)
            ? params.questions
            : questions.filter(
                q => q.subjectId === subject.id
            );


    /**
     * ------------------------------------------------------
     * Xáo trộn câu hỏi
     *
     * Chỉ thực hiện một lần khi mở bài.
     * ------------------------------------------------------
     */

    const [examQuestions] = useState(() => {

        return shuffleArray(
            originalQuestions
        ).map(item => {

            /**
             * Xáo trộn đáp án.
             *
             * Giữ lại nội dung đáp án đúng
             * thay vì giữ index cũ.
             */

            const options = item.options || [];

            const correctAnswer =
                options[item.correctAnswer];

            const shuffledOptions =
                shuffleArray(options);

            const newCorrectAnswer =
                shuffledOptions.indexOf(
                    correctAnswer
                );

            return {

                ...item,

                options: shuffledOptions,

                correctAnswer: newCorrectAnswer

            };

        });

    });


    /**
     * ------------------------------------------------------
     * Kiểm tra đề có câu hỏi không
     * ------------------------------------------------------
     */

    if (examQuestions.length === 0) {

        return (

            <View style={styles.emptyContainer}>

                <Text style={styles.emptyTitle}>
                    Không có câu hỏi
                </Text>

                <Text style={styles.emptyText}>
                    Không tìm thấy câu hỏi cho bài kiểm tra này.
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

        );

    }


    /**
     * ------------------------------------------------------
     * State
     * ------------------------------------------------------
     */

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [answers, setAnswers] =
        useState({});

    /**
     * 30 phút
     */
    const [timeLeft, setTimeLeft] =
        useState(30 * 60);

    const [submitted, setSubmitted] =
        useState(false);


    /**
     * ------------------------------------------------------
     * Đồng hồ
     * ------------------------------------------------------
     */

    useEffect(() => {

        if (submitted) {
            return;
        }

        if (timeLeft <= 0) {

            submitExam(true);

            return;

        }

        const timer = setInterval(() => {

            setTimeLeft(
                previous => previous - 1
            );

        }, 1000);

        return () =>
            clearInterval(timer);

    }, [timeLeft, submitted]);


    /**
     * ------------------------------------------------------
     * Format thời gian
     * ------------------------------------------------------
     */

    const formatTime = () => {

        const minutes =
            Math.floor(timeLeft / 60);

        const seconds =
            timeLeft % 60;

        return (
            `${minutes}:${
                seconds < 10 ? "0" : ""
            }${seconds}`
        );

    };


    /**
     * ------------------------------------------------------
     * Câu hỏi hiện tại
     * ------------------------------------------------------
     */

    const currentQuestion =
        examQuestions[currentIndex];


    /**
     * ------------------------------------------------------
     * Chọn đáp án
     * ------------------------------------------------------
     */

    const chooseAnswer = (answerIndex) => {

        if (submitted) {
            return;
        }

        setAnswers(previous => ({

            ...previous,

            [currentIndex]: answerIndex

        }));

    };


    /**
     * ------------------------------------------------------
     * Nộp bài
     * ------------------------------------------------------
     */

    const submitExam = (autoSubmit = false) => {

        if (submitted) {
            return;
        }

        setSubmitted(true);


        let score = 0;


        /**
         * Chi tiết từng câu
         *
         * Dùng cho ResultScreen:
         *
         * - câu hỏi
         * - đáp án sinh viên chọn
         * - đáp án đúng
         * - đúng / sai
         * - giải thích
         */

        const details =
            examQuestions.map(
                (item, index) => {

                    const selectedIndex =
                        answers[index];

                    const correctIndex =
                        item.correctAnswer;

                    const isCorrect =
                        selectedIndex === correctIndex;


                    if (isCorrect) {
                        score++;
                    }


                    return {

                        question:
                            item.question,

                        options:
                            item.options,

                        selectedAnswer:
                            selectedIndex !== undefined
                                ? item.options[selectedIndex]
                                : null,

                        correctAnswer:
                            item.options[correctIndex],

                        selectedIndex,

                        correctIndex,

                        isCorrect,

                        explanation:
                            item.explanation ||
                            "Chưa có giải thích cho câu hỏi này."

                    };

                }
            );


        /**
         * --------------------------------------------------
         * Tính %
         * --------------------------------------------------
         */

        const percent =
            Math.round(
                (score / examQuestions.length) * 100
            );


        /**
         * --------------------------------------------------
         * Xếp loại
         * --------------------------------------------------
         */

        let level;


        if (percent >= 85) {

            level = "Giỏi";

        } else if (percent >= 70) {

            level = "Khá";

        } else if (percent >= 50) {

            level = "Trung bình";

        } else {

            level = "Yếu";

        }


        /**
         * --------------------------------------------------
         * Chuyển sang ResultScreen
         * --------------------------------------------------
         */

        navigation.replace(
            "Result",
            {

                score,

                total:
                    examQuestions.length,

                percent,

                level,

                subject,

                details,

                examQuestions,

                autoSubmit

            }
        );

    };


    /**
     * ------------------------------------------------------
     * Xác nhận nộp bài
     * ------------------------------------------------------
     */

    const confirmSubmit = () => {

        const answered =
            Object.keys(answers).length;

        const unanswered =
            examQuestions.length - answered;


        Alert.alert(

            "Nộp bài",

            unanswered > 0
                ? `Bạn còn ${unanswered} câu chưa trả lời. Bạn có chắc muốn nộp bài?`
                : "Bạn có chắc muốn nộp bài?",

            [

                {
                    text: "Hủy",
                    style: "cancel"
                },

                {
                    text: "Nộp bài",
                    onPress: () =>
                        submitExam(false)
                }

            ]

        );

    };


    /**
     * ------------------------------------------------------
     * Quay câu trước
     * ------------------------------------------------------
     */

    const previousQuestion = () => {

        if (currentIndex > 0) {

            setCurrentIndex(
                currentIndex - 1
            );

        }

    };


    /**
     * ------------------------------------------------------
     * Câu tiếp theo
     * ------------------------------------------------------
     */

    const nextQuestion = () => {

        if (
            currentIndex <
            examQuestions.length - 1
        ) {

            setCurrentIndex(
                currentIndex + 1
            );

        }

    };


    /**
     * ------------------------------------------------------
     * Giao diện
     * ------------------------------------------------------
     */

    return (

        <View style={styles.container}>


            {/* ==========================================
                HEADER
            ========================================== */}

            <View style={styles.header}>

                <View>

                    <Text style={styles.subject}>
                        {subject.name}
                    </Text>

                    <Text style={styles.examTitle}>
                        Bài kiểm tra năng lực
                    </Text>

                </View>


                <View style={styles.timerBox}>

                    <Text style={styles.timerLabel}>
                        Thời gian
                    </Text>

                    <Text
                        style={[
                            styles.timer,
                            timeLeft <= 60 &&
                            styles.timerDanger
                        ]}
                    >

                        ⏰ {formatTime()}

                    </Text>

                </View>

            </View>


            {/* ==========================================
                TIẾN ĐỘ
            ========================================== */}

            <View style={styles.progressBox}>

                <Text style={styles.progressText}>

                    Câu {currentIndex + 1}
                    {" / "}
                    {examQuestions.length}

                </Text>

                <Text style={styles.answeredText}>

                    Đã trả lời:{" "}
                    {Object.keys(answers).length}
                    /
                    {examQuestions.length}

                </Text>

            </View>


            {/* ==========================================
                CÂU HỎI
            ========================================== */}

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
            >

                <View style={styles.questionCard}>

                    <Text style={styles.questionNumber}>

                        Câu {currentIndex + 1}

                    </Text>

                    <Text style={styles.question}>

                        {currentQuestion.question}

                    </Text>


                    {/* ==================================
                        ĐÁP ÁN
                    ================================== */}

                    {
                        currentQuestion.options.map(
                            (option, index) => {

                                const selected =
                                    answers[currentIndex] === index;


                                return (

                                    <TouchableOpacity

                                        key={index}

                                        style={[
                                            styles.answer,

                                            selected &&
                                            styles.selectedAnswer
                                        ]}

                                        onPress={() =>
                                            chooseAnswer(index)
                                        }

                                    >

                                        <View
                                            style={[
                                                styles.optionCircle,
                                                selected &&
                                                styles.selectedCircle
                                            ]}
                                        >

                                            <Text
                                                style={[
                                                    styles.optionLetter,
                                                    selected &&
                                                    styles.selectedLetter
                                                ]}
                                            >

                                                {String.fromCharCode(
                                                    65 + index
                                                )}

                                            </Text>

                                        </View>


                                        <Text
                                            style={[
                                                styles.answerText,
                                                selected &&
                                                styles.selectedAnswerText
                                            ]}
                                        >

                                            {option}

                                        </Text>

                                    </TouchableOpacity>

                                );

                            }
                        )
                    }

                </View>

            </ScrollView>


            {/* ==========================================
                FOOTER
            ========================================== */}

            <View style={styles.footer}>


                {/* Câu trước */}

                <TouchableOpacity

                    style={[
                        styles.navButton,

                        currentIndex === 0 &&
                        styles.disabledButton
                    ]}

                    disabled={currentIndex === 0}

                    onPress={previousQuestion}

                >

                    <Text style={styles.navText}>
                        ◀ Trước
                    </Text>

                </TouchableOpacity>


                {/* Tiếp / Nộp */}

                {

                    currentIndex <
                    examQuestions.length - 1

                        ?

                        (

                            <TouchableOpacity

                                style={styles.navButton}

                                onPress={nextQuestion}

                            >

                                <Text style={styles.navText}>
                                    Tiếp ▶
                                </Text>

                            </TouchableOpacity>

                        )

                        :

                        (

                            <TouchableOpacity

                                style={styles.submitButton}

                                onPress={confirmSubmit}

                            >

                                <Text style={styles.submitText}>
                                    NỘP BÀI
                                </Text>

                            </TouchableOpacity>

                        )

                }

            </View>

        </View>

    );

}


/**
 * ==========================================================
 * STYLE
 * ==========================================================
 */

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor: "#F5F7FA"

    },


    header: {

        backgroundColor: "#FFFFFF",

        padding: 18,

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "center",

        elevation: 3

    },


    subject: {

        fontSize: 20,

        fontWeight: "bold",

        color: "#005BAC"

    },


    examTitle: {

        fontSize: 13,

        color: "#777",

        marginTop: 4

    },


    timerBox: {

        alignItems: "center"

    },


    timerLabel: {

        fontSize: 11,

        color: "#777"

    },


    timer: {

        fontSize: 18,

        fontWeight: "bold",

        color: "#005BAC"

    },


    timerDanger: {

        color: "#D32F2F"

    },


    progressBox: {

        backgroundColor: "#FFFFFF",

        margin: 12,

        padding: 12,

        borderRadius: 10,

        flexDirection: "row",

        justifyContent: "space-between",

        elevation: 2

    },


    progressText: {

        fontWeight: "bold",

        color: "#333"

    },


    answeredText: {

        color: "#666"

    },


    content: {

        flex: 1,

        paddingHorizontal: 12

    },


    questionCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 20,

        marginBottom: 20,

        elevation: 3

    },


    questionNumber: {

        fontSize: 15,

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 12

    },


    question: {

        fontSize: 19,

        lineHeight: 29,

        fontWeight: "500",

        marginBottom: 22,

        color: "#222"

    },


    answer: {

        flexDirection: "row",

        alignItems: "center",

        backgroundColor: "#FAFAFA",

        borderWidth: 1,

        borderColor: "#DDDDDD",

        borderRadius: 12,

        padding: 14,

        marginBottom: 12

    },


    selectedAnswer: {

        backgroundColor: "#DDEEFF",

        borderColor: "#005BAC"

    },


    optionCircle: {

        width: 35,

        height: 35,

        borderRadius: 18,

        borderWidth: 1,

        borderColor: "#BBBBBB",

        alignItems: "center",

        justifyContent: "center",

        marginRight: 12

    },


    selectedCircle: {

        backgroundColor: "#005BAC",

        borderColor: "#005BAC"

    },


    optionLetter: {

        fontWeight: "bold",

        color: "#555"

    },


    selectedLetter: {

        color: "#FFFFFF"

    },


    answerText: {

        flex: 1,

        fontSize: 16,

        color: "#333"

    },


    selectedAnswerText: {

        fontWeight: "bold",

        color: "#005BAC"

    },


    footer: {

        backgroundColor: "#FFFFFF",

        padding: 12,

        flexDirection: "row",

        justifyContent: "space-between",

        elevation: 8

    },


    navButton: {

        backgroundColor: "#005BAC",

        paddingVertical: 14,

        paddingHorizontal: 25,

        borderRadius: 10,

        minWidth: "43%",

        alignItems: "center"

    },


    disabledButton: {

        backgroundColor: "#BBBBBB"

    },


    navText: {

        color: "#FFFFFF",

        fontWeight: "bold",

        fontSize: 16

    },


    submitButton: {

        backgroundColor: "#28A745",

        paddingVertical: 14,

        paddingHorizontal: 25,

        borderRadius: 10,

        minWidth: "43%",

        alignItems: "center"

    },


    submitText: {

        color: "#FFFFFF",

        fontWeight: "bold",

        fontSize: 16

    },


    emptyContainer: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        padding: 30,

        backgroundColor: "#F5F7FA"

    },


    emptyTitle: {

        fontSize: 24,

        fontWeight: "bold",

        color: "#D32F2F",

        marginBottom: 10

    },


    emptyText: {

        fontSize: 16,

        color: "#666",

        textAlign: "center",

        marginBottom: 25

    },


    backButton: {

        backgroundColor: "#005BAC",

        padding: 15,

        borderRadius: 10,

        paddingHorizontal: 40

    },


    buttonText: {

        color: "#FFFFFF",

        fontWeight: "bold"

    }

});