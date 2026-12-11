/**
 * ============================================================
 * QuestionManagementScreen.js
 * ------------------------------------------------------------
 * Quản lý ngân hàng câu hỏi của giảng viên
 *
 * Chức năng:
 * - Xem danh sách câu hỏi
 * - Tìm kiếm câu hỏi
 * - Lọc theo khoa, ngành và môn học
 * - Lọc theo độ khó
 * - Tạo câu hỏi
 * - Sửa câu hỏi
 * - Xóa câu hỏi
 * - Chỉ hiển thị câu hỏi của giảng viên đang đăng nhập
 *
 * LƯU Ý:
 * - Không hiển thị nội dung câu hỏi ở màn hình này.
 * - Nội dung câu hỏi được xem/chỉnh sửa trong CreateQuestionScreen.
 * ============================================================
 */

import React, {
    useCallback,
    useRef,
    useState
} from "react";

import {
    SafeAreaView,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
    Modal,
    Pressable,
    ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getAllQuestions,
    deleteQuestion
} from "../../services/questionService";

import {
    getCurrentUser
} from "../../services/authService";

import {
    getFaculties
} from "../../services/facultyService";

import {
    getSubjects
} from "../../services/subjectService";

import defaultSubjects from "../../data/subjects";


export default function QuestionManagementScreen({
    navigation
}) {

    const [questions, setQuestions] = useState([]);

    const [searchText, setSearchText] =
        useState("");

    const [difficulty, setDifficulty] =
        useState("all");

    const [subjectFilter, setSubjectFilter] =
        useState("all");

    const [faculties, setFaculties] =
        useState([]);

    const [subjects, setSubjects] =
        useState([]);

    const [facultyFilter, setFacultyFilter] =
        useState(null);

    const [majorFilter, setMajorFilter] =
        useState(null);

    const [pickerType, setPickerType] =
        useState(null);

    const suppressPickerOpen = useRef(false);

    const [user, setUser] =
        useState(null);

    const [loading, setLoading] =
        useState(true);


    // ========================================================
    // LOAD CÂU HỎI
    // ========================================================

    useFocusEffect(
        useCallback(() => {

            loadQuestions();

        }, [])
    );


    const loadQuestions = async () => {

        try {

            setLoading(true);


            // =================================================
            // LẤY GIẢNG VIÊN ĐANG ĐĂNG NHẬP
            // =================================================

            let currentUser =
                await getCurrentUser();

            setUser(currentUser);

            const [facultyData, subjectData] =
                await Promise.all([
                    getFaculties(),
                    getSubjects()
                ]);

            setFaculties(
                Array.isArray(facultyData)
                    ? facultyData
                    : []
            );
            setSubjects(
                Array.isArray(subjectData)
                    ? subjectData
                    : []
            );


            // =================================================
            // LẤY TẤT CẢ CÂU HỎI
            // =================================================

            let allQuestions =
                getAllQuestions();


            // Nếu service trả Promise
            if (
                allQuestions &&
                typeof allQuestions.then ===
                    "function"
            ) {

                allQuestions =
                    await allQuestions;
            }


            // Đảm bảo luôn là Array
            if (!Array.isArray(allQuestions)) {

                allQuestions = [];
            }


            // =================================================
            // CHỈ LẤY CÂU HỎI CỦA GIẢNG VIÊN
            // =================================================

            let teacherQuestions =
                allQuestions;


            if (currentUser) {

                // Kiểm tra dữ liệu câu hỏi
                // có teacherId hay không

                const hasTeacherId =
                    allQuestions.some(
                        item =>
                            item.teacherId !==
                                undefined &&
                            item.teacherId !==
                                null
                    );


                if (hasTeacherId) {

                    teacherQuestions =
                        allQuestions.filter(
                            item =>
                                String(
                                    item.teacherId
                                ) ===
                                String(
                                    currentUser.id
                                )
                        );
                }
            }


            setQuestions(
                teacherQuestions
            );

        } catch (error) {

            console.log(
                "LỖI TẢI CÂU HỎI:",
                error
            );

            setQuestions([]);


            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách câu hỏi."
            );

        } finally {

            setLoading(false);
        }
    };


    // ========================================================
    // LẤY TÊN MÔN HỌC
    // ========================================================

    const getSubjectName = (
        question
    ) => {

        const subject =
            [...subjects, ...defaultSubjects].find(
                item =>
                    String(item.id) ===
                    String(question?.subjectId)
            );


        return (
            question?.subjectName ||
            subject?.name ||
            subject?.subjectName ||
            subject?.title ||
            `Môn ${question?.subjectId || ""}`
        );
    };

    const allMajorOptions =
        faculties.flatMap(faculty =>
            (Array.isArray(faculty.majors)
                ? faculty.majors
                : []
            ).map(major => ({
                ...major,
                facultyId: faculty.id,
                facultyName:
                    faculty.name ||
                    faculty.facultyName ||
                    ""
            }))
        );

    const majorOptions =
        facultyFilter
            ? allMajorOptions.filter(
                  major =>
                      String(major.facultyId) ===
                      String(facultyFilter.id)
              )
            : allMajorOptions;

    const filterSubjects = [
        ...defaultSubjects.filter(
            defaultSubject =>
                !subjects.some(
                    subject =>
                        String(subject.id) ===
                        String(defaultSubject.id)
                )
        ),
        ...subjects
    ];

    const subjectOptions =
        filterSubjects.filter(subject => {
            if (
                !facultyFilter &&
                !majorFilter
            ) {
                return true;
            }

            const subjectHasMajorId =
                subject.majorId !== undefined &&
                subject.majorId !== null &&
                subject.majorId !== "";
            const subjectMajor =
                (facultyFilter
                    ? majorOptions
                    : allMajorOptions
                ).find(
                    major =>
                        subjectHasMajorId &&
                        String(major.id) ===
                            String(subject.majorId)
                );
            const subjectFacultyId =
                subject.facultyId ||
                subjectMajor?.facultyId;

            if (
                facultyFilter &&
                (
                    !subjectFacultyId ||
                    String(subjectFacultyId) !==
                        String(facultyFilter.id)
                )
            ) {
                return false;
            }

            if (majorFilter) {
                return (
                    subjectHasMajorId &&
                    String(subject.majorId) ===
                        String(majorFilter.id)
                );
            }

            return Boolean(subjectFacultyId);
        });

    const selectedSubject =
        subjectFilter === "all"
            ? null
            : filterSubjects.find(
                  subject =>
                      String(subject.id) ===
                      String(subjectFilter)
              );

    const pickerOptions =
        pickerType === "faculty"
            ? faculties
            : pickerType === "major"
              ? majorOptions
              : pickerType === "subject"
                ? subjectOptions
                : [];

    const pickerTitle =
        pickerType === "faculty"
            ? "Chọn khoa"
            : pickerType === "major"
              ? "Chọn ngành"
              : "Chọn môn học";

    const getPickerOptionLabel = (item) =>
        pickerType === "faculty"
            ? item.name || item.facultyName || "Khoa"
            : pickerType === "major"
              ? [
                    item.name || item.majorName || "Ngành",
                    item.facultyName
                ].filter(Boolean).join(" · ")
              : item.subjectName ||
                item.name ||
                item.title ||
                `Môn ${item.id}`;

    const openPicker = (type) => {
        if (!suppressPickerOpen.current) {
            setPickerType(type);
        }
    };

    const closePicker = () => {
        suppressPickerOpen.current = true;
        setPickerType(null);
        setTimeout(() => {
            suppressPickerOpen.current = false;
        }, 150);
    };

    const handlePickerSelect = (item) => {
        if (pickerType === "faculty") {
            setFacultyFilter(item);
            setMajorFilter(null);
            setSubjectFilter("all");
        } else if (pickerType === "major") {
            const selectedFaculty =
                faculties.find(
                    faculty =>
                        String(faculty.id) ===
                        String(item.facultyId)
                );
            setMajorFilter(item);
            setFacultyFilter(selectedFaculty || null);
            setSubjectFilter("all");
        } else {
            setSubjectFilter(String(item.id));
        }

        closePicker();
    };

    const getQuestionMajorName = (question) => {
        const subject =
            filterSubjects.find(
                item =>
                    String(item.id) ===
                    String(question?.subjectId)
            );

        const major =
            allMajorOptions.find(
                item =>
                    String(item.id) ===
                        String(question?.majorId || subject?.majorId) &&
                    (
                        !question?.facultyId ||
                        String(item.facultyId) ===
                            String(question.facultyId)
                    )
            );

        return (
            question?.majorName ||
            subject?.majorName ||
            major?.name ||
            major?.majorName ||
            (typeof question?.major === "string"
                ? question.major
                : "") ||
            "Chưa xác định"
        );
    };


    // ========================================================
    // LẤY ĐỘ KHÓ
    // ========================================================

    const getDifficultyText = (
        value
    ) => {

        switch (value) {

            case "Easy":
                return "Dễ";

            case "Medium":
                return "Trung bình";

            case "Hard":
                return "Khó";

            default:
                return "Chưa xác định";
        }
    };


    // ========================================================
    // LỌC CÂU HỎI
    // ========================================================

    const filteredQuestions =
        questions.filter(item => {

            const text =
                searchText
                    .trim()
                    .toLowerCase();


            /*
             * Mặc dù màn hình không hiển thị
             * nội dung câu hỏi, vẫn cho phép
             * tìm kiếm theo nội dung.
             */

            const questionText =
                String(
                    item.question ||
                    item.content ||
                    ""
                ).toLowerCase();


            const matchSearch =
                !text ||
                questionText.includes(text);


            // ------------------------------------------------
            // LỌC ĐỘ KHÓ
            // ------------------------------------------------

            const matchDifficulty =
                difficulty === "all" ||
                item.difficulty ===
                    difficulty;


            // ------------------------------------------------
            // LỌC MÔN
            // ------------------------------------------------

            const matchSubject =
                subjectFilter === "all" ||
                String(
                    item.subjectId
                ) ===
                String(
                    subjectFilter
                );

            const questionSubject =
                filterSubjects.find(
                    subject =>
                        String(subject.id) ===
                        String(item.subjectId)
                );
            const questionMajorId =
                item.majorId || questionSubject?.majorId;
            const questionMajorName =
                item.majorName ||
                questionSubject?.majorName ||
                (typeof item.major === "string"
                    ? item.major
                    : "");
            const questionFacultyId =
                item.facultyId ||
                questionSubject?.facultyId ||
                allMajorOptions.find(major =>
                    String(major.id) ===
                        String(questionMajorId) &&
                    (
                        !questionMajorName ||
                        String(
                            major.name || major.majorName || ""
                        )
                            .trim()
                            .toLowerCase() ===
                            questionMajorName.trim().toLowerCase()
                    ) &&
                    (
                        !item.facultyId ||
                        String(major.facultyId) ===
                            String(item.facultyId)
                    )
                )?.facultyId;
            const matchFaculty =
                !facultyFilter ||
                (
                    questionFacultyId &&
                    String(questionFacultyId) ===
                        String(facultyFilter.id)
                );
            const matchMajor =
                !majorFilter ||
                (
                    questionMajorId
                        ? String(questionMajorId) ===
                              String(majorFilter.id) &&
                          (
                              !questionMajorName ||
                              questionMajorName.trim().toLowerCase() ===
                                  String(
                                      majorFilter.name ||
                                      majorFilter.majorName ||
                                      ""
                                  )
                                      .trim()
                                      .toLowerCase()
                          ) &&
                          (
                              !questionFacultyId ||
                              String(questionFacultyId) ===
                                  String(majorFilter.facultyId)
                          )
                        : questionMajorName
                          ? questionMajorName.trim().toLowerCase() ===
                                String(
                                    majorFilter.name ||
                                    majorFilter.majorName ||
                                    ""
                                )
                                    .trim()
                                    .toLowerCase() &&
                            (
                                !questionFacultyId ||
                                String(questionFacultyId) ===
                                    String(majorFilter.facultyId)
                            )
                          : Boolean(questionFacultyId) &&
                            String(questionFacultyId) ===
                                String(majorFilter.facultyId)
                );


            return (
                matchSearch &&
                matchDifficulty &&
                matchSubject &&
                matchFaculty &&
                matchMajor
            );
        });


    // ========================================================
    // XÓA CÂU HỎI
    // ========================================================

    const handleDelete = (
        question
    ) => {

        Alert.alert(
            "Xóa câu hỏi",

            "Bạn có chắc chắn muốn xóa câu hỏi này không?",

            [
                {
                    text: "Hủy",

                    style: "cancel"
                },

                {
                    text: "Xóa",

                    style: "destructive",

                    onPress: async () => {

                        try {

                            let result =
                                deleteQuestion(
                                    question.id
                                );


                            // Nếu service trả Promise
                            if (
                                result &&
                                typeof result.then ===
                                    "function"
                            ) {

                                await result;
                            }


                            Alert.alert(
                                "Thành công",
                                "Đã xóa câu hỏi."
                            );


                            // Tải lại danh sách
                            loadQuestions();

                        } catch (error) {

                            console.log(
                                "LỖI XÓA CÂU HỎI:",
                                error
                            );


                            Alert.alert(
                                "Lỗi",
                                "Không thể xóa câu hỏi."
                            );
                        }
                    }
                }
            ]
        );
    };


    // ========================================================
    // TẠO CÂU HỎI
    // ========================================================

    const handleCreateQuestion = () => {

        navigation.navigate(
            "CreateQuestion"
        );
    };


    // ========================================================
    // SỬA CÂU HỎI
    // ========================================================

    const handleEditQuestion = (
        question
    ) => {

        navigation.navigate(
            "CreateQuestion",
            {
                question
            }
        );
    };


    // ========================================================
    // RENDER CÂU HỎI
    // ========================================================

    const renderQuestion = ({
        item,
        index
    }) => {

        // ----------------------------------------------------
        // XÁC ĐỊNH STYLE ĐỘ KHÓ
        // ----------------------------------------------------

        const difficultyStyle =
            item.difficulty === "Easy"

                ? styles.easyBadge

                : item.difficulty ===
                    "Medium"

                    ? styles.mediumBadge

                    : item.difficulty ===
                        "Hard"

                        ? styles.hardBadge

                        : styles.defaultBadge;


        return (

            <View
                style={
                    styles.questionCard
                }
            >

                {/* =================================================
                    HEADER
                ================================================= */}

                <View
                    style={
                        styles.questionHeader
                    }
                >

                    <View
                        style={
                            styles.questionTitleBox
                        }
                    >

                        <Text
                            style={
                                styles.questionNumber
                            }
                        >
                            Câu {index + 1}
                        </Text>


                        <Text
                            style={
                                styles.questionIdSmall
                            }
                        >
                            ID: {item.id}
                        </Text>

                    </View>


                    {/* ĐỘ KHÓ */}

                    <View
                        style={[
                            styles.difficultyBadge,
                            difficultyStyle
                        ]}
                    >

                        <Text
                            style={
                                styles.difficultyText
                            }
                        >
                            {getDifficultyText(
                                item.difficulty
                            )}
                        </Text>

                    </View>

                </View>


                {/* =================================================
                    THÔNG TIN
                    Không hiển thị nội dung câu hỏi
                ================================================= */}

                <View
                    style={
                        styles.infoContainer
                    }
                >

                    {/* MÔN HỌC */}

                    <View
                        style={
                            styles.infoItem
                        }
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Môn học
                        </Text>


                        <Text
                            numberOfLines={1}
                            style={
                                styles.infoValue
                            }
                        >
                            📚{" "}
                            {getSubjectName(
                                item
                            )}
                        </Text>

                    </View>


                    {/* ĐIỂM */}

                    <View
                        style={
                            styles.infoItem
                        }
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Điểm
                        </Text>


                        <Text
                            style={
                                styles.infoValue
                            }
                        >
                            ⭐{" "}
                            {item.point || 1}
                        </Text>

                    </View>

                </View>

                <Text style={styles.majorInfo}>
                    Ngành: {getQuestionMajorName(item)}
                </Text>


                {/* =================================================
                    TRẠNG THÁI
                ================================================= */}

                <View
                    style={
                        styles.statusRow
                    }
                >

                    <Text
                        style={
                            styles.statusText
                        }
                    >
                        ●{" "}
                        {item.status ===
                        "active"
                            ? "Đang sử dụng"
                            : "Không hoạt động"}
                    </Text>

                </View>


                {/* =================================================
                    ACTION
                ================================================= */}

                <View
                    style={
                        styles.actionRow
                    }
                >

                    {/* SỬA */}

                    <TouchableOpacity
                        style={
                            styles.editButton
                        }
                        onPress={() =>
                            handleEditQuestion(
                                item
                            )
                        }
                        activeOpacity={0.8}
                    >

                        <Text
                            style={
                                styles.editText
                            }
                        >
                            ✏️ Sửa
                        </Text>

                    </TouchableOpacity>


                    {/* XÓA */}

                    <TouchableOpacity
                        style={
                            styles.deleteButton
                        }
                        onPress={() =>
                            handleDelete(
                                item
                            )
                        }
                        activeOpacity={0.8}
                    >

                        <Text
                            style={
                                styles.deleteText
                            }
                        >
                            🗑️ Xóa
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>
        );
    };


    // ========================================================
    // EMPTY
    // ========================================================

    const renderEmpty = () => {

        // ----------------------------------------------------
        // ĐANG TẢI
        // ----------------------------------------------------

        if (loading) {

            return (

                <View
                    style={
                        styles.emptyBox
                    }
                >

                    <Text
                        style={
                            styles.emptyIcon
                        }
                    >
                        ⏳
                    </Text>


                    <Text
                        style={
                            styles.emptyTitle
                        }
                    >
                        Đang tải...
                    </Text>

                </View>
            );
        }


        // ----------------------------------------------------
        // KHÔNG CÓ CÂU HỎI
        // ----------------------------------------------------

        return (

            <View
                style={
                    styles.emptyBox
                }
            >

                <Text
                    style={
                        styles.emptyIcon
                    }
                >
                    ❓
                </Text>


                <Text
                    style={
                        styles.emptyTitle
                    }
                >
                    Không có câu hỏi
                </Text>


                <Text
                    style={
                        styles.emptyText
                    }
                >
                    Chưa có câu hỏi phù hợp
                    với điều kiện tìm kiếm.
                </Text>


                <TouchableOpacity
                    style={
                        styles.emptyButton
                    }
                    onPress={
                        handleCreateQuestion
                    }
                    activeOpacity={0.8}
                >

                    <Text
                        style={
                            styles.emptyButtonText
                        }
                    >
                        + Tạo câu hỏi
                    </Text>

                </TouchableOpacity>

            </View>
        );
    };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView
            style={
                styles.container
            }
        >

            {/* =================================================
                THANH TÌM KIẾM
            ================================================= */}

            <View
                style={
                    styles.searchBox
                }
            >

                <Text
                    style={
                        styles.searchIcon
                    }
                >
                    🔍
                </Text>


                <TextInput
                    style={
                        styles.searchInput
                    }
                    placeholder="Tìm kiếm câu hỏi..."
                    placeholderTextColor="#999999"
                    value={searchText}
                    onChangeText={
                        setSearchText
                    }
                />

            </View>


            {/* =================================================
                ĐỘ KHÓ
            ================================================= */}

            <Text
                style={
                    styles.filterTitle
                }
            >
                Độ khó
            </Text>


            <View
                style={
                    styles.filterContainer
                }
            >

                <FilterButton
                    title="Tất cả"
                    active={
                        difficulty ===
                        "all"
                    }
                    onPress={() =>
                        setDifficulty(
                            "all"
                        )
                    }
                />


                <FilterButton
                    title="Dễ"
                    active={
                        difficulty ===
                        "Easy"
                    }
                    onPress={() =>
                        setDifficulty(
                            "Easy"
                        )
                    }
                />


                <FilterButton
                    title="Trung bình"
                    active={
                        difficulty ===
                        "Medium"
                    }
                    onPress={() =>
                        setDifficulty(
                            "Medium"
                        )
                    }
                />


                <FilterButton
                    title="Khó"
                    active={
                        difficulty ===
                        "Hard"
                    }
                    onPress={() =>
                        setDifficulty(
                            "Hard"
                        )
                    }
                />

            </View>


            <View style={styles.academicFilters}>
                <View style={styles.academicFilterRow}>
                    <View style={styles.academicFilter}>
                        <Text style={styles.academicFilterTitle}>Khoa</Text>
                        <TouchableOpacity
                            style={styles.pickerField}
                            onPress={() => openPicker("faculty")}
                            activeOpacity={0.8}
                        >
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.pickerFieldText,
                                    !facultyFilter && styles.pickerPlaceholder
                                ]}
                            >
                                {facultyFilter?.name ||
                                    facultyFilter?.facultyName ||
                                    "Tất cả khoa"}
                            </Text>
                            <Ionicons
                                name="chevron-down"
                                size={18}
                                color="#667085"
                            />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.academicFilter}>
                        <Text style={styles.academicFilterTitle}>Ngành</Text>
                        <TouchableOpacity
                            style={styles.pickerField}
                            onPress={() => openPicker("major")}
                            activeOpacity={0.8}
                        >
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.pickerFieldText,
                                    !majorFilter && styles.pickerPlaceholder
                                ]}
                            >
                                {majorFilter
                                    ? `${majorFilter.name || majorFilter.majorName} · ${majorFilter.facultyName}`
                                    : "Tất cả ngành"}
                            </Text>
                            <Ionicons
                                name="chevron-down"
                                size={18}
                                color="#667085"
                            />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.academicFilter}>
                    <Text style={styles.academicFilterTitle}>Môn học</Text>
                    <TouchableOpacity
                        style={styles.pickerField}
                        onPress={() => openPicker("subject")}
                        activeOpacity={0.8}
                    >
                        <Text
                            numberOfLines={1}
                            style={[
                                styles.pickerFieldText,
                                !selectedSubject && styles.pickerPlaceholder
                            ]}
                        >
                            {selectedSubject
                                ? selectedSubject.subjectName ||
                                  selectedSubject.name ||
                                  selectedSubject.title
                                : "Tất cả môn học"}
                        </Text>
                        <Ionicons
                            name="chevron-down"
                            size={18}
                            color="#667085"
                        />
                    </TouchableOpacity>
                </View>
            </View>


            {/* =================================================
                NÚT TẠO CÂU HỎI
            ================================================= */}

            <TouchableOpacity
                style={
                    styles.createButton
                }
                onPress={
                    handleCreateQuestion
                }
                activeOpacity={0.85}
            >

                <Text
                    style={
                        styles.createButtonText
                    }
                >
                    + Tạo câu hỏi
                </Text>

            </TouchableOpacity>


            {/* =================================================
                THỐNG KÊ
            ================================================= */}

            <View
                style={
                    styles.countBox
                }
            >

                <View
                    style={
                        styles.countContent
                    }
                >

                    <Text
                        style={
                            styles.countLabel
                        }
                    >
                        Câu hỏi của bạn
                    </Text>


                    <Text
                        style={
                            styles.countText
                        }
                    >
                        Đang hiển thị{" "}

                        <Text
                            style={
                                styles.countNumber
                            }
                        >
                            {
                                filteredQuestions.length
                            }
                        </Text>

                        {" "}câu hỏi
                    </Text>

                </View>


                <View
                    style={
                        styles.totalBadge
                    }
                >

                    <Text
                        style={
                            styles.totalBadgeText
                        }
                    >
                        {
                            questions.length
                        }
                    </Text>

                </View>

            </View>


            {/* =================================================
                DANH SÁCH CÂU HỎI
            ================================================= */}

            <FlatList
                data={
                    filteredQuestions
                }
                keyExtractor={item =>
                    String(item.id)
                }
                renderItem={
                    renderQuestion
                }
                ListEmptyComponent={
                    renderEmpty
                }
                contentContainerStyle={
                    filteredQuestions.length ===
                    0
                        ? styles.emptyList
                        : styles.listContent
                }
                showsVerticalScrollIndicator={
                    false
            }
            />

            <Modal
                animationType="fade"
                transparent
                visible={Boolean(pickerType)}
                onRequestClose={closePicker}
            >
                <View style={styles.modalOverlay}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Đóng danh sách chọn"
                        style={styles.modalBackdrop}
                        onPressIn={event => event.stopPropagation()}
                        onPress={event => {
                            event.stopPropagation();
                            closePicker();
                        }}
                    />
                    <View style={styles.pickerPanel}>
                        <View style={styles.pickerHeader}>
                            <Text style={styles.pickerTitle}>
                                {pickerTitle}
                            </Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel="Đóng"
                                onPress={event => {
                                    event.stopPropagation();
                                    closePicker();
                                }}
                                onPressIn={event => event.stopPropagation()}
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
                            <TouchableOpacity
                                style={styles.pickerOption}
                                onPressIn={event =>
                                    event.stopPropagation()
                                }
                                onPress={event => {
                                    event.stopPropagation();
                                    if (pickerType === "faculty") {
                                        setFacultyFilter(null);
                                        setMajorFilter(null);
                                        setSubjectFilter("all");
                                    } else if (pickerType === "major") {
                                        setMajorFilter(null);
                                        setSubjectFilter("all");
                                    } else {
                                        setSubjectFilter("all");
                                    }
                                    closePicker();
                                }}
                            >
                                <Text style={styles.pickerOptionText}>
                                    {pickerType === "faculty"
                                        ? "Tất cả khoa"
                                        : pickerType === "major"
                                          ? "Tất cả ngành"
                                          : "Tất cả môn học"}
                                </Text>
                                {(
                                    pickerType === "faculty"
                                        ? !facultyFilter
                                        : pickerType === "major"
                                          ? !majorFilter
                                          : subjectFilter === "all"
                                ) && (
                                    <Ionicons
                                        name="checkmark"
                                        size={20}
                                        color="#1976D2"
                                    />
                                )}
                            </TouchableOpacity>

                            {pickerOptions.length === 0 ? (
                                <Text style={styles.pickerEmpty}>
                                    {pickerType === "faculty"
                                        ? "Chưa có khoa trong danh mục."
                                        : pickerType === "major"
                                          ? "Khoa này chưa có ngành."
                                          : "Chưa có môn học được gắn với khoa/ngành đã chọn."}
                                </Text>
                            ) : (
                                pickerOptions.map(item => {
                                    const isSelected =
                                        pickerType === "faculty"
                                            ? String(item.id) ===
                                              String(facultyFilter?.id)
                                            : pickerType === "major"
                                              ? String(item.id) ===
                                                    String(majorFilter?.id) &&
                                                String(item.facultyId) ===
                                                    String(majorFilter?.facultyId)
                                              : String(item.id) ===
                                                String(subjectFilter);

                                    return (
                                        <TouchableOpacity
                                            key={
                                                pickerType === "major"
                                                    ? `${item.facultyId}:${item.id}`
                                                    : String(item.id)
                                            }
                                            accessibilityRole="button"
                                            accessibilityState={{
                                                selected: isSelected
                                            }}
                                            style={[
                                                styles.pickerOption,
                                                isSelected &&
                                                    styles.pickerOptionSelected
                                            ]}
                                            onPressIn={event =>
                                                event.stopPropagation()
                                            }
                                            onPress={event => {
                                                event.stopPropagation();
                                                handlePickerSelect(item);
                                            }}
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
                                })
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}


// ============================================================
// FILTER BUTTON
// ============================================================

const FilterButton = ({
    title,
    active,
    onPress
}) => {

    return (

        <TouchableOpacity
            style={[
                styles.filterButton,

                active &&
                    styles.activeFilter
            ]}
            onPress={onPress}
            activeOpacity={0.8}
        >

            <Text
                style={[
                    styles.filterText,

                    active &&
                        styles.activeFilterText
                ]}
            >
                {title}
            </Text>

        </TouchableOpacity>
    );
};


// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },


    // ========================================================
    // SEARCH
    // ========================================================

    searchBox: {
        marginHorizontal: 15,
        marginTop: 12,
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        height: 46,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 13,
        elevation: 2
    },

    searchIcon: {
        fontSize: 18,
        marginRight: 8
    },

    searchInput: {
        flex: 1,
        fontSize: 14,
        color: "#222222"
    },


    // ========================================================
    // FILTER TITLE
    // ========================================================

    filterTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#444444",
        marginHorizontal: 15,
        marginTop: 9,
        marginBottom: 5
    },


    // ========================================================
    // DIFFICULTY FILTER
    // ========================================================

    filterContainer: {
        flexDirection: "row",
        paddingHorizontal: 12
    },

    filterButton: {
        flex: 1,
        marginHorizontal: 3,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E1E5EA"
    },

    activeFilter: {
        backgroundColor: "#005BAC",
        borderColor: "#005BAC"
    },

    filterText: {
        fontSize: 11,
        fontWeight: "600",
        color: "#555555"
    },

    activeFilterText: {
        color: "#FFFFFF"
    },


    academicFilters: {
        flexDirection: "column",
        marginHorizontal: 15,
        marginTop: 9,
        gap: 8
    },

    academicFilterRow: {
        flexDirection: "row",
        gap: 10
    },

    academicFilter: {
        flex: 1,
        minWidth: 0
    },

    academicFilterTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#444444",
        marginBottom: 5
    },

    pickerField: {
        minHeight: 44,
        backgroundColor: "#FFFFFF",
        borderRadius: 9,
        borderWidth: 1,
        borderColor: "#D8E1EA",
        paddingHorizontal: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },

    pickerFieldText: {
        flex: 1,
        color: "#222222",
        fontSize: 12,
        fontWeight: "600",
        marginRight: 5
    },

    pickerPlaceholder: {
        color: "#667085",
        fontWeight: "400"
    },

    modalOverlay: {
        flex: 1,
        justifyContent: "flex-end"
    },

    modalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(16, 24, 40, 0.45)"
    },

    pickerPanel: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 24,
        maxHeight: "78%"
    },

    pickerHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EAECF0"
    },

    pickerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#005BAC"
    },

    pickerCloseButton: {
        padding: 4
    },

    pickerOption: {
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#EAECF0"
    },

    pickerOptionSelected: {
        backgroundColor: "#EAF4FF"
    },

    pickerOptionText: {
        flex: 1,
        color: "#344054",
        fontSize: 14
    },

    pickerOptionTextSelected: {
        color: "#005BAC",
        fontWeight: "700"
    },

    pickerEmpty: {
        padding: 20,
        color: "#667085",
        textAlign: "center"
    },


    // ========================================================
    // CREATE BUTTON
    // ========================================================

    createButton: {
        marginHorizontal: 15,
        marginTop: 10,
        backgroundColor: "#005BAC",
        borderRadius: 10,
        paddingVertical: 11,
        alignItems: "center",
        justifyContent: "center",
        elevation: 2
    },

    createButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "bold"
    },


    // ========================================================
    // COUNT
    // ========================================================

    countBox: {
        marginHorizontal: 15,
        marginTop: 9,
        marginBottom: 2,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        paddingHorizontal: 15,
        paddingVertical: 9,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        elevation: 1
    },

    countContent: {
        flex: 1
    },

    countLabel: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#333333"
    },

    countText: {
        fontSize: 11,
        color: "#777777",
        marginTop: 2
    },

    countNumber: {
        color: "#005BAC",
        fontWeight: "bold"
    },

    totalBadge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#E8F3FF",
        justifyContent: "center",
        alignItems: "center"
    },

    totalBadgeText: {
        color: "#005BAC",
        fontWeight: "bold",
        fontSize: 15
    },


    // ========================================================
    // LIST
    // ========================================================

    listContent: {
        padding: 15,
        paddingTop: 8,
        paddingBottom: 40
    },

    emptyList: {
        flexGrow: 1,
        padding: 15,
        justifyContent: "center"
    },


    // ========================================================
    // QUESTION CARD
    // ========================================================

    questionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 15,
        marginBottom: 12,
        elevation: 2
    },

    questionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12
    },

    questionTitleBox: {
        flex: 1
    },

    questionNumber: {
        fontSize: 14,
        color: "#005BAC",
        fontWeight: "bold"
    },

    questionIdSmall: {
        fontSize: 10,
        color: "#AAAAAA",
        marginTop: 3
    },


    // ========================================================
    // DIFFICULTY BADGE
    // ========================================================

    difficultyBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10
    },

    defaultBadge: {
        backgroundColor: "#EEEEEE"
    },

    easyBadge: {
        backgroundColor: "#DFF5E5"
    },

    mediumBadge: {
        backgroundColor: "#FFF1CC"
    },

    hardBadge: {
        backgroundColor: "#FFE0E0"
    },

    difficultyText: {
        fontSize: 10,
        fontWeight: "bold",
        color: "#555555"
    },


    // ========================================================
    // INFO
    // ========================================================

    infoContainer: {
        flexDirection: "row",
        marginBottom: 10
    },

    infoItem: {
        flex: 1
    },

    infoLabel: {
        color: "#999999",
        fontSize: 10,
        marginBottom: 3
    },

    infoValue: {
        color: "#555555",
        fontSize: 12,
        fontWeight: "600"
    },

    majorInfo: {
        color: "#555555",
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 10
    },


    // ========================================================
    // STATUS
    // ========================================================

    statusRow: {
        borderTopWidth: 1,
        borderTopColor: "#EEEEEE",
        paddingTop: 8,
        marginBottom: 10
    },

    statusText: {
        color: "#299447",
        fontSize: 10,
        fontWeight: "600"
    },


    // ========================================================
    // ACTION
    // ========================================================

    actionRow: {
        flexDirection: "row"
    },

    editButton: {
        flex: 1,
        backgroundColor: "#EAF4FF",
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
        marginRight: 5
    },

    editText: {
        color: "#005BAC",
        fontWeight: "bold",
        fontSize: 12
    },

    deleteButton: {
        flex: 1,
        backgroundColor: "#FFF0F0",
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: "center",
        marginLeft: 5
    },

    deleteText: {
        color: "#D93025",
        fontWeight: "bold",
        fontSize: 12
    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyBox: {
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        padding: 30,
        alignItems: "center",
        elevation: 2
    },

    emptyIcon: {
        fontSize: 40,
        marginBottom: 10
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#222222"
    },

    emptyText: {
        textAlign: "center",
        color: "#777777",
        fontSize: 13,
        marginTop: 7,
        lineHeight: 19
    },

    emptyButton: {
        marginTop: 18,
        backgroundColor: "#005BAC",
        paddingHorizontal: 20,
        paddingVertical: 11,
        borderRadius: 9
    },

    emptyButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    }

});