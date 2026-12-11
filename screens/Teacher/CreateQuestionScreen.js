import React, {
    useCallback,
    useState
} from "react";

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getSubjects
} from "../../services/subjectService";

import {
    createQuestion,
    getQuestionById,
    updateQuestion
} from "../../services/questionService";

import {
    getCurrentStoredUser
} from "../../services/storageService";

import {
    getFaculties,
    getMajorsByFaculty
} from "../../services/facultyService";


export default function CreateQuestionScreen({
    navigation,
    route
}) {

    // ============================================================
    // NHẬN DỮ LIỆU TẠO / SỬA
    // ============================================================

    const passedQuestion =
        route?.params?.question || null;

    const questionId =
        route?.params?.questionId ||
        passedQuestion?.id ||
        null;

    const isEditMode =
        Boolean(questionId);


    // ============================================================
    // STATE
    // ============================================================

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [faculties, setFaculties] =
        useState([]);

    const [majors, setMajors] =
        useState([]);

    const [subjects, setSubjects] =
        useState([]);

    const [user, setUser] =
        useState(null);


    // ============================================================
    // KHOA / NGÀNH / MÔN
    // ============================================================

    const [selectedFaculty, setSelectedFaculty] =
        useState(null);

    const [selectedMajor, setSelectedMajor] =
        useState(null);

    const [selectedSubject, setSelectedSubject] =
        useState(null);


    // ============================================================
    // CÂU HỎI
    // ============================================================

    const [question, setQuestion] =
        useState("");

    const [optionA, setOptionA] =
        useState("");

    const [optionB, setOptionB] =
        useState("");

    const [optionC, setOptionC] =
        useState("");

    const [optionD, setOptionD] =
        useState("");

    const [correctAnswer, setCorrectAnswer] =
        useState("A");

    const [difficulty, setDifficulty] =
        useState("Easy");

    const [point, setPoint] =
        useState("1");


    // ============================================================
    // HIỂN THỊ / ẨN DANH SÁCH
    // ============================================================

    const [showFacultyList, setShowFacultyList] =
        useState(false);

    const [showMajorList, setShowMajorList] =
        useState(false);

    const [showSubjectList, setShowSubjectList] =
        useState(false);


    // ============================================================
    // LOAD DATA
    // ============================================================

    const loadData = async () => {

        try {

            setLoading(true);


            // ====================================================
            // USER
            // ====================================================

            const currentUser =
                await getCurrentStoredUser();

            if (!currentUser) {

                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy tài khoản đang đăng nhập."
                );

                navigation.goBack();

                return;
            }

            setUser(currentUser);


            // ====================================================
            // LOAD KHOA
            // ====================================================

            const facultyData =
                await getFaculties();

            const facultyList =
                Array.isArray(facultyData)
                    ? facultyData
                    : [];

            setFaculties(facultyList);


            // ====================================================
            // LOAD MÔN HỌC
            // ====================================================

            const subjectData =
                await getSubjects();

            const subjectList =
                Array.isArray(subjectData)
                    ? subjectData
                    : [];

            setSubjects(subjectList);


            // ====================================================
            // CHẾ ĐỘ SỬA
            // ====================================================

            if (questionId) {

                let existingQuestion =
                    null;


                if (passedQuestion) {

                    existingQuestion =
                        passedQuestion;

                } else {

                    existingQuestion =
                        await getQuestionById(
                            questionId
                        );
                }


                if (!existingQuestion) {

                    Alert.alert(
                        "Lỗi",
                        "Không tìm thấy câu hỏi."
                    );

                    navigation.goBack();

                    return;
                }


                // =================================================
                // NỘI DUNG
                // =================================================

                setQuestion(
                    existingQuestion.question ||
                    existingQuestion.content ||
                    ""
                );


                // =================================================
                // ĐÁP ÁN
                // =================================================

                const existingOptions =
                    Array.isArray(
                        existingQuestion.options
                    )
                        ? existingQuestion.options
                        : [];

                setOptionA(
                    existingOptions[0] || ""
                );

                setOptionB(
                    existingOptions[1] || ""
                );

                setOptionC(
                    existingOptions[2] || ""
                );

                setOptionD(
                    existingOptions[3] || ""
                );


                // =================================================
                // ĐÁP ÁN ĐÚNG
                // =================================================

                setCorrectAnswer(
                    existingQuestion.correctAnswer ||
                    "A"
                );


                // =================================================
                // ĐỘ KHÓ
                // =================================================

                setDifficulty(
                    existingQuestion.difficulty ||
                    "Easy"
                );


                // =================================================
                // ĐIỂM
                // =================================================

                setPoint(
                    String(
                        existingQuestion.point ||
                        1
                    )
                );


                // =================================================
                // KHOA
                // =================================================

                const oldFacultyId =
                    existingQuestion.facultyId;

                let faculty = null;

                if (oldFacultyId) {

                    faculty =
                        facultyList.find(
                            item =>
                                String(item.id) ===
                                String(oldFacultyId)
                        );
                }


                if (faculty) {

                    setSelectedFaculty(
                        faculty
                    );


                    // =============================================
                    // LOAD NGÀNH
                    // =============================================

                    const majorData =
                        await getMajorsByFaculty(
                            faculty.id
                        );

                    const majorList =
                        Array.isArray(majorData)
                            ? majorData
                            : [];

                    setMajors(
                        majorList
                    );


                    // =============================================
                    // NGÀNH CŨ
                    // =============================================

                    const oldMajorId =
                        existingQuestion.majorId;

                    const major =
                        majorList.find(
                            item =>
                                String(item.id) ===
                                String(oldMajorId)
                        );


                    if (major) {

                        setSelectedMajor(
                            major
                        );
                    }
                }


                // =================================================
                // MÔN CŨ
                // =================================================

                const oldSubjectId =
                    existingQuestion.subjectId;

                const subject =
                    subjectList.find(
                        item =>
                            String(item.id) ===
                            String(oldSubjectId)
                    );


                if (subject) {

                    setSelectedSubject(
                        subject
                    );
                }

            }

        } catch (error) {

            console.log(
                "LOAD CREATE QUESTION ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải dữ liệu."
            );

        } finally {

            setLoading(false);
        }
    };


    // ============================================================
    // LOAD KHI SCREEN FOCUS
    // ============================================================

    useFocusEffect(

        useCallback(() => {

            loadData();

        }, [questionId])

    );


    // ============================================================
    // CHỌN KHOA
    // ============================================================

    const handleSelectFaculty = async (
        faculty
    ) => {

        setSelectedFaculty(
            faculty
        );

        // Reset ngành
        setSelectedMajor(null);

        // Reset môn
        setSelectedSubject(null);

        // Ẩn các danh sách
        setShowFacultyList(false);
        setShowMajorList(false);
        setShowSubjectList(false);


        try {

            const majorData =
                await getMajorsByFaculty(
                    faculty.id
                );

            setMajors(
                Array.isArray(majorData)
                    ? majorData
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD MAJOR ERROR:",
                error
            );

            setMajors([]);
        }
    };


    // ============================================================
    // CHỌN NGÀNH
    // ============================================================

    const handleSelectMajor = (
        major
    ) => {

        setSelectedMajor(
            major
        );

        // Khi đổi ngành thì phải chọn lại môn
        setSelectedSubject(null);

        setShowMajorList(false);
        setShowSubjectList(false);
    };


    // ============================================================
    // CHỌN MÔN
    // ============================================================

    const handleSelectSubject = (
        subject
    ) => {

        setSelectedSubject(
            subject
        );

        setShowSubjectList(false);
    };


    // ============================================================
    // CHỌN ĐÁP ÁN
    // ============================================================

    const handleSelectCorrectAnswer = (
        answer
    ) => {

        setCorrectAnswer(
            answer
        );
    };


    // ============================================================
    // CHỌN ĐỘ KHÓ
    // ============================================================

    const handleSelectDifficulty = (
        value
    ) => {

        setDifficulty(
            value
        );
    };


    // ============================================================
    // LẤY TÊN KHOA
    // ============================================================

    const getFacultyName = (
        faculty
    ) => {

        return (
            faculty?.name ||
            faculty?.facultyName ||
            "Chưa chọn khoa"
        );
    };


    // ============================================================
    // LẤY TÊN NGÀNH
    // ============================================================

    const getMajorName = (
        major
    ) => {

        return (
            major?.name ||
            major?.majorName ||
            "Chưa chọn ngành"
        );
    };


    // ============================================================
    // LẤY TÊN MÔN
    // ============================================================

    const getSubjectName = (
        subject
    ) => {

        return (
            subject?.subjectName ||
            subject?.name ||
            subject?.title ||
            "Chưa chọn môn học"
        );
    };


    // ============================================================
    // KIỂM TRA MÔN THUỘC NGÀNH
    // ============================================================

    const getSubjectsForMajor = () => {

        if (!selectedMajor) {
            return [];
        }

        const majorId =
            String(
                selectedMajor.id
            );

        const facultyId =
            selectedFaculty
                ? String(selectedFaculty.id)
                : "";


        // --------------------------------------------------------
        // Kiểm tra xem dữ liệu môn học có lưu majorId hay không
        // --------------------------------------------------------

        const hasMajorRelation =
            subjects.some(
                item =>
                    item.majorId !== undefined &&
                    item.majorId !== null
            );


        // --------------------------------------------------------
        // Nếu môn học có liên kết ngành
        // --------------------------------------------------------

        if (hasMajorRelation) {

            return subjects.filter(
                item =>
                    String(
                        item.majorId
                    ) === majorId
            );
        }


        // --------------------------------------------------------
        // Nếu môn học có liên kết khoa
        // --------------------------------------------------------

        const hasFacultyRelation =
            subjects.some(
                item =>
                    item.facultyId !== undefined &&
                    item.facultyId !== null
            );


        if (hasFacultyRelation && facultyId) {

            return subjects.filter(
                item =>
                    String(
                        item.facultyId
                    ) === facultyId
            );
        }


        // --------------------------------------------------------
        // Trường hợp dữ liệu môn học cũ chưa có majorId
        // --------------------------------------------------------

        return subjects;
    };


    // ============================================================
    // VALIDATE
    // ============================================================

    const validateForm = () => {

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


        if (!selectedSubject) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn môn học."
            );

            return false;
        }


        if (!question.trim()) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng nhập nội dung câu hỏi."
            );

            return false;
        }


        if (!optionA.trim()) {

            Alert.alert(
                "Thiếu đáp án",
                "Vui lòng nhập đáp án A."
            );

            return false;
        }


        if (!optionB.trim()) {

            Alert.alert(
                "Thiếu đáp án",
                "Vui lòng nhập đáp án B."
            );

            return false;
        }


        if (!optionC.trim()) {

            Alert.alert(
                "Thiếu đáp án",
                "Vui lòng nhập đáp án C."
            );

            return false;
        }


        if (!optionD.trim()) {

            Alert.alert(
                "Thiếu đáp án",
                "Vui lòng nhập đáp án D."
            );

            return false;
        }


        const pointNumber =
            Number(point);

        if (
            Number.isNaN(pointNumber) ||
            pointNumber <= 0
        ) {

            Alert.alert(
                "Điểm không hợp lệ",
                "Điểm phải lớn hơn 0."
            );

            return false;
        }


        return true;
    };


    // ============================================================
    // LƯU CÂU HỎI
    // ============================================================

    const handleSave = async () => {

        if (!validateForm()) {
            return;
        }


        try {

            setSaving(true);


            const options = [

                optionA.trim(),
                optionB.trim(),
                optionC.trim(),
                optionD.trim()

            ];


            // ====================================================
            // DỮ LIỆU CÂU HỎI
            // ====================================================

            const questionData = {

                // -----------------------------------------------
                // KHOA
                // -----------------------------------------------

                facultyId:
                    selectedFaculty.id,

                facultyName:
                    getFacultyName(
                        selectedFaculty
                    ),


                // -----------------------------------------------
                // NGÀNH
                // -----------------------------------------------

                majorId:
                    selectedMajor.id,

                majorName:
                    getMajorName(
                        selectedMajor
                    ),


                // -----------------------------------------------
                // MÔN HỌC
                // -----------------------------------------------

                subjectId:
                    selectedSubject.id,

                subjectName:
                    selectedSubject.subjectName ||
                    selectedSubject.name ||
                    selectedSubject.title ||
                    "",

                subjectCode:
                    selectedSubject.subjectCode ||
                    selectedSubject.code ||
                    "",


                // -----------------------------------------------
                // GIẢNG VIÊN
                // -----------------------------------------------

                teacherId:
                    user?.id ||
                    user?.userId ||
                    null,

                teacherName:
                    user?.fullName ||
                    user?.name ||
                    user?.username ||
                    "",


                // -----------------------------------------------
                // CÂU HỎI
                // -----------------------------------------------

                question:
                    question.trim(),


                // -----------------------------------------------
                // ĐÁP ÁN
                // -----------------------------------------------

                options:
                    options,

                correctAnswer:
                    correctAnswer,


                // -----------------------------------------------
                // ĐỘ KHÓ
                // -----------------------------------------------

                difficulty:
                    difficulty,


                // -----------------------------------------------
                // ĐIỂM
                // -----------------------------------------------

                point:
                    Number(point),


                // -----------------------------------------------
                // TRẠNG THÁI
                // -----------------------------------------------

                status:
                    "active"
            };


            console.log(
                "QUESTION DATA:",
                questionData
            );


            // ====================================================
            // CẬP NHẬT
            // ====================================================

            if (isEditMode) {

                const result =
                    await updateQuestion(
                        questionId,
                        questionData
                    );


                if (!result?.success) {

                    Alert.alert(
                        "Lỗi",
                        result?.message ||
                        "Không thể cập nhật câu hỏi."
                    );

                    return;
                }


                Alert.alert(
                    "Thành công",
                    "Cập nhật câu hỏi thành công.",
                    [
                        {
                            text: "OK",
                            onPress: () =>
                                navigation.goBack()
                        }
                    ]
                );

                return;
            }


            // ====================================================
            // TẠO MỚI
            // ====================================================

            const result =
                await createQuestion(
                    questionData
                );


            if (!result?.success) {

                Alert.alert(
                    "Lỗi",
                    result?.message ||
                    "Không thể tạo câu hỏi."
                );

                return;
            }


            Alert.alert(
                "Thành công",
                "Tạo câu hỏi thành công.",
                [
                    {
                        text: "OK",
                        onPress: () =>
                            navigation.goBack()
                    }
                ]
            );

        } catch (error) {

            console.log(
                "SAVE QUESTION ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Có lỗi xảy ra khi lưu câu hỏi."
            );

        } finally {

            setSaving(false);
        }
    };


    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {

        return (

            <SafeAreaView
                style={
                    styles.loadingContainer
                }
            >

                <ActivityIndicator
                    size="large"
                    color="#0068B7"
                />

                <Text
                    style={
                        styles.loadingText
                    }
                >
                    Đang tải dữ liệu...
                </Text>

            </SafeAreaView>
        );
    }


    // ============================================================
    // DANH SÁCH MÔN THEO NGÀNH
    // ============================================================

    const availableSubjects =
        getSubjectsForMajor();


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <SafeAreaView
            style={
                styles.container
            }
        >

            <KeyboardAvoidingView
                style={{
                    flex: 1
                }}
                behavior={
                    Platform.OS === "ios"
                        ? "padding"
                        : undefined
                }
            >

                <ScrollView
                    contentContainerStyle={
                        styles.content
                    }
                    keyboardShouldPersistTaps="handled"
                >

                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <View
                        style={
                            styles.header
                        }
                    >

                        <TouchableOpacity
                            style={
                                styles.backButton
                            }
                            onPress={() =>
                                navigation.goBack()
                            }
                        >

                            <Text
                                style={
                                    styles.backText
                                }
                            >
                                ←
                            </Text>

                        </TouchableOpacity>


                        <View
                            style={
                                styles.headerCenter
                            }
                        >

                            <Text
                                style={
                                    styles.headerTitle
                                }
                            >
                                {isEditMode
                                    ? "Sửa câu hỏi"
                                    : "Tạo câu hỏi"}
                            </Text>

                            <Text
                                style={
                                    styles.headerSubtitle
                                }
                            >
                                Khoa → Ngành → Môn học
                            </Text>

                        </View>

                    </View>


                    {/* ==================================================
                        1. KHOA
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            1. Chọn khoa
                        </Text>


                        <TouchableOpacity
                            style={
                                styles.selectBox
                            }
                            onPress={() => {

                                setShowFacultyList(
                                    !showFacultyList
                                );

                                setShowMajorList(false);
                                setShowSubjectList(false);

                            }}
                        >

                            <View
                                style={
                                    styles.selectContent
                                }
                            >

                                <Text
                                    style={
                                        selectedFaculty
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {selectedFaculty
                                        ? getFacultyName(
                                            selectedFaculty
                                        )
                                        : "Chọn khoa"}
                                </Text>

                            </View>

                            <Text
                                style={
                                    styles.arrowText
                                }
                            >
                                {showFacultyList
                                    ? "▲"
                                    : "▼"}
                            </Text>

                        </TouchableOpacity>


                        {showFacultyList && (

                            <View
                                style={
                                    styles.dropdown
                                }
                            >

                                {faculties.length === 0 ? (

                                    <Text
                                        style={
                                            styles.noDataText
                                        }
                                    >
                                        Chưa có khoa.
                                    </Text>

                                ) : (

                                    faculties.map(
                                        faculty => {

                                            const selected =
                                                selectedFaculty &&
                                                String(
                                                    selectedFaculty.id
                                                ) ===
                                                String(
                                                    faculty.id
                                                );

                                            return (

                                                <TouchableOpacity
                                                    key={
                                                        String(
                                                            faculty.id
                                                        )
                                                    }
                                                    style={[
                                                        styles.dropdownItem,
                                                        selected &&
                                                        styles.dropdownItemSelected
                                                    ]}
                                                    onPress={() =>
                                                        handleSelectFaculty(
                                                            faculty
                                                        )
                                                    }
                                                >

                                                    <Text
                                                        style={[
                                                            styles.dropdownItemText,
                                                            selected &&
                                                            styles.dropdownItemTextSelected
                                                        ]}
                                                    >
                                                        {getFacultyName(
                                                            faculty
                                                        )}
                                                    </Text>

                                                </TouchableOpacity>
                                            );
                                        }
                                    )

                                )}

                            </View>
                        )}

                    </View>


                    {/* ==================================================
                        2. NGÀNH
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            2. Chọn ngành
                        </Text>


                        <TouchableOpacity
                            style={[
                                styles.selectBox,
                                !selectedFaculty &&
                                styles.selectDisabled
                            ]}
                            disabled={
                                !selectedFaculty
                            }
                            onPress={() => {

                                setShowMajorList(
                                    !showMajorList
                                );

                                setShowFacultyList(false);
                                setShowSubjectList(false);

                            }}
                        >

                            <View
                                style={
                                    styles.selectContent
                                }
                            >

                                <Text
                                    style={
                                        selectedMajor
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {selectedMajor
                                        ? getMajorName(
                                            selectedMajor
                                        )
                                        : selectedFaculty
                                            ? "Chọn ngành"
                                            : "Vui lòng chọn khoa trước"}
                                </Text>

                            </View>

                            <Text
                                style={
                                    styles.arrowText
                                }
                            >
                                {showMajorList
                                    ? "▲"
                                    : "▼"}
                            </Text>

                        </TouchableOpacity>


                        {showMajorList && (

                            <View
                                style={
                                    styles.dropdown
                                }
                            >

                                {majors.length === 0 ? (

                                    <Text
                                        style={
                                            styles.noDataText
                                        }
                                    >
                                        Khoa này chưa có ngành.
                                    </Text>

                                ) : (

                                    majors.map(
                                        major => {

                                            const selected =
                                                selectedMajor &&
                                                String(
                                                    selectedMajor.id
                                                ) ===
                                                String(
                                                    major.id
                                                );

                                            return (

                                                <TouchableOpacity
                                                    key={
                                                        String(
                                                            major.id
                                                        )
                                                    }
                                                    style={[
                                                        styles.dropdownItem,
                                                        selected &&
                                                        styles.dropdownItemSelected
                                                    ]}
                                                    onPress={() =>
                                                        handleSelectMajor(
                                                            major
                                                        )
                                                    }
                                                >

                                                    <Text
                                                        style={[
                                                            styles.dropdownItemText,
                                                            selected &&
                                                            styles.dropdownItemTextSelected
                                                        ]}
                                                    >
                                                        {getMajorName(
                                                            major
                                                        )}
                                                    </Text>

                                                </TouchableOpacity>
                                            );
                                        }
                                    )

                                )}

                            </View>
                        )}

                    </View>


                    {/* ==================================================
                        3. MÔN HỌC
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            3. Chọn môn học
                        </Text>


                        <TouchableOpacity
                            style={[
                                styles.selectBox,
                                !selectedMajor &&
                                styles.selectDisabled
                            ]}
                            disabled={
                                !selectedMajor
                            }
                            onPress={() => {

                                setShowSubjectList(
                                    !showSubjectList
                                );

                                setShowFacultyList(false);
                                setShowMajorList(false);

                            }}
                        >

                            <View
                                style={
                                    styles.selectContent
                                }
                            >

                                <Text
                                    style={
                                        selectedSubject
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {selectedSubject
                                        ? getSubjectName(
                                            selectedSubject
                                        )
                                        : selectedMajor
                                            ? "Chọn môn học"
                                            : "Vui lòng chọn ngành trước"}
                                </Text>

                            </View>

                            <Text
                                style={
                                    styles.arrowText
                                }
                            >
                                {showSubjectList
                                    ? "▲"
                                    : "▼"}
                            </Text>

                        </TouchableOpacity>


                        {showSubjectList && (

                            <View
                                style={
                                    styles.dropdown
                                }
                            >

                                {availableSubjects.length === 0 ? (

                                    <Text
                                        style={
                                            styles.noDataText
                                        }
                                    >
                                        Ngành này chưa có môn học.
                                    </Text>

                                ) : (

                                    availableSubjects.map(
                                        subject => {

                                            const selected =
                                                selectedSubject &&
                                                String(
                                                    selectedSubject.id
                                                ) ===
                                                String(
                                                    subject.id
                                                );

                                            return (

                                                <TouchableOpacity
                                                    key={
                                                        String(
                                                            subject.id
                                                        )
                                                    }
                                                    style={[
                                                        styles.dropdownItem,
                                                        selected &&
                                                        styles.dropdownItemSelected
                                                    ]}
                                                    onPress={() =>
                                                        handleSelectSubject(
                                                            subject
                                                        )
                                                    }
                                                >

                                                    <View
                                                        style={
                                                            styles.subjectDropdownContent
                                                        }
                                                    >

                                                        <Text
                                                            style={[
                                                                styles.dropdownItemText,
                                                                selected &&
                                                                styles.dropdownItemTextSelected
                                                            ]}
                                                        >
                                                            {getSubjectName(
                                                                subject
                                                            )}
                                                        </Text>

                                                        {(subject.subjectCode ||
                                                            subject.code) ? (

                                                            <Text
                                                                style={
                                                                    styles.subjectCode
                                                                }
                                                            >
                                                                {subject.subjectCode ||
                                                                    subject.code}
                                                            </Text>

                                                        ) : null}

                                                    </View>

                                                </TouchableOpacity>
                                            );
                                        }
                                    )

                                )}

                            </View>
                        )}

                    </View>


                    {/* ==================================================
                        4. NỘI DUNG CÂU HỎI
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            4. Nội dung câu hỏi
                        </Text>


                        <Text
                            style={
                                styles.label
                            }
                        >
                            Câu hỏi
                        </Text>


                        <TextInput
                            style={
                                styles.questionInput
                            }
                            placeholder="Nhập nội dung câu hỏi..."
                            placeholderTextColor="#999"
                            value={question}
                            onChangeText={
                                setQuestion
                            }
                            multiline
                            textAlignVertical="top"
                        />

                    </View>


                    {/* ==================================================
                        5. ĐÁP ÁN
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            5. Các đáp án
                        </Text>


                        {/* A */}

                        <View
                            style={
                                styles.optionRow
                            }
                        >

                            <TouchableOpacity
                                style={[
                                    styles.answerButton,
                                    correctAnswer === "A" &&
                                    styles.answerButtonSelected
                                ]}
                                onPress={() =>
                                    handleSelectCorrectAnswer(
                                        "A"
                                    )
                                }
                            >

                                <Text
                                    style={[
                                        styles.answerButtonText,
                                        correctAnswer === "A" &&
                                        styles.answerButtonTextSelected
                                    ]}
                                >
                                    A
                                </Text>

                            </TouchableOpacity>


                            <TextInput
                                style={
                                    styles.optionInput
                                }
                                placeholder="Đáp án A"
                                placeholderTextColor="#999"
                                value={optionA}
                                onChangeText={
                                    setOptionA
                                }
                            />

                        </View>


                        {/* B */}

                        <View
                            style={
                                styles.optionRow
                            }
                        >

                            <TouchableOpacity
                                style={[
                                    styles.answerButton,
                                    correctAnswer === "B" &&
                                    styles.answerButtonSelected
                                ]}
                                onPress={() =>
                                    handleSelectCorrectAnswer(
                                        "B"
                                    )
                                }
                            >

                                <Text
                                    style={[
                                        styles.answerButtonText,
                                        correctAnswer === "B" &&
                                        styles.answerButtonTextSelected
                                    ]}
                                >
                                    B
                                </Text>

                            </TouchableOpacity>


                            <TextInput
                                style={
                                    styles.optionInput
                                }
                                placeholder="Đáp án B"
                                placeholderTextColor="#999"
                                value={optionB}
                                onChangeText={
                                    setOptionB
                                }
                            />

                        </View>


                        {/* C */}

                        <View
                            style={
                                styles.optionRow
                            }
                        >

                            <TouchableOpacity
                                style={[
                                    styles.answerButton,
                                    correctAnswer === "C" &&
                                    styles.answerButtonSelected
                                ]}
                                onPress={() =>
                                    handleSelectCorrectAnswer(
                                        "C"
                                    )
                                }
                            >

                                <Text
                                    style={[
                                        styles.answerButtonText,
                                        correctAnswer === "C" &&
                                        styles.answerButtonTextSelected
                                    ]}
                                >
                                    C
                                </Text>

                            </TouchableOpacity>


                            <TextInput
                                style={
                                    styles.optionInput
                                }
                                placeholder="Đáp án C"
                                placeholderTextColor="#999"
                                value={optionC}
                                onChangeText={
                                    setOptionC
                                }
                            />

                        </View>


                        {/* D */}

                        <View
                            style={
                                styles.optionRow
                            }
                        >

                            <TouchableOpacity
                                style={[
                                    styles.answerButton,
                                    correctAnswer === "D" &&
                                    styles.answerButtonSelected
                                ]}
                                onPress={() =>
                                    handleSelectCorrectAnswer(
                                        "D"
                                    )
                                }
                            >

                                <Text
                                    style={[
                                        styles.answerButtonText,
                                        correctAnswer === "D" &&
                                        styles.answerButtonTextSelected
                                    ]}
                                >
                                    D
                                </Text>

                            </TouchableOpacity>


                            <TextInput
                                style={
                                    styles.optionInput
                                }
                                placeholder="Đáp án D"
                                placeholderTextColor="#999"
                                value={optionD}
                                onChangeText={
                                    setOptionD
                                }
                            />

                        </View>


                        <Text
                            style={
                                styles.helperText
                            }
                        >
                            Nhấn A/B/C/D để chọn đáp án đúng.
                        </Text>

                    </View>


                    {/* ==================================================
                        6. ĐỘ KHÓ
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            6. Độ khó
                        </Text>


                        <View
                            style={
                                styles.difficultyRow
                            }
                        >

                            {[
                                {
                                    value: "Easy",
                                    label: "Dễ"
                                },
                                {
                                    value: "Medium",
                                    label: "Trung bình"
                                },
                                {
                                    value: "Hard",
                                    label: "Khó"
                                }

                            ].map(item => {

                                const selected =
                                    difficulty ===
                                    item.value;


                                return (

                                    <TouchableOpacity
                                        key={
                                            item.value
                                        }
                                        style={[
                                            styles.difficultyButton,
                                            selected &&
                                            styles.difficultySelected
                                        ]}
                                        onPress={() =>
                                            handleSelectDifficulty(
                                                item.value
                                            )
                                        }
                                    >

                                        <Text
                                            style={[
                                                styles.difficultyText,
                                                selected &&
                                                styles.difficultyTextSelected
                                            ]}
                                        >
                                            {item.label}
                                        </Text>

                                    </TouchableOpacity>

                                );

                            })}

                        </View>

                    </View>


                    {/* ==================================================
                        7. ĐIỂM
                    ================================================== */}

                    <View
                        style={
                            styles.card
                        }
                    >

                        <Text
                            style={
                                styles.sectionTitle
                            }
                        >
                            7. Điểm
                        </Text>


                        <TextInput
                            style={
                                styles.pointInput
                            }
                            value={point}
                            onChangeText={
                                setPoint
                            }
                            keyboardType="decimal-pad"
                            placeholder="1"
                            placeholderTextColor="#999"
                        />

                    </View>


                    {/* ==================================================
                        SAVE
                    ================================================== */}

                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            saving &&
                            styles.saveButtonDisabled
                        ]}
                        onPress={
                            handleSave
                        }
                        disabled={
                            saving
                        }
                    >

                        {saving ? (

                            <ActivityIndicator
                                color="#FFFFFF"
                            />

                        ) : (

                            <Text
                                style={
                                    styles.saveButtonText
                                }
                            >
                                {isEditMode
                                    ? "LƯU THAY ĐỔI"
                                    : "TẠO CÂU HỎI"}
                            </Text>

                        )}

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
                    >

                        <Text
                            style={
                                styles.cancelButtonText
                            }
                        >
                            Hủy
                        </Text>

                    </TouchableOpacity>

                </ScrollView>

            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}


// ============================================================
// STYLE
// ============================================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F4F7FB"
    },

    loadingText: {
        marginTop: 12,
        color: "#666",
        fontSize: 14
    },

    content: {
        paddingBottom: 40
    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#0068B7",
        paddingHorizontal: 16,
        paddingVertical: 16
    },

    backButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor:
            "rgba(255,255,255,0.15)",
        justifyContent: "center",
        alignItems: "center"
    },

    backText: {
        color: "#FFFFFF",
        fontSize: 27
    },

    headerCenter: {
        flex: 1,
        marginLeft: 14
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 21,
        fontWeight: "700"
    },

    headerSubtitle: {
        color: "#D9EEFF",
        fontSize: 13,
        marginTop: 3
    },


    // ========================================================
    // CARD
    // ========================================================

    card: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 14,
        marginTop: 14,
        padding: 16,
        borderRadius: 14,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 5,
        shadowOffset: {
            width: 0,
            height: 2
        },
        elevation: 2
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#1E293B",
        marginBottom: 14
    },


    // ========================================================
    // SELECT
    // ========================================================

    selectBox: {
        minHeight: 50,
        borderWidth: 1,
        borderColor: "#D6DCE5",
        borderRadius: 10,
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FAFBFC"
    },

    selectDisabled: {
        backgroundColor: "#F1F3F5",
        borderColor: "#E2E5E8"
    },

    selectContent: {
        flex: 1
    },

    selectText: {
        color: "#1E293B",
        fontSize: 14,
        fontWeight: "600"
    },

    placeholderText: {
        color: "#999999",
        fontSize: 14
    },

    arrowText: {
        color: "#0068B7",
        fontSize: 13,
        marginLeft: 10
    },


    // ========================================================
    // DROPDOWN
    // ========================================================

    dropdown: {
        marginTop: 7,
        borderWidth: 1,
        borderColor: "#DCE2E8",
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        overflow: "hidden"
    },

    dropdownItem: {
        paddingHorizontal: 14,
        paddingVertical: 13,
        borderBottomWidth: 1,
        borderBottomColor: "#EEF1F4"
    },

    dropdownItemSelected: {
        backgroundColor: "#EEF7FF"
    },

    dropdownItemText: {
        color: "#334155",
        fontSize: 14,
        fontWeight: "500"
    },

    dropdownItemTextSelected: {
        color: "#0068B7",
        fontWeight: "700"
    },

    noDataText: {
        textAlign: "center",
        color: "#94A3B8",
        fontSize: 13,
        paddingVertical: 18
    },

    subjectDropdownContent: {
        flex: 1
    },

    subjectCode: {
        color: "#7A8694",
        fontSize: 11,
        marginTop: 3
    },


    // ========================================================
    // LABEL
    // ========================================================

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
        marginBottom: 8
    },


    // ========================================================
    // QUESTION
    // ========================================================

    questionInput: {
        minHeight: 120,
        borderWidth: 1,
        borderColor: "#D6DCE5",
        borderRadius: 10,
        padding: 13,
        fontSize: 15,
        color: "#111827",
        backgroundColor: "#FAFBFC"
    },


    // ========================================================
    // ANSWERS
    // ========================================================

    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12
    },

    answerButton: {
        width: 44,
        height: 44,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#CDD5DF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10,
        backgroundColor: "#FFFFFF"
    },

    answerButtonSelected: {
        backgroundColor: "#0068B7",
        borderColor: "#0068B7"
    },

    answerButtonText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#475569"
    },

    answerButtonTextSelected: {
        color: "#FFFFFF"
    },

    optionInput: {
        flex: 1,
        height: 44,
        borderWidth: 1,
        borderColor: "#D6DCE5",
        borderRadius: 10,
        paddingHorizontal: 13,
        fontSize: 14,
        color: "#111827",
        backgroundColor: "#FAFBFC"
    },

    helperText: {
        fontSize: 12,
        color: "#7A8694",
        marginTop: 2
    },


    // ========================================================
    // DIFFICULTY
    // ========================================================

    difficultyRow: {
        flexDirection: "row",
        gap: 8
    },

    difficultyButton: {
        flex: 1,
        minHeight: 42,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: "#D5DCE5",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 5
    },

    difficultySelected: {
        backgroundColor: "#0068B7",
        borderColor: "#0068B7"
    },

    difficultyText: {
        color: "#475569",
        fontSize: 13,
        fontWeight: "600"
    },

    difficultyTextSelected: {
        color: "#FFFFFF"
    },


    // ========================================================
    // POINT
    // ========================================================

    pointInput: {
        width: 120,
        height: 46,
        borderWidth: 1,
        borderColor: "#D6DCE5",
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#111827",
        backgroundColor: "#FAFBFC"
    },


    // ========================================================
    // SAVE
    // ========================================================

    saveButton: {
        marginHorizontal: 14,
        marginTop: 20,
        height: 52,
        borderRadius: 12,
        backgroundColor: "#0068B7",
        justifyContent: "center",
        alignItems: "center"
    },

    saveButtonDisabled: {
        opacity: 0.7
    },

    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700"
    },


    // ========================================================
    // CANCEL
    // ========================================================

    cancelButton: {
        marginHorizontal: 14,
        marginTop: 10,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFFFFF"
    },

    cancelButtonText: {
        color: "#475569",
        fontSize: 15,
        fontWeight: "600"
    }

});

