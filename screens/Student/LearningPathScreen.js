/**
 * ============================================================
 * LearningPathScreen.js
 * ------------------------------------------------------------
 * Lộ trình học tập thích ứng theo năng lực
 *
 * Chức năng:
 * - Nhận kết quả bài kiểm tra
 * - Xác định mức độ năng lực
 * - Hiển thị tiến độ
 * - Đề xuất nội dung học phù hợp
 * - Cho phép sinh viên xem lộ trình
 *
 * Mức năng lực:
 * >= 85%  : Giỏi
 * >= 70%  : Khá
 * >= 50%  : Trung bình
 * <  50%  : Yếu
 *
 * ============================================================
 */

import React, {
    useMemo
} from "react";

import {
    SafeAreaView,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView
} from "react-native";


export default function LearningPathScreen({
    navigation,
    route
}) {

    // ========================================================
    // NHẬN DỮ LIỆU KẾT QUẢ
    // ========================================================

    const params =
        route?.params || {};


    const percent =
        Number(params.percent) || 0;


    const level =
        params.level ||
        getLevel(percent);


    // ========================================================
    // XÁC ĐỊNH LỘ TRÌNH
    // ========================================================

    const learningPath =
        useMemo(
            () => getLearningPath(level),
            [level]
        );


    // ========================================================
    // TIẾN ĐỘ
    // ========================================================

    const progress =
        Math.min(
            Math.max(
                percent / 100,
                0
            ),
            1
        );


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={false}
            >

                {/* ==================================================
                    HEADER
                ================================================== */}

                <View style={styles.header}>

                    <Text style={styles.headerTitle}>
                        Lộ trình học tập
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Adaptive Learning Path
                    </Text>

                </View>


                {/* ==================================================
                    KẾT QUẢ NĂNG LỰC
                ================================================== */}

                <View style={styles.levelCard}>

                    <Text style={styles.levelLabel}>
                        Năng lực hiện tại
                    </Text>


                    <Text style={styles.level}>
                        {level}
                    </Text>


                    <Text style={styles.score}>
                        {percent}%
                    </Text>


                    {/* Thanh tiến độ */}

                    <View style={styles.progressBackground}>

                        <View
                            style={[
                                styles.progress,
                                {
                                    width:
                                        `${progress * 100}%`
                                }
                            ]}
                        />

                    </View>


                    <Text style={styles.levelDescription}>

                        {getLevelDescription(level)}

                    </Text>

                </View>


                {/* ==================================================
                    GIỚI THIỆU ADAPTIVE
                ================================================== */}

                <View style={styles.infoCard}>

                    <Text style={styles.infoTitle}>
                        🎯 Lộ trình được cá nhân hóa
                    </Text>


                    <Text style={styles.infoText}>

                        Hệ thống dựa trên kết quả bài kiểm tra
                        để xác định năng lực hiện tại và đề xuất
                        nội dung học tập phù hợp với sinh viên.

                    </Text>

                </View>


                {/* ==================================================
                    LỘ TRÌNH
                ================================================== */}

                <Text style={styles.sectionTitle}>
                    Lộ trình đề xuất
                </Text>


                {

                    learningPath.map(
                        (item, index) => (

                            <View
                                key={item.id}
                                style={styles.pathCard}
                            >

                                {/* Số thứ tự */}

                                <View
                                    style={[
                                        styles.numberCircle,

                                        index === 0 &&
                                        styles.activeCircle
                                    ]}
                                >

                                    <Text
                                        style={[
                                            styles.numberText,

                                            index === 0 &&
                                            styles.activeNumberText
                                        ]}
                                    >

                                        {index + 1}

                                    </Text>

                                </View>


                                {/* Nội dung */}

                                <View style={styles.pathContent}>

                                    <Text style={styles.pathTitle}>
                                        {item.title}
                                    </Text>


                                    <Text style={styles.pathDescription}>
                                        {item.description}
                                    </Text>


                                    <View style={styles.tagRow}>

                                        <Text style={styles.levelTag}>
                                            {item.level}
                                        </Text>


                                        <Text style={styles.timeTag}>
                                            ⏱ {item.duration}
                                        </Text>

                                    </View>


                                    <TouchableOpacity
                                        style={styles.learnButton}

                                        onPress={() =>
                                            navigation.navigate(
                                                "Learning",
                                                {
                                                    lesson: item
                                                }
                                            )
                                        }
                                    >

                                        <Text style={styles.learnButtonText}>
                                            HỌC NỘI DUNG NÀY →
                                        </Text>

                                    </TouchableOpacity>

                                </View>

                            </View>

                        )
                    )

                }


                {/* ==================================================
                    GỢI Ý
                ================================================== */}

                <View style={styles.suggestionCard}>

                    <Text style={styles.suggestionTitle}>
                        💡 Gợi ý học tập
                    </Text>


                    <Text style={styles.suggestionText}>
                        {getSuggestion(level)}
                    </Text>

                </View>


                {/* ==================================================
                    XEM TIẾN ĐỘ
                ================================================== */}

                <TouchableOpacity
                    style={styles.progressButton}

                    onPress={() =>
                        navigation.navigate(
                            "Progress"
                        )
                    }
                >

                    <Text style={styles.progressButtonText}>
                        XEM TIẾN ĐỘ HỌC TẬP
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    QUAY LẠI
                ================================================== */}

                <TouchableOpacity
                    style={styles.backButton}

                    onPress={() =>
                        navigation.goBack()
                    }
                >

                    <Text style={styles.backText}>
                        ← Quay lại
                    </Text>

                </TouchableOpacity>

            </ScrollView>

        </SafeAreaView>

    );

}


// ============================================================
// XÁC ĐỊNH NĂNG LỰC
// ============================================================

function getLevel(percent) {

    if (percent >= 85) {

        return "Giỏi";

    }

    if (percent >= 70) {

        return "Khá";

    }

    if (percent >= 50) {

        return "Trung bình";

    }

    return "Yếu";

}


// ============================================================
// MÔ TẢ NĂNG LỰC
// ============================================================

function getLevelDescription(level) {

    switch (level) {

        case "Giỏi":

            return (
                "Bạn đã nắm khá tốt kiến thức. " +
                "Hệ thống đề xuất nội dung nâng cao."
            );


        case "Khá":

            return (
                "Bạn có nền tảng tốt. " +
                "Hãy củng cố kiến thức và luyện tập thêm."
            );


        case "Trung bình":

            return (
                "Bạn cần củng cố kiến thức cơ bản " +
                "trước khi chuyển sang nội dung nâng cao."
            );


        default:

            return (
                "Bạn nên học lại kiến thức nền tảng " +
                "và luyện tập từ những nội dung cơ bản."
            );

    }

}


// ============================================================
// LỘ TRÌNH THEO NĂNG LỰC
// ============================================================

function getLearningPath(level) {

    // ========================================================
    // GIỎI
    // ========================================================

    if (level === "Giỏi") {

        return [

            {
                id: "advanced-1",

                title:
                    "Lập trình nâng cao",

                description:
                    "Ôn tập và phát triển các kỹ thuật lập trình nâng cao.",

                level:
                    "Nâng cao",

                duration:
                    "45 phút"
            },


            {
                id: "advanced-2",

                title:
                    "Cơ sở dữ liệu nâng cao",

                description:
                    "Thực hành truy vấn và thiết kế cơ sở dữ liệu.",

                level:
                    "Nâng cao",

                duration:
                    "60 phút"
            },


            {
                id: "advanced-3",

                title:
                    "Phát triển ứng dụng di động",

                description:
                    "Xây dựng ứng dụng và áp dụng kiến thức đã học.",

                level:
                    "Nâng cao",

                duration:
                    "90 phút"
            },


            {
                id: "advanced-4",

                title:
                    "Dự án thực hành",

                description:
                    "Áp dụng kiến thức để xây dựng một sản phẩm hoàn chỉnh.",

                level:
                    "Nâng cao",

                duration:
                    "120 phút"
            }

        ];

    }


    // ========================================================
    // KHÁ
    // ========================================================

    if (level === "Khá") {

        return [

            {
                id: "intermediate-1",

                title:
                    "Củng cố lập trình",

                description:
                    "Ôn lại các cấu trúc và kỹ thuật lập trình quan trọng.",

                level:
                    "Trung cấp",

                duration:
                    "45 phút"
            },


            {
                id: "intermediate-2",

                title:
                    "Cấu trúc dữ liệu",

                description:
                    "Học và thực hành các cấu trúc dữ liệu cơ bản.",

                level:
                    "Trung cấp",

                duration:
                    "60 phút"
            },


            {
                id: "intermediate-3",

                title:
                    "Cơ sở dữ liệu",

                description:
                    "Thực hành thiết kế bảng và truy vấn dữ liệu.",

                level:
                    "Trung cấp",

                duration:
                    "60 phút"
            },


            {
                id: "intermediate-4",

                title:
                    "Phát triển ứng dụng",

                description:
                    "Áp dụng kiến thức vào xây dựng ứng dụng.",

                level:
                    "Trung cấp",

                duration:
                    "90 phút"
            }

        ];

    }


    // ========================================================
    // TRUNG BÌNH
    // ========================================================

    if (level === "Trung bình") {

        return [

            {
                id: "basic-1",

                title:
                    "Tin học cơ bản",

                description:
                    "Củng cố các kiến thức nền tảng về tin học.",

                level:
                    "Cơ bản",

                duration:
                    "30 phút"
            },


            {
                id: "basic-2",

                title:
                    "Logic lập trình",

                description:
                    "Rèn luyện tư duy logic và giải quyết bài toán.",

                level:
                    "Cơ bản",

                duration:
                    "45 phút"
            },


            {
                id: "basic-3",

                title:
                    "HTML và CSS cơ bản",

                description:
                    "Làm quen với cấu trúc và giao diện trang web.",

                level:
                    "Cơ bản",

                duration:
                    "45 phút"
            },


            {
                id: "basic-4",

                title:
                    "Lập trình cơ bản",

                description:
                    "Thực hành biến, điều kiện, vòng lặp và hàm.",

                level:
                    "Cơ bản",

                duration:
                    "60 phút"
            }

        ];

    }


    // ========================================================
    // YẾU
    // ========================================================

    return [

        {
            id: "foundation-1",

            title:
                "Kiến thức tin học nền tảng",

            description:
                "Học lại những kiến thức cơ bản cần thiết.",

            level:
                "Nền tảng",

            duration:
                "30 phút"
        },


        {
            id: "foundation-2",

            title:
                "Tư duy logic",

            description:
                "Luyện tập tư duy logic thông qua các bài toán đơn giản.",

            level:
                "Nền tảng",

            duration:
                "30 phút"
        },


        {
            id: "foundation-3",

            title:
                "Lập trình cơ bản",

            description:
                "Làm quen với biến, kiểu dữ liệu, điều kiện và vòng lặp.",

            level:
                "Nền tảng",

            duration:
                "45 phút"
        },


        {
            id: "foundation-4",

            title:
                "Bài tập củng cố",

            description:
                "Luyện tập các kiến thức đã học trước khi kiểm tra lại.",

            level:
                "Nền tảng",

            duration:
                "45 phút"
        }

    ];

}


// ============================================================
// GỢI Ý HỌC TẬP
// ============================================================

function getSuggestion(level) {

    if (level === "Giỏi") {

        return (
            "Bạn có thể chuyển sang nội dung nâng cao " +
            "và thực hiện các bài tập dự án."
        );

    }


    if (level === "Khá") {

        return (
            "Bạn nên củng cố các kiến thức trung cấp " +
            "và luyện tập thêm trước khi học nội dung nâng cao."
        );

    }


    if (level === "Trung bình") {

        return (
            "Hãy tập trung vào kiến thức cơ bản, " +
            "làm bài tập thường xuyên và kiểm tra lại năng lực."
        );

    }


    return (
        "Bạn nên bắt đầu từ kiến thức nền tảng. " +
        "Sau khi hoàn thành các bài học, hãy làm lại bài kiểm tra."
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

        backgroundColor: "#005BAC",

        paddingHorizontal: 20,

        paddingVertical: 25,

        alignItems: "center"

    },


    headerTitle: {

        color: "#FFFFFF",

        fontSize: 26,

        fontWeight: "bold"

    },


    headerSubtitle: {

        color: "#DDEEFF",

        fontSize: 15,

        marginTop: 5

    },


    levelCard: {

        backgroundColor: "#FFFFFF",

        margin: 15,

        padding: 20,

        borderRadius: 15,

        alignItems: "center",

        elevation: 3

    },


    levelLabel: {

        color: "#777777",

        fontSize: 15

    },


    level: {

        fontSize: 30,

        fontWeight: "bold",

        color: "#005BAC",

        marginTop: 5

    },


    score: {

        fontSize: 22,

        fontWeight: "bold",

        marginTop: 5

    },


    progressBackground: {

        width: "100%",

        height: 10,

        backgroundColor: "#E5E5E5",

        borderRadius: 5,

        marginTop: 15,

        overflow: "hidden"

    },


    progress: {

        height: "100%",

        backgroundColor: "#28A745",

        borderRadius: 5

    },


    levelDescription: {

        color: "#666666",

        textAlign: "center",

        lineHeight: 21,

        marginTop: 15

    },


    infoCard: {

        backgroundColor: "#EAF4FF",

        marginHorizontal: 15,

        padding: 18,

        borderRadius: 12,

        borderWidth: 1,

        borderColor: "#B8D9F5"

    },


    infoTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 8

    },


    infoText: {

        fontSize: 14,

        color: "#444444",

        lineHeight: 21

    },


    sectionTitle: {

        fontSize: 21,

        fontWeight: "bold",

        marginHorizontal: 15,

        marginTop: 25,

        marginBottom: 12,

        color: "#222222"

    },


    pathCard: {

        backgroundColor: "#FFFFFF",

        marginHorizontal: 15,

        marginBottom: 15,

        borderRadius: 15,

        padding: 18,

        flexDirection: "row",

        elevation: 2

    },


    numberCircle: {

        width: 40,

        height: 40,

        borderRadius: 20,

        backgroundColor: "#EEEEEE",

        alignItems: "center",

        justifyContent: "center",

        marginRight: 12

    },


    activeCircle: {

        backgroundColor: "#005BAC"

    },


    numberText: {

        fontWeight: "bold",

        color: "#555555",

        fontSize: 16

    },


    activeNumberText: {

        color: "#FFFFFF"

    },


    pathContent: {

        flex: 1

    },


    pathTitle: {

        fontSize: 18,

        fontWeight: "bold",

        color: "#222222",

        marginBottom: 6

    },


    pathDescription: {

        color: "#666666",

        lineHeight: 20,

        marginBottom: 10

    },


    tagRow: {

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 12

    },


    levelTag: {

        backgroundColor: "#E7F2FF",

        color: "#005BAC",

        paddingHorizontal: 10,

        paddingVertical: 5,

        borderRadius: 6,

        fontSize: 12,

        fontWeight: "bold",

        marginRight: 8

    },


    timeTag: {

        color: "#666666",

        fontSize: 12

    },


    learnButton: {

        backgroundColor: "#005BAC",

        paddingVertical: 11,

        borderRadius: 8,

        alignItems: "center"

    },


    learnButtonText: {

        color: "#FFFFFF",

        fontWeight: "bold",

        fontSize: 13

    },


    suggestionCard: {

        backgroundColor: "#FFF8E1",

        marginHorizontal: 15,

        marginTop: 5,

        padding: 18,

        borderRadius: 12,

        borderWidth: 1,

        borderColor: "#FFE082"

    },


    suggestionTitle: {

        fontSize: 17,

        fontWeight: "bold",

        marginBottom: 8

    },


    suggestionText: {

        color: "#555555",

        lineHeight: 21

    },


    progressButton: {

        backgroundColor: "#28A745",

        marginHorizontal: 15,

        marginTop: 20,

        paddingVertical: 16,

        borderRadius: 10,

        alignItems: "center"

    },


    progressButtonText: {

        color: "#FFFFFF",

        fontWeight: "bold",

        fontSize: 15

    },


    backButton: {

        alignItems: "center",

        paddingVertical: 25

    },


    backText: {

        color: "#005BAC",

        fontSize: 16,

        fontWeight: "bold"

    },


    errorBox: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        padding: 20

    }

});