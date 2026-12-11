
import React, { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Keyboard,
    Platform,
    ScrollView
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { login } from "../../services/authService";


// ============================================================
// LOGIN SCREEN
// ============================================================

export default function LoginScreen({
    navigation,
    onLogin
}) {

    // ========================================================
    // STATE
    // ========================================================

    const [username, setUsername] =
        useState("");

    const [password, setPassword] =
        useState("");

    // Hiện / ẩn mật khẩu
    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);


    // ========================================================
    // ĐĂNG NHẬP
    // ========================================================

    const handleLogin = async () => {

        const cleanUsername =
            username.trim();

        const cleanPassword =
            password.trim();


        // ====================================================
        // KIỂM TRA TÀI KHOẢN
        // ====================================================

        if (!cleanUsername) {

            Alert.alert(
                "Thông báo",
                "Vui lòng nhập mã tài khoản."
            );

            return;
        }


        // ====================================================
        // KIỂM TRA MẬT KHẨU
        // ====================================================

        if (!cleanPassword) {

            Alert.alert(
                "Thông báo",
                "Vui lòng nhập mật khẩu."
            );

            return;
        }


        try {

            setLoading(true);

            const authResult =
                await login(
                    cleanUsername,
                    cleanPassword
                );

            if (!authResult?.success || !authResult?.user) {

                Alert.alert(
                    "Đăng nhập thất bại",
                    authResult?.message ||
                    "Mã tài khoản hoặc mật khẩu không đúng."
                );

                return;
            }

            const foundUser = authResult.user;
            const userRole = String(foundUser.role || "").trim().toLowerCase();

            // ==================================================
            // KIỂM TRA RIÊNG TÀI KHOẢN SINH VIÊN
            // ==================================================

            if (userRole === "student") {
                const studentCode =
                    foundUser.studentCode ||
                    foundUser.code ||
                    foundUser.mssv ||
                    foundUser.username;

                if (!studentCode) {
                    Alert.alert(
                        "Tài khoản chưa hoàn tất",
                        "Tài khoản sinh viên chưa có mã sinh viên. Vui lòng liên hệ giảng viên."
                    );
                    return;
                }
            }

            // ==================================================
            // TẠO USER ĐĂNG NHẬP
            // ==================================================

            const loggedUser = {
                ...foundUser,
                ...(userRole === "student"
                    ? {
                        studentCode:
                            foundUser.studentCode ||
                            foundUser.code ||
                            foundUser.mssv ||
                            foundUser.username
                    }
                    : {})
            };

            if (typeof onLogin === "function") {
                await onLogin(loggedUser);
            }

        }

        catch (error) {

            console.log(
                "LOGIN ERROR:",
                error
            );


            Alert.alert(
                "Lỗi",
                "Không thể đăng nhập. Vui lòng thử lại."
            );

        }

        finally {

            setLoading(false);

        }

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <KeyboardAvoidingView

            style={
                styles.container
            }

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

                showsVerticalScrollIndicator={
                    false
                }

            >

                <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

                    <View style={{ width: "100%", alignItems: "center" }}>

                <View
                    style={
                        styles.card
                    }
                >

                    {/* ==================================================
                        TIÊU ĐỀ
                    ================================================== */}

                    <Text
                        style={
                            styles.title
                        }
                    >
                        ĐĂNG NHẬP
                    </Text>


                    <Text
                        style={
                            styles.subtitle
                        }
                    >
                        Adaptive Learning Path
                    </Text>


                    {/* ==================================================
                        MÃ TÀI KHOẢN
                    ================================================== */}

                    <Text
                        style={
                            styles.label
                        }
                    >
                        Mã tài khoản
                    </Text>


                    <TextInput

                        style={
                            styles.input
                        }

                        placeholder="Nhập mã tài khoản"

                        placeholderTextColor="#999999"

                        value={username}

                        onChangeText={
                            setUsername
                        }

                        autoCapitalize="none"

                        autoCorrect={false}

                        editable={!loading}

                    />


                    {/* ==================================================
                        MẬT KHẨU
                    ================================================== */}

                    <Text
                        style={
                            styles.label
                        }
                    >
                        Mật khẩu
                    </Text>


                    <View
                        style={
                            styles.passwordContainer
                        }
                    >

                        <TextInput

                            style={
                                styles.passwordInput
                            }

                            placeholder="Nhập mật khẩu"

                            placeholderTextColor="#999999"

                            value={password}

                            onChangeText={
                                setPassword
                            }

                            // Ẩn mật khẩu khi showPassword = false
                            secureTextEntry={
                                !showPassword
                            }

                            autoCapitalize="none"

                            autoCorrect={false}

                            editable={!loading}

                        />


                        {/* ==================================================
                            NÚT CON MẮT
                        ================================================== */}

                        <TouchableOpacity

                            style={
                                styles.eyeButton
                            }

                            onPress={() =>
                                setShowPassword(
                                    prev =>
                                        !prev
                                )
                            }

                            disabled={loading}

                            activeOpacity={0.7}

                        >

                            <Ionicons

                                name={
                                    showPassword
                                        ? "eye-off"
                                        : "eye"
                                }

                                size={24}

                                color="#666666"

                            />

                        </TouchableOpacity>

                    </View>


                    {/* ==================================================
                        NÚT ĐĂNG NHẬP
                    ================================================== */}

                    <TouchableOpacity

                        activeOpacity={0.8}

                        style={[
                            styles.loginButton,

                            loading &&
                            styles.disabledButton
                        ]}

                        onPress={
                            handleLogin
                        }

                        disabled={loading}

                    >

                        <Text
                            style={
                                styles.loginButtonText
                            }
                        >

                            {loading
                                ? "ĐANG ĐĂNG NHẬP..."
                                : "ĐĂNG NHẬP"}

                        </Text>

                    </TouchableOpacity>


                    {/* ==================================================
                        CHƯA CÓ TÀI KHOẢN?
                    ================================================== */}

                    <View
                        style={
                            styles.registerRow
                        }
                    >

                        <Text
                            style={
                                styles.registerText
                            }
                        >
                            Chưa có tài khoản?
                        </Text>


                        <TouchableOpacity

                            activeOpacity={0.6}

                            onPress={() =>
                                navigation.navigate(
                                    "Register"
                                )
                            }

                            disabled={loading}

                        >

                            <Text
                                style={
                                    styles.registerLink
                                }
                            >
                                Tạo tài khoản
                            </Text>

                        </TouchableOpacity>

                    </View>


                </View>

                    </View>

                </TouchableWithoutFeedback>

            </ScrollView>

        </KeyboardAvoidingView>

    );

}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor: "#F3F6FA"

    },


    scrollContent: {

        flexGrow: 1,

        justifyContent: "center",

        paddingHorizontal: 20,

        paddingVertical: 25

    },


    card: {

        width: "100%",

        backgroundColor: "#FFFFFF",

        borderRadius: 20,

        paddingHorizontal: 28,

        paddingVertical: 28,

        elevation: 5,

        shadowColor: "#000000",

        shadowOpacity: 0.12,

        shadowRadius: 8,

        shadowOffset: {

            width: 0,

            height: 3

        }

    },


    title: {

        fontSize: 29,

        fontWeight: "bold",

        color: "#0068B7",

        textAlign: "center",

        marginTop: 3

    },


    subtitle: {

        fontSize: 16,

        color: "#777777",

        textAlign: "center",

        marginTop: 7,

        marginBottom: 26

    },


    label: {

        fontSize: 16,

        fontWeight: "600",

        color: "#333333",

        marginBottom: 8,

        marginTop: 6

    },


    input: {

        height: 56,

        borderWidth: 1,

        borderColor: "#D5DDE5",

        borderRadius: 11,

        paddingHorizontal: 16,

        fontSize: 16,

        color: "#222222",

        backgroundColor: "#FAFBFC"

    },


    // ========================================================
    // Ô MẬT KHẨU
    // ========================================================

    passwordContainer: {

        height: 56,

        flexDirection: "row",

        alignItems: "center",

        borderWidth: 1,

        borderColor: "#D5DDE5",

        borderRadius: 11,

        backgroundColor: "#FAFBFC"

    },


    passwordInput: {

        flex: 1,

        height: "100%",

        paddingHorizontal: 16,

        fontSize: 16,

        color: "#222222"

    },


    // ========================================================
    // NÚT CON MẮT
    // ========================================================

    eyeButton: {

        width: 50,

        height: "100%",

        justifyContent: "center",

        alignItems: "center"

    },


    roleTitle: {

        fontSize: 16,

        fontWeight: "600",

        color: "#333333",

        marginTop: 18,

        marginBottom: 10

    },


    roleRow: {

        flexDirection: "row",

        gap: 8

    },


    roleButton: {

        flex: 1,

        height: 58,

        borderWidth: 1,

        borderColor: "#D5DDE5",

        borderRadius: 11,

        backgroundColor: "#FFFFFF",

        justifyContent: "center",

        alignItems: "center"

    },


    roleButtonActive: {

        backgroundColor: "#0068B7",

        borderColor: "#0068B7"

    },


    roleText: {

        fontSize: 12,

        fontWeight: "600",

        color: "#555555",

        marginTop: 3,

        textAlign: "center"

    },


    roleTextActive: {

        color: "#FFFFFF"

    },


    loginButton: {

        height: 58,

        backgroundColor: "#0068B7",

        borderRadius: 11,

        justifyContent: "center",

        alignItems: "center",

        marginTop: 24

    },


    disabledButton: {

        opacity: 0.6

    },


    loginButtonText: {

        color: "#FFFFFF",

        fontSize: 17,

        fontWeight: "bold"

    },


    registerRow: {

        flexDirection: "row",

        justifyContent: "center",

        alignItems: "center",

        marginTop: 20,

        marginBottom: 3

    },


    registerText: {

        color: "#777777",

        fontSize: 14

    },


    registerLink: {

        color: "#0068B7",

        fontSize: 14,

        fontWeight: "bold",

        marginLeft: 5

    }

});
