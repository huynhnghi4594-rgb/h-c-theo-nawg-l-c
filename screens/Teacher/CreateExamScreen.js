import React, { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import {
    getFaculties
} from "../../services/facultyService";

import {
    getSubjectsByFaculty
} from "../../services/subjectService";

import {
    getClassesByFaculty
} from "../../services/classService";

import {
    addExam
} from "../../services/examService";

const sameId = (left, right) =>
    left !== undefined &&
    left !== null &&
    right !== undefined &&
    right !== null &&
    String(left) === String(right);


// ============================================================
// CREATE EXAM SCREEN
// ============================================================

export default function CreateExamScreen({
    navigation,
    route,
    user: authenticatedUser
}) {

    // ========================================================
    // USER
    // ========================================================

    const user =
        authenticatedUser ||
        route?.params?.user ||
        null;


    // ========================================================
    // DATA
    // ========================================================

    const [faculties, setFaculties] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);


    // ========================================================
    // SELECTED
    // ========================================================

    const [selectedFaculty, setSelectedFaculty] = useState(null);
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [selectedClass, setSelectedClass] = useState(null);
    const [pickerType, setPickerType] = useState(null);


    // ========================================================
    // FORM
    // ========================================================

    const [examName, setExamName] = useState("");
    const [description, setDescription] = useState("");
    const [duration, setDuration] = useState("45");
    const [questionCount, setQuestionCount] = useState("10");
    const [difficulty, setDifficulty] = useState("medium");


    // ========================================================
    // LOADING
    // ========================================================

    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);

    const currentFaculty =
        faculties.find(faculty =>
            sameId(faculty.id, selectedFaculty?.id)
        ) || selectedFaculty;
    const isTeacherScoped =
        String(user?.role || "").trim().toLowerCase() === "teacher" &&
        Boolean(user?.majorId);
    const majorOptions = (
        Array.isArray(currentFaculty?.majors) ? currentFaculty.majors : []
    ).filter(major =>
        isTeacherScoped ? sameId(major.id, user.majorId) : true
    );
    const subjectOptions = subjects.filter(subjectItem => {
        if (!selectedMajor) {
            return false;
        }
        if (!subjectItem.majorId) {
            return true;
        }
        return sameId(subjectItem.majorId, selectedMajor.id);
    });
    const classOptions = classes.filter(classItem => {
        if (!selectedMajor) {
            return false;
        }

        const sameMajorId =
            sameId(classItem.majorId, selectedMajor?.id);
        const sameMajorName =
            Boolean(selectedMajor.name) &&
            String(classItem.major || "").trim().toLowerCase() ===
            String(selectedMajor?.name || "").trim().toLowerCase();

        const sameFaculty =
            !classItem.facultyId ||
            sameId(classItem.facultyId, currentFaculty?.id);

        return sameFaculty && (sameMajorId || sameMajorName);
    });


    // ========================================================
    // LOAD KHOA / NGÀNH MỚI NHẤT KHI MỞ MÀN HÌNH
    // ========================================================

    useFocusEffect(
        useCallback(() => {
            let active = true;

            const loadData = async () => {
                setLoadingData(true);

                try {
                    const data = await getFaculties();
                    const rawList = Array.isArray(data) ? data : [];
                    const scopedList = isTeacherScoped
                        ? rawList
                              .map(faculty => {
                                  const matchedMajors = (
                                      Array.isArray(faculty?.majors)
                                          ? faculty.majors
                                          : []
                                  ).filter(m => sameId(m.id, user.majorId));
                                  return matchedMajors.length > 0
                                      ? { ...faculty, majors: matchedMajors }
                                      : null;
                              })
                              .filter(Boolean)
                        : rawList;

                    if (active) {
                        setFaculties(scopedList);
                        if (isTeacherScoped && scopedList.length > 0) {
                            const ownFaculty = scopedList[0];
                            const ownMajor = ownFaculty.majors?.[0] || null;
                            setSelectedFaculty(ownFaculty);
                            setSelectedMajor(ownMajor);
                            await Promise.all([
                                loadSubjects(ownFaculty.id),
                                loadClasses(ownFaculty.id),
                            ]);
                        }
                    }
                } catch (error) {
                    console.log("LOAD FACULTIES ERROR:", error);

                    if (active) {
                        Alert.alert(
                            "Lỗi",
                            "Không thể tải danh sách khoa/ngành."
                        );
                    }
                } finally {
                    if (active) {
                        setLoadingData(false);
                    }
                }
            };

            loadData();

            return () => {
                active = false;
            };
        }, [])
    );


    // ========================================================
    // LOAD MÔN THEO KHOA
    // ========================================================

    const loadSubjects = async (facultyId) => {

        try {

            setSubjects([]);
            setSelectedSubject(null);

            if (!facultyId) {
                return;
            }

            const data =
                await getSubjectsByFaculty(
                    facultyId
                );

            setSubjects(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD SUBJECTS ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách môn học."
            );

        }
    };


    // ========================================================
    // LOAD LỚP THEO KHOA
    // ========================================================

    const loadClasses = async (facultyId) => {

        try {

            setClasses([]);
            setSelectedClass(null);

            if (!facultyId) {
                return;
            }

            const data =
                await getClassesByFaculty(
                    facultyId
                );

            setClasses(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD CLASSES ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách lớp."
            );

        }
    };


    // ========================================================
    // CHỌN KHOA
    // ========================================================

    const handleSelectFaculty = async (faculty) => {

        setSelectedFaculty(faculty);

        setSelectedMajor(null);
        setSelectedSubject(null);
        setSelectedClass(null);

        await loadSubjects(
            faculty.id
        );

        await loadClasses(
            faculty.id
        );
    };


    // ========================================================
    // CHỌN MÔN
    // ========================================================

    const handleSelectSubject = (subject) => {

        setSelectedSubject(subject);

    };

    const handleSelectMajor = (major) => {

        setSelectedMajor(major);
        setSelectedSubject(null);
        setSelectedClass(null);

    };


    // ========================================================
    // CHỌN LỚP
    // ========================================================

    const handleSelectClass = (item) => {

        setSelectedClass(item);

    };

    const pickerTitles = {
        faculty: "Chọn khoa",
        major: "Chọn ngành",
        subject: "Chọn môn học",
        class: "Chọn lớp"
    };

    const pickerOptions =
        pickerType === "faculty"
            ? faculties
            : pickerType === "major"
              ? majorOptions
              : pickerType === "subject"
                ? subjectOptions
                : pickerType === "class"
                  ? classOptions
                  : [];

    const getPickerOptionLabel = (item) => {
        if (pickerType === "faculty") {
            return item.name || item.facultyName || "Khoa";
        }

        if (pickerType === "major") {
            return item.name || "Ngành";
        }

        if (pickerType === "subject") {
            return item.subjectName || item.name || "Môn học";
        }

        return [
            item.className || item.name || "Lớp",
            item.classCode
        ].filter(Boolean).join(" · ");
    };

    const selectedPickerOption =
        pickerType === "faculty"
            ? selectedFaculty
            : pickerType === "major"
              ? selectedMajor
              : pickerType === "subject"
                ? selectedSubject
                : selectedClass;

    const handlePickerSelect = async (item) => {
        const type = pickerType;
        setPickerType(null);

        if (type === "faculty") {
            await handleSelectFaculty(item);
        } else if (type === "major") {
            handleSelectMajor(item);
        } else if (type === "subject") {
            handleSelectSubject(item);
        } else if (type === "class") {
            handleSelectClass(item);
        }
    };


    // ========================================================
    // DIFFICULTY TEXT
    // ========================================================

    const getDifficultyText = (value) => {

        if (value === "easy") {
            return "Dễ";
        }

        if (value === "hard") {
            return "Khó";
        }

        return "Trung bình";
    };


    // ========================================================
    // TẠO MÃ ĐỀ
    // ========================================================

    const generateExamCode = () => {

        const random =
            Math.floor(
                100000 +
                Math.random() * 900000
            );

        return `ALP-${random}`;

    };


    // ========================================================
    // VALIDATE
    // ========================================================

    const validateForm = () => {

        if (!examName.trim()) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng nhập tên đề kiểm tra."
            );

            return false;
        }


        if (!selectedFaculty) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn khoa."
            );

            return false;
        }


        if (!selectedMajor) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn ngành."
            );

            return false;
        }

        if (
            isTeacherScoped &&
            (!sameId(selectedMajor.id, user.majorId) ||
                (selectedSubject?.majorId &&
                    !sameId(selectedSubject.majorId, user.majorId)))
        ) {
            Alert.alert(
                "Không có quyền",
                "Giảng viên không được phép tạo đề thi bên ngành khác."
            );
            return false;
        }


        if (!selectedSubject) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn môn học."
            );

            return false;
        }


        if (!selectedClass) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn lớp."
            );

            return false;
        }


        const durationNumber =
            Number(duration);

        if (
            !duration.trim() ||
            Number.isNaN(durationNumber) ||
            durationNumber <= 0
        ) {

            Alert.alert(
                "Thông tin không hợp lệ",
                "Thời gian làm bài phải lớn hơn 0 phút."
            );

            return false;
        }


        const questionNumber =
            Number(questionCount);

        if (
            !questionCount.trim() ||
            Number.isNaN(questionNumber) ||
            questionNumber <= 0
        ) {

            Alert.alert(
                "Thông tin không hợp lệ",
                "Số câu hỏi phải lớn hơn 0."
            );

            return false;
        }


        return true;
    };


    // ========================================================
    // TẠO ĐỀ
    // ========================================================

    const handleCreateExam = async () => {

        if (loading) {
            return;
        }


        if (!validateForm()) {
            return;
        }


        try {

            setLoading(true);


            const examCode =
                generateExamCode();


            const exam = {

                id:
                    `EXAM_${Date.now()}`,

                code:
                    examCode,

                title:
                    examName.trim(),

                name:
                    examName.trim(),


                // ============================================
                // KHOA
                // ============================================

                facultyId:
                    selectedFaculty.id,

                facultyName:
                    selectedFaculty.facultyName ||
                    selectedFaculty.name ||
                    "",

                facultyCode:
                    selectedFaculty.facultyCode,


                // ============================================
                // MÔN
                // ============================================

                subjectId:
                    selectedSubject.id,

                subjectName:
                    selectedSubject.subjectName ||
                    selectedSubject.name ||
                    "",

                subjectCode:
                    selectedSubject.subjectCode ||
                    selectedSubject.code ||
                    "",


                // ============================================
                // LỚP
                // ============================================

                classId:
                    selectedClass.id,

                className:
                    selectedClass.className ||
                    selectedClass.name ||
                    "",

                majorId:
                    selectedMajor.id,

                majorName:
                    selectedMajor.name || "",


                // ============================================
                // MÔ TẢ
                // ============================================

                description:
                    description.trim(),


                // ============================================
                // THỜI GIAN
                // ============================================

                duration:
                    Number(duration),


                // ============================================
                // SỐ CÂU
                // ============================================

                questionCount:
                    Number(questionCount),


                // ============================================
                // MỨC ĐỘ
                // ============================================

                difficulty:
                    difficulty,

                difficultyText:
                    getDifficultyText(
                        difficulty
                    ),


                // ============================================
                // GIẢNG VIÊN
                // ============================================

                teacherId:
                    user?.id ||
                    route?.params?.teacherId ||
                    "",

                teacherUsername:
                    user?.username || "",

                teacherName:
                    user?.fullName ||
                    user?.fullname ||
                    "Giảng viên",


                // ============================================
                // TRẠNG THÁI
                // ============================================

                status:
                    "draft",


                // ============================================
                // THỜI GIAN TẠO
                // ============================================

                createdAt:
                    new Date().toISOString(),


                // ============================================
                // CÂU HỎI
                // ============================================

                questions:
                    []

            };


            // =================================================
            // LƯU QUA EXAM SERVICE
            // =================================================

            const result =
                await addExam(exam);


            // =================================================
            // KIỂM TRA KẾT QUẢ
            // =================================================

            if (
                result &&
                result.success === false
            ) {

                Alert.alert(
                    "Không thể tạo đề",
                    result.message ||
                    "Không thể lưu đề kiểm tra."
                );

                return;
            }


            // =================================================
            // THÔNG BÁO
            // =================================================

            Alert.alert(

                "Tạo đề thành công",

                `Đề kiểm tra đã được tạo.\n\n` +

                `Tên đề: ${exam.title}\n` +

                `Khoa: ${exam.facultyName}\n` +

                `Ngành: ${exam.majorName}\n` +

                `Môn: ${exam.subjectName}\n` +

                `Lớp: ${exam.className}\n` +

                `Mã đề: ${exam.code}\n` +

                `Thời gian: ${exam.duration} phút\n` +

                `Số câu: ${exam.questionCount}`,

                [

                    {
                        text: "Ở lại",
                        style: "cancel"
                    },

                    {
                        text: "Xong",

                        onPress: () => {

                            if (
                                navigation &&
                                navigation.goBack
                            ) {

                                navigation.goBack();

                            }

                        }
                    }

                ]
            );


        } catch (error) {

            console.log(
                "CREATE EXAM ERROR:",
                error
            );


            Alert.alert(
                "Lỗi",
                "Không thể tạo đề kiểm tra."
            );

        } finally {

            setLoading(false);

        }
    };


    // ========================================================
    // DIFFICULTY BUTTON
    // ========================================================

    const renderDifficultyButton = (
        value,
        label
    ) => {

        const selected =
            difficulty === value;


        return (

            <TouchableOpacity

                key={value}

                style={[

                    styles.difficultyButton,

                    selected &&
                    styles.difficultyButtonActive

                ]}

                onPress={() =>
                    setDifficulty(value)
                }

                disabled={loading}

            >

                <Text

                    style={[

                        styles.difficultyText,

                        selected &&
                        styles.difficultyTextActive

                    ]}

                >
                    {label}
                </Text>

            </TouchableOpacity>
        );
    };

    const renderPickerField = (
        label,
        value,
        placeholder,
        onPress,
        disabled
    ) => (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${value || placeholder}`}
            disabled={disabled || loading}
            onPress={onPress}
            style={[
                styles.pickerField,
                (disabled || loading) && styles.pickerFieldDisabled
            ]}
        >
            <Text
                numberOfLines={1}
                style={[
                    styles.pickerFieldText,
                    !value && styles.pickerPlaceholder
                ]}
            >
                {value || placeholder}
            </Text>
            <Ionicons
                name="chevron-down"
                size={20}
                color={disabled ? "#A0A8B3" : "#52637A"}
            />
        </TouchableOpacity>
    );


    // ========================================================
    // LOADING DATA
    // ========================================================

    if (loadingData) {

        return (

            <SafeAreaView
                style={styles.loadingContainer}
            >

                <ActivityIndicator
                    size="large"
                    color="#1976D2"
                />

                <Text
                    style={styles.loadingText}
                >
                    Đang tải dữ liệu...
                </Text>

            </SafeAreaView>
        );
    }


    // ========================================================
    // UI
    // ========================================================

    return (

        <SafeAreaView
            style={styles.container}
        >

            <KeyboardAvoidingView
                style={styles.container}
                enabled={Platform.OS === "android"}
                behavior="height"
            >

                <ScrollView

                    showsVerticalScrollIndicator={
                        false
                    }

                    keyboardShouldPersistTaps="handled"

                    keyboardDismissMode="on-drag"

                    automaticallyAdjustKeyboardInsets={true}

                    contentContainerStyle={
                        styles.scroll
                    }

                >

                    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>

                        <View style={{ flex: 1 }}>

                {/* ==================================================
                    HEADER
                ================================================== */}

                <View
                    style={styles.header}
                >

                    <TouchableOpacity

                        style={
                            styles.backButton
                        }

                        onPress={() =>
                            navigation.goBack()
                        }

                        disabled={loading}

                    >

                        <Text
                            style={
                                styles.backText
                            }
                        >
                            ‹
                        </Text>

                    </TouchableOpacity>


                    <View
                        style={
                            styles.headerContent
                        }
                    >

                        <Text
                            style={
                                styles.headerTitle
                            }
                        >
                            Tạo đề kiểm tra
                        </Text>


                        <Text
                            style={
                                styles.headerSubtitle
                            }
                        >
                            Tạo bài kiểm tra cho sinh viên
                        </Text>

                    </View>

                </View>


                {/* ==================================================
                    CARD
                ================================================== */}

                <View
                    style={styles.card}
                >

                    {/* ==================================================
                        TÊN ĐỀ
                    ================================================== */}

                    <Text
                        style={styles.label}
                    >
                        Tên đề kiểm tra *
                    </Text>


                    <TextInput

                        style={styles.input}

                        value={examName}

                        onChangeText={
                            setExamName
                        }

                        placeholder={
                            "Ví dụ: Kiểm tra giữa kỳ"
                        }

                        placeholderTextColor="#999"

                        editable={!loading}

                    />


                    <Text style={styles.label}>Khoa *</Text>
                    {renderPickerField(
                        "Khoa",
                        currentFaculty?.name ||
                            currentFaculty?.facultyName,
                        "Nhấn để chọn khoa",
                        () => setPickerType("faculty"),
                        faculties.length === 0
                    )}

                    <Text style={styles.label}>Ngành *</Text>
                    {renderPickerField(
                        "Ngành",
                        selectedMajor?.name,
                        currentFaculty
                            ? majorOptions.length > 0
                                ? "Nhấn để chọn ngành"
                                : "Khoa này chưa có ngành"
                            : "Chọn khoa trước",
                        () => setPickerType("major"),
                        !currentFaculty || majorOptions.length === 0
                    )}

                    <Text style={styles.label}>Môn học *</Text>
                    {renderPickerField(
                        "Môn học",
                        selectedSubject?.subjectName ||
                            selectedSubject?.name,
                        !currentFaculty
                            ? "Chọn khoa trước"
                            : subjects.length > 0
                              ? "Nhấn để chọn môn học"
                              : "Khoa này chưa có môn học",
                        () => setPickerType("subject"),
                        !currentFaculty || subjects.length === 0
                    )}

                    <Text style={styles.label}>Lớp *</Text>
                    {renderPickerField(
                        "Lớp",
                        selectedClass?.className ||
                            selectedClass?.name,
                        !selectedMajor
                            ? "Chọn ngành trước"
                            : classOptions.length > 0
                              ? "Nhấn để chọn lớp"
                              : "Ngành này chưa có lớp",
                        () => setPickerType("class"),
                        !selectedMajor || classOptions.length === 0
                    )}


                    {/* ==================================================
                        MÔ TẢ
                    ================================================== */}

                    <Text
                        style={styles.label}
                    >
                        Mô tả
                    </Text>


                    <TextInput

                        style={[
                            styles.input,
                            styles.textArea
                        ]}

                        value={description}

                        onChangeText={
                            setDescription
                        }

                        placeholder={
                            "Nhập mô tả cho đề kiểm tra..."
                        }

                        placeholderTextColor="#999"

                        multiline

                        numberOfLines={4}

                        textAlignVertical="top"

                        editable={!loading}

                    />


                    {/* ==================================================
                        THỜI GIAN + SỐ CÂU
                    ================================================== */}

                    <View
                        style={
                            styles.row
                        }
                    >

                        <View
                            style={
                                styles.half
                            }
                        >

                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Thời gian (phút) *
                            </Text>


                            <TextInput

                                style={
                                    styles.input
                                }

                                value={
                                    duration
                                }

                                onChangeText={
                                    setDuration
                                }

                                keyboardType="numeric"

                                editable={
                                    !loading
                                }

                            />

                        </View>


                        <View
                            style={
                                styles.half
                            }
                        >

                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Số câu hỏi *
                            </Text>


                            <TextInput

                                style={
                                    styles.input
                                }

                                value={
                                    questionCount
                                }

                                onChangeText={
                                    setQuestionCount
                                }

                                keyboardType="numeric"

                                editable={
                                    !loading
                                }

                            />

                        </View>

                    </View>


                    {/* ==================================================
                        MỨC ĐỘ
                    ================================================== */}

                    <Text
                        style={styles.label}
                    >
                        Mức độ
                    </Text>


                    <View
                        style={
                            styles.difficultyContainer
                        }
                    >

                        {renderDifficultyButton(
                            "easy",
                            "Dễ"
                        )}

                        {renderDifficultyButton(
                            "medium",
                            "Trung bình"
                        )}

                        {renderDifficultyButton(
                            "hard",
                            "Khó"
                        )}

                    </View>


                    {/* ==================================================
                        INFO
                    ================================================== */}

                    <View
                        style={
                            styles.infoBox
                        }
                    >

                        <Text
                            style={
                                styles.infoTitle
                            }
                        >
                            💡 Lưu ý
                        </Text>


                        <Text
                            style={
                                styles.infoText
                            }
                        >
                            Đề thi sẽ được gắn với Khoa,
                            Ngành, Môn học và Lớp đã chọn.
                            Sau khi tạo đề, giảng viên
                            có thể thêm câu hỏi và giao
                            đề cho sinh viên.
                        </Text>

                    </View>


                    {/* ==================================================
                        CREATE
                    ================================================== */}

                    <TouchableOpacity

                        style={[

                            styles.createButton,

                            loading &&
                            styles.createButtonDisabled

                        ]}

                        activeOpacity={0.8}

                        onPress={
                            handleCreateExam
                        }

                        disabled={loading}

                    >

                        <Text
                            style={
                                styles.createButtonText
                            }
                        >

                            {loading
                                ? "ĐANG TẠO ĐỀ..."
                                : "TẠO ĐỀ KIỂM TRA"}

                        </Text>

                    </TouchableOpacity>


                    {/* ==================================================
                        CANCEL
                    ================================================== */}

                    <TouchableOpacity

                        style={
                            styles.cancelButton
                        }

                        onPress={() =>
                            navigation.goBack()
                        }

                        disabled={loading}

                    >

                        <Text
                            style={
                                styles.cancelText
                            }
                        >
                            Hủy
                        </Text>

                    </TouchableOpacity>

                </View>

                        </View>

                    </TouchableWithoutFeedback>

                </ScrollView>

            </KeyboardAvoidingView>

            <Modal
                animationType="fade"
                transparent
                visible={Boolean(pickerType)}
                onRequestClose={() => setPickerType(null)}
            >
                <View style={styles.modalOverlay}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Đóng danh sách chọn"
                        style={styles.modalBackdrop}
                        onPress={() => setPickerType(null)}
                    />
                    <View style={styles.pickerPanel}>
                        <View style={styles.pickerHeader}>
                            <Text style={styles.pickerTitle}>
                                {pickerTitles[pickerType] || "Chọn"}
                            </Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Đóng"
                                onPress={() => setPickerType(null)}
                                style={styles.pickerCloseButton}
                            >
                                <Ionicons
                                    name="close"
                                    size={22}
                                    color="#667085"
                                />
                            </TouchableOpacity>
                        </View>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {pickerOptions.map(item => {
                                const isSelected = sameId(
                                    item.id,
                                    selectedPickerOption?.id
                                );

                                return (
                                    <TouchableOpacity
                                        key={String(item.id)}
                                        accessibilityRole="button"
                                        accessibilityState={{
                                            selected: isSelected
                                        }}
                                        onPress={() =>
                                            handlePickerSelect(item)
                                        }
                                        style={[
                                            styles.pickerOption,
                                            isSelected &&
                                                styles.pickerOptionSelected
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.pickerOptionText,
                                                isSelected &&
                                                    styles.pickerOptionTextSelected
                                            ]}
                                        >
                                            {getPickerOptionLabel(item)}
                                        </Text>
                                        {isSelected && (
                                            <Ionicons
                                                name="checkmark"
                                                size={20}
                                                color="#1976D2"
                                            />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F5F7FA"
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F7FA"
    },

    loadingText: {
        marginTop: 12,
        color: "#666"
    },

    scroll: {
        padding: 20,
        paddingBottom: 40
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20
    },

    backButton: {
        width: 42,
        height: 42,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        elevation: 2
    },

    backText: {
        fontSize: 34,
        lineHeight: 38,
        color: "#1976D2"
    },

    headerContent: {
        marginLeft: 14
    },

    headerTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#212121"
    },

    headerSubtitle: {
        fontSize: 13,
        color: "#757575",
        marginTop: 3
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        elevation: 3
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333333",
        marginBottom: 8,
        marginTop: 5
    },

    input: {
        height: 50,
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#212121",
        backgroundColor: "#FFFFFF",
        marginBottom: 14
    },

    pickerField: {
        minHeight: 50,
        borderWidth: 1,
        borderColor: "#D5DDE8",
        borderRadius: 10,
        paddingHorizontal: 14,
        marginBottom: 14,
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10
    },

    pickerFieldDisabled: {
        backgroundColor: "#F4F6F8"
    },

    pickerFieldText: {
        flex: 1,
        color: "#24364B",
        fontSize: 14,
        fontWeight: "600"
    },

    pickerPlaceholder: {
        color: "#98A2B3",
        fontWeight: "400"
    },

    textArea: {
        height: 100,
        paddingTop: 13
    },

    row: {
        flexDirection: "row",
        gap: 12
    },

    half: {
        flex: 1
    },

    difficultyContainer: {
        flexDirection: "row",
        marginBottom: 18
    },

    difficultyButton: {
        flex: 1,
        height: 44,
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginHorizontal: 3,
        backgroundColor: "#FFFFFF"
    },

    difficultyButtonActive: {
        backgroundColor: "#1976D2",
        borderColor: "#1976D2"
    },

    difficultyText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#555555"
    },

    difficultyTextActive: {
        color: "#FFFFFF"
    },

    infoBox: {
        backgroundColor: "#E3F2FD",
        borderRadius: 11,
        padding: 13,
        marginBottom: 20
    },

    infoTitle: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#1565C0",
        marginBottom: 5
    },

    infoText: {
        fontSize: 12,
        lineHeight: 18,
        color: "#455A64"
    },

    createButton: {
        height: 52,
        borderRadius: 11,
        backgroundColor: "#1976D2",
        justifyContent: "center",
        alignItems: "center",
        elevation: 3
    },

    createButtonDisabled: {
        backgroundColor: "#90CAF9"
    },

    createButtonText: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#FFFFFF"
    },

    cancelButton: {
        height: 48,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8
    },

    cancelText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#757575"
    },

    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },

    modalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(16, 24, 40, 0.45)"
    },

    pickerPanel: {
        width: "100%",
        maxWidth: 480,
        maxHeight: "82%",
        paddingHorizontal: 16,
        paddingBottom: 10,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        elevation: 8,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10
    },

    pickerHeader: {
        minHeight: 58,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: "#EAECF0"
    },

    pickerTitle: {
        color: "#172B4D",
        fontSize: 17,
        fontWeight: "700"
    },

    pickerCloseButton: {
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center"
    },

    pickerOption: {
        minHeight: 50,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: "#F0F2F5",
        paddingHorizontal: 6
    },

    pickerOptionSelected: {
        backgroundColor: "#F0F7FF"
    },

    pickerOptionText: {
        flex: 1,
        color: "#344054",
        fontSize: 14
    },

    pickerOptionTextSelected: {
        color: "#1976D2",
        fontWeight: "700"
    }

});