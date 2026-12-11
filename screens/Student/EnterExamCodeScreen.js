/**
 * ============================================================
 * EnterExamCodeScreen.js
 * ------------------------------------------------------------
 * Sinh viên nhập mã đề kiểm tra
 *
 * Chức năng:
 * - Nhập mã đề
 * - Kiểm tra mã đề trong AsyncStorage
 * - Kiểm tra đề có tồn tại hay không
 * - Kiểm tra trạng thái đề
 * - Hiển thị thông tin đề
 * - Chuyển sang màn hình làm bài
 *
 * ============================================================
 */

import React, {
    useState
} from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Keyboard,
    Platform,
    Alert,
    ActivityIndicator
} from "react-native";

import AsyncStorage
    from "@react-native-async-storage/async-storage";


// ============================================================
// STORAGE KEY
// ============================================================

const EXAMS_STORAGE_KEY =
    "@adaptive_learning_exams";


// ============================================================
// ENTER EXAM CODE SCREEN
// ============================================================

export default function EnterExamCodeScreen({
    navigation,
    route
}) {

    // ========================================================
    // USER
    // ========================================================

    const user =
        route?.params?.user || null;


    // ========================================================
    // STATE
    // ========================================================

    const [
        examCode,
        setExamCode
    ] = useState("");


    const [
        loading,
        setLoading
    ] = useState(false);


    const [
        exam,
        setExam
    ] = useState(null);


    // ========================================================
    // TÌM ĐỀ KIỂM TRA
    // ========================================================

    const findExam =
        async (code) => {

            try {

                const data =
                    await AsyncStorage.getItem(
                        EXAMS_STORAGE_KEY
                    );


                if (!data) {

                    return null;

                }


                const exams =
                    JSON.parse(data);


                if (!Array.isArray(exams)) {

                    return null;

                }


                const cleanCode =
                    code
                        .trim()
                        .toUpperCase();


                const found =
                    exams.find(item => {

                        return (

                            String(
                                item.code || ""
                            )
                                .trim()
                                .toUpperCase()
                            ===
                            cleanCode

                        );

                    });


                return found || null;

            } catch (error) {

                console.log(
                    "Lỗi tìm đề:",
                    error
                );

                return null;

            }

        };


    // ========================================================
    // KIỂM TRA MÃ ĐỀ
    // ========================================================

    const handleCheckExam =
        async () => {

            if (loading) {

                return;

            }


            const cleanCode =
                examCode
                    .trim()
                    .toUpperCase();


            // ------------------------------------------------
            // KIỂM TRA RỖNG
            // ------------------------------------------------

            if (!cleanCode) {

                Alert.alert(
                    "Thông báo",
                    "Vui lòng nhập mã đề kiểm tra."
                );

                return;

            }


            try {

                setLoading(true);


                const foundExam =
                    await findExam(
                        cleanCode
                    );


                // ------------------------------------------------
                // KHÔNG TÌM THẤY
                // ------------------------------------------------

                if (!foundExam) {

                    setExam(null);

                    Alert.alert(

                        "Không tìm thấy đề",

                        "Mã đề không tồn tại. " +
                        "Vui lòng kiểm tra lại mã đề."

                    );

                    return;

                }


                // ------------------------------------------------
                // KIỂM TRA TRẠNG THÁI
                // ------------------------------------------------

                if (
                    foundExam.status &&
                    foundExam.status !== "active"
                ) {

                    setExam(null);

                    Alert.alert(

                        "Đề không khả dụng",

                        "Đề kiểm tra này hiện không hoạt động."

                    );

                    return;

                }


                // ------------------------------------------------
                // HIỂN THỊ ĐỀ
                // ------------------------------------------------

                setExam(
                    foundExam
                );


            } catch (error) {

                console.log(
                    "CHECK EXAM ERROR:",
                    error
                );


                Alert.alert(
                    "Lỗi",
                    "Không thể kiểm tra mã đề."
                );

            } finally {

                setLoading(false);

            }

        };


    // ========================================================
    // BẮT ĐẦU LÀM BÀI
    // ========================================================

    const handleStartExam =
        () => {

            if (!exam) {

                return;

            }


            navigation.navigate(
                "Exam",
                {
                    exam: exam,
                    user: user
                }
            );

        };


    // ========================================================
    // XÓA MÃ ĐỀ
    // ========================================================

    const handleClear =
        () => {

            setExamCode("");

            setExam(null);

        };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView
            style={styles.container}
        >

            <KeyboardAvoidingView
                style={styles.container}
                enabled={Platform.OS === "android"}
                behavior="height"
            >

                <ScrollView

                    contentContainerStyle={
                        styles.scroll
                    }

                    keyboardShouldPersistTaps="handled"

                    keyboardDismissMode="on-drag"

                    automaticallyAdjustKeyboardInsets={true}

                    showsVerticalScrollIndicator={
                        false
                    }

                >

                    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

                        <View style={{ flex: 1 }}>

                {/* ==================================================
                    HEADER
                ================================================== */}

                <View
                    style={styles.header}
                >

                    <TouchableOpacity

                        style={
                            styles.backButton
                        }

                        onPress={() =>
                            navigation.goBack()
                        }

                    >

                        <Text
                            style={
                                styles.backText
                            }
                        >
                            ‹
                        </Text>

                    </TouchableOpacity>


                    <View
                        style={
                            styles.headerContent
                        }
                    >

                        <Text
                            style={
                                styles.headerTitle
                            }
                        >
                            Vào bài kiểm tra
                        </Text>


                        <Text
                            style={
                                styles.headerSubtitle
                            }
                        >
                            Nhập mã đề do giảng viên cung cấp
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    CARD NHẬP MÃ
                ================================================== */}

                <View
                    style={styles.card}
                >

                    <View
                        style={
                            styles.iconContainer
                        }
                    >

                        <Text
                            style={
                                styles.iconText
                            }
                        >
                            📝
                        </Text>

                    </View>


                    <Text
                        style={styles.title}
                    >
                        Nhập mã đề
                    </Text>


                    <Text
                        style={styles.description}
                    >
                        Nhập mã đề kiểm tra mà giảng viên
                        đã cung cấp cho bạn.
                    </Text>


                    {/* ==================================================
                        LABEL
                    ================================================== */}

                    <Text
                        style={styles.label}
                    >
                        Mã đề kiểm tra
                    </Text>


                    {/* ==================================================
                        INPUT
                    ================================================== */}

                    <TextInput

                        style={
                            styles.codeInput
                        }

                        value={examCode}

                        onChangeText={text => {

                            setExamCode(
                                text.toUpperCase()
                            );

                            setExam(null);

                        }}

                        placeholder="Ví dụ: ALP-123456"

                        placeholderTextColor="#999"

                        autoCapitalize="characters"

                        autoCorrect={false}

                        maxLength={30}

                        editable={!loading}

                    />


                    {/* ==================================================
                        BUTTON KIỂM TRA
                    ================================================== */}

                    <TouchableOpacity

                        style={[

                            styles.checkButton,

                            loading &&
                            styles.buttonDisabled

                        ]}

                        activeOpacity={0.8}

                        onPress={
                            handleCheckExam
                        }

                        disabled={loading}

                    >

                        {loading ? (

                            <ActivityIndicator
                                color="#FFFFFF"
                            />

                        ) : (

                            <Text
                                style={
                                    styles.checkButtonText
                                }
                            >
                                KIỂM TRA MÃ ĐỀ
                            </Text>

                        )}

                    </TouchableOpacity>


                    {/* ==================================================
                        CLEAR
                    ================================================== */}

                    {examCode.length > 0 && (

                        <TouchableOpacity

                            style={
                                styles.clearButton
                            }

                            onPress={
                                handleClear
                            }

                            disabled={loading}

                        >

                            <Text
                                style={
                                    styles.clearText
                                }
                            >
                                Xóa mã đề
                            </Text>

                        </TouchableOpacity>

                    )}

                </View>


                {/* ==================================================
                    THÔNG TIN ĐỀ
                ================================================== */}

                {exam && (

                    <View
                        style={
                            styles.examCard
                        }
                    >

                        <View
                            style={
                                styles.successHeader
                            }
                        >

                            <Text
                                style={
                                    styles.successIcon
                                }
                            >
                                ✓
                            </Text>


                            <View>

                                <Text
                                    style={
                                        styles.successTitle
                                    }
                                >
                                    Đã tìm thấy đề
                                </Text>


                                <Text
                                    style={
                                        styles.successSubtitle
                                    }
                                >
                                    Bạn có thể bắt đầu làm bài
                                </Text>

                            </View>

                        </View>


                        {/* ==================================================
                            TÊN ĐỀ
                        ================================================== */}

                        <View
                            style={
                                styles.examInfo
                            }
                        >

                            <Text
                                style={
                                    styles.infoLabel
                                }
                            >
                                Tên đề
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {exam.title ||
                                    exam.name ||
                                    "Đề kiểm tra"}
                            </Text>

                        </View>


                        {/* ==================================================
                            MÔN
                        ================================================== */}

                        <View
                            style={
                                styles.examInfo
                            }
                        >

                            <Text
                                style={
                                    styles.infoLabel
                                }
                            >
                                Môn học
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {exam.subject ||
                                    "Chưa xác định"}
                            </Text>

                        </View>


                        {/* ==================================================
                            THỜI GIAN
                        ================================================== */}

                        <View
                            style={
                                styles.infoRow
                            }
                        >

                            <View
                                style={
                                    styles.infoColumn
                                }
                            >

                                <Text
                                    style={
                                        styles.infoLabel
                                    }
                                >
                                    Thời gian
                                </Text>


                                <Text
                                    style={
                                        styles.infoValue
                                    }
                                >
                                    {exam.duration || 0}
                                    {" "}phút
                                </Text>

                            </View>


                            <View
                                style={
                                    styles.infoColumn
                                }
                            >

                                <Text
                                    style={
                                        styles.infoLabel
                                    }
                                >
                                    Số câu
                                </Text>


                                <Text
                                    style={
                                        styles.infoValue
                                    }
                                >
                                    {exam.questionCount || 0}
                                    {" "}câu
                                </Text>

                            </View>

                        </View>


                        {/* ==================================================
                            MỨC ĐỘ
                        ================================================== */}

                        <View
                            style={
                                styles.examInfo
                            }
                        >

                            <Text
                                style={
                                    styles.infoLabel
                                }
                            >
                                Mức độ
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {exam.difficultyText ||
                                    (
                                        exam.difficulty ===
                                        "easy"
                                            ? "Dễ"
                                            :
                                        exam.difficulty ===
                                        "hard"
                                            ? "Khó"
                                            :
                                        "Trung bình"
                                    )}
                            </Text>

                        </View>


                        {/* ==================================================
                            MÔ TẢ
                        ================================================== */}

                        {exam.description && (

                            <View
                                style={
                                    styles.descriptionBox
                                }
                            >

                                <Text
                                    style={
                                        styles.infoLabel
                                    }
                                >
                                    Mô tả
                                </Text>


                                <Text
                                    style={
                                        styles.descriptionValue
                                    }
                                >
                                    {exam.description}
                                </Text>

                            </View>

                        )}


                        {/* ==================================================
                            START
                        ================================================== */}

                        <TouchableOpacity

                            style={
                                styles.startButton
                            }

                            activeOpacity={0.8}

                            onPress={
                                handleStartExam
                            }

                        >

                            <Text
                                style={
                                    styles.startButtonText
                                }
                            >
                                BẮT ĐẦU LÀM BÀI
                            </Text>

                        </TouchableOpacity>

                    </View>

                )}


                {/* ==================================================
                    HƯỚNG DẪN
                ================================================== */}

                {!exam && (

                    <View
                        style={
                            styles.guideCard
                        }
                    >

                        <Text
                            style={
                                styles.guideTitle
                            }
                        >
                            💡 Hướng dẫn
                        </Text>


                        <Text
                            style={
                                styles.guideItem
                            }
                        >
                            1. Nhận mã đề từ giảng viên.
                        </Text>


                        <Text
                            style={
                                styles.guideItem
                            }
                        >
                            2. Nhập mã đề vào ô bên trên.
                        </Text>


                        <Text
                            style={
                                styles.guideItem
                            }
                        >
                            3. Nhấn "Kiểm tra mã đề".
                        </Text>


                        <Text
                            style={
                                styles.guideItem
                            }
                        >
                            4. Kiểm tra thông tin bài kiểm tra.
                        </Text>


                        <Text
                            style={
                                styles.guideItem
                            }
                        >
                            5. Nhấn "Bắt đầu làm bài".
                        </Text>

                    </View>

                )}

                        </View>

                    </TouchableWithoutFeedback>

                </ScrollView>

            </KeyboardAvoidingView>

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


    scroll: {

        padding: 20,

        paddingBottom: 40

    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 20

    },


    backButton: {

        width: 42,

        height: 42,

        borderRadius: 12,

        backgroundColor: "#FFFFFF",

        justifyContent: "center",

        alignItems: "center",

        elevation: 2

    },


    backText: {

        fontSize: 34,

        lineHeight: 38,

        color: "#1976D2"

    },


    headerContent: {

        marginLeft: 14,

        flex: 1

    },


    headerTitle: {

        fontSize: 23,

        fontWeight: "bold",

        color: "#212121"

    },


    headerSubtitle: {

        fontSize: 13,

        color: "#757575",

        marginTop: 3

    },


    // ========================================================
    // CARD
    // ========================================================

    card: {

        backgroundColor: "#FFFFFF",

        borderRadius: 18,

        padding: 22,

        elevation: 3,

        marginBottom: 18

    },


    iconContainer: {

        width: 65,

        height: 65,

        borderRadius: 20,

        backgroundColor: "#E3F2FD",

        justifyContent: "center",

        alignItems: "center",

        alignSelf: "center",

        marginBottom: 12

    },


    iconText: {

        fontSize: 30

    },


    title: {

        fontSize: 23,

        fontWeight: "bold",

        color: "#212121",

        textAlign: "center"

    },


    description: {

        fontSize: 13,

        color: "#757575",

        lineHeight: 19,

        textAlign: "center",

        marginTop: 7,

        marginBottom: 20

    },


    // ========================================================
    // LABEL
    // ========================================================

    label: {

        fontSize: 14,

        fontWeight: "600",

        color: "#333333",

        marginBottom: 8

    },


    // ========================================================
    // CODE INPUT
    // ========================================================

    codeInput: {

        height: 55,

        borderWidth: 1.5,

        borderColor: "#1976D2",

        borderRadius: 11,

        paddingHorizontal: 15,

        fontSize: 18,

        fontWeight: "bold",

        color: "#212121",

        textAlign: "center",

        letterSpacing: 1,

        marginBottom: 15

    },


    // ========================================================
    // CHECK BUTTON
    // ========================================================

    checkButton: {

        height: 52,

        borderRadius: 11,

        backgroundColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center",

        elevation: 3

    },


    buttonDisabled: {

        backgroundColor: "#90CAF9"

    },


    checkButtonText: {

        color: "#FFFFFF",

        fontSize: 15,

        fontWeight: "bold"

    },


    // ========================================================
    // CLEAR
    // ========================================================

    clearButton: {

        height: 42,

        justifyContent: "center",

        alignItems: "center"

    },


    clearText: {

        color: "#757575",

        fontSize: 13,

        fontWeight: "600"

    },


    // ========================================================
    // EXAM CARD
    // ========================================================

    examCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 18,

        padding: 20,

        elevation: 3,

        marginBottom: 18

    },


    successHeader: {

        flexDirection: "row",

        alignItems: "center",

        paddingBottom: 15,

        marginBottom: 15,

        borderBottomWidth: 1,

        borderBottomColor: "#EEEEEE"

    },


    successIcon: {

        width: 42,

        height: 42,

        borderRadius: 21,

        backgroundColor: "#4CAF50",

        color: "#FFFFFF",

        fontSize: 25,

        fontWeight: "bold",

        textAlign: "center",

        lineHeight: 42,

        marginRight: 12

    },


    successTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#2E7D32"

    },


    successSubtitle: {

        fontSize: 12,

        color: "#757575",

        marginTop: 2

    },


    // ========================================================
    // INFO
    // ========================================================

    examInfo: {

        marginBottom: 14

    },


    infoRow: {

        flexDirection: "row",

        marginBottom: 14

    },


    infoColumn: {

        flex: 1

    },


    infoLabel: {

        fontSize: 12,

        color: "#757575",

        marginBottom: 4

    },


    infoValue: {

        fontSize: 15,

        fontWeight: "600",

        color: "#212121"

    },


    descriptionBox: {

        backgroundColor: "#F5F7FA",

        borderRadius: 10,

        padding: 12,

        marginBottom: 18

    },


    descriptionValue: {

        fontSize: 13,

        lineHeight: 19,

        color: "#455A64"

    },


    // ========================================================
    // START
    // ========================================================

    startButton: {

        height: 52,

        borderRadius: 11,

        backgroundColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center",

        elevation: 3

    },


    startButtonText: {

        color: "#FFFFFF",

        fontSize: 15,

        fontWeight: "bold"

    },


    // ========================================================
    // GUIDE
    // ========================================================

    guideCard: {

        backgroundColor: "#E3F2FD",

        borderRadius: 14,

        padding: 16

    },


    guideTitle: {

        fontSize: 15,

        fontWeight: "bold",

        color: "#1565C0",

        marginBottom: 10

    },


    guideItem: {

        fontSize: 13,

        color: "#455A64",

        lineHeight: 22

    }

});