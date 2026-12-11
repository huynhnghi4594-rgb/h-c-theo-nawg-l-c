/**
 * ============================================================
 * ExamListScreen.js
 * ------------------------------------------------------------
 * Danh sách đề kiểm tra dành cho Sinh viên
 *
 * Chức năng:
 * - Hiển thị danh sách đề kiểm tra
 * - Lấy dữ liệu từ AsyncStorage
 * - Chỉ hiển thị đề đang hoạt động
 * - Tìm kiếm đề
 * - Xem thông tin đề
 * - Nhấn "Làm bài" để vào EnterExamCode / Test
 * - Làm mới danh sách
 *
 * ============================================================
 */

import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    ScrollView,
    TextInput,
    Alert,
    RefreshControl
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import AsyncStorage
    from "@react-native-async-storage/async-storage";

import {
    getCurrentStoredUser
} from "../../services/storageService";

import {
    getAssignmentsForStudent,
    getStudentAssignmentProgress,
    updateStudentAssignmentProgress
} from "../../services/assignmentService";


// ============================================================
// STORAGE KEY
// ============================================================

const EXAMS_STORAGE_KEY =
    "@adaptive_learning_exams";


// ============================================================
// SCREEN
// ============================================================

export default function ExamListScreen({
    navigation,
    route
}) {

    // ========================================================
    // USER
    // ========================================================

    const [user, setUser] = useState(
        route?.params?.user || null
    );


    // ========================================================
    // STATE
    // ========================================================

    const [
        exams,
        setExams
    ] = useState([]);


    const [
        searchText,
        setSearchText
    ] = useState("");


    const [
        refreshing,
        setRefreshing
    ] = useState(false);


    const [
        loading,
        setLoading
    ] = useState(true);

    const [assignmentProgress, setAssignmentProgress] =
        useState({});

    const [selectedStatus, setSelectedStatus] =
        useState("all");

    const [selectedMajor, setSelectedMajor] =
        useState("all");

    const [majorFilterOpen, setMajorFilterOpen] =
        useState(false);

    useEffect(() => {
        if (user?.majorId) {
            setSelectedMajor(
                `${user.facultyId || ""}:${user.majorId}`
            );
        }
    }, [user?.facultyId, user?.majorId]);


    // ========================================================
    // ĐỌC DANH SÁCH ĐỀ
    // ========================================================

    const loadExams =
        useCallback(async () => {

            try {

                setLoading(true);

                const currentUser =
                    route?.params?.user ||
                    await getCurrentStoredUser();

                setUser(currentUser);

                if (!currentUser) {
                    setExams([]);
                    setAssignmentProgress({});
                    return;
                }

                const studentId =
                    currentUser.id ||
                    currentUser.username ||
                    currentUser.studentCode ||
                    currentUser.code;

                const [
                    assignments,
                    progress
                ] = await Promise.all([
                    getAssignmentsForStudent(currentUser),
                    getStudentAssignmentProgress(studentId)
                ]);

                setAssignmentProgress(progress);

                const data =
                    await AsyncStorage.getItem(
                        EXAMS_STORAGE_KEY
                    );


                if (!data) {

                    setExams([]);

                    return;

                }


                const parsed =
                    JSON.parse(data);


                if (!Array.isArray(parsed)) {

                    setExams([]);

                    return;

                }

                const assignedExamIds =
                    new Set(
                        assignments.map(
                            assignment =>
                                String(assignment.examId)
                        )
                    );


                // ------------------------------------------------
                // CHỈ LẤY ĐỀ ĐÃ GIAO VÀ ĐANG MỞ
                // ------------------------------------------------

                const assignmentByExamId =
                    new Map(
                        assignments.map(assignment => [
                            String(assignment.examId),
                            assignment
                        ])
                    );

                const activeExams =
                    parsed.filter(item => {
                        const isAssigned =
                            assignedExamIds.has(
                                String(item.id)
                            );

                        const isAvailable =
                            !item.status ||
                            item.status === "active" ||
                            item.status === "published";

                        return isAssigned && isAvailable;

                    }).map(item => {
                        const assignment =
                            assignmentByExamId.get(
                                String(item.id)
                            );

                        return {
                            ...item,
                            assignmentFacultyId:
                                assignment?.facultyId,
                            assignmentMajorId:
                                assignment?.majorId,
                            assignmentSubjectId:
                                assignment?.subjectId
                        };
                    });


                // ------------------------------------------------
                // SẮP XẾP MỚI NHẤT TRƯỚC
                // ------------------------------------------------

                activeExams.sort(
                    (a, b) => {

                        const dateA =
                            new Date(
                                a.createdAt || 0
                            ).getTime();


                        const dateB =
                            new Date(
                                b.createdAt || 0
                            ).getTime();


                        return dateB - dateA;

                    }
                );


                setExams(
                    activeExams
                );


            } catch (error) {

                console.log(
                    "LOAD EXAMS ERROR:",
                    error
                );


                Alert.alert(
                    "Lỗi",
                    "Không thể tải danh sách đề kiểm tra."
                );


                setExams([]);

            } finally {

                setLoading(false);

            }

        }, [route?.params?.user]);


    // ========================================================
    // LOAD KHI MỞ SCREEN
    // ========================================================

    useFocusEffect(

        useCallback(() => {

            loadExams();

        }, [loadExams])

    );


    // ========================================================
    // REFRESH
    // ========================================================

    const handleRefresh =
        async () => {

            try {

                setRefreshing(true);

                await loadExams();

            } finally {

                setRefreshing(false);

            }

        };


    // ========================================================
    // TÌM KIẾM
    // ========================================================

    const studentMajorId = user?.majorId || "";
    const studentMajorKey =
        `${user?.facultyId || ""}:${studentMajorId}`;
    const studentMajorName =
        user?.major ||
        user?.majorName ||
        (studentMajorId
            ? `Ngành ${studentMajorId}`
            : "Ngành của tôi");

    const getExamMajorKey = exam =>
        `${exam.assignmentFacultyId ||
            exam.facultyId ||
            user?.facultyId ||
            ""}:${
            exam.assignmentMajorId ||
            exam.majorId ||
            studentMajorId
        }`;

    const selectedSubjectId =
        route?.params?.subjectId;
    const selectedSubjectName =
        String(
            route?.params?.subjectName || ""
        ).trim();
    const hasSubjectFilter =
        (selectedSubjectId !== undefined &&
            selectedSubjectId !== null &&
            String(selectedSubjectId) !== "") ||
        Boolean(selectedSubjectName);

    const filteredExams =
        exams.filter(exam => {
            const examStatus =
                assignmentProgress[String(exam.id)] ||
                "not_started";

            const examSubjectId =
                exam.subjectId ??
                exam.assignmentSubjectId;
            const examSubjectName =
                String(
                    exam.subject || exam.subjectName || ""
                )
                    .trim()
                    .toLowerCase();
            const matchesSubjectId =
                selectedSubjectId !== undefined &&
                selectedSubjectId !== null &&
                String(selectedSubjectId) !== "" &&
                String(examSubjectId ?? "") ===
                    String(selectedSubjectId);
            const matchesSubjectName =
                Boolean(selectedSubjectName) &&
                examSubjectName ===
                    selectedSubjectName.toLowerCase();

            if (
                hasSubjectFilter &&
                !matchesSubjectId &&
                !matchesSubjectName
            ) {
                return false;
            }

            if (
                selectedMajor !== "all" &&
                getExamMajorKey(exam) !== selectedMajor
            ) {
                return false;
            }

            if (
                selectedStatus !== "all" &&
                examStatus !== selectedStatus
            ) {
                return false;
            }

            const keyword =
                searchText.trim().toLowerCase();

            if (!keyword) {
                return true;
            }

            const title =
                String(exam.title || exam.name || "")
                    .toLowerCase();
            const code =
                String(exam.code || "")
                    .toLowerCase();
            const subject =
                String(exam.subject || exam.subjectName || "")
                    .toLowerCase();

            return (
                title.includes(keyword) ||
                code.includes(keyword) ||
                subject.includes(keyword)
            );
        });


    // ========================================================
    // ĐI TỚI LÀM BÀI
    // ========================================================

    const handleStartExam = async exam => {
        if (!exam) {
            return;
        }

        const studentId =
            user?.id ||
            user?.username ||
            user?.studentCode ||
            user?.code;
        const result =
            await updateStudentAssignmentProgress(
                studentId,
                exam.id,
                "in_progress"
            );

        if (!result.success) {
            Alert.alert("Lỗi", result.message);
            return;
        }

        setAssignmentProgress(current => ({
            ...current,
            [String(exam.id)]: "in_progress"
        }));

        navigation.navigate("Exam", {
            exam,
            user
        });
    };

    // ========================================================
    // NHẬP MÃ ĐỀ
    // ========================================================

    const handleEnterCode =
        () => {

            navigation.navigate(
                "EnterExamCode",
                {
                    user: user
                }
            );

        };


    // ========================================================
    // CHI TIẾT ĐỀ
    // ========================================================

    const handleExamDetail =
        (exam) => {

            Alert.alert(

                exam.title ||
                exam.name ||
                "Đề kiểm tra",

                "Mã đề: " +
                String(
                    exam.code || "N/A"
                ) +
                "\n\n" +

                "Môn học: " +
                String(
                    exam.subject ||
                    exam.subjectName ||
                    "Chưa xác định"
                ) +
                "\n\n" +

                "Thời gian: " +
                String(
                    exam.duration || 0
                ) +
                " phút\n\n" +

                "Số câu: " +
                String(
                    exam.questionCount ||
                    (
                        Array.isArray(
                            exam.questions
                        )
                            ? exam.questions.length
                            : 0
                    )
                ) +
                " câu",

                [

                    {
                        text: "Đóng",
                        style: "cancel"
                    },

                    {
                        text: "Làm bài",
                        onPress: () =>
                            handleStartExam(exam)
                    }

                ]

            );

        };


    // ========================================================
    // HIỂN THỊ MỨC ĐỘ
    // ========================================================

    const getDifficultyText =
        (difficulty) => {

            switch (
                String(
                    difficulty || ""
                ).toLowerCase()
            ) {

                case "easy":

                    return "Dễ";

                case "hard":

                    return "Khó";

                case "medium":

                    return "Trung bình";

                default:

                    return (
                        difficulty ||
                        "Trung bình"
                    );

            }

        };


    // ========================================================
    // ITEM
    // ========================================================

    const renderExam =
        ({ item }) => {

            const questionCount =

                item.questionCount ||

                (
                    Array.isArray(
                        item.questions
                    )
                        ? item.questions.length
                        : 0
                );


            return (

                <View
                    style={styles.examCard}
                >

                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <View
                        style={
                            styles.examHeader
                        }
                    >

                        <View
                            style={
                                styles.examIcon
                            }
                        >

                            <Text
                                style={
                                    styles.examIconText
                                }
                            >
                                📝
                            </Text>

                        </View>


                        <View
                            style={
                                styles.examTitleContainer
                            }
                        >

                            <Text
                                style={
                                    styles.examTitle
                                }
                                numberOfLines={2}
                            >
                                {item.title ||
                                    item.name ||
                                    "Đề kiểm tra"}
                            </Text>


                            <Text
                                style={
                                    styles.examCode
                                }
                            >
                                Mã đề:{" "}
                                {item.code ||
                                    "N/A"}
                            </Text>

                        </View>

                    </View>


                    {/* ==================================================
                        MÔN HỌC
                    ================================================== */}

                    <View
                        style={
                            styles.subjectBox
                        }
                    >

                        <Text
                            style={
                                styles.subjectText
                            }
                        >
                            📚{" "}
                            {item.subject ||
                                item.subjectName ||
                                "Chưa xác định"}
                        </Text>

                    </View>


                    {/* ==================================================
                        THÔNG TIN
                    ================================================== */}

                    <View
                        style={
                            styles.infoRow
                        }
                    >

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
                                Thời gian
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {item.duration || 0}
                                {" "}phút
                            </Text>

                        </View>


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
                                Số câu
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {questionCount}
                                {" "}câu
                            </Text>

                        </View>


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
                                Mức độ
                            </Text>


                            <Text
                                style={
                                    styles.infoValue
                                }
                            >
                                {getDifficultyText(
                                    item.difficulty
                                )}
                            </Text>

                        </View>

                    </View>


                    {/* ==================================================
                        BUTTONS
                    ================================================== */}

                    <View
                        style={
                            styles.buttonRow
                        }
                    >

                        <TouchableOpacity

                            style={
                                styles.detailButton
                            }

                            activeOpacity={0.8}

                            onPress={() =>
                                handleExamDetail(
                                    item
                                )
                            }

                        >

                            <Text
                                style={
                                    styles.detailButtonText
                                }
                            >
                                Chi tiết
                            </Text>

                        </TouchableOpacity>


                        <TouchableOpacity

                            style={
                                styles.startButton
                            }

                            activeOpacity={0.8}

                            onPress={() =>
                                handleStartExam(
                                    item
                                )
                            }

                        >

                            <Text
                                style={
                                    styles.startButtonText
                                }
                            >
                                LÀM BÀI
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            );

        };


    // ========================================================
    // EMPTY
    // ========================================================

    const renderEmpty =
        () => {

            if (loading) {

                return (

                    <View
                        style={
                            styles.emptyContainer
                        }
                    >

                        <Text
                            style={
                                styles.emptyIcon
                            }
                        >
                            📋
                        </Text>


                        <Text
                            style={
                                styles.emptyTitle
                            }
                        >
                            Chưa có đề kiểm tra
                        </Text>


                        <Text
                            style={
                                styles.emptyText
                            }
                        >
                            Chưa có đề kiểm tra nào được giao
                            cho ngành hoặc lớp của bạn.
                        </Text>

                    </View>

                );

            }


            if (searchText.trim()) {

                return (

                    <View
                        style={
                            styles.emptyContainer
                        }
                    >

                        <Text
                            style={
                                styles.emptyIcon
                            }
                        >
                            🔍
                        </Text>


                        <Text
                            style={
                                styles.emptyTitle
                            }
                        >
                            Không tìm thấy
                        </Text>


                        <Text
                            style={
                                styles.emptyText
                            }
                        >
                            Không có đề kiểm tra phù hợp
                            với từ khóa "{searchText}".
                        </Text>

                    </View>

                );

            }

            if (hasSubjectFilter) {
                return (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyTitle}>
                            Chưa có đề cho môn học
                        </Text>
                        <Text style={styles.emptyText}>
                            Chưa có đề kiểm tra nào được giao cho môn{" "}
                            {selectedSubjectName || selectedSubjectId}.
                        </Text>
                    </View>
                );
            }

            if (
                selectedStatus !== "all" ||
                selectedMajor !== "all"
            ) {
                const statusLabels = {
                    not_started: "Chưa làm",
                    in_progress: "Đang làm",
                    completed: "Đã hoàn thành"
                };
                const emptyMessage =
                    selectedStatus !== "all"
                        ? `Không có đề ở trạng thái ${statusLabels[selectedStatus]}.`
                        : `Ngành ${studentMajorName} chưa có đề được giao.`;

                return (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyTitle}>
                            Chưa có đề phù hợp
                        </Text>
                        <Text style={styles.emptyText}>
                            {emptyMessage}
                        </Text>
                    </View>
                );
            }


            return (

                <View
                    style={
                        styles.emptyContainer
                    }
                >

                    <Text
                        style={
                            styles.emptyIcon
                        }
                    >
                        📋
                    </Text>


                    <Text
                        style={
                            styles.emptyTitle
                        }
                    >
                        Chưa có đề kiểm tra
                    </Text>


                    <Text
                        style={
                            styles.emptyText
                        }
                    >
                        Khi giảng viên giao đề cho ngành
                        hoặc lớp của bạn, đề sẽ xuất hiện ở đây.
                    </Text>

                </View>

            );

        };


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <SafeAreaView
            style={styles.container}
        >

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
                        Đề kiểm tra
                    </Text>


                    <Text
                        style={
                            styles.headerSubtitle
                        }
                    >
                        {hasSubjectFilter
                            ? `Môn: ${
                                selectedSubjectName ||
                                selectedSubjectId
                            }`
                            : "Đề được giao theo ngành hoặc lớp của bạn"}
                    </Text>

                </View>


                <TouchableOpacity

                    style={
                        styles.codeButton
                    }

                    onPress={
                        handleEnterCode
                    }

                >

                    <Text
                        style={
                            styles.codeButtonText
                        }
                    >
                        + Mã đề
                    </Text>

                </TouchableOpacity>

            </View>


            {/* ==================================================
                SEARCH
            ================================================== */}

            <View
                style={
                    styles.searchContainer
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

                    value={searchText}

                    onChangeText={
                        setSearchText
                    }

                    placeholder="Tìm theo tên, mã đề hoặc môn học"

                    placeholderTextColor="#999"

                    autoCapitalize="none"

                    autoCorrect={false}

                />


                {searchText.length > 0 && (

                    <TouchableOpacity

                        onPress={() =>
                            setSearchText("")
                        }

                    >

                        <Text
                            style={
                                styles.clearSearch
                            }
                        >
                            ×
                        </Text>

                    </TouchableOpacity>

                )}

            </View>

            <View style={styles.filterSection}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterRow}
                >
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={() => setSelectedStatus("all")}
                        style={[
                            styles.filterChip,
                            selectedStatus === "all" &&
                                styles.filterChipActive
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterChipText,
                                selectedStatus === "all" &&
                                    styles.filterChipTextActive
                            ]}
                        >
                            Tất cả
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={() =>
                            setMajorFilterOpen(open => !open)
                        }
                        style={[
                            styles.filterChip,
                            selectedMajor !== "all" &&
                                styles.filterChipActive
                        ]}
                    >
                        <Text
                            numberOfLines={1}
                            style={[
                                styles.filterChipText,
                                styles.majorFilterText,
                                selectedMajor !== "all" &&
                                    styles.filterChipTextActive
                            ]}
                        >
                            {selectedMajor === "all"
                                ? "Ngành: Tất cả"
                                : `Ngành: ${studentMajorName}`}
                            {"  ▾"}
                        </Text>
                    </TouchableOpacity>

                    {[
                        {
                            id: "not_started",
                            label: "Chưa làm"
                        },
                        {
                            id: "in_progress",
                            label: "Đang làm"
                        },
                        {
                            id: "completed",
                            label: "Đã hoàn thành"
                        }
                    ].map(filter => (
                        <TouchableOpacity
                            key={filter.id}
                            accessibilityRole="button"
                            onPress={() =>
                                setSelectedStatus(filter.id)
                            }
                            style={[
                                styles.filterChip,
                                selectedStatus === filter.id &&
                                    styles.filterChipActive
                            ]}
                        >
                            <Text
                                style={[
                                    styles.filterChipText,
                                    selectedStatus === filter.id &&
                                        styles.filterChipTextActive
                                ]}
                            >
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {majorFilterOpen && (
                    <View style={styles.majorDropdown}>
                        <TouchableOpacity
                            accessibilityRole="button"
                            onPress={() => {
                                setSelectedMajor("all");
                                setMajorFilterOpen(false);
                            }}
                            style={styles.majorOption}
                        >
                            <Text style={styles.majorOptionText}>
                                Tất cả ngành
                            </Text>
                            {selectedMajor === "all" && (
                                <Text style={styles.majorOptionCheck}>
                                    ✓
                                </Text>
                            )}
                        </TouchableOpacity>
                        {studentMajorId ? (
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => {
                                    setSelectedMajor(studentMajorKey);
                                    setMajorFilterOpen(false);
                                }}
                                style={styles.majorOption}
                            >
                                <Text
                                    numberOfLines={1}
                                    style={styles.majorOptionText}
                                >
                                    {studentMajorName}
                                </Text>
                                {selectedMajor === studentMajorKey && (
                                    <Text style={styles.majorOptionCheck}>
                                        ✓
                                    </Text>
                                )}
                            </TouchableOpacity>
                        ) : (
                            <Text style={styles.majorMissingText}>
                                Tài khoản chưa có ngành học.
                            </Text>
                        )}
                    </View>
                )}
            </View>

            {/* ==================================================
                COUNT
            ================================================== */}

            <View
                style={
                    styles.countContainer
                }
            >

                <Text
                    style={
                        styles.countText
                    }
                >
                    {filteredExams.length}
                    {" "}đề kiểm tra
                </Text>

            </View>


            {/* ==================================================
                LIST
            ================================================== */}

            <FlatList

                data={
                    filteredExams
                }

                keyExtractor={
                    (item, index) =>
                        String(
                            item.id ||
                            item.code ||
                            index
                        )
                }

                renderItem={
                    renderExam
                }

                ListEmptyComponent={
                    renderEmpty
                }

                contentContainerStyle={

                    filteredExams.length === 0
                        ? styles.emptyList
                        : styles.list

                }

                refreshControl={

                    <RefreshControl

                        refreshing={
                            refreshing
                        }

                        onRefresh={
                            handleRefresh
                        }

                    />

                }

                showsVerticalScrollIndicator={
                    false
                }

            />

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


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        flexDirection: "row",

        alignItems: "center",

        paddingHorizontal: 16,

        paddingTop: 12,

        paddingBottom: 12,

        backgroundColor: "#FFFFFF",

        elevation: 3

    },


    backButton: {

        width: 42,

        height: 42,

        borderRadius: 12,

        backgroundColor: "#F5F7FA",

        justifyContent: "center",

        alignItems: "center"

    },


    backText: {

        fontSize: 34,

        lineHeight: 38,

        color: "#1976D2"

    },


    headerContent: {

        flex: 1,

        marginLeft: 12

    },


    headerTitle: {

        fontSize: 21,

        fontWeight: "bold",

        color: "#212121"

    },


    headerSubtitle: {

        fontSize: 12,

        color: "#757575",

        marginTop: 2

    },


    codeButton: {

        paddingHorizontal: 12,

        paddingVertical: 9,

        borderRadius: 10,

        backgroundColor: "#E3F2FD"

    },


    codeButtonText: {

        color: "#1976D2",

        fontWeight: "bold",

        fontSize: 12

    },


    // ========================================================
    // SEARCH
    // ========================================================

    searchContainer: {

        flexDirection: "row",

        alignItems: "center",

        marginHorizontal: 16,

        marginTop: 15,

        height: 48,

        borderRadius: 11,

        backgroundColor: "#FFFFFF",

        borderWidth: 1,

        borderColor: "#E0E0E0",

        paddingHorizontal: 12

    },


    searchIcon: {

        fontSize: 18,

        marginRight: 8

    },


    searchInput: {

        flex: 1,

        fontSize: 14,

        color: "#212121",

        height: "100%"

    },


    clearSearch: {

        fontSize: 25,

        color: "#999",

        paddingHorizontal: 5

    },

    filterSection: {
        marginTop: 12
    },

    filterRow: {
        paddingHorizontal: 16,
        alignItems: "center"
    },

    filterChip: {
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderColor: "#E0E6EF",
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: "center",
        marginRight: 8,
        minHeight: 34,
        paddingHorizontal: 13
    },

    filterChipActive: {
        backgroundColor: "#E3F2FD",
        borderColor: "#90CAF9"
    },

    filterChipText: {
        color: "#596579",
        fontSize: 12,
        fontWeight: "600"
    },

    filterChipTextActive: {
        color: "#1565C0"
    },

    majorFilterText: {
        maxWidth: 145
    },

    majorDropdown: {
        alignSelf: "flex-start",
        backgroundColor: "#FFFFFF",
        borderColor: "#E0E6EF",
        borderRadius: 12,
        borderWidth: 1,
        elevation: 4,
        marginLeft: 92,
        marginTop: 6,
        minWidth: 190,
        paddingVertical: 5,
        shadowColor: "#102A56",
        shadowOffset: {
            width: 0,
            height: 3
        },
        shadowOpacity: 0.12,
        shadowRadius: 8
    },

    majorOption: {
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        minHeight: 40,
        paddingHorizontal: 12
    },

    majorOptionText: {
        color: "#344054",
        flex: 1,
        fontSize: 13
    },

    majorOptionCheck: {
        color: "#1976D2",
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 8
    },

    majorMissingText: {
        color: "#8A96A8",
        fontSize: 12,
        paddingHorizontal: 12,
        paddingVertical: 10
    },

    // ========================================================
    // COUNT
    // ========================================================

    countContainer: {

        paddingHorizontal: 18,

        paddingTop: 14,

        paddingBottom: 7

    },


    countText: {

        fontSize: 13,

        color: "#757575",

        fontWeight: "600"

    },


    // ========================================================
    // LIST
    // ========================================================

    list: {

        paddingHorizontal: 16,

        paddingBottom: 30

    },


    emptyList: {

        flexGrow: 1,

        paddingHorizontal: 20

    },


    // ========================================================
    // EXAM CARD
    // ========================================================

    examCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 16,

        padding: 16,

        marginBottom: 14,

        elevation: 2

    },


    examHeader: {

        flexDirection: "row",

        alignItems: "center"

    },


    examIcon: {

        width: 52,

        height: 52,

        borderRadius: 15,

        backgroundColor: "#E3F2FD",

        justifyContent: "center",

        alignItems: "center"

    },


    examIconText: {

        fontSize: 25

    },


    examTitleContainer: {

        flex: 1,

        marginLeft: 12

    },


    examTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#212121"

    },


    examCode: {

        fontSize: 12,

        color: "#1976D2",

        fontWeight: "600",

        marginTop: 4

    },


    // ========================================================
    // SUBJECT
    // ========================================================

    subjectBox: {

        backgroundColor: "#F5F7FA",

        borderRadius: 9,

        paddingVertical: 8,

        paddingHorizontal: 10,

        marginTop: 13,

        marginBottom: 13

    },


    subjectText: {

        fontSize: 13,

        color: "#455A64",

        fontWeight: "600"

    },


    // ========================================================
    // INFO
    // ========================================================

    infoRow: {

        flexDirection: "row",

        marginBottom: 15

    },


    infoItem: {

        flex: 1

    },


    infoLabel: {

        fontSize: 11,

        color: "#9E9E9E",

        marginBottom: 3

    },


    infoValue: {

        fontSize: 13,

        fontWeight: "600",

        color: "#333333"

    },


    // ========================================================
    // BUTTON
    // ========================================================

    buttonRow: {

        flexDirection: "row",

        gap: 8

    },


    detailButton: {

        flex: 1,

        height: 44,

        borderRadius: 10,

        borderWidth: 1,

        borderColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center"

    },


    detailButtonText: {

        color: "#1976D2",

        fontSize: 13,

        fontWeight: "bold"

    },


    startButton: {

        flex: 1,

        height: 44,

        borderRadius: 10,

        backgroundColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center"

    },


    startButtonText: {

        color: "#FFFFFF",

        fontSize: 13,

        fontWeight: "bold"

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyContainer: {

        alignItems: "center",

        justifyContent: "center",

        paddingHorizontal: 20,

        paddingVertical: 80

    },


    emptyIcon: {

        fontSize: 45,

        marginBottom: 12

    },


    emptyTitle: {

        fontSize: 18,

        fontWeight: "bold",

        color: "#424242",

        marginBottom: 7

    },


    emptyText: {

        fontSize: 13,

        color: "#757575",

        textAlign: "center",

        lineHeight: 20

    }

});