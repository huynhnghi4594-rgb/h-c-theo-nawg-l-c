import React from "react";

import { Alert, TouchableOpacity } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import AccountHeaderActions
    from "../components/AccountHeaderActions";

// ============================================================
// TEACHER SCREENS
// ============================================================

import TeacherHomeScreen
    from "../screens/Teacher/TeacherHomeScreen";

import StudentManagementScreen
    from "../screens/Teacher/StudentManagementScreen";

import ClassManagementScreen
    from "../screens/Teacher/ClassManagementScreen";

import QuestionManagementScreen
    from "../screens/Teacher/QuestionManagementScreen";

import CreateExamScreen
    from "../screens/Teacher/CreateExamScreen";

import TeacherExamListScreen
    from "../screens/Teacher/TeacherExamListScreen";

import AssignmentScreen
    from "../screens/Teacher/AssignmentScreen";

import StudentResultScreen
    from "../screens/Teacher/StudentResultScreen";

import StudentAnswerScreen
    from "../screens/Teacher/StudentAnswerScreen";

import SubjectManagementScreen
    from "../screens/Teacher/SubjectManagementScreen";

import CreateQuestionScreen
    from "../screens/Teacher/CreateQuestionScreen";

import StudentProgressScreen
    from "../screens/Teacher/StudentProgressScreen";

import TestScreen
    from "../screens/Student/TestScreen";


const Stack = createNativeStackNavigator();


// ============================================================
// TEACHER NAVIGATOR
// ============================================================

export default function TeacherNavigator({
    user,
    onLogout
}) {

    return (

        <Stack.Navigator

            initialRouteName="TeacherHome"

            screenOptions={({ navigation, route }) => ({

                headerStyle: {
                    backgroundColor: "#005BAC"
                },

                headerTintColor: "#FFFFFF",

                headerTitleStyle: {
                    fontWeight: "bold"
                },

                headerLeft: route.name === "TeacherHome"
                    ? () => (
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel="Đăng xuất về màn đăng nhập"
                            hitSlop={10}
                            onPress={() =>
                                Alert.alert(
                                    "Đăng xuất",
                                    "Bạn có chắc muốn đăng xuất không?",
                                    [
                                        {
                                            text: "Hủy",
                                            style: "cancel"
                                        },
                                        {
                                            text: "Đăng xuất",
                                            style: "destructive",
                                            onPress: onLogout
                                        }
                                    ]
                                )
                            }
                        >
                            <Ionicons
                                name="arrow-back"
                                size={24}
                                color="#FFFFFF"
                            />
                        </TouchableOpacity>
                    )
                    : undefined,

                headerRight: () => (
                    <AccountHeaderActions
                        navigation={navigation}
                        user={user}
                        onLogout={onLogout}
                    />
                )

            })}

        >

            {/* ==================================================
                TRANG CHỦ GIẢNG VIÊN
            ================================================== */}

            <Stack.Screen
                name="TeacherHome"
                options={{
                    title: "Trang chủ giảng viên"
                }}
            >

                {(props) => (

                    <TeacherHomeScreen
                        {...props}
                        user={user}
                        onLogout={onLogout}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                QUẢN LÝ SINH VIÊN
            ================================================== */}

            <Stack.Screen
                name="StudentManagement"
                options={{
                    title: "Quản lý sinh viên"
                }}
            >

                {(props) => (

                    <StudentManagementScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>

            <Stack.Screen
                name="SubjectManagement"
                options={{
                    title: "Quản lý môn học"
                }}
            >
                {(props) => (
                    <SubjectManagementScreen
                        {...props}
                        user={user}
                    />
                )}
            </Stack.Screen>


            {/* ==================================================
                QUẢN LÝ LỚP
            ================================================== */}

            <Stack.Screen
                name="ClassManagement"
                options={{
                    title: "Quản lý lớp"
                }}
            >

                {(props) => (

                    <ClassManagementScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                QUẢN LÝ CÂU HỎI
            ================================================== */}

            <Stack.Screen
                name="QuestionManagement"
                options={{
                    title: "Quản lý câu hỏi"
                }}
            >

                {(props) => (

                    <QuestionManagementScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                TẠO ĐỀ THI
            ================================================== */}

            <Stack.Screen
                name="CreateExam"
                options={{
                    title: "Tạo đề thi"
                }}
            >

                {(props) => (

                    <CreateExamScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                DANH SÁCH ĐỀ THI
            ================================================== */}

            <Stack.Screen
                name="TeacherExamList"
                options={{
                    title: "Danh sách đề"
                }}
            >

                {(props) => (

                    <TeacherExamListScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                GIAO ĐỀ
            ================================================== */}

            <Stack.Screen
                name="Assignment"
                options={{
                    title: "Giao đề"
                }}
            >

                {(props) => (

                    <AssignmentScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                KẾT QUẢ SINH VIÊN
            ================================================== */}

            <Stack.Screen
                name="StudentResult"
                options={{
                    title: "Kết quả sinh viên"
                }}
            >

                {(props) => (

                    <StudentResultScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                BÀI LÀM SINH VIÊN
            ================================================== */}

            <Stack.Screen
                name="StudentAnswer"
                options={{
                    title: "Bài làm sinh viên"
                }}
            >

                {(props) => (

                    <StudentAnswerScreen
                        {...props}
                        user={user}
                    />

                )}

            </Stack.Screen>


            {/* ==================================================
                TẠO / SỬA CÂU HỎI
            ================================================== */}

            <Stack.Screen
                name="CreateQuestion"
                options={{
                    title: "Câu hỏi"
                }}
            >
                {(props) => (
                    <CreateQuestionScreen
                        {...props}
                        user={user}
                    />
                )}
            </Stack.Screen>


            {/* ==================================================
                TIẾN ĐỘ SINH VIÊN
            ================================================== */}

            <Stack.Screen
                name="StudentProgress"
                options={{
                    title: "Tiến độ sinh viên"
                }}
            >
                {(props) => (
                    <StudentProgressScreen
                        {...props}
                        user={user}
                    />
                )}
            </Stack.Screen>


            {/* ==================================================
                BÀI KIỂM TRA
            ================================================== */}

            <Stack.Screen
                name="Test"
                component={TestScreen}
                options={{
                    title: "Bài kiểm tra"
                }}
            />


        </Stack.Navigator>

    );

}