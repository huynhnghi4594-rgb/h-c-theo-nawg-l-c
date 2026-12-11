
import React, { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { getUsers } from "../../services/storageService";
import { USER_ROLE_LABEL } from "../../utils/constants";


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

    const [selectedRole, setSelectedRole] =
        useState("student");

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


            // ==================================================
            // LẤY DANH SÁCH TÀI KHOẢN
            // ==================================================

            const users =
                await getUsers();


            if (!Array.isArray(users)) {

                Alert.alert(
                    "Lỗi",
                    "Không thể lấy danh sách tài khoản."
                );

                return;
            }


            // ==================================================
            // TÌM TÀI KHOẢN
            // ==================================================

            const foundUser =
                users.find((user) => {

                    if (!user) {
                        return false;
                    }


                    // ------------------------------------------
                    // TÀI KHOẢN
                    // ------------------------------------------

                    const accountUsername =
                        String(
                            user.username ??
                            user.studentCode ??
                            user.code ??
                            user.mssv ??
                            ""
                        )
                            .trim()
                            .toLowerCase();


                    // ------------------------------------------
                    // MẬT KHẨU
                    // ------------------------------------------

                    const accountPassword =
                        String(
                            user.password ??
                            ""
                        ).trim();


                    // ------------------------------------------
                    // VAI TRÒ
                    // ------------------------------------------

                    const accountRole =
                        String(
                            user.role ??
                            ""
                        )
                            .trim()
                            .toLowerCase();


                    return (

                        accountUsername ===
                        cleanUsername.toLowerCase()

                        &&

                        accountPassword ===
                        cleanPassword

                        &&

                        accountRole ===
                        selectedRole

                    );

                });


            // ==================================================
            // KHÔNG TÌM THẤY
            // ==================================================

            if (!foundUser) {

                Alert.alert(
                    "Đăng nhập thất bại",
                    "Mã tài khoản, mật khẩu hoặc vai trò không đúng."
                );

                return;
            }


            // ==================================================
            // KIỂM TRA TÀI KHOẢN BỊ KHÓA
            // ==================================================

            const accountStatus =
                String(
                    foundUser.status ??
                    "active"
                )
                    .trim()
                    .toLowerCase();


            if (
                accountStatus === "locked" ||
                accountStatus === "inactive" ||
                accountStatus === "disabled"
            ) {

                Alert.alert(
                    "Tài khoản bị khóa",
                    "Tài khoản này hiện không được phép đăng nhập."
                );

                return;
            }


            // ==================================================
            // KIỂM TRA RIÊNG TÀI KHOẢN SINH VIÊN
            // ==================================================

            if (
                selectedRole === "student"
            ) {
                // ==================================================
                // KIỂM TRA MÃ SINH VIÊN
                // ==================================================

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

                // Đảm bảo có studentCode nếu là sinh viên
                ...(selectedRole === "student"
                    ? {

                        studentCode:
                            foundUser.studentCode ||
                            foundUser.code ||
                            foundUser.mssv ||
                            foundUser.username

                    }
                    : {})

            };


            // ==================================================
            // DEBUG
            // ==================================================

            console.log(
                "================================="
            );

            console.log(
                "LOGIN SUCCESS"
            );

            console.log(
                "ROLE:",
                loggedUser.role
            );

            console.log(
                "USERNAME:",
                loggedUser.username
            );


            if (
                loggedUser.role ===
                "student"
            ) {

                console.log(
                    "STUDENT CODE:",
                    loggedUser.studentCode
                );

                console.log(
                    "FACULTY:",
                    loggedUser.facultyName
                );

                console.log(
                    "MAJOR:",
                    loggedUser.majorName
                );

                console.log(
                    "CLASS:",
                    loggedUser.className
                );

            }


            console.log(
                "================================="
            );


            // ==================================================
            // GỬI USER VỀ APP
            // ==================================================

            if (
                typeof onLogin ===
                "function"
            ) {

                await onLogin(
                    loggedUser
                );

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
    // NÚT CHỌN VAI TRÒ
    // ========================================================

    const RoleButton = ({
        value,
        title,
        icon
    }) => {

        const active =
            selectedRole === value;


        return (

            <TouchableOpacity

                activeOpacity={0.8}

                style={[
                    styles.roleButton,

                    active &&
                    styles.roleButtonActive
                ]}

                onPress={() =>
                    setSelectedRole(value)
                }

                disabled={loading}

            >

                <Ionicons

                    name={icon}

                    size={19}

                    color={
                        active
                            ? "#FFFFFF"
                            : "#0068B7"
                    }

                />


                <Text
                    style={[
                        styles.roleText,

                        active &&
                        styles.roleTextActive
                    ]}
                >
                    {title}
                </Text>

            </TouchableOpacity>

        );

    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <KeyboardAvoidingView

            style={
                styles.container
            }

            behavior={
                Platform.OS === "ios"
                    ? "padding"
                    : undefined
            }

        >

            <ScrollView

                contentContainerStyle={
                    styles.scrollContent
                }

                keyboardShouldPersistTaps="handled"

                showsVerticalScrollIndicator={
                    false
                }

            >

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
                        CHỌN VAI TRÒ
                    ================================================== */}

                    <Text
                        style={
                            styles.roleTitle
                        }
                    >
                        Đăng nhập với vai trò
                    </Text>


                    <View
                        style={
                            styles.roleRow
                        }
                    >

                        <RoleButton
                            value="student"
                            title={"User\n(Sinh viên)"}
                            icon="person-outline"
                        />


                        <RoleButton
                            value="teacher"
                            title={"Admin\n(Giảng viên)"}
                            icon="school-outline"
                        />


                        <RoleButton
                            value="superadmin"
                            title={USER_ROLE_LABEL.superadmin}
                            icon="shield-checkmark-outline"
                        />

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
