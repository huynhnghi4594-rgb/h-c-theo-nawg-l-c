import React, { useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { USER_ROLE_LABEL } from "../utils/constants";

const menuItemsByRole = {
    student: [
        { title: "Trang chủ", screen: "StudentHome", icon: "home-outline" },
        { title: "Đề thi", screen: "ExamList", icon: "document-text-outline" },
        { title: "Nhập mã đề", screen: "EnterExamCode", icon: "keypad-outline" },
        { title: "Môn học", screen: "Subjects", icon: "book-outline" },
        { title: "Lộ trình học tập", screen: "LearningPath", icon: "git-branch-outline" },
        { title: "Tiến độ học tập", screen: "Progress", icon: "trending-up-outline" },
        { title: "Thông tin cá nhân", screen: "Profile", icon: "person-outline" }
    ],
    teacher: [
        { title: "Trang chủ", screen: "TeacherHome", icon: "home-outline" },
        { title: "Quản lý sinh viên", screen: "StudentManagement", icon: "people-outline" },
        { title: "Quản lý lớp", screen: "ClassManagement", icon: "school-outline" },
        { title: "Quản lý câu hỏi", screen: "QuestionManagement", icon: "help-circle-outline" },
        { title: "Tạo đề thi", screen: "CreateExam", icon: "create-outline" },
        { title: "Danh sách đề", screen: "TeacherExamList", icon: "document-text-outline" },
        { title: "Giao đề", screen: "Assignment", icon: "send-outline" },
        { title: "Kết quả sinh viên", screen: "StudentResult", icon: "stats-chart-outline" }
    ],
    superadmin: [
        { title: "Trang quản trị", screen: "SuperAdminDashboard", icon: "home-outline" },
        { title: "Phân quyền", screen: "Permission", icon: "shield-checkmark-outline" },
        { title: "Quản lý khoa & ngành", screen: "FacultyManagement", icon: "business-outline" },
        { title: "Quản lý sinh viên", screen: "StudentManagement", icon: "people-outline" },
        { title: "Quản lý giảng viên", screen: "TeacherManagement", icon: "school-outline" }
    ]
};

export default function AccountHeaderActions({
    navigation,
    user,
    onLogout
}) {
    const [activePanel, setActivePanel] = useState(null);
    const [confirmingLogout, setConfirmingLogout] = useState(false);

    const role = String(user?.role || "").trim().toLowerCase();
    const displayName =
        user?.fullName ||
        user?.fullname ||
        user?.name ||
        user?.username ||
        "Người dùng";
    const initials = displayName
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map(part => part.charAt(0))
        .join("")
        .toUpperCase();
    const accountCode =
        user?.code ||
        user?.studentCode ||
        user?.teacherCode ||
        user?.username;
    const details = [
        { label: "Mã tài khoản", value: accountCode },
        { label: "Email", value: user?.email },
        { label: "Khoa", value: user?.facultyName || user?.faculty },
        { label: "Ngành", value: user?.majorName || user?.major },
        { label: "Lớp", value: user?.className }
    ].filter(item => item.value);
    const menuItems = menuItemsByRole[role] || [];

    const requestLogout = () => {
        setActivePanel(null);
        setConfirmingLogout(true);
    };

    return (
        <>
            <View style={styles.actions}>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Mở menu"
                    style={styles.menuButton}
                    onPress={() => setActivePanel("menu")}
                >
                    <Ionicons name="menu" size={27} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Thông tin tài khoản"
                    style={styles.avatarButton}
                    onPress={() => setActivePanel("account")}
                >
                    <Text style={styles.avatarText}>{initials}</Text>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="fade"
                transparent
                visible={activePanel !== null}
                onRequestClose={() => setActivePanel(null)}
            >
                <View style={styles.modalContainer}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Đóng"
                        style={styles.backdrop}
                        onPress={() => setActivePanel(null)}
                    />
                    {activePanel === "menu" ? (
                        <View style={styles.panel}>
                            <Text style={styles.panelTitle}>Menu</Text>
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                style={styles.menuList}
                            >
                                {menuItems.map(item => (
                                    <TouchableOpacity
                                        key={item.screen}
                                        accessibilityRole="button"
                                        style={styles.menuItem}
                                        onPress={() => {
                                            setActivePanel(null);
                                            navigation.navigate(item.screen);
                                        }}
                                    >
                                        <Ionicons
                                            name={item.icon}
                                            size={20}
                                            color="#005BAC"
                                        />
                                        <Text style={styles.menuItemText}>
                                            {item.title}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    ) : (
                        <View style={styles.panel}>
                            <View style={styles.accountHeader}>
                                <View style={styles.accountIdentity}>
                                    <View style={styles.largeAvatar}>
                                        <Text style={styles.largeAvatarText}>
                                            {initials}
                                        </Text>
                                    </View>
                                    <View style={styles.accountNameBlock}>
                                        <Text style={styles.accountName}>
                                            {displayName}
                                        </Text>
                                        <Text style={styles.accountRole}>
                                            {USER_ROLE_LABEL[role] || "Tài khoản"}
                                        </Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel="Đóng thông tin tài khoản"
                                    onPress={() => setActivePanel(null)}
                                >
                                    <Ionicons
                                        name="close"
                                        size={22}
                                        color="#667085"
                                    />
                                </TouchableOpacity>
                            </View>

                            {details.map(item => (
                                <View key={item.label} style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>
                                        {item.label}
                                    </Text>
                                    <Text style={styles.detailValue}>
                                        {item.value}
                                    </Text>
                                </View>
                            ))}

                            <View style={styles.divider} />

                            <TouchableOpacity
                                accessibilityRole="button"
                                style={styles.logoutButton}
                                onPress={requestLogout}
                            >
                                <Ionicons
                                    name="log-out-outline"
                                    size={20}
                                    color="#D92D20"
                                />
                                <Text style={styles.logoutText}>Đăng xuất</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </Modal>

            <Modal
                animationType="fade"
                transparent
                visible={confirmingLogout}
                onRequestClose={() => setConfirmingLogout(false)}
            >
                <View style={styles.confirmationOverlay}>
                    <View style={styles.confirmationPanel}>
                        <Text style={styles.confirmationTitle}>Đăng xuất</Text>
                        <Text style={styles.confirmationMessage}>
                            Bạn có chắc muốn đăng xuất?
                        </Text>
                        <View style={styles.confirmationActions}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                style={styles.cancelButton}
                                onPress={() => setConfirmingLogout(false)}
                            >
                                <Text style={styles.cancelText}>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                style={styles.confirmLogoutButton}
                                onPress={() => {
                                    setConfirmingLogout(false);
                                    onLogout();
                                }}
                            >
                                <Text style={styles.confirmLogoutText}>
                                    Đăng xuất
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    actions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginRight: 8
    },
    menuButton: {
        padding: 6
    },
    avatarButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF"
    },
    avatarText: {
        color: "#005BAC",
        fontSize: 13,
        fontWeight: "700"
    },
    modalContainer: {
        flex: 1,
        alignItems: "flex-end",
        paddingTop: 58,
        paddingHorizontal: 12
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0, 0, 0, 0.35)"
    },
    panel: {
        width: 310,
        maxWidth: "92%",
        maxHeight: "82%",
        paddingVertical: 8,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        elevation: 8,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8
    },
    panelTitle: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        color: "#172B4D",
        fontSize: 16,
        fontWeight: "700"
    },
    menuList: {
        flexGrow: 0
    },
    menuItem: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16
    },
    menuItemText: {
        color: "#344054",
        fontSize: 15
    },
    accountHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12
    },
    accountIdentity: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1
    },
    largeAvatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#EAF3FF"
    },
    largeAvatarText: {
        color: "#005BAC",
        fontSize: 16,
        fontWeight: "700"
    },
    accountNameBlock: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8
    },
    accountName: {
        color: "#172B4D",
        fontSize: 16,
        fontWeight: "700"
    },
    accountRole: {
        marginTop: 3,
        color: "#667085",
        fontSize: 13
    },
    detailRow: {
        paddingHorizontal: 16,
        paddingVertical: 9
    },
    detailLabel: {
        color: "#667085",
        fontSize: 12
    },
    detailValue: {
        marginTop: 3,
        color: "#344054",
        fontSize: 14
    },
    divider: {
        height: 1,
        marginVertical: 6,
        backgroundColor: "#EAECF0"
    },
    logoutButton: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 16
    },
    logoutText: {
        color: "#D92D20",
        fontSize: 15,
        fontWeight: "600"
    },
    confirmationOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        backgroundColor: "rgba(0, 0, 0, 0.4)"
    },
    confirmationPanel: {
        width: "100%",
        maxWidth: 360,
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        elevation: 8
    },
    confirmationTitle: {
        color: "#172B4D",
        fontSize: 18,
        fontWeight: "700"
    },
    confirmationMessage: {
        marginTop: 10,
        color: "#667085",
        fontSize: 15
    },
    confirmationActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 22
    },
    cancelButton: {
        paddingVertical: 10,
        paddingHorizontal: 14
    },
    cancelText: {
        color: "#344054",
        fontWeight: "600"
    },
    confirmLogoutButton: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: "#D92D20",
        borderRadius: 8
    },
    confirmLogoutText: {
        color: "#FFFFFF",
        fontWeight: "600"
    }
});
