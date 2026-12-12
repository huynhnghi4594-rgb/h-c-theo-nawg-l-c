import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AccountHeaderActions from "../components/AccountHeaderActions";
import StudentHomeScreen from "../screens/Student/StudentHomeScreen";
import ExamListScreen from "../screens/Student/ExamListScreen";
import EnterExamCodeScreen from "../screens/Student/EnterExamCodeScreen";
import ExamScreen from "../screens/Student/ExamScreen";
import ResultScreen from "../screens/Student/ResultScreen";
import LearningPathScreen from "../screens/Student/LearningPathScreen";
import LearningScreen from "../screens/Student/LearningScreen";
import ProgressScreen from "../screens/Student/ProgressScreen";
import ProfileScreen from "../screens/Student/ProfileScreen";
import StudentSubjectScreen from "../screens/Student/StudentSubjectScreen";
import TestScreen from "../screens/Student/TestScreen";

const Stack = createNativeStackNavigator();

export default function StudentNavigator({ user, onLogout }) {
    return (
        <Stack.Navigator
            initialRouteName="StudentHome"
            screenOptions={({ navigation }) => ({
                headerStyle: {
                    backgroundColor: "#1976D2",
                },
                headerTintColor: "#FFFFFF",
                headerTitleStyle: {
                    fontWeight: "700",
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
            <Stack.Screen
                name="StudentHome"
                options={{ title: "Trang chủ" }}
            >
                {(props) => (
                    <StudentHomeScreen
                        {...props}
                        user={user}
                        onLogout={onLogout}
                    />
                )}
            </Stack.Screen>

            <Stack.Screen
                name="ExamList"
                component={ExamListScreen}
                options={{ title: "Đề thi" }}
            />

            <Stack.Screen
                name="EnterExamCode"
                component={EnterExamCodeScreen}
                options={{ title: "Nhập mã đề" }}
            />

            <Stack.Screen
                name="Exam"
                component={ExamScreen}
                options={{ title: "Làm bài" }}
            />

            <Stack.Screen
                name="Test"
                component={TestScreen}
                options={{ title: "Làm bài kiểm tra" }}
            />

            <Stack.Screen
                name="Subjects"
                options={{ title: "Môn học" }}
            >
                {(props) => (
                    <StudentSubjectScreen
                        {...props}
                        user={user}
                    />
                )}
            </Stack.Screen>

            <Stack.Screen
                name="Result"
                component={ResultScreen}
                options={{ title: "Kết quả" }}
            />

            <Stack.Screen
                name="LearningPath"
                component={LearningPathScreen}
                options={{ title: "Lộ trình học tập" }}
            />

            <Stack.Screen
                name="Learning"
                component={LearningScreen}
                options={{ title: "Nội dung bài học" }}
            />

            <Stack.Screen
                name="Progress"
                component={ProgressScreen}
                options={{ title: "Tiến độ học tập" }}
            />

            <Stack.Screen
                name="Profile"
                options={{ title: "Thông tin cá nhân" }}
            >
                {(props) => (
                    <ProfileScreen
                        {...props}
                        user={user}
                        onLogout={onLogout}
                    />
                )}
            </Stack.Screen>
        </Stack.Navigator>
    );
}