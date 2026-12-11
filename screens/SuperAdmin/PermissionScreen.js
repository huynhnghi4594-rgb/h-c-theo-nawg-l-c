import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert
} from "react-native";

import {
    getPermissions,
    savePermissions,
    getDefaultPermissions
} from "../../services/permissionService";
import { USER_ROLE_LABEL } from "../../utils/constants";


const TEACHER_PERMISSIONS = [
    {
        key: "viewDashboard",
        title: "Xem trang chủ",
        description: "Được truy cập trang chủ giảng viên"
    },
    {
        key: "viewStudents",
        title: "Xem sinh viên",
        description: "Được xem danh sách sinh viên"
    },
    {
        key: "manageStudents",
        title: "Quản lý sinh viên",
        description: "Thêm, sửa và quản lý thông tin sinh viên"
    },
    {
        key: "manageStudentCode",
        title: "Quản lý mã sinh viên",
        description: "Quản lý mã sinh viên"
    },
    {
        key: "manageStudentFaculty",
        title: "Quản lý khoa sinh viên",
        description: "Quản lý khoa của sinh viên"
    },
    {
        key: "manageStudentMajor",
        title: "Quản lý ngành sinh viên",
        description: "Quản lý ngành của sinh viên"
    },
    {
        key: "manageStudentClass",
        title: "Quản lý lớp sinh viên",
        description: "Quản lý lớp của sinh viên"
    },
    {
        key: "manageSubjects",
        title: "Môn học & phân công",
        description: "Xem danh mục và phân công môn học cho lớp được phụ trách"
    },
    {
        key: "viewQuestions",
        title: "Xem câu hỏi",
        description: "Được xem ngân hàng câu hỏi"
    },
    {
        key: "createQuestion",
        title: "Tạo câu hỏi",
        description: "Được tạo câu hỏi mới"
    },
    {
        key: "editQuestion",
        title: "Sửa câu hỏi",
        description: "Được chỉnh sửa câu hỏi"
    },
    {
        key: "deleteQuestion",
        title: "Xóa câu hỏi",
        description: "Được xóa câu hỏi"
    },
    {
        key: "viewExams",
        title: "Xem đề thi",
        description: "Được xem danh sách đề thi"
    },
    {
        key: "createExam",
        title: "Tạo đề thi",
        description: "Được tạo đề thi mới"
    },
    {
        key: "editExam",
        title: "Sửa đề thi",
        description: "Được chỉnh sửa đề thi"
    },
    {
        key: "deleteExam",
        title: "Xóa đề thi",
        description: "Được xóa đề thi"
    },
    {
        key: "assignExam",
        title: "Giao đề thi",
        description: "Được giao đề cho sinh viên"
    },
    {
        key: "viewResults",
        title: "Xem kết quả",
        description: "Được xem kết quả thi của sinh viên"
    },
    {
        key: "viewStatistics",
        title: "Xem thống kê",
        description: "Được xem thống kê học tập"
    },

    {
        key: "viewProgress",
        title: "Xem tiến độ",
        description: "Được xem tiến độ học tập"
    }
];


const STUDENT_PERMISSIONS = [
    {
        key: "viewDashboard",
        title: "Xem trang chủ",
        description: "Được truy cập trang chủ sinh viên"
    },
    {
        key: "viewSubjects",
        title: "Xem môn học",
        description: "Được xem danh sách môn học"
    },
    {
        key: "viewExams",
        title: "Xem đề thi",
        description: "Được xem các đề thi được giao"
    },
    {
        key: "enterExamCode",
        title: "Nhập mã đề thi",
        description: "Được nhập mã để tham gia bài thi"
    },
    {
        key: "takeExam",
        title: "Làm bài thi",
        description: "Được thực hiện bài thi"
    },
    {
        key: "viewScore",
        title: "Xem điểm",
        description: "Được xem điểm sau khi làm bài"
    },
    {
        key: "viewResult",
        title: "Xem kết quả",
        description: "Được xem chi tiết kết quả"
    },
    {
        key: "viewLearningPath",
        title: "Xem lộ trình học tập",
        description: "Được xem lộ trình học tập thích ứng"
    },
    {
        key: "viewProgress",
        title: "Xem tiến độ",
        description: "Được xem tiến độ học tập"
    },
    {
        key: "viewProfile",
        title: "Xem hồ sơ",
        description: "Được xem thông tin cá nhân"
    },
    {
        key: "viewStudentCode",
        title: "Xem mã sinh viên",
        description: "Được xem mã sinh viên"
    },
    {
        key: "viewStudentFaculty",
        title: "Xem khoa",
        description: "Được xem khoa"
    },
    {
        key: "viewStudentMajor",
        title: "Xem ngành",
        description: "Được xem ngành"
    },
    {
        key: "viewStudentClass",
        title: "Xem lớp",
        description: "Được xem lớp"
    }
];


export default function PermissionScreen({ navigation }) {

    const [activeRole, setActiveRole] = useState("teacher");

    const [permissions, setPermissions] = useState({
        teacher: {},
        student: {}
    });

    const [saving, setSaving] = useState(false);


    useEffect(() => {
        loadPermissions();
    }, []);


    const loadPermissions = async () => {

        try {

            const data = await getPermissions();

            setPermissions({
                teacher: {
                    ...getDefaultPermissions("teacher"),
                    ...(data.teacher || {})
                },

                student: {
                    ...getDefaultPermissions("student"),
                    ...(data.student || {})
                }
            });

        } catch (error) {

            console.log(
                "LOAD PERMISSIONS ERROR:",
                error
            );

        }
    };


    const permissionList =
        activeRole === "teacher"
            ? TEACHER_PERMISSIONS
            : STUDENT_PERMISSIONS;


    const togglePermission = (key) => {

        setPermissions(prev => ({

            ...prev,

            [activeRole]: {

                ...prev[activeRole],

                [key]: !prev[activeRole]?.[key]

            }

        }));
    };


    const enableAll = () => {

        const newPermissions = {};

        permissionList.forEach(item => {
            newPermissions[item.key] = true;
        });

        setPermissions(prev => ({
            ...prev,
            [activeRole]: {
                ...prev[activeRole],
                ...newPermissions
            }
        }));
    };


    const disableAll = () => {

        const newPermissions = {};

        permissionList.forEach(item => {

            newPermissions[item.key] = false;

        });

        setPermissions(prev => ({
            ...prev,
            [activeRole]: {
                ...prev[activeRole],
                ...newPermissions
            }
        }));
    };


    const handleSave = async () => {

        setSaving(true);

        try {

            const oldPermissions =
                await getPermissions();

            const finalPermissions = {

                ...oldPermissions,

                teacher: permissions.teacher,

                student: permissions.student

            };

            const success =
                await savePermissions(finalPermissions);

            if (success) {

                Alert.alert(
                    "Thành công",
                    `Đã lưu quyền cho ${
                        activeRole === "teacher"
                            ? USER_ROLE_LABEL.teacher
                            : USER_ROLE_LABEL.student
                    }.`
                );

            } else {

                Alert.alert(
                    "Lỗi",
                    "Không thể lưu quyền."
                );

            }

        } catch (error) {

            console.log(
                "SAVE PERMISSIONS ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Có lỗi xảy ra khi lưu quyền."
            );

        } finally {

            setSaving(false);

        }
    };


    return (
        <View style={styles.container}>

            {/* ROLE TAB */}

            <View style={styles.roleContainer}>

                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        activeRole === "teacher" &&
                            styles.roleButtonActive
                    ]}
                    onPress={() =>
                        setActiveRole("teacher")
                    }
                >
                    <Text
                        style={[
                            styles.roleText,
                            activeRole === "teacher" &&
                                styles.roleTextActive
                        ]}
                    >
                        👨‍🏫 {USER_ROLE_LABEL.teacher}
                    </Text>
                </TouchableOpacity>


                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        activeRole === "student" &&
                            styles.roleButtonActive
                    ]}
                    onPress={() =>
                        setActiveRole("student")
                    }
                >
                    <Text
                        style={[
                            styles.roleText,
                            activeRole === "student" &&
                                styles.roleTextActive
                        ]}
                    >
                        👨‍🎓 {USER_ROLE_LABEL.student}
                    </Text>
                </TouchableOpacity>

            </View>


            {/* HEADER */}

            <View style={styles.permissionHeader}>

                <View>

                    <Text style={styles.title}>
                        Phân quyền
                    </Text>

                    <Text style={styles.subtitle}>
                        Cấu hình quyền cho {
                            activeRole === "teacher"
                                ? USER_ROLE_LABEL.teacher
                                : USER_ROLE_LABEL.student
                        }
                    </Text>

                </View>

            </View>


            {/* BUTTONS */}

            <View style={styles.actionRow}>

                <TouchableOpacity
                    style={styles.enableButton}
                    onPress={enableAll}
                >
                    <Text style={styles.enableText}>
                        Bật tất cả
                    </Text>
                </TouchableOpacity>


                <TouchableOpacity
                    style={styles.disableButton}
                    onPress={disableAll}
                >
                    <Text style={styles.disableText}>
                        Tắt tất cả
                    </Text>
                </TouchableOpacity>

            </View>


            {/* LIST */}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.list}
            >

                {permissionList.map((permission) => {

                    const enabled =
                        Boolean(
                            permissions[
                                activeRole
                            ]?.[permission.key]
                        );

                    return (
                        <View
                            key={permission.key}
                            style={styles.permissionCard}
                        >

                            <View style={styles.permissionInfo}>

                                <Text style={styles.permissionTitle}>
                                    {permission.title}
                                </Text>

                                <Text style={styles.permissionDescription}>
                                    {permission.description}
                                </Text>

                            </View>

                            <Switch
                                value={enabled}
                                onValueChange={() =>
                                    togglePermission(
                                        permission.key
                                    )
                                }
                            />

                        </View>
                    );

                })}


                {/* SAVE */}

                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    disabled={saving}
                >

                    <Text style={styles.saveText}>
                        {saving
                            ? "Đang lưu..."
                            : "💾 Lưu thay đổi"}
                    </Text>

                </TouchableOpacity>

            </ScrollView>

        </View>
    );
}


const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F3F6FA"
    },

    roleContainer: {
        flexDirection: "row",
        backgroundColor: "#FFFFFF",
        padding: 10,
        gap: 10
    },

    roleButton: {
        flex: 1,
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center"
    },

    roleButtonActive: {
        backgroundColor: "#005BAC"
    },

    roleText: {
        color: "#667085",
        fontWeight: "bold",
        fontSize: 14
    },

    roleTextActive: {
        color: "#FFFFFF"
    },

    permissionHeader: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 18,
        paddingBottom: 15
    },

    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#172B4D"
    },

    subtitle: {
        fontSize: 13,
        color: "#667085",
        marginTop: 4
    },

    actionRow: {
        flexDirection: "row",
        padding: 15,
        gap: 10
    },

    enableButton: {
        flex: 1,
        backgroundColor: "#E8F7EE",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center"
    },

    enableText: {
        color: "#067647",
        fontWeight: "bold"
    },

    disableButton: {
        flex: 1,
        backgroundColor: "#FDECEC",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center"
    },

    disableText: {
        color: "#D92D20",
        fontWeight: "bold"
    },

    list: {
        padding: 15,
        paddingTop: 0,
        paddingBottom: 40
    },

    permissionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        elevation: 1
    },

    permissionInfo: {
        flex: 1,
        paddingRight: 10
    },

    permissionTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#172B4D"
    },

    permissionDescription: {
        fontSize: 12,
        color: "#667085",
        marginTop: 4,
        lineHeight: 17
    },

    saveButton: {
        backgroundColor: "#005BAC",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8
    },

    saveText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    }

});