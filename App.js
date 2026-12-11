import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthNav from "./navigation/AuthNav";
import StudentNavigator from "./navigation/StudentNavigator";
import TeacherNavigator from "./navigation/TeacherNavigator";
import SuperAdminNavigator from "./navigation/SuperAdminNavigator";
import {
    getCurrentStoredUser,
    removeCurrentUser,
    saveCurrentUser
} from "./services/storageService";

const Stack = createNativeStackNavigator();

export const normalizeRole = (role) => {
    const value = String(role || "")
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, " ");

    if (["student", "sinhvien", "sinh viên", "sv"].includes(value)) {
        return "student";
    }

    if (
        [
            "teacher",
            "giangvien",
            "giảng viên",
            "lecturer",
            "gv"
        ].includes(value)
    ) {
        return "teacher";
    }

    if (
        [
            "superadmin",
            "super admin",
            "admin"
        ].includes(value)
    ) {
        return "superadmin";
    }

    return null;
};

export default function App() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        let mounted = true;

        const restoreSession = async () => {
            try {
                const storedUser = await getCurrentStoredUser();

                if (!mounted) {
                    return;
                }

                if (!storedUser) {
                    setUser(null);
                    return;
                }

                const role = normalizeRole(storedUser.role);

                if (!role) {
                    await removeCurrentUser();
                    setUser(null);
                    return;
                }

                const normalizedUser = {
                    ...storedUser,
                    role
                };

                await saveCurrentUser(normalizedUser);
                setUser(normalizedUser);
            } catch (error) {
                if (__DEV__) {
                    console.warn("Không thể khôi phục phiên đăng nhập:", error);
                }
                setUser(null);
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        restoreSession();

        return () => {
            mounted = false;
        };
    }, []);

    const handleLogin = async (loggedUser) => {
        if (!loggedUser) {
            return false;
        }

        const role = normalizeRole(loggedUser.role);

        if (!role) {
            return false;
        }

        const normalizedUser = {
            ...loggedUser,
            role
        };

        try {
            const saved = await saveCurrentUser(normalizedUser);

            if (!saved) {
                return false;
            }

            setUser(normalizedUser);
            return true;
        } catch (error) {
            if (__DEV__) {
                console.warn("Không thể lưu phiên đăng nhập:", error);
            }
            return false;
        }
    };

    const handleLogout = async () => {
        try {
            await removeCurrentUser();
        } catch (error) {
            if (__DEV__) {
                console.warn("Không thể xóa phiên đăng nhập:", error);
            }
        } finally {
            setUser(null);
        }
    };

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#0068B7" />
                <Text style={styles.loadingText}>
                    Đang kiểm tra tài khoản...
                </Text>
            </View>
        );
    }

    if (!user) {
        return (
            <NavigationContainer>
                <Stack.Navigator
                    screenOptions={{
                        headerShown: false
                    }}
                >
                    <Stack.Screen name="Auth">
                        {(props) => (
                            <AuthNav
                                {...props}
                                onLogin={handleLogin}
                            />
                        )}
                    </Stack.Screen>
                </Stack.Navigator>
            </NavigationContainer>
        );
    }

    const role = normalizeRole(user.role);

    if (role === "student") {
        return (
            <NavigationContainer>
                <StudentNavigator
                    user={user}
                    onLogout={handleLogout}
                />
            </NavigationContainer>
        );
    }

    if (role === "teacher") {
        return (
            <NavigationContainer>
                <TeacherNavigator
                    user={user}
                    onLogout={handleLogout}
                />
            </NavigationContainer>
        );
    }

    if (role === "superadmin") {
        return (
            <NavigationContainer>
                <SuperAdminNavigator
                    user={user}
                    onLogout={handleLogout}
                />
            </NavigationContainer>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false
                }}
            >
                <Stack.Screen name="Auth">
                    {(props) => (
                        <AuthNav
                            {...props}
                            onLogin={handleLogin}
                        />
                    )}
                </Stack.Screen>
            </Stack.Navigator>
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loading: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F3F6FA"
    },
    loadingText: {
        marginTop: 12,
        fontSize: 15,
        color: "#555"
    }
});
