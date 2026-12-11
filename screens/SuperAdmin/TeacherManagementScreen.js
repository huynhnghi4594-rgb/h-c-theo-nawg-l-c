/**
 * ============================================================
 * TeacherManagementScreen.js
 * ------------------------------------------------------------
 * Quản lý giảng viên dành cho Super Admin
 *
 * Chức năng:
 * - Xem danh sách giảng viên
 * - Tìm kiếm giảng viên
 * - Xem thông tin giảng viên
 * - Xóa tài khoản giảng viên
 * - Làm mới danh sách
 *
 * Dữ liệu:
 * - Lấy từ AsyncStorage
 * - Chỉ hiển thị user.role === "teacher"
 * ============================================================
 */

import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Alert,
    Platform,
    RefreshControl
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getStoredUsers,
    saveStoredUsers
} from "../../services/storageService";

const showMessage = (title, message) => {
    if (Platform.OS === "web") {
        window.alert(`${title}\n\n${message}`);
        return;
    }

    Alert.alert(title, message);
};


// ============================================================
// TEACHER MANAGEMENT SCREEN
// ============================================================

export default function TeacherManagementScreen() {

    const [teachers, setTeachers] =
        useState([]);

    const [search, setSearch] =
        useState("");

    const [refreshing, setRefreshing] =
        useState(false);


    // ========================================================
    // LẤY DANH SÁCH GIẢNG VIÊN
    // ========================================================

    const loadTeachers = async () => {

        try {

            const users =
                await getStoredUsers();


            const teacherList =
                Array.isArray(users)
                    ? users.filter(
                        user =>
                            user.role === "teacher"
                    )
                    : [];


            setTeachers(
                teacherList
            );


        } catch (error) {

            console.log(
                "Lỗi tải danh sách giảng viên:",
                error
            );

            showMessage(
                "Lỗi",
                "Không thể tải danh sách giảng viên."
            );

        }

    };


    // ========================================================
    // TỰ ĐỘNG TẢI LẠI KHI MỞ SCREEN
    // ========================================================

    useFocusEffect(

        useCallback(() => {

            loadTeachers();

        }, [])

    );


    // ========================================================
    // REFRESH
    // ========================================================

    const handleRefresh = async () => {

        setRefreshing(true);

        await loadTeachers();

        setRefreshing(false);

    };


    // ========================================================
    // XÓA GIẢNG VIÊN
    // ========================================================

    const deleteTeacher = async (teacher) => {
        try {
            const users = await getStoredUsers();
            const teacherCode = String(
                teacher.code ||
                teacher.username ||
                teacher.teacherCode ||
                ""
            )
                .trim()
                .toLowerCase();

            const newUsers = users.filter(user => {
                if (teacher.id != null && user.id != null) {
                    return String(user.id) !== String(teacher.id);
                }

                const userCode = String(
                    user.code ||
                    user.username ||
                    user.teacherCode ||
                    ""
                )
                    .trim()
                    .toLowerCase();

                return userCode !== teacherCode;
            });

            const saved = await saveStoredUsers(newUsers);
            if (!saved) {
                showMessage("Lỗi", "Không thể lưu thay đổi khi xóa giảng viên.");
                return;
            }

            await loadTeachers();
            showMessage("Thành công", "Đã xóa giảng viên.");
        } catch (error) {
            console.log("Lỗi xóa giảng viên:", error);
            showMessage("Lỗi", "Không thể xóa giảng viên.");
        }
    };

    const handleDelete = (teacher) => {
        const name =
            teacher.fullName ||
            teacher.fullname ||
            teacher.name ||
            teacher.username ||
            "giảng viên";
        const message = `Bạn có chắc muốn xóa tài khoản "${name}" không?`;

        if (Platform.OS === "web") {
            if (window.confirm(`Xóa giảng viên\n\n${message}`)) {
                deleteTeacher(teacher);
            }
            return;
        }

        Alert.alert(
            "Xóa giảng viên",
            message,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: () => deleteTeacher(teacher)
                }
            ]
        );
    };


    // ========================================================
    // TÌM KIẾM
    // ========================================================

    const filteredTeachers =
        teachers.filter(
            teacher => {

                const keyword =
                    search
                        .trim()
                        .toLowerCase();


                if (!keyword) {

                    return true;

                }


                const username =
                    String(
                        teacher.username || ""
                    )
                        .toLowerCase();


                const code =
                    String(
                        teacher.code || ""
                    )
                        .toLowerCase();


                const fullname =
                    String(
                        teacher.fullname ||
                        teacher.fullName ||
                        ""
                    )
                        .toLowerCase();


                const email =
                    String(
                        teacher.email || ""
                    )
                        .toLowerCase();


                return (

                    username.includes(keyword)

                    ||

                    code.includes(keyword)

                    ||

                    fullname.includes(keyword)

                    ||

                    email.includes(keyword)

                );

            }
        );


    // ========================================================
    // CARD GIẢNG VIÊN
    // ========================================================

    const renderTeacherCard = (
        teacher
    ) => {

        const fullname =
            teacher.fullname ||
            teacher.fullName ||
            "Chưa cập nhật";


        const code =
            teacher.code ||
            teacher.username ||
            "N/A";


        return (

            <View
                key={
                    teacher.id ||
                    teacher.username
                }
                style={styles.teacherCard}
            >

                {/* ==================================================
                    AVATAR
                ================================================== */}

                <View
                    style={styles.avatar}
                >

                    <Text
                        style={styles.avatarText}
                    >
                        GV
                    </Text>

                </View>


                {/* ==================================================
                    THÔNG TIN
                ================================================== */}

                <View
                    style={styles.teacherInfo}
                >

                    <Text
                        style={styles.teacherName}
                        numberOfLines={1}
                    >
                        {fullname}
                    </Text>


                    <Text
                        style={styles.teacherCode}
                    >
                        Mã: {code}
                    </Text>


                    <Text
                        style={styles.teacherEmail}
                        numberOfLines={1}
                    >
                        {teacher.email ||
                         "Chưa có email"}
                    </Text>


                    <View
                        style={styles.statusRow}
                    >

                        <View
                            style={styles.statusDot}
                        />

                        <Text
                            style={styles.statusText}
                        >
                            Đang hoạt động
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    XÓA
                ================================================== */}

                <TouchableOpacity

                    style={styles.deleteButton}

                    activeOpacity={0.8}

                    onPress={() =>
                        handleDelete(
                            teacher
                        )
                    }

                >

                    <Text
                        style={styles.deleteText}
                    >
                        Xóa
                    </Text>

                </TouchableOpacity>

            </View>

        );

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView
            style={styles.container}
        >

            <ScrollView

                showsVerticalScrollIndicator={false}

                refreshControl={

                    <RefreshControl

                        refreshing={
                            refreshing
                        }

                        onRefresh={
                            handleRefresh
                        }

                    />

                }

                contentContainerStyle={
                    styles.scroll
                }

            >

                {/* ==================================================
                    THỐNG KÊ
                ================================================== */}

                <View
                    style={styles.summaryCard}
                >

                    <View
                        style={styles.summaryIcon}
                    >

                        <Text
                            style={styles.summaryIconText}
                        >
                            👨‍🏫
                        </Text>

                    </View>


                    <View>

                        <Text
                            style={styles.summaryNumber}
                        >
                            {teachers.length}
                        </Text>

                        <Text
                            style={styles.summaryLabel}
                        >
                            Tổng số giảng viên
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    TÌM KIẾM
                ================================================== */}

                <Text
                    style={styles.label}
                >
                    Tìm kiếm
                </Text>


                <View
                    style={styles.searchContainer}
                >

                    <Text
                        style={styles.searchIcon}
                    >
                        🔍
                    </Text>


                    <TextInput

                        style={styles.searchInput}

                        value={search}

                        onChangeText={
                            setSearch
                        }

                        placeholder={
                            "Tên, mã hoặc email giảng viên"
                        }

                        placeholderTextColor="#999"

                        autoCapitalize="none"

                        autoCorrect={false}

                    />

                    {search.length > 0 && (

                        <TouchableOpacity

                            onPress={() =>
                                setSearch("")
                            }

                        >

                            <Text
                                style={styles.clearText}
                            >
                                ✕
                            </Text>

                        </TouchableOpacity>

                    )}

                </View>


                {/* ==================================================
                    DANH SÁCH
                ================================================== */}

                <View
                    style={styles.listHeader}
                >

                    <Text
                        style={styles.listTitle}
                    >
                        Danh sách giảng viên
                    </Text>


                    <Text
                        style={styles.listCount}
                    >
                        {filteredTeachers.length} người
                    </Text>

                </View>


                {/* ==================================================
                    KHÔNG CÓ DỮ LIỆU
                ================================================== */}

                {filteredTeachers.length === 0 && (

                    <View
                        style={styles.emptyBox}
                    >

                        <Text
                            style={styles.emptyIcon}
                        >
                            👨‍🏫
                        </Text>


                        <Text
                            style={styles.emptyTitle}
                        >
                            Không có giảng viên
                        </Text>


                        <Text
                            style={styles.emptyText}
                        >

                            {search

                                ? "Không tìm thấy giảng viên phù hợp."

                                : "Hiện chưa có tài khoản giảng viên."}

                        </Text>

                    </View>

                )}


                {/* ==================================================
                    DANH SÁCH CARD
                ================================================== */}

                {filteredTeachers.map(
                    renderTeacherCard
                )}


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


    scroll: {

        padding: 20,

        paddingBottom: 40

    },


    // ========================================================
    // SUMMARY
    // ========================================================

    summaryCard: {

        backgroundColor: "#1976D2",

        borderRadius: 16,

        padding: 18,

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 22,

        elevation: 3

    },


    summaryIcon: {

        width: 52,

        height: 52,

        borderRadius: 14,

        backgroundColor: "#FFFFFF",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 15

    },


    summaryIconText: {

        fontSize: 25

    },


    summaryNumber: {

        fontSize: 25,

        fontWeight: "bold",

        color: "#FFFFFF"

    },


    summaryLabel: {

        fontSize: 13,

        color: "#E3F2FD",

        marginTop: 2

    },


    // ========================================================
    // LABEL
    // ========================================================

    label: {

        fontSize: 15,

        fontWeight: "600",

        color: "#333333",

        marginBottom: 8

    },


    // ========================================================
    // SEARCH
    // ========================================================

    searchContainer: {

        height: 50,

        backgroundColor: "#FFFFFF",

        borderWidth: 1,

        borderColor: "#DDDDDD",

        borderRadius: 11,

        flexDirection: "row",

        alignItems: "center",

        paddingHorizontal: 13,

        marginBottom: 22

    },


    searchIcon: {

        fontSize: 18,

        marginRight: 8

    },


    searchInput: {

        flex: 1,

        height: "100%",

        fontSize: 15,

        color: "#212121"

    },


    clearText: {

        fontSize: 17,

        color: "#777777",

        paddingHorizontal: 5

    },


    // ========================================================
    // LIST HEADER
    // ========================================================

    listHeader: {

        flexDirection: "row",

        justifyContent: "space-between",

        alignItems: "center",

        marginBottom: 12

    },


    listTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#212121"

    },


    listCount: {

        fontSize: 13,

        color: "#1976D2",

        fontWeight: "600"

    },


    // ========================================================
    // TEACHER CARD
    // ========================================================

    teacherCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 15,

        marginBottom: 12,

        flexDirection: "row",

        alignItems: "center",

        elevation: 2

    },


    avatar: {

        width: 52,

        height: 52,

        borderRadius: 26,

        backgroundColor: "#E3F2FD",

        justifyContent: "center",

        alignItems: "center"

    },


    avatarText: {

        color: "#1976D2",

        fontSize: 15,

        fontWeight: "bold"

    },


    teacherInfo: {

        flex: 1,

        marginLeft: 13,

        marginRight: 8

    },


    teacherName: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#212121"

    },


    teacherCode: {

        fontSize: 12,

        color: "#555555",

        marginTop: 3

    },


    teacherEmail: {

        fontSize: 12,

        color: "#777777",

        marginTop: 3

    },


    statusRow: {

        flexDirection: "row",

        alignItems: "center",

        marginTop: 5

    },


    statusDot: {

        width: 7,

        height: 7,

        borderRadius: 4,

        backgroundColor: "#4CAF50",

        marginRight: 5

    },


    statusText: {

        fontSize: 11,

        color: "#4CAF50"

    },


    // ========================================================
    // DELETE
    // ========================================================

    deleteButton: {

        backgroundColor: "#FFEBEE",

        borderRadius: 9,

        paddingHorizontal: 12,

        paddingVertical: 9

    },


    deleteText: {

        color: "#D32F2F",

        fontSize: 12,

        fontWeight: "bold"

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyBox: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 35,

        alignItems: "center",

        elevation: 2

    },


    emptyIcon: {

        fontSize: 40,

        marginBottom: 10

    },


    emptyTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#333333"

    },


    emptyText: {

        fontSize: 13,

        color: "#777777",

        textAlign: "center",

        marginTop: 7

    }

});
