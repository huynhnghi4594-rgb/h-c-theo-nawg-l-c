import React from "react";
import { NavigationContainer } from "@react-navigation/native";

import AuthNav from "./AuthNav";
import StudentNavigator from "./StudentNavigator";
import TeacherNavigator from "./TeacherNavigator";
import SuperAdminNavigator from "./SuperAdminNavigator";

export default function RootNavigator({
    user,
    onLogin,
    onLogout
}) {
    if (!user) {
        return (
            <NavigationContainer>
                <AuthNav onLogin={onLogin} />
            </NavigationContainer>
        );
    }

    const role = String(user.role || "")
        .trim()
        .toLowerCase();

    if (role === "student") {
        return (
            <NavigationContainer>
                <StudentNavigator
                    user={user}
                    onLogout={onLogout}
                />
            </NavigationContainer>
        );
    }

    if (role === "teacher") {
        return (
            <NavigationContainer>
                <TeacherNavigator
                    user={user}
                    onLogout={onLogout}
                />
            </NavigationContainer>
        );
    }

    if (role === "superadmin") {
        return (
            <NavigationContainer>
                <SuperAdminNavigator
                    user={user}
                    onLogout={onLogout}
                />
            </NavigationContainer>
        );
    }

    return (
        <NavigationContainer>
            <AuthNav onLogin={onLogin} />
        </NavigationContainer>
    );
}