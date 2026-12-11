import React from "react";

import {
    createNativeStackNavigator
} from "@react-navigation/native-stack";

import AccountHeaderActions
    from "../components/AccountHeaderActions";
import SuperAdminDashboardScreen
    from "../screens/SuperAdmin/SuperAdminDashboardScreen";

import PermissionScreen
    from "../screens/SuperAdmin/PermissionScreen";

import FacultyManagementScreen
    from "../screens/SuperAdmin/FacultyManagementScreen";

import SubjectManagementScreen
    from "../screens/SuperAdmin/SubjectManagementScreen";

import StudentManagementScreen
    from "../screens/SuperAdmin/StudentManagementScreen";

import TeacherManagementScreen
    from "../screens/SuperAdmin/TeacherManagementScreen";


const Stack =
    createNativeStackNavigator();

export default function SuperAdminNavigator({
    user,
    onLogout
}) {

    return (

        <Stack.Navigator

            initialRouteName="SuperAdminDashboard"

            screenOptions={({ navigation }) => ({
                headerStyle: {
                    backgroundColor: "#005BAC"
                },

                headerTintColor: "#FFFFFF",

                headerTitleStyle: {
                    fontWeight: "bold"
                },
                headerRight: () => (
                    <AccountHeaderActions
                        navigation={navigation}
                        user={user}
                        onLogout={onLogout}
                    />
                )
            })}
        >

            {/* DASHBOARD */}

            <Stack.Screen
                name="SuperAdminDashboard"
                options={{
                    title: "Super Admin"
                }}
            >
                {(props) => (
                    <SuperAdminDashboardScreen
                        {...props}
                    />
                )}
            </Stack.Screen>


            {/* PHÂN QUYỀN */}

            <Stack.Screen
                name="Permission"
                component={PermissionScreen}
                options={{
                    title: "Phân quyền"
                }}
            />


            {/* KHOA / NGÀNH */}

            <Stack.Screen
                name="FacultyManagement"
                component={FacultyManagementScreen}
                options={{
                    title: "Quản lý khoa & ngành"
                }}
            />

            <Stack.Screen
                name="SubjectManagement"
                component={SubjectManagementScreen}
                options={{
                    title: "Quản lý môn học"
                }}
            />


            {/* SINH VIÊN */}

            <Stack.Screen
                name="StudentManagement"
                component={StudentManagementScreen}
                options={{
                    title: "Quản lý sinh viên"
                }}
            />


            {/* GIẢNG VIÊN */}

            <Stack.Screen
                name="TeacherManagement"
                component={TeacherManagementScreen}
                options={{
                    title: "Quản lý giảng viên"
                }}
            />

        </Stack.Navigator>
    );
}