/**
 * ============================================================
 * ProfileScreen.js
 * ------------------------------------------------------------
 * Chức năng:
 * - Hiển thị thông tin người dùng hiện tại
 * - Hiển thị vai trò Sinh viên / Giảng viên
 * - Đổi mật khẩu
 * - Đăng xuất
 *
 * ============================================================
 */

import React, { useEffect, useState } from "react";

import {
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Keyboard,
    Platform,
    TouchableWithoutFeedback,
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert
} from "react-native";

import {
    changePassword,
    getCurrentUser,
    logout
} from "../../services/authService";
import { Ionicons } from "@expo/vector-icons";
import { USER_ROLE_LABEL } from "../../utils/constants";


export default function ProfileScreen({
    navigation,
    route
}) {

    const [user, setUser] = useState(
        route?.params?.user || null
    );

    const [oldPassword, setOldPassword] =
        useState("");

    const [newPassword, setNewPassword] =
        useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [showOldPassword, setShowOldPassword] =
        useState(false);

    const [showNewPassword, setShowNewPassword] =
        useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);


    // ========================================================
    // LẤY USER ĐANG ĐĂNG NHẬP
    // ========================================================

    useEffect(() => {

        loadUser();

    }, []);


    const loadUser = async () => {

        try {

            // Nếu route đã truyền user thì dùng user đó
            if (route?.params?.user) {

                setUser(route.params.user);

                return;
            }


            // Nếu không có thì lấy từ AsyncStorage
            const currentUser =
                await getCurrentUser();

            setUser(currentUser);

        } catch (error) {

            console.log(
                "Lỗi lấy thông tin user:",
                error
            );

        }

    };


    // ========================================================
    // ĐỔI MẬT KHẨU
    // ========================================================

    const changePassword = async () => {

        if (!oldPassword) {

            Alert.alert(
                "Thông báo",
                "Vui lòng nhập mật khẩu cũ."
            );

            return;
        }


        if (!newPassword) {

            Alert.alert(
                "Thông báo",
                "Vui lòng nhập mật khẩu mới."
            );

            return;
        }


        if (!confirmPassword) {

            Alert.alert(
                "Thông báo",
                "Vui lòng nhập lại mật khẩu mới."
            );

            return;
        }


        if (newPassword !== confirmPassword) {

            Alert.alert(
                "Lỗi",
                "Mật khẩu xác nhận không khớp."
            );

            return;
        }


        if (newPassword.length < 6) {

            Alert.alert(
                "Lỗi",
                "Mật khẩu mới phải có ít nhất 6 ký tự."
            );

            return;
        }


        // Kiểm tra mật khẩu cũ
        if (
            user &&
            user.password &&
            user.password !== oldPassword
        ) {

            Alert.alert(
                "Lỗi",
                "Mật khẩu cũ không đúng."
            );

            return;
        }


        try {

            setLoading(true);

            const code =
                user.code ||
                user.username ||
                user.studentCode ||
                user.teacherCode;

            const result =
                await changePassword(
                    code,
                    oldPassword,
                    newPassword
                );

            if (!result.success) {
                Alert.alert(
                    "Lỗi",
                    result.message
                );
                return;
            }

            setUser({
                ...user,
                password: newPassword
            });

            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");

            Alert.alert(
                "Thành công",
                result.message
            );


        } catch (error) {

            console.log(
                "Lỗi đổi mật khẩu:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể đổi mật khẩu."
            );

        } finally {

            setLoading(false);

        }

    };


    // ========================================================
    // ĐĂNG XUẤT
    // ========================================================

    const handleLogout = () => {

        Alert.alert(

            "Đăng xuất",

            "Bạn có chắc muốn đăng xuất?",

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

                            await logout();

                            /*
                             * AppNavigator sẽ kiểm tra lại
                             * currentUser và đưa về Login.
                             */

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
                                "Lỗi đăng xuất:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                "Không thể đăng xuất."
                            );

                        }

                    }

                }

            ]

        );

    };


    // ========================================================
    // CHƯA CÓ USER
    // ========================================================

    if (!user) {

        return (

            <SafeAreaView style={styles.container}>

                <View style={styles.emptyBox}>

                    <Text style={styles.emptyText}>
                        Không tìm thấy thông tin tài khoản.
                    </Text>

                    <TouchableOpacity
                        style={styles.loginButton}

                        onPress={() =>
                            navigation.navigate("Login")
                        }
                    >

                        <Text style={styles.buttonText}>
                            ĐĂNG NHẬP
                        </Text>

                    </TouchableOpacity>

                </View>

            </SafeAreaView>

        );

    }


    // ========================================================
    // CHUYỂN ROLE SANG TIẾNG VIỆT
    // ========================================================

    const roleText =
        user.role === "teacher"
            ? USER_ROLE_LABEL.teacher
            : USER_ROLE_LABEL.student;


    return (

        <SafeAreaView style={styles.container}>

            <KeyboardAvoidingView
                style={styles.container}
                enabled={Platform.OS === "android"}
                behavior="height"
            >

                <ScrollView
                    contentContainerStyle={
                        styles.scrollContent
                    }
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    automaticallyAdjustKeyboardInsets={true}
                >

                    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

                        <View style={{ flex: 1 }}>

                <View style={styles.box}>

                    {/* =================================================
                        AVATAR
                    ================================================= */}

                    <View style={styles.avatar}>

                        <Text style={styles.avatarText}>
                            U
                        </Text>

                    </View>


                    {/* =================================================
                        HỌ TÊN
                    ================================================= */}

                    <Text style={styles.name}>

                        {
                            user.fullName ||
                            user.name ||
                            "Người dùng"
                        }

                    </Text>


                    {/* =================================================
                        ROLE
                    ================================================= */}

                    <Text style={styles.role}>
                        {roleText}
                    </Text>


                    {/* =================================================
                        THÔNG TIN
                    ================================================= */}

                    <View style={styles.infoBox}>

                        <Text style={styles.infoLabel}>
                            Mã tài khoản
                        </Text>

                        <Text style={styles.infoValue}>
                            {user.code || "Chưa cập nhật"}
                        </Text>


                        <Text style={styles.infoLabel}>
                            Email
                        </Text>

                        <Text style={styles.infoValue}>
                            {user.email || "Chưa cập nhật"}
                        </Text>


                        <Text style={styles.infoLabel}>
                            Khoa / Ngành
                        </Text>

                        <Text style={styles.infoValue}>
                            {user.faculty || "Chưa cập nhật"}
                        </Text>


                        {user.role === "student" && (

                            <>

                                <Text style={styles.infoLabel}>
                                    Lớp
                                </Text>

                                <Text style={styles.infoValue}>
                                    {user.className ||
                                        "Chưa cập nhật"}
                                </Text>

                            </>

                        )}

                    </View>


                    {/* =================================================
                        ĐỔI MẬT KHẨU
                    ================================================= */}

                    <Text style={styles.title}>
                        Đổi mật khẩu
                    </Text>


                    <View style={styles.passwordInputWrapper}>
                        <TextInput
                            style={[styles.input, styles.passwordInput]}
                            placeholder="Mật khẩu cũ"
                            secureTextEntry={!showOldPassword}
                            value={oldPassword}
                            onChangeText={setOldPassword}
                        />
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={
                                showOldPassword
                                    ? "Ẩn mật khẩu cũ"
                                    : "Hiện mật khẩu cũ"
                            }
                            style={styles.passwordToggle}
                            onPress={() =>
                                setShowOldPassword(value => !value)
                            }
                        >
                            <Ionicons
                                name={
                                    showOldPassword
                                        ? "eye-off-outline"
                                        : "eye-outline"
                                }
                                size={21}
                                color="#667085"
                            />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.passwordInputWrapper}>
                        <TextInput
                            style={[styles.input, styles.passwordInput]}
                            placeholder="Mật khẩu mới"
                            secureTextEntry={!showNewPassword}
                            value={newPassword}
                            onChangeText={setNewPassword}
                        />
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={
                                showNewPassword
                                    ? "Ẩn mật khẩu mới"
                                    : "Hiện mật khẩu mới"
                            }
                            style={styles.passwordToggle}
                            onPress={() =>
                                setShowNewPassword(value => !value)
                            }
                        >
                            <Ionicons
                                name={
                                    showNewPassword
                                        ? "eye-off-outline"
                                        : "eye-outline"
                                }
                                size={21}
                                color="#667085"
                            />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.passwordInputWrapper}>
                        <TextInput
                            style={[styles.input, styles.passwordInput]}
                            placeholder="Nhập lại mật khẩu mới"
                            secureTextEntry={!showConfirmPassword}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={
                                showConfirmPassword
                                    ? "Ẩn mật khẩu xác nhận"
                                    : "Hiện mật khẩu xác nhận"
                            }
                            style={styles.passwordToggle}
                            onPress={() =>
                                setShowConfirmPassword(value => !value)
                            }
                        >
                            <Ionicons
                                name={
                                    showConfirmPassword
                                        ? "eye-off-outline"
                                        : "eye-outline"
                                }
                                size={21}
                                color="#667085"
                            />
                        </TouchableOpacity>
                    </View>


                    <TouchableOpacity
                        style={[
                            styles.changeButton,

                            loading &&
                            styles.disabledButton
                        ]}

                        onPress={changePassword}

                        disabled={loading}
                    >

                        <Text style={styles.buttonText}>
                            {loading
                                ? "ĐANG XỬ LÝ..."
                                : "ĐỔI MẬT KHẨU"
                            }
                        </Text>

                    </TouchableOpacity>


                    {/* =================================================
                        ĐĂNG XUẤT
                    ================================================= */}

                    <TouchableOpacity
                        style={styles.logoutButton}

                        onPress={handleLogout}
                    >

                        <Text style={styles.buttonText}>
                            ĐĂNG XUẤT
                        </Text>

                    </TouchableOpacity>

                </View>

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


    scrollContent: {

        padding: 20,

        paddingBottom: 40

    },


    box: {

        backgroundColor: "#FFFFFF",

        borderRadius: 20,

        padding: 25,

        elevation: 5

    },


    avatar: {

        width: 100,

        height: 100,

        borderRadius: 50,

        backgroundColor: "#005BAC",

        justifyContent: "center",

        alignItems: "center",

        alignSelf: "center",

        marginBottom: 15

    },


    avatarText: {

        color: "#FFFFFF",

        fontSize: 40,

        fontWeight: "bold"

    },


    name: {

        fontSize: 24,

        fontWeight: "bold",

        textAlign: "center",

        color: "#222222"

    },


    role: {

        fontSize: 17,

        color: "#005BAC",

        fontWeight: "bold",

        textAlign: "center",

        marginTop: 5,

        marginBottom: 25

    },


    infoBox: {

        backgroundColor: "#F5F7FA",

        borderRadius: 12,

        padding: 15,

        marginBottom: 25

    },


    infoLabel: {

        fontSize: 13,

        color: "#777777",

        marginTop: 8

    },


    infoValue: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#333333",

        marginTop: 3

    },


    title: {

        fontSize: 20,

        fontWeight: "bold",

        marginBottom: 15,

        color: "#222222"

    },


    input: {

        width: "100%",

        backgroundColor: "#FFFFFF",

        borderRadius: 10,

        padding: 15,

        marginBottom: 15,

        borderWidth: 1,

        borderColor: "#DDDDDD",

        fontSize: 15

    },

    passwordInputWrapper: {
        width: "100%",
        position: "relative",
        marginBottom: 15
    },

    passwordInput: {
        paddingRight: 50,
        marginBottom: 0
    },

    passwordToggle: {
        position: "absolute",
        top: 0,
        right: 12,
        bottom: 0,
        justifyContent: "center"
    },


    changeButton: {

        width: "100%",

        backgroundColor: "#2196F3",

        padding: 15,

        borderRadius: 10,

        alignItems: "center",

        marginTop: 5

    },


    loginButton: {

        backgroundColor: "#005BAC",

        padding: 15,

        borderRadius: 10,

        alignItems: "center",

        marginTop: 20

    },


    logoutButton: {

        width: "100%",

        backgroundColor: "#F44336",

        padding: 15,

        borderRadius: 10,

        alignItems: "center",

        marginTop: 20

    },


    disabledButton: {

        opacity: 0.6

    },


    buttonText: {

        color: "#FFFFFF",

        fontWeight: "bold",

        fontSize: 16

    },


    emptyBox: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        padding: 20

    },


    emptyText: {

        fontSize: 17,

        color: "#666666",

        textAlign: "center"

    }

});