/**
 * ============================================================
 * ExamScreen.js
 * ------------------------------------------------------------
 * Màn hình sinh viên làm bài thi
 *
 * Luồng:
 *
 * Nhập mã đề
 *      ↓
 * ExamScreen
 *      ↓
 * Lấy đề được truyền từ EnterExamCodeScreen
 *      ↓
 * Xáo trộn câu hỏi
 *      ↓
 * Xáo trộn đáp án
 *      ↓
 * Sinh viên làm bài
 *      ↓
 * Nộp bài
 *      ↓
 * ResultScreen
 *
 * Có:
 * - Đồng hồ 30 phút
 * - Chọn đáp án
 * - Câu trước / câu sau
 * - Xáo trộn câu hỏi
 * - Xáo trộn đáp án
 * - Tự động nộp khi hết giờ
 * - Tính điểm
 * - Phân loại năng lực
 * - Lưu đáp án đúng + giải thích
 * ============================================================
 */

import React, {
    useEffect,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView,
    SafeAreaView
} from "react-native";

import {
    updateStudentAssignmentProgress
} from "../../services/assignmentService";


export default function ExamScreen({
    navigation,
    route
}) {

    // ========================================================
    // NHẬN ĐỀ TỪ ENTER EXAM CODE
    // ========================================================

    const exam = route?.params?.exam;


    // ========================================================
    // KIỂM TRA ĐỀ
    // ========================================================

    if (
        !exam ||
        !Array.isArray(exam.questions) ||
        exam.questions.length === 0
    ) {

        return (

            <SafeAreaView style={styles.container}>

                <View style={styles.errorBox}>

                    <Text style={styles.errorTitle}>
                        Không thể mở đề thi
                    </Text>

                    <Text style={styles.errorText}>
                        Đề thi không tồn tại hoặc chưa có câu hỏi.
                    </Text>

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >

                        <Text style={styles.buttonText}>
                            Quay lại
                        </Text>

                    </TouchableOpacity>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // XÁO TRỘN CÂU HỎI
    // ========================================================

    const shuffleArray = (array) => {

        const newArray = [...array];

        for (
            let i = newArray.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() * (i + 1)
                );

            [
                newArray[i],
                newArray[j]
            ] = [
                newArray[j],
                newArray[i]
            ];

        }

        return newArray;

    };


    // ========================================================
    // CHUẨN HÓA CÂU HỎI
    // ========================================================

    const prepareQuestions = () => {

        return shuffleArray(
            exam.questions
        ).map(question => {

            /*
             * Lưu lại đáp án đúng ban đầu.
             *
             * Ví dụ:
             *
             * correctAnswer = 2
             *
             * Sau khi xáo đáp án,
             * vị trí đáp án đúng có thể thay đổi.
             */

            const originalCorrectAnswer =
                question.correctAnswer;


            const options =
                Array.isArray(question.options)
                    ? question.options
                    : [];


            /*
             * Tạo danh sách option kèm đánh dấu
             * đáp án đúng.
             */

            const optionObjects =
                options.map(
                    (option, index) => ({

                        text: option,

                        isCorrect:
                            index ===
                            originalCorrectAnswer

                    })
                );


            /*
             * Xáo trộn đáp án
             */

            const shuffledOptions =
                shuffleArray(optionObjects);


            /*
             * Tìm vị trí mới của đáp án đúng
             */

            const newCorrectAnswer =
                shuffledOptions.findIndex(
                    option =>
                        option.isCorrect
                );


            return {

                ...question,

                options:
                    shuffledOptions.map(
                        option => option.text
                    ),

                correctAnswer:
                    newCorrectAnswer

            };

        });

    };


    // ========================================================
    // DANH SÁCH CÂU HỎI
    // ========================================================

    const [
        examQuestions,
        setExamQuestions
    ] = useState(
        prepareQuestions
    );


    // ========================================================
    // CÂU HIỆN TẠI
    // ========================================================

    const [
        currentIndex,
        setCurrentIndex
    ] = useState(0);


    // ========================================================
    // ĐÁP ÁN SINH VIÊN CHỌN
    //
    // {
    //   0: 1,
    //   1: 2,
    //   2: 0
    // }
    //
    // key = câu hỏi
    // value = đáp án
    // ========================================================

    const [
        answers,
        setAnswers
    ] = useState({});


    // ========================================================
    // THỜI GIAN
    //
    // Nếu đề có duration thì dùng duration.
    // Nếu không có thì mặc định 30 phút.
    // ========================================================

    const duration =
        Number(exam.duration) > 0
            ? Number(exam.duration) * 60
            : 1800;


    const [
        timeLeft,
        setTimeLeft
    ] = useState(duration);


    // ========================================================
    // TRẠNG THÁI ĐÃ NỘP
    // ========================================================

    const [
        submitted,
        setSubmitted
    ] = useState(false);


    // ========================================================
    // CÂU HỎI HIỆN TẠI
    // ========================================================

    const question =
        examQuestions[currentIndex];


    // ========================================================
    // ĐẾM NGƯỢC
    // ========================================================

    useEffect(() => {

        if (submitted) {

            return;

        }


        if (timeLeft <= 0) {

            autoSubmit();

            return;

        }


        const timer =
            setInterval(() => {

                setTimeLeft(
                    previous =>
                        previous - 1
                );

            }, 1000);


        return () =>
            clearInterval(timer);

    }, [
        timeLeft,
        submitted
    ]);


    // ========================================================
    // FORMAT THỜI GIAN
    // ========================================================

    const formatTime = () => {

        const minutes =
            Math.floor(
                timeLeft / 60
            );

        const seconds =
            timeLeft % 60;


        return (

            `${minutes}:` +

            `${seconds < 10 ? "0" : ""}` +

            `${seconds}`

        );

    };


    // ========================================================
    // CHỌN ĐÁP ÁN
    // ========================================================

    const chooseAnswer = (
        answerIndex
    ) => {

        setAnswers(
            previous => ({

                ...previous,

                [currentIndex]:
                    answerIndex

            })
        );

    };


    // ========================================================
    // TÍNH KẾT QUẢ
    // ========================================================

    const calculateResult = () => {

        let score = 0;


        examQuestions.forEach(
            (item, index) => {

                if (
                    answers[index] ===
                    item.correctAnswer
                ) {

                    score++;

                }

            }
        );


        const total =
            examQuestions.length;


        const percent =
            total > 0
                ? Math.round(
                    (score / total) * 100
                )
                : 0;


        // ====================================================
        // XÁC ĐỊNH NĂNG LỰC
        // ====================================================

        let level;


        if (percent >= 85) {

            level = "Giỏi";

        }

        else if (percent >= 70) {

            level = "Khá";

        }

        else if (percent >= 50) {

            level = "Trung bình";

        }

        else {

            level = "Yếu";

        }


        // ====================================================
        // CHI TIẾT TỪNG CÂU
        //
        // Dùng cho ResultScreen:
        //
        // - Câu hỏi
        // - Đáp án sinh viên
        // - Đáp án đúng
        // - Giải thích
        // ====================================================

        const details =
            examQuestions.map(
                (item, index) => {

                    const selected =
                        answers[index];


                    const isCorrect =
                        selected ===
                        item.correctAnswer;


                    return {

                        question:
                            item.question,

                        options:
                            item.options,

                        selectedAnswer:
                            selected ?? null,

                        correctAnswer:
                            item.correctAnswer,

                        isCorrect,

                        explanation:
                            item.explanation ||
                            "Chưa có giải thích cho câu hỏi này."

                    };

                }
            );


        return {

            score,

            total,

            percent,

            level,

            details

        };

    };


    // ========================================================
    // NỘP BÀI
    // ========================================================

    const submitExam = async () => {

        if (submitted) {

            return;

        }


        setSubmitted(true);


        const result =
            calculateResult();

        const user =
            route?.params?.user;
        const studentId =
            user?.id ||
            user?.username ||
            user?.studentCode ||
            user?.code;

        if (studentId && exam.id) {
            const progressResult =
                await updateStudentAssignmentProgress(
                    studentId,
                    exam.id,
                    "completed"
                );

            if (!progressResult.success) {
                Alert.alert(
                    "Không lưu được trạng thái",
                    progressResult.message
                );
            }
        }

        navigation.replace(
            "Result",
            {

                score:
                    result.score,

                total:
                    result.total,

                percent:
                    result.percent,

                level:
                    result.level,

                details:
                    result.details,

                examCode:
                    exam.code,

                examTitle:
                    exam.title,

                subject:
                    exam.subject

            }
        );

    };


    // ========================================================
    // TỰ ĐỘNG NỘP
    // ========================================================

    const autoSubmit = () => {

        if (submitted) {

            return;

        }


        Alert.alert(
            "Hết thời gian",
            "Bài thi đã được tự động nộp.",
            [
                {
                    text: "Xem kết quả",
                    onPress:
                        submitExam
                }
            ],
            {
                cancelable: false
            }
        );

    };


    // ========================================================
    // XÁC NHẬN NỘP
    // ========================================================

    const confirmSubmit = () => {

        const answered =
            Object.keys(
                answers
            ).length;


        const unanswered =
            examQuestions.length -
            answered;


        Alert.alert(

            "Nộp bài",

            unanswered > 0

                ? `Bạn còn ${unanswered} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài?`

                : "Bạn chắc chắn muốn nộp bài?",

            [

                {
                    text: "Tiếp tục làm",
                    style: "cancel"
                },

                {
                    text: "Nộp bài",

                    onPress:
                        submitExam
                }

            ]

        );

    };


    // ========================================================
    // KHÔNG CÓ CÂU HỎI
    // ========================================================

    if (!question) {

        return (

            <SafeAreaView style={styles.container}>

                <Text>
                    Không có câu hỏi.
                </Text>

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

                <View style={styles.headerLeft}>

                    <Text style={styles.examTitle}>

                        {exam.title ||
                            "Bài kiểm tra"}

                    </Text>

                    <Text style={styles.examCode}>

                        Mã đề: {exam.code}

                    </Text>

                </View>


                <View style={styles.timerBox}>

                    <Text style={styles.timer}>

                        ⏰ {formatTime()}

                    </Text>

                </View>

            </View>


            {/* ==================================================
                TIẾN ĐỘ
            ================================================== */}

            <View style={styles.progressBox}>

                <Text style={styles.progress}>

                    Câu {currentIndex + 1}
                    {" / "}
                    {examQuestions.length}

                </Text>


                <Text style={styles.answered}>

                    Đã trả lời:{" "}

                    {Object.keys(
                        answers
                    ).length}

                    /
                    {examQuestions.length}

                </Text>

            </View>


            {/* ==================================================
                NỘI DUNG
            ================================================== */}

            <ScrollView
                style={styles.scroll}
                showsVerticalScrollIndicator={false}
            >

                <View style={styles.questionBox}>


                    <Text style={styles.questionNumber}>

                        Câu {currentIndex + 1}

                    </Text>


                    <Text style={styles.question}>

                        {question.question}

                    </Text>


                    {/* ==================================================
                        ĐÁP ÁN
                    ================================================== */}

                    {

                        question.options.map(
                            (option, index) => {

                                const selected =
                                    answers[
                                        currentIndex
                                    ] === index;


                                return (

                                    <TouchableOpacity

                                        key={index}

                                        style={[

                                            styles.answer,

                                            selected &&
                                            styles.selectedAnswer

                                        ]}

                                        onPress={() =>
                                            chooseAnswer(
                                                index
                                            )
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


            {/* ==================================================
                FOOTER
            ================================================== */}

            <View style={styles.footer}>


                {/* NÚT TRƯỚC */}

                <TouchableOpacity

                    style={[

                        styles.navigationButton,

                        currentIndex === 0 &&
                        styles.disabledButton

                    ]}

                    disabled={
                        currentIndex === 0
                    }

                    onPress={() =>
                        setCurrentIndex(
                            previous =>
                                previous - 1
                        )
                    }

                >

                    <Text style={styles.navigationText}>

                        ◀ Trước

                    </Text>

                </TouchableOpacity>


                {/* NÚT TIẾP / NỘP */}

                {

                    currentIndex <
                    examQuestions.length - 1

                        ?

                        (

                            <TouchableOpacity

                                style={
                                    styles.navigationButton
                                }

                                onPress={() =>
                                    setCurrentIndex(
                                        previous =>
                                            previous + 1
                                    )
                                }

                            >

                                <Text style={styles.navigationText}>

                                    Tiếp ▶

                                </Text>

                            </TouchableOpacity>

                        )

                        :

                        (

                            <TouchableOpacity

                                style={
                                    styles.submitButton
                                }

                                onPress={
                                    confirmSubmit
                                }

                            >

                                <Text style={styles.submitText}>

                                    NỘP BÀI

                                </Text>

                            </TouchableOpacity>

                        )

                }

            </View>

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


    header: {

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "center",

        backgroundColor: "#FFFFFF",

        paddingHorizontal: 15,

        paddingVertical: 14,

        borderBottomWidth: 1,

        borderBottomColor: "#EEEEEE"

    },


    headerLeft: {

        flex: 1

    },


    examTitle: {

        fontSize: 18,

        fontWeight: "bold",

        color: "#222222"

    },


    examCode: {

        marginTop: 4,

        color: "#777777",

        fontSize: 13

    },


    timerBox: {

        backgroundColor: "#FFF0F0",

        paddingHorizontal: 10,

        paddingVertical: 8,

        borderRadius: 8

    },


    timer: {

        color: "#D32F2F",

        fontSize: 17,

        fontWeight: "bold"

    },


    progressBox: {

        flexDirection: "row",

        justifyContent: "space-between",

        paddingHorizontal: 15,

        paddingVertical: 12

    },


    progress: {

        fontWeight: "bold",

        color: "#005BAC",

        fontSize: 16

    },


    answered: {

        color: "#666666"

    },


    scroll: {

        flex: 1

    },


    questionBox: {

        backgroundColor: "#FFFFFF",

        marginHorizontal: 15,

        marginBottom: 15,

        padding: 20,

        borderRadius: 12

    },


    questionNumber: {

        color: "#005BAC",

        fontWeight: "bold",

        marginBottom: 12

    },


    question: {

        fontSize: 19,

        lineHeight: 29,

        fontWeight: "600",

        color: "#222222",

        marginBottom: 25

    },


    answer: {

        flexDirection: "row",

        alignItems: "center",

        backgroundColor: "#FFFFFF",

        borderWidth: 1,

        borderColor: "#DDDDDD",

        borderRadius: 10,

        padding: 13,

        marginBottom: 12

    },


    selectedAnswer: {

        backgroundColor: "#E7F2FF",

        borderColor: "#005BAC",

        borderWidth: 2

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

        color: "#555555"

    },


    selectedLetter: {

        color: "#FFFFFF"

    },


    answerText: {

        flex: 1,

        fontSize: 16,

        color: "#333333",

        lineHeight: 23

    },


    selectedAnswerText: {

        fontWeight: "bold",

        color: "#005BAC"

    },


    footer: {

        flexDirection: "row",

        justifyContent: "space-between",

        padding: 15,

        backgroundColor: "#FFFFFF",

        borderTopWidth: 1,

        borderTopColor: "#EEEEEE"

    },


    navigationButton: {

        backgroundColor: "#005BAC",

        paddingVertical: 14,

        borderRadius: 10,

        width: "44%",

        alignItems: "center"

    },


    disabledButton: {

        backgroundColor: "#BBBBBB"

    },


    navigationText: {

        color: "#FFFFFF",

        fontSize: 16,

        fontWeight: "bold"

    },


    submitButton: {

        backgroundColor: "#28A745",

        paddingVertical: 14,

        borderRadius: 10,

        width: "44%",

        alignItems: "center"

    },


    submitText: {

        color: "#FFFFFF",

        fontSize: 16,

        fontWeight: "bold"

    },


    errorBox: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        padding: 25

    },


    errorTitle: {

        fontSize: 24,

        fontWeight: "bold",

        color: "#D32F2F",

        marginBottom: 10

    },


    errorText: {

        color: "#666666",

        textAlign: "center",

        marginBottom: 25

    },


    backButton: {

        backgroundColor: "#005BAC",

        paddingHorizontal: 30,

        paddingVertical: 14,

        borderRadius: 10

    },


    buttonText: {

        color: "#FFFFFF",

        fontWeight: "bold"

    }

});