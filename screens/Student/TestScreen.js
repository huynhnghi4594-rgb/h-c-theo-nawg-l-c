/**
 * ============================================================
 * TestScreen.js
 * ------------------------------------------------------------
 * Màn hình sinh viên làm bài kiểm tra
 * ============================================================
 */

import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert
} from "react-native";

import {
    createTimer,
    getRemainingTime,
    formatTime
} from "../../services/timerService";


// ============================================================
// DỮ LIỆU CÂU HỎI MẪU
// ============================================================

const QUESTION_DATA = {

    1: [
        {
            id: 1,
            question: "CPU là gì?",
            options: [
                "Bộ nhớ",
                "Bộ xử lý trung tâm",
                "Ổ cứng",
                "Card mạng"
            ],
            answer: 1
        },

        {
            id: 2,
            question: "RAM dùng để làm gì?",
            options: [
                "Lưu trữ tạm thời dữ liệu đang sử dụng",
                "Kết nối Internet",
                "In tài liệu",
                "Phát âm thanh"
            ],
            answer: 0
        },

        {
            id: 3,
            question: "Thiết bị nào dùng để nhập dữ liệu?",
            options: [
                "Màn hình",
                "Loa",
                "Bàn phím",
                "Máy chiếu"
            ],
            answer: 2
        }
    ],

    2: [
        {
            id: 1,
            question: "Thuật toán là gì?",
            options: [
                "Một loại máy tính",
                "Một dãy các bước giải quyết vấn đề",
                "Một hệ điều hành",
                "Một ngôn ngữ lập trình"
            ],
            answer: 1
        },

        {
            id: 2,
            question: "Biến dùng để làm gì?",
            options: [
                "Lưu trữ dữ liệu",
                "Tắt máy tính",
                "Kết nối mạng",
                "In dữ liệu"
            ],
            answer: 0
        },

        {
            id: 3,
            question: "Cấu trúc nào dùng để lặp?",
            options: [
                "if",
                "switch",
                "for",
                "return"
            ],
            answer: 2
        }
    ],

    3: [
        {
            id: 1,
            question: "HTML dùng để làm gì?",
            options: [
                "Tạo cấu trúc trang web",
                "Tạo cơ sở dữ liệu",
                "Quản lý máy chủ",
                "Thiết kế hệ điều hành"
            ],
            answer: 0
        },

        {
            id: 2,
            question: "CSS dùng để làm gì?",
            options: [
                "Lưu dữ liệu",
                "Trang trí giao diện",
                "Tạo database",
                "Chạy máy chủ"
            ],
            answer: 1
        },

        {
            id: 3,
            question: "Thẻ nào dùng để tạo tiêu đề lớn?",
            options: [
                "<p>",
                "<h1>",
                "<div>",
                "<span>"
            ],
            answer: 1
        }
    ]

};


// ============================================================
// COMPONENT
// ============================================================

export default function TestScreen({ navigation, route }) {

    const examId = route?.params?.examId || 1;

    const questions =
        QUESTION_DATA[examId] ||
        QUESTION_DATA[1];


    const [answers, setAnswers] = useState({});

    const [timer, setTimer] = useState(null);

    const [remaining, setRemaining] = useState(0);

    const [submitted, setSubmitted] = useState(false);


    // ========================================================
    // TẠO TIMER
    // ========================================================

    useEffect(() => {

        const newTimer =
            createTimer(20);

        setTimer(newTimer);

        setRemaining(
            getRemainingTime(
                newTimer.endTime
            )
        );


        const interval =
            setInterval(() => {

                const time =
                    getRemainingTime(
                        newTimer.endTime
                    );

                setRemaining(time);


                if (time <= 0) {

                    clearInterval(interval);

                    submitExam(true);

                }

            }, 1000);


        return () => {

            clearInterval(interval);

        };

    }, []);


    // ========================================================
    // CHỌN ĐÁP ÁN
    // ========================================================

    const selectAnswer = (
        questionId,
        optionIndex
    ) => {

        if (submitted) {
            return;
        }


        setAnswers({

            ...answers,

            [questionId]:
                optionIndex

        });

    };


    // ========================================================
    // NỘP BÀI
    // ========================================================

    const submitExam = (autoSubmit = false) => {

        if (submitted) {
            return;
        }


        let correct = 0;


        questions.forEach(question => {

            if (
                answers[question.id] ===
                question.answer
            ) {

                correct++;

            }

        });


        const score =
            Number(
                (
                    correct /
                    questions.length
                * 10
                ).toFixed(2)
            );


        let level = "Trung bình";


        if (score >= 8) {

            level = "Giỏi";

        }
        else if (score >= 6.5) {

            level = "Khá";

        }


        setSubmitted(true);


        if (autoSubmit) {

            Alert.alert(
                "Hết thời gian",
                `Bài đã được tự động nộp.\nĐiểm: ${score}/10`,
                [
                    {
                        text: "Xem kết quả",
                        onPress: () => {

                            navigation.navigate(
                                "Result",
                                {
                                    score,
                                    level,
                                    correct,
                                    total:
                                        questions.length,
                                    examId
                                }
                            );

                        }
                    }
                ]
            );

            return;

        }


        Alert.alert(
            "Nộp bài",
            `Bạn được ${score}/10.\nXếp loại: ${level}`,
            [
                {
                    text: "Xem kết quả",
                    onPress: () => {

                        navigation.navigate(
                            "Result",
                            {
                                score,
                                level,
                                correct,
                                total:
                                    questions.length,
                                examId
                            }
                        );

                    }
                }
            ]
        );

    };


    // ========================================================
    // HIỂN THỊ
    // ========================================================

    return (

        <View style={styles.container}>

            {/* HEADER */}

            <View style={styles.header}>

                <Text style={styles.headerTitle}>
                    Làm bài kiểm tra
                </Text>

                <Text style={styles.timer}>
                    {formatTime(remaining)}
                </Text>

            </View>


            {/* CÂU HỎI */}

            <ScrollView
                contentContainerStyle={
                    styles.content
                }
            >

                {
                    questions.map(
                        (question, index) => (

                            <View
                                key={question.id}
                                style={styles.questionCard}
                            >

                                <Text
                                    style={
                                        styles.question
                                    }
                                >
                                    Câu {index + 1}.{" "}
                                    {question.question}
                                </Text>


                                {
                                    question.options.map(
                                        (
                                            option,
                                            optionIndex
                                        ) => {

                                            const selected =
                                                answers[
                                                    question.id
                                                ] ===
                                                optionIndex;


                                            return (

                                                <TouchableOpacity

                                                    key={
                                                        optionIndex
                                                    }

                                                    style={[
                                                        styles.option,

                                                        selected &&
                                                        styles.selectedOption
                                                    ]}

                                                    onPress={() =>
                                                        selectAnswer(
                                                            question.id,
                                                            optionIndex
                                                        )
                                                    }

                                                >

                                                    <Text
                                                        style={[
                                                            styles.optionText,

                                                            selected &&
                                                            styles.selectedText
                                                        ]}
                                                    >
                                                        {String.fromCharCode(
                                                            65 +
                                                            optionIndex
                                                        )}
                                                        . {option}
                                                    </Text>

                                                </TouchableOpacity>

                                            );

                                        }
                                    )
                                }

                            </View>

                        )
                    )
                }


                {/* NỘP BÀI */}

                <TouchableOpacity

                    style={
                        styles.submitButton
                    }

                    onPress={() =>
                        submitExam(false)
                    }

                >

                    <Text
                        style={
                            styles.submitText
                        }
                    >
                        Nộp bài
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

        backgroundColor:
            "#F5F7FA"

    },


    header: {

        backgroundColor:
            "#1976D2",

        paddingTop: 20,

        paddingBottom: 15,

        paddingHorizontal: 20,

        flexDirection: "row",

        justifyContent:
            "space-between",

        alignItems: "center"

    },


    headerTitle: {

        color: "#FFFFFF",

        fontSize: 21,

        fontWeight: "bold"

    },


    timer: {

        color: "#FFFFFF",

        fontSize: 18,

        fontWeight: "bold"

    },


    content: {

        padding: 15,

        paddingBottom: 40

    },


    questionCard: {

        backgroundColor:
            "#FFFFFF",

        borderRadius: 15,

        padding: 18,

        marginBottom: 15,

        elevation: 3

    },


    question: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#212121",

        marginBottom: 15,

        lineHeight: 25

    },


    option: {

        borderWidth: 1,

        borderColor:
            "#DDDDDD",

        borderRadius: 10,

        padding: 13,

        marginBottom: 10

    },


    selectedOption: {

        backgroundColor:
            "#E3F2FD",

        borderColor:
            "#1976D2"

    },


    optionText: {

        fontSize: 15,

        color: "#424242"

    },


    selectedText: {

        color:
            "#1976D2",

        fontWeight:
            "bold"

    },


    submitButton: {

        backgroundColor:
            "#1976D2",

        paddingVertical: 15,

        borderRadius: 12,

        alignItems:
            "center",

        marginTop: 10

    },


    submitText: {

        color: "#FFFFFF",

        fontSize: 17,

        fontWeight: "bold"

    }

});