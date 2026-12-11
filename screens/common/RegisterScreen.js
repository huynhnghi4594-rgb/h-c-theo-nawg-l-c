import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Platform
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { addUser } from "../../services/storageService";
import { USER_ROLE_LABEL } from "../../utils/constants";

import {
    getFaculties,
    getMajorsByFaculty
} from "../../services/facultyService";
import {
    getClasses
} from "../../services/classService";


// ============================================================
// ĐĂNG KÝ TÀI KHOẢN
// ============================================================

export default function RegisterScreen({ navigation }) {

    // ========================================================
    // THÔNG TIN CƠ BẢN
    // ========================================================

    const [fullName, setFullName] = useState("");

    // Dùng CODE làm tài khoản đăng nhập
    const [code, setCode] = useState("");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    // student / teacher
    const [role, setRole] = useState("student");

    const [loading, setLoading] = useState(false);
    const [loadingClasses, setLoadingClasses] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const showFeedback = useCallback((title, message) => {
        if (Platform.OS === "web") {
            setFeedback({ title, message });
            return;
        }

        Alert.alert(title, message);
    }, []);


    // ========================================================
    // KHOA / NGÀNH / LỚP
    // ========================================================

    const [faculties, setFaculties] = useState([]);
    const [majors, setMajors] = useState([]);
    const [classes, setClasses] = useState([]);

    const [selectedFacultyId, setSelectedFacultyId] =
        useState("");

    const [selectedMajorId, setSelectedMajorId] =
        useState("");

    const [selectedClassId, setSelectedClassId] =
        useState("");

    const [showFacultyOptions, setShowFacultyOptions] =
        useState(false);

    const [showMajorOptions, setShowMajorOptions] =
        useState(false);

    const [showClassOptions, setShowClassOptions] =
        useState(false);


    // ========================================================
    // TẢI DANH SÁCH KHOA
    // ========================================================

    useEffect(() => {

        loadFaculties();

    }, []);


    const loadFaculties = async () => {

        try {

            const data = await getFaculties();

            setFaculties(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD FACULTIES ERROR:",
                error
            );

            setFaculties([]);

        }

    };


    // ========================================================
    // CHỌN KHOA
    // ========================================================

    const handleSelectFaculty = async (faculty) => {

        setSelectedFacultyId(faculty.id);
        setShowFacultyOptions(false);
        setShowMajorOptions(false);
        setShowClassOptions(false);

        // Khi đổi khoa phải reset ngành + lớp
        setSelectedMajorId("");
        setSelectedClassId("");
        setLoadingClasses(false);

        setClasses([]);

        try {

            const data =
                await getMajorsByFaculty(
                    faculty.id
                );

            setMajors(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD MAJORS ERROR:",
                error
            );

            setMajors([]);

        }

    };


    // ========================================================
    // CHỌN NGÀNH
    // ========================================================

    const handleSelectMajor = (major) => {

        setSelectedMajorId(major.id);
        setShowMajorOptions(false);
        setShowClassOptions(false);
        setSelectedClassId("");
        setClasses([]);

    };


    // ========================================================
    // ĐỔI VAI TRÒ
    // ========================================================

    const handleChangeRole = (newRole) => {

        setRole(newRole);

        /*
         * Giảng viên không có
         * Khoa / Ngành / Lớp cố định
         */

        if (newRole === "teacher") {

            setSelectedFacultyId("");
            setSelectedMajorId("");
            setSelectedClassId("");
            setLoadingClasses(false);
            setShowFacultyOptions(false);
            setShowMajorOptions(false);
            setShowClassOptions(false);

            setMajors([]);
            setClasses([]);

        }

    };


    // ========================================================
    // LẤY KHOA ĐÃ CHỌN
    // ========================================================

    const selectedFaculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(selectedFacultyId)
        );


    // ========================================================
    // LẤY NGÀNH ĐÃ CHỌN
    // ========================================================

    const selectedMajor =
        majors.find(
            item =>
                String(item.id) ===
                String(selectedMajorId)
        );

    const selectedMajorName = selectedMajor?.name || "";
    const selectedFacultyName = selectedFaculty?.name || "";


    // ========================================================
    // LẤY LỚP ĐÃ CHỌN
    // ========================================================

    const selectedClass =
        classes.find(
            item =>
                String(item.id) ===
                String(selectedClassId)
        );

    useFocusEffect(
        useCallback(() => {
            if (!selectedMajorId) {
                return undefined;
            }

            let isActive = true;
            setLoadingClasses(true);

            const loadClasses = async () => {
                try {
                    const data = await getClasses();
                    const normalizeText = value =>
                        String(value || "").trim().toLowerCase();

                    const majorClasses = data.filter(item => {
                        const matchesMajor =
                            String(item.majorId || "") ===
                                String(selectedMajorId) ||
                            normalizeText(item.major) ===
                                normalizeText(selectedMajorName);

                        const hasFaculty = Boolean(
                            item.facultyId || item.faculty
                        );
                        const matchesFaculty =
                            String(item.facultyId || "") ===
                                String(selectedFacultyId) ||
                            normalizeText(item.faculty) ===
                                normalizeText(selectedFacultyName);

                        return matchesMajor &&
                            (!hasFaculty || matchesFaculty);
                    });

                    if (isActive) {
                        setClasses(majorClasses);
                    }
                } catch (error) {
                    console.log("LOAD CLASSES ERROR:", error);
                    if (isActive) {
                        setClasses([]);
                        showFeedback("Lỗi", "Không thể tải danh sách lớp.");
                    }
                } finally {
                    if (isActive) {
                        setLoadingClasses(false);
                    }
                }
            };

            loadClasses();

            return () => {
                isActive = false;
            };
        }, [
            selectedMajorId,
            selectedMajorName,
            selectedFacultyId,
            selectedFacultyName,
            showFeedback
        ])
    );


    // ========================================================
    // ĐĂNG KÝ
    // ========================================================

    const handleRegister = async () => {
        setFeedback(null);

        // ----------------------------------------------------
        // HỌ TÊN
        // ----------------------------------------------------

        if (!fullName.trim()) {

            showFeedback(
                "Thông báo",
                "Vui lòng nhập họ và tên."
            );

            return;

        }


        // ----------------------------------------------------
        // MÃ SINH VIÊN / MÃ GIẢNG VIÊN
        // ----------------------------------------------------

        if (!code.trim()) {

            showFeedback(
                "Thông báo",
                role === "student"
                    ? "Vui lòng nhập mã sinh viên."
                    : "Vui lòng nhập mã giảng viên."
            );

            return;

        }


        // ----------------------------------------------------
        // MẬT KHẨU
        // ----------------------------------------------------

        if (!password) {

            showFeedback(
                "Thông báo",
                "Vui lòng nhập mật khẩu."
            );

            return;

        }


        if (password.length < 6) {

            showFeedback(
                "Thông báo",
                "Mật khẩu phải có ít nhất 6 ký tự."
            );

            return;

        }


        // ----------------------------------------------------
        // XÁC NHẬN MẬT KHẨU
        // ----------------------------------------------------

        if (password !== confirmPassword) {

            showFeedback(
                "Thông báo",
                "Mật khẩu xác nhận không khớp."
            );

            return;

        }


        // ====================================================
        // SINH VIÊN BẮT BUỘC CÓ
        // KHOA + NGÀNH + LỚP
        // ====================================================

        if (role === "student") {

            if (!selectedFacultyId) {

                showFeedback(
                    "Thông báo",
                    "Vui lòng chọn Khoa."
                );

                return;

            }


            if (!selectedMajorId) {

                showFeedback(
                    "Thông báo",
                    "Vui lòng chọn Ngành."
                );

                return;

            }


            if (!selectedClassId) {

                showFeedback(
                    "Thông báo",
                    "Vui lòng chọn Lớp."
                );

                return;

            }

        }


        // ====================================================
        // TẠO USER
        // ====================================================

        let registrationComplete = false;

        try {

            setLoading(true);


            const accountCode =
                code.trim().toUpperCase();


            const newUser = {

                id:
                    Date.now().toString(),

                /*
                 * KHÔNG CÒN username
                 *
                 * code chính là tài khoản đăng nhập
                 */

                code: accountCode,

                password:
                    password,

                fullName:
                    fullName.trim(),

                role:
                    role,

                status:
                    "active",

                createdAt:
                    new Date().toISOString()

            };


            // =================================================
            // SINH VIÊN
            // =================================================

            if (role === "student") {

                newUser.studentCode =
                    accountCode;

                // Khoa
                newUser.facultyId =
                    selectedFacultyId;

                newUser.faculty =
                    selectedFaculty?.name || "";


                // Ngành
                newUser.majorId =
                    selectedMajorId;

                newUser.major =
                    selectedMajor?.name || "";


                // Lớp
                newUser.classId =
                    selectedClassId;

                newUser.className =
                    selectedClass?.name ||
                    selectedClass?.className ||
                    "";


                /*
                 * Sinh viên đăng ký xong
                 * phải chờ xác nhận.
                 */

                newUser.confirmationStatus =
                    "pending";

            }


            // =================================================
            // GIẢNG VIÊN
            // =================================================

            if (role === "teacher") {

                newUser.teacherCode =
                    accountCode;

                /*
                 * Không lưu:
                 *
                 * facultyId
                 * faculty
                 * majorId
                 * major
                 * classId
                 * className
                 *
                 * vì giảng viên có thể:
                 *
                 * - dạy nhiều môn
                 * - dạy nhiều lớp
                 */

            }


            // =================================================
            // LƯU TÀI KHOẢN
            // =================================================

            const result =
                await addUser(
                    newUser
                );


            // -------------------------------------------------
            // KIỂM TRA KẾT QUẢ
            // -------------------------------------------------

            if (!result?.success) {

                showFeedback(
                    "Đăng ký thất bại",
                    result?.message ||
                    "Không thể tạo tài khoản."
                );

                return;

            }


            registrationComplete = true;
            navigation.goBack();
            return;


        } catch (error) {

            console.log(
                "REGISTER ERROR:",
                error
            );

            showFeedback(
                "Lỗi",
                "Có lỗi xảy ra khi đăng ký."
            );

        } finally {

            if (!registrationComplete) {
                setLoading(false);
            }

        }

    };


    // ========================================================
    // RENDER
    // ========================================================

    return (

        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >

            {/* ==================================================
                HEADER
            ================================================== */}

            <View style={styles.header}>

                <Ionicons
                    name="person-add-outline"
                    size={42}
                    color="#0068B7"
                />

                <Text style={styles.title}>
                    Tạo tài khoản
                </Text>

                <Text style={styles.subtitle}>
                    Đăng ký tài khoản hệ thống
                </Text>

            </View>

            {feedback && (
                <View
                    style={[
                        styles.feedback,
                        styles.feedbackError
                    ]}
                    accessibilityRole="alert"
                >
                    <Text style={styles.feedbackTitle}>
                        {feedback.title}
                    </Text>
                    <Text style={styles.feedbackMessage}>
                        {feedback.message}
                    </Text>
                    <TouchableOpacity
                        style={styles.feedbackAction}
                        onPress={() => setFeedback(null)}
                    >
                        <Text style={styles.feedbackActionText}>
                            OK
                        </Text>
                    </TouchableOpacity>
                </View>
            )}


            {/* ==================================================
                HỌ VÀ TÊN
            ================================================== */}

            <Text style={styles.label}>
                Họ và tên
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Nhập họ và tên"
                placeholderTextColor="#999"
                value={fullName}
                onChangeText={setFullName}
            />


            {/* ==================================================
                MÃ TÀI KHOẢN
            ================================================== */}

            <Text style={styles.label}>

                {role === "student"
                    ? "Mã sinh viên"
                    : "Mã giảng viên"}

            </Text>

            <TextInput
                style={styles.input}
                placeholder={
                    role === "student"
                        ? "Ví dụ: SV001"
                        : "Ví dụ: GV001"
                }
                placeholderTextColor="#999"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
            />


            {/* ==================================================
                VAI TRÒ
            ================================================== */}

            <Text style={styles.label}>
                Vai trò
            </Text>

            <View style={styles.roleRow}>

                {/* SINH VIÊN */}

                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        role === "student" &&
                        styles.roleButtonActive
                    ]}
                    onPress={() =>
                        handleChangeRole("student")
                    }
                >

                    <Ionicons
                        name="school-outline"
                        size={22}
                        color={
                            role === "student"
                                ? "#FFFFFF"
                                : "#0068B7"
                        }
                    />

                    <Text
                        style={[
                            styles.roleText,
                            role === "student" &&
                            styles.roleTextActive
                        ]}
                    >
                        {USER_ROLE_LABEL.student}
                    </Text>

                </TouchableOpacity>


                {/* GIẢNG VIÊN */}

                <TouchableOpacity
                    style={[
                        styles.roleButton,
                        role === "teacher" &&
                        styles.roleButtonActive
                    ]}
                    onPress={() =>
                        handleChangeRole("teacher")
                    }
                >

                    <Ionicons
                        name="person-outline"
                        size={22}
                        color={
                            role === "teacher"
                                ? "#FFFFFF"
                                : "#0068B7"
                        }
                    />

                    <Text
                        style={[
                            styles.roleText,
                            role === "teacher" &&
                            styles.roleTextActive
                        ]}
                    >
                        {USER_ROLE_LABEL.teacher}
                    </Text>

                </TouchableOpacity>

            </View>


            {/* ==================================================
                PHẦN SINH VIÊN
            ================================================== */}

            {role === "student" && (

                <View>

                    {/* ==========================================
                        KHOA
                    ========================================== */}

                    <Text style={styles.label}>
                        Khoa
                    </Text>

                    {faculties.length === 0 ? (

                        <Text style={styles.noData}>
                            Chưa có dữ liệu khoa.
                        </Text>

                    ) : (

                        <>
                            <TouchableOpacity
                                style={styles.dropdownButton}
                                onPress={() =>
                                    setShowFacultyOptions(value => !value)
                                }
                                accessibilityRole="button"
                                accessibilityLabel={
                                    showFacultyOptions
                                        ? "Ẩn danh sách khoa"
                                        : "Mở danh sách khoa"
                                }
                                accessibilityState={{
                                    expanded: showFacultyOptions
                                }}
                            >
                                <Text
                                    style={[
                                        styles.dropdownText,
                                        !selectedFaculty &&
                                        styles.dropdownPlaceholder
                                    ]}
                                    numberOfLines={1}
                                >
                                    {selectedFaculty?.name || "Chọn khoa"}
                                </Text>
                                <Ionicons
                                    name={
                                        showFacultyOptions
                                            ? "chevron-up"
                                            : "chevron-down"
                                    }
                                    size={20}
                                    color="#667085"
                                />
                            </TouchableOpacity>

                            {showFacultyOptions && (
                                <View style={styles.dropdownOptions}>
                                    <ScrollView
                                        nestedScrollEnabled
                                        keyboardShouldPersistTaps="handled"
                                        style={styles.dropdownScroll}
                                        showsVerticalScrollIndicator
                                    >
                                        {faculties.map(faculty => (
                                            <TouchableOpacity
                                                key={String(faculty.id)}
                                                style={[
                                                    styles.optionButton,
                                                    styles.dropdownOptionButton,
                                                    String(selectedFacultyId) ===
                                                        String(faculty.id) &&
                                                    styles.optionButtonActive
                                                ]}
                                                onPress={() =>
                                                    handleSelectFaculty(faculty)
                                                }
                                            >
                                                <Text
                                                    style={[
                                                        styles.optionText,
                                                        String(selectedFacultyId) ===
                                                            String(faculty.id) &&
                                                        styles.optionTextActive
                                                    ]}
                                                >
                                                    {faculty.name}
                                                </Text>
                                                {String(selectedFacultyId) ===
                                                    String(faculty.id) && (
                                                    <Ionicons
                                                        name="checkmark-circle"
                                                        size={21}
                                                        color="#0068B7"
                                                    />
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </>

                    )}


                    {/* ==========================================
                        NGÀNH
                    ========================================== */}

                    {selectedFacultyId !== "" && (

                        <View>

                            <Text style={styles.label}>
                                Ngành
                            </Text>


                            {majors.length === 0 ? (

                                <Text style={styles.noData}>
                                    Khoa này chưa có ngành.
                                </Text>

                            ) : (

                                <>
                                    <TouchableOpacity
                                        style={styles.dropdownButton}
                                        onPress={() =>
                                            setShowMajorOptions(value => !value)
                                        }
                                        accessibilityRole="button"
                                        accessibilityLabel={
                                            showMajorOptions
                                                ? "Ẩn danh sách ngành"
                                                : "Mở danh sách ngành"
                                        }
                                        accessibilityState={{
                                            expanded: showMajorOptions
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.dropdownText,
                                                !selectedMajor &&
                                                styles.dropdownPlaceholder
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {selectedMajor?.name || "Chọn ngành"}
                                        </Text>
                                        <Ionicons
                                            name={
                                                showMajorOptions
                                                    ? "chevron-up"
                                                    : "chevron-down"
                                            }
                                            size={20}
                                            color="#667085"
                                        />
                                    </TouchableOpacity>

                                    {showMajorOptions && (
                                        <View style={styles.dropdownOptions}>
                                            <ScrollView
                                                nestedScrollEnabled
                                                keyboardShouldPersistTaps="handled"
                                                style={styles.dropdownScroll}
                                                showsVerticalScrollIndicator
                                            >
                                                {majors.map(major => (
                                                    <TouchableOpacity
                                                        key={String(major.id)}
                                                        style={[
                                                            styles.optionButton,
                                                            styles.dropdownOptionButton,
                                                            String(selectedMajorId) ===
                                                                String(major.id) &&
                                                            styles.optionButtonActive
                                                        ]}
                                                        onPress={() =>
                                                            handleSelectMajor(major)
                                                        }
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.optionText,
                                                                String(selectedMajorId) ===
                                                                    String(major.id) &&
                                                                styles.optionTextActive
                                                            ]}
                                                        >
                                                            {major.name}
                                                        </Text>
                                                        {String(selectedMajorId) ===
                                                            String(major.id) && (
                                                            <Ionicons
                                                                name="checkmark-circle"
                                                                size={21}
                                                                color="#0068B7"
                                                            />
                                                        )}
                                                    </TouchableOpacity>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    )}
                                </>

                            )}

                        </View>

                    )}


                    {/* ==========================================
                        LỚP
                    ========================================== */}

                    {selectedMajorId !== "" && (

                        <View>

                            <Text style={styles.label}>
                                Lớp
                            </Text>


                            {loadingClasses ? (

                                <Text style={styles.noData}>
                                    Đang tải danh sách lớp...
                                </Text>

                            ) : classes.length === 0 ? (

                                <Text style={styles.noData}>
                                    Ngành này chưa có lớp.
                                </Text>

                            ) : (

                                <>
                                    <TouchableOpacity
                                        style={styles.dropdownButton}
                                        onPress={() =>
                                            setShowClassOptions(value => !value)
                                        }
                                        accessibilityRole="button"
                                        accessibilityLabel={
                                            showClassOptions
                                                ? "Ẩn danh sách lớp"
                                                : "Mở danh sách lớp"
                                        }
                                        accessibilityState={{
                                            expanded: showClassOptions
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.dropdownText,
                                                !selectedClass &&
                                                styles.dropdownPlaceholder
                                            ]}
                                            numberOfLines={1}
                                        >
                                            {selectedClass
                                                ? `${selectedClass.classCode ? `${selectedClass.classCode} · ` : ""}${
                                                      selectedClass.name ||
                                                      selectedClass.className
                                                  }`
                                                : "Chọn lớp"}
                                        </Text>
                                        <Ionicons
                                            name={
                                                showClassOptions
                                                    ? "chevron-up"
                                                    : "chevron-down"
                                            }
                                            size={20}
                                            color="#667085"
                                        />
                                    </TouchableOpacity>

                                    {showClassOptions && (
                                        <View style={styles.dropdownOptions}>
                                            <ScrollView
                                                nestedScrollEnabled
                                                keyboardShouldPersistTaps="handled"
                                                style={styles.dropdownScroll}
                                                showsVerticalScrollIndicator
                                            >
                                                {classes.map(item => (
                                                    <TouchableOpacity
                                                        key={String(item.id)}
                                                        style={[
                                                            styles.optionButton,
                                                            styles.dropdownOptionButton,
                                                            String(selectedClassId) ===
                                                                String(item.id) &&
                                                            styles.optionButtonActive
                                                        ]}
                                                        onPress={() => {
                                                            setSelectedClassId(item.id);
                                                            setShowClassOptions(false);
                                                        }}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.optionText,
                                                                String(selectedClassId) ===
                                                                    String(item.id) &&
                                                                styles.optionTextActive
                                                            ]}
                                                        >
                                                            {item.classCode
                                                                ? `${item.classCode} · `
                                                                : ""}
                                                            {item.name ||
                                                                item.className}
                                                        </Text>
                                                        {String(selectedClassId) ===
                                                            String(item.id) && (
                                                            <Ionicons
                                                                name="checkmark-circle"
                                                                size={21}
                                                                color="#0068B7"
                                                            />
                                                        )}
                                                    </TouchableOpacity>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    )}
                                </>

                            )}

                        </View>

                    )}

                </View>

            )}


            {/* ==================================================
                MẬT KHẨU
            ================================================== */}

            <Text style={styles.label}>
                Mật khẩu
            </Text>

            <View style={styles.passwordInputWrapper}>
                <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Ít nhất 6 ký tự"
                    placeholderTextColor="#999"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={
                        showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                    }
                    style={styles.passwordToggle}
                    onPress={() => setShowPassword(value => !value)}
                >
                    <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={21}
                        color="#667085"
                    />
                </TouchableOpacity>
            </View>


            {/* ==================================================
                XÁC NHẬN MẬT KHẨU
            ================================================== */}

            <Text style={styles.label}>
                Xác nhận mật khẩu
            </Text>

            <View style={styles.passwordInputWrapper}>
                <TextInput
                    style={[styles.input, styles.passwordInput]}
                    placeholder="Nhập lại mật khẩu"
                    placeholderTextColor="#999"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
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


            {/* ==================================================
                NÚT ĐĂNG KÝ
            ================================================== */}

            <TouchableOpacity
                style={[
                    styles.registerButton,
                    loading &&
                    styles.registerButtonDisabled
                ]}
                onPress={handleRegister}
                disabled={loading}
            >

                <Ionicons
                    name="checkmark-circle-outline"
                    size={22}
                    color="#FFFFFF"
                />

                <Text style={styles.registerText}>

                    {loading
                        ? "Đang đăng ký..."
                        : "Đăng ký"}

                </Text>

            </TouchableOpacity>


            {/* ==================================================
                QUAY LẠI
            ================================================== */}

            <TouchableOpacity
                style={styles.loginButton}
                onPress={() =>
                    navigation.goBack()
                }
            >

                <Text style={styles.loginText}>
                    Đã có tài khoản? Đăng nhập
                </Text>

            </TouchableOpacity>

        </ScrollView>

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

    content: {
        padding: 20,
        paddingBottom: 40
    },

    header: {
        alignItems: "center",
        marginBottom: 25
    },

    title: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#0068B7",
        marginTop: 10
    },

    subtitle: {
        fontSize: 14,
        color: "#777",
        marginTop: 5
    },

    feedback: {
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
        marginBottom: 8
    },

    feedbackError: {
        backgroundColor: "#FEF2F2",
        borderColor: "#FECACA"
    },

    feedbackTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#26364D"
    },

    feedbackMessage: {
        marginTop: 4,
        fontSize: 13,
        color: "#475569"
    },

    feedbackAction: {
        alignSelf: "flex-end",
        marginTop: 8,
        paddingHorizontal: 8,
        paddingVertical: 4
    },

    feedbackActionText: {
        color: "#0068B7",
        fontWeight: "700"
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
        marginBottom: 7,
        marginTop: 13
    },

    input: {
        height: 50,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E0E5EA",
        borderRadius: 11,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#222"
    },

    passwordInputWrapper: {
        position: "relative",
        justifyContent: "center"
    },

    passwordInput: {
        paddingRight: 48
    },

    passwordToggle: {
        position: "absolute",
        right: 12,
        height: 50,
        justifyContent: "center"
    },

    roleRow: {
        flexDirection: "row",
        gap: 10
    },

    roleButton: {
        flex: 1,
        minHeight: 50,
        borderWidth: 1,
        borderColor: "#0068B7",
        borderRadius: 11,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 7,
        backgroundColor: "#FFFFFF"
    },

    roleButtonActive: {
        backgroundColor: "#0068B7"
    },

    roleText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0068B7"
    },

    roleTextActive: {
        color: "#FFFFFF"
    },

    dropdownButton: {
        minHeight: 48,
        paddingHorizontal: 13,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E0E5EA",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    dropdownText: {
        flex: 1,
        marginRight: 10,
        fontSize: 14,
        color: "#444"
    },

    dropdownPlaceholder: {
        color: "#98A2B3"
    },

    dropdownOptions: {
        marginTop: 6,
        padding: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#E0E5EA",
        backgroundColor: "#FFFFFF"
    },

    dropdownScroll: {
        maxHeight: 220
    },

    dropdownOptionButton: {
        minHeight: 42,
        marginBottom: 6
    },

    optionContainer: {
        gap: 8
    },

    optionButton: {
        minHeight: 48,
        paddingHorizontal: 13,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E0E5EA",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    optionButtonActive: {
        backgroundColor: "#EAF5FF",
        borderColor: "#0068B7"
    },

    optionText: {
        flex: 1,
        fontSize: 14,
        color: "#444"
    },

    optionTextActive: {
        color: "#0068B7",
        fontWeight: "bold"
    },

    noData: {
        fontSize: 13,
        color: "#999",
        backgroundColor: "#FFFFFF",
        padding: 14,
        borderRadius: 10
    },

    registerButton: {
        height: 52,
        backgroundColor: "#0068B7",
        borderRadius: 12,
        marginTop: 25,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8
    },

    registerButtonDisabled: {
        opacity: 0.6
    },

    registerText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold"
    },

    loginButton: {
        alignItems: "center",
        marginTop: 18,
        paddingVertical: 10
    },

    loginText: {
        color: "#0068B7",
        fontSize: 14,
        fontWeight: "600"
    }

});

