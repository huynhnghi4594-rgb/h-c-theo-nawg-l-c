/**
 * ============================================================
 * ProfileScreen.js
 * ------------------------------------------------------------
 * Trang thông tin cá nhân
 *
 * Dùng cho:
 * - Sinh viên
 * - Giảng viên
 * - Super Admin
 *
 * Chức năng:
 * - Hiển thị thông tin tài khoản
 * - Hiển thị vai trò
 * - Hiển thị mã tài khoản
 * - Hiển thị email
 * - Hiển thị trạng thái
 * - Đăng xuất
 *
 * ============================================================
 */

import React, {
    useEffect,
    useState
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Alert,
    ActivityIndicator
} from "react-native";


// ============================================================
// STORAGE
// ============================================================

import {
    getCurrentStoredUser,
    removeCurrentUser
} from "../../services/storageService";
import { USER_ROLE_LABEL } from "../../utils/constants";


// ============================================================
// PROFILE SCREEN
// ============================================================

export default function ProfileScreen({
    navigation,
    route,
    user: userFromNavigator,
    onLogout
}) {

    const [user, setUser] =
        useState(
            userFromNavigator ||
            route?.params?.user ||
            null
        );

    const [loading, setLoading] =
        useState(true);


    // ========================================================
    // LẤY USER HIỆN TẠI
    // ========================================================

    useEffect(() => {

        loadUser();

    }, []);


    const loadUser = async () => {

        try {

            // Nếu Navigator đã truyền user
            if (userFromNavigator) {

                setUser(
                    userFromNavigator
                );

                setLoading(false);

                return;
            }


            // Nếu không có thì lấy từ AsyncStorage
            const storedUser =
                await getCurrentStoredUser();


            if (storedUser) {

                setUser(
                    storedUser
                );

            }

        } catch (error) {

            console.log(
                "PROFILE LOAD ERROR:",
                error
            );

        } finally {

            setLoading(false);

        }

    };


    // ========================================================
    // XÁC ĐỊNH TÊN VAI TRÒ
    // ========================================================

    const getRoleName = (role) => {

        switch (role) {

            case "student":
                return USER_ROLE_LABEL.student;

            case "teacher":
                return USER_ROLE_LABEL.teacher;

            case "superadmin":
                return "Super Admin";

            default:
                return "Người dùng";
        }

    };


    // ========================================================
    // MÀU VAI TRÒ
    // ========================================================

    const getRoleColor = (role) => {

        switch (role) {

            case "student":
                return "#1976D2";

            case "teacher":
                return "#388E3C";

            case "superadmin":
                return "#7B1FA2";

            default:
                return "#757575";
        }

    };


    // ========================================================
    // ĐĂNG XUẤT
    // ========================================================

    const handleLogout = () => {

        Alert.alert(
            "Đăng xuất",
            "Bạn có chắc chắn muốn đăng xuất?",

            [
                {
                    text: "Hủy",
                    style: "cancel"
                },

                {
                    text: "Đăng xuất",
                    style: "destructive",

                    onPress: async () => {

                        try {

                            // ==================================
                            // XÓA USER HIỆN TẠI
                            // ==================================

                            const success =
                                await removeCurrentUser();


                            if (!success) {

                                Alert.alert(
                                    "Lỗi",
                                    "Không thể đăng xuất. Vui lòng thử lại."
                                );

                                return;
                            }


                            // ==================================
                            // GỌI HÀM LOGOUT CỦA APP
                            // ==================================

                            if (onLogout) {

                                await onLogout();

                                return;
                            }


                            // ==================================
                            // TRƯỜNG HỢP KHÔNG CÓ onLogout
                            // ==================================

                            navigation.reset({

                                index: 0,

                                routes: [
                                    {
                                        name: "Login"
                                    }
                                ]

                            });

                        } catch (error) {

                            console.log(
                                "LOGOUT ERROR:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                "Không thể đăng xuất. Vui lòng thử lại."
                            );

                        }

                    }

                }

            ]

        );

    };


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <SafeAreaView
                style={styles.container}
            >

                <View
                    style={styles.loadingContainer}
                >

                    <ActivityIndicator
                        size="large"
                        color="#1976D2"
                    />

                    <Text
                        style={styles.loadingText}
                    >
                        Đang tải thông tin...
                    </Text>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // KHÔNG CÓ USER
    // ========================================================

    if (!user) {

        return (

            <SafeAreaView
                style={styles.container}
            >

                <View
                    style={styles.emptyContainer}
                >

                    <Text
                        style={styles.emptyIcon}
                    >
                        👤
                    </Text>


                    <Text
                        style={styles.emptyTitle}
                    >
                        Không tìm thấy tài khoản
                    </Text>


                    <TouchableOpacity

                        style={styles.backButton}

                        onPress={() =>
                            navigation.goBack()
                        }

                    >

                        <Text
                            style={styles.backButtonText}
                        >
                            Quay lại
                        </Text>

                    </TouchableOpacity>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // DỮ LIỆU USER
    // ========================================================

    const fullName =
        user.fullname ||
        user.fullName ||
        user.name ||
        "Chưa cập nhật";


    const username =
        user.username ||
        "Chưa cập nhật";


    const code =
        user.code ||
        user.studentCode ||
        user.teacherCode ||
        user.id ||
        "Chưa cập nhật";


    const email =
        user.email ||
        "Chưa cập nhật";


    const phone =
        user.phone ||
        user.phoneNumber ||
        "Chưa cập nhật";


    const status =
        user.status ||
        "active";


    const roleName =
        getRoleName(user.role);


    const roleColor =
        getRoleColor(user.role);


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView
            style={styles.container}
        >

            <ScrollView

                showsVerticalScrollIndicator={false}

                contentContainerStyle={
                    styles.scrollContent
                }

            >

                {/* ==================================================
                    HEADER
                ================================================== */}

                <View
                    style={styles.header}
                >

                    <TouchableOpacity

                        style={styles.headerBack}

                        onPress={() =>
                            navigation.goBack()
                        }

                    >

                        <Text
                            style={styles.headerBackText}
                        >
                            ‹
                        </Text>

                    </TouchableOpacity>


                    <Text
                        style={styles.headerTitle}
                    >
                        Hồ sơ cá nhân
                    </Text>


                    <View
                        style={styles.headerSpace}
                    />

                </View>


                {/* ==================================================
                    AVATAR
                ================================================== */}

                <View
                    style={styles.profileHeader}
                >

                    <View
                        style={[
                            styles.avatar,
                            {
                                backgroundColor:
                                    roleColor
                            }
                        ]}
                    >

                        <Text
                            style={styles.avatarText}
                        >
                            U
                        </Text>

                    </View>


                    <Text
                        style={styles.fullName}
                    >
                        {fullName}
                    </Text>


                    <View
                        style={[
                            styles.roleBadge,
                            {
                                backgroundColor:
                                    roleColor
                            }
                        ]}
                    >

                        <Text
                            style={styles.roleBadgeText}
                        >
                            {roleName}
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    THÔNG TIN TÀI KHOẢN
                ================================================== */}

                <View
                    style={styles.card}
                >

                    <Text
                        style={styles.cardTitle}
                    >
                        Thông tin tài khoản
                    </Text>


                    {/* USERNAME */}

                    <View
                        style={styles.infoRow}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                👤
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Tên đăng nhập
                            </Text>


                            <Text
                                style={styles.infoValue}
                            >
                                {username}
                            </Text>

                        </View>

                    </View>


                    {/* CODE */}

                    <View
                        style={styles.infoRow}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                🆔
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Mã tài khoản
                            </Text>


                            <Text
                                style={styles.infoValue}
                            >
                                {code}
                            </Text>

                        </View>

                    </View>


                    {/* EMAIL */}

                    <View
                        style={styles.infoRow}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                ✉️
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Email
                            </Text>


                            <Text
                                style={styles.infoValue}
                            >
                                {email}
                            </Text>

                        </View>

                    </View>


                    {/* PHONE */}

                    <View
                        style={styles.infoRow}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                📱
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Số điện thoại
                            </Text>


                            <Text
                                style={styles.infoValue}
                            >
                                {phone}
                            </Text>

                        </View>

                    </View>


                    {/* ROLE */}

                    <View
                        style={styles.infoRow}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                🔐
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Quyền
                            </Text>


                            <Text
                                style={[
                                    styles.infoValue,
                                    {
                                        color:
                                            roleColor
                                    }
                                ]}
                            >
                                {roleName}
                            </Text>

                        </View>

                    </View>


                    {/* STATUS */}

                    <View
                        style={[
                            styles.infoRow,
                            styles.lastInfoRow
                        ]}
                    >

                        <View
                            style={styles.infoIcon}
                        >

                            <Text>
                                ●
                            </Text>

                        </View>


                        <View
                            style={styles.infoContent}
                        >

                            <Text
                                style={styles.infoLabel}
                            >
                                Trạng thái
                            </Text>


                            <Text
                                style={[
                                    styles.infoValue,
                                    {
                                        color:
                                            status === "active"
                                                ? "#2E7D32"
                                                : "#D32F2F"
                                    }
                                ]}
                            >
                                {status === "active"
                                    ? "Đang hoạt động"
                                    : "Không hoạt động"}
                            </Text>

                        </View>

                    </View>

                </View>


                {/* ==================================================
                    USER ID
                ================================================== */}

                <View
                    style={styles.idCard}
                >

                    <Text
                        style={styles.idLabel}
                    >
                        ID tài khoản
                    </Text>


                    <Text
                        style={styles.idValue}
                    >
                        {String(
                            user.id ||
                            "N/A"
                        )}
                    </Text>

                </View>


                {/* ==================================================
                    LOGOUT
                ================================================== */}

                <TouchableOpacity

                    style={styles.logoutButton}

                    activeOpacity={0.8}

                    onPress={handleLogout}

                >

                    <Text
                        style={styles.logoutIcon}
                    >
                        ⇥
                    </Text>


                    <Text
                        style={styles.logoutText}
                    >
                        ĐĂNG XUẤT
                    </Text>

                </TouchableOpacity>


                {/* ==================================================
                    FOOTER
                ================================================== */}

                <Text
                    style={styles.version}
                >
                    Adaptive Learning Path
                </Text>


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


    scrollContent: {
        paddingBottom: 35
    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {
        height: 62,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        backgroundColor: "#FFFFFF",
        elevation: 3
    },


    headerBack: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#F5F7FA",
        justifyContent: "center",
        alignItems: "center"
    },


    headerBackText: {
        fontSize: 34,
        lineHeight: 38,
        color: "#1976D2"
    },


    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: 20,
        fontWeight: "bold",
        color: "#212121"
    },


    headerSpace: {
        width: 42
    },


    // ========================================================
    // PROFILE HEADER
    // ========================================================

    profileHeader: {
        alignItems: "center",
        paddingVertical: 25
    },


    avatar: {
        width: 92,
        height: 92,
        borderRadius: 46,
        justifyContent: "center",
        alignItems: "center",
        elevation: 4
    },


    avatarText: {
        color: "#FFFFFF",
        fontSize: 38,
        fontWeight: "bold"
    },


    fullName: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#212121",
        marginTop: 13
    },


    roleBadge: {
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 8
    },


    roleBadgeText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "bold"
    },


    // ========================================================
    // CARD
    // ========================================================

    card: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 16,
        borderRadius: 17,
        paddingHorizontal: 17,
        paddingTop: 18,
        elevation: 2
    },


    cardTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#212121",
        marginBottom: 8
    },


    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    },


    lastInfoRow: {
        borderBottomWidth: 0
    },


    infoIcon: {
        width: 40,
        height: 40,
        borderRadius: 11,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12
    },


    infoContent: {
        flex: 1
    },


    infoLabel: {
        fontSize: 11,
        color: "#9E9E9E",
        marginBottom: 3
    },


    infoValue: {
        fontSize: 14,
        color: "#333333",
        fontWeight: "600"
    },


    // ========================================================
    // ID
    // ========================================================

    idCard: {
        marginHorizontal: 16,
        marginTop: 14,
        padding: 15,
        borderRadius: 13,
        backgroundColor: "#E3F2FD"
    },


    idLabel: {
        fontSize: 11,
        color: "#607D8B",
        marginBottom: 4
    },


    idValue: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#1976D2"
    },


    // ========================================================
    // LOGOUT
    // ========================================================

    logoutButton: {
        marginHorizontal: 16,
        marginTop: 18,
        height: 52,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E53935",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center"
    },


    logoutIcon: {
        color: "#E53935",
        fontSize: 23,
        marginRight: 8
    },


    logoutText: {
        color: "#E53935",
        fontSize: 15,
        fontWeight: "bold"
    },


    // ========================================================
    // FOOTER
    // ========================================================

    version: {
        textAlign: "center",
        color: "#9E9E9E",
        fontSize: 12,
        marginTop: 18
    },


    // ========================================================
    // LOADING
    // ========================================================

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },


    loadingText: {
        marginTop: 10,
        color: "#757575",
        fontSize: 13
    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 30
    },


    emptyIcon: {
        fontSize: 50,
        marginBottom: 15
    },


    emptyTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333333",
        marginBottom: 15
    },


    backButton: {
        backgroundColor: "#1976D2",
        paddingHorizontal: 25,
        paddingVertical: 12,
        borderRadius: 10
    },


    backButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    }

});