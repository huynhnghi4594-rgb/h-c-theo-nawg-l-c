/**
 * ============================================================
 * ClassManagementScreen.js
 * ------------------------------------------------------------
 * QUẢN LÝ LỚP HỌC DÀNH CHO GIẢNG VIÊN
 *
 * Chức năng:
 * - Xem danh sách lớp do giảng viên tạo
 * - Tìm kiếm lớp
 * - Lọc theo Khoa
 * - Lọc theo Ngành
 * - Tạo lớp
 * - Sửa lớp
 * - Xóa lớp
 * - Xem thông tin lớp
 * - Lưu dữ liệu qua classService
 * ============================================================
 */

import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

import {
    getFaculties,
    getMajorsByFaculty
} from "../../services/facultyService";

import {
    getClassesByTeacherUser,
    addClass,
    updateClass,
    deleteClass
} from "../../services/classService";


// ============================================================
// SCREEN
// ============================================================

export default function ClassManagementScreen({
    navigation,
    user
}) {

    // ========================================================
    // GIẢNG VIÊN HIỆN TẠI
    // ========================================================

    const teacherId =
        user?.id ||
        user?.userId ||
        user?.code ||
        user?.teacherCode ||
        user?.username ||
        "";

    const teacherCode =
        user?.teacherCode ||
        user?.code ||
        user?.teacherId ||
        user?.username ||
        "";

    const teacherName =
        user?.fullName ||
        user?.fullname ||
        user?.name ||
        user?.teacherName ||
        user?.username ||
        "Giảng viên";


    // ========================================================
    // DATA
    // ========================================================

    const [classes, setClasses] = useState([]);

    const [faculties, setFaculties] = useState([]);

    const [majors, setMajors] = useState([]);


    // ========================================================
    // SEARCH / FILTER
    // ========================================================

    const [search, setSearch] = useState("");

    const [filterFacultyId, setFilterFacultyId] =
        useState("");

    const [filterMajorId, setFilterMajorId] =
        useState("");

    const [filterMajors, setFilterMajors] =
        useState([]);


    // ========================================================
    // MODAL
    // ========================================================

    const [modalVisible, setModalVisible] =
        useState(false);

    const [editingClass, setEditingClass] =
        useState(null);


    // ========================================================
    // FORM
    // ========================================================

    const [classCode, setClassCode] =
        useState("");

    const [className, setClassName] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [selectedFacultyId, setSelectedFacultyId] =
        useState("");

    const [selectedMajorId, setSelectedMajorId] =
        useState("");


    // ========================================================
    // DROPDOWN
    // ========================================================

    const [facultyDropdown, setFacultyDropdown] =
        useState(false);

    const [majorDropdown, setMajorDropdown] =
        useState(false);

    const [filterFacultyDropdown, setFilterFacultyDropdown] =
        useState(false);

    const [filterMajorDropdown, setFilterMajorDropdown] =
        useState(false);


    // ========================================================
    // LOADING
    // ========================================================

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);


    // ========================================================
    // LOAD FACULTIES
    // ========================================================

    const loadFaculties = useCallback(
        async () => {

            try {

                const data =
                    await getFaculties();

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

        },
        []
    );


    // ========================================================
    // LOAD CLASSES
    // ========================================================

    const loadClasses = useCallback(
        async () => {

            try {

                setLoading(true);

                const data =
                    await getClassesByTeacherUser(
                        user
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

                setClasses([]);

            } finally {

                setLoading(false);

            }

        },
        [user]
    );


    // ========================================================
    // INITIAL LOAD
    // ========================================================

    useEffect(() => {

        loadFaculties();
        loadClasses();

    }, [
        loadFaculties,
        loadClasses
    ]);


    // ========================================================
    // LOAD WHEN SCREEN FOCUS
    // ========================================================

    useEffect(() => {

        const unsubscribe =
            navigation?.addListener(
                "focus",
                () => {

                    loadFaculties();
                    loadClasses();

                }
            );

        return unsubscribe;

    }, [
        navigation,
        loadFaculties,
        loadClasses
    ]);


    // ========================================================
    // CHỌN KHOA TRONG FORM
    // ========================================================

    const handleSelectFaculty =
        async (faculty) => {

            setSelectedFacultyId(
                faculty.id
            );

            setSelectedMajorId("");

            setMajors([]);

            setFacultyDropdown(false);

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
    // CHỌN NGÀNH TRONG FORM
    // ========================================================

    const handleSelectMajor =
        (major) => {

            setSelectedMajorId(
                major.id
            );

            setMajorDropdown(false);

        };


    // ========================================================
    // LẤY TÊN KHOA
    // ========================================================

    const getFacultyName =
        (facultyId) => {

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(facultyId)
                );

            return faculty?.name || "";

        };


    // ========================================================
    // LẤY TÊN NGÀNH
    // ========================================================

    const getMajorName =
        (
            facultyId,
            majorId
        ) => {

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(facultyId)
                );

            const major =
                faculty?.majors?.find(
                    item =>
                        String(item.id) ===
                        String(majorId)
                );

            return major?.name || "";

        };


    // ========================================================
    // MỞ FORM TẠO LỚP
    // ========================================================

    const openCreateModal =
        () => {

            setEditingClass(null);

            setClassCode("");
            setClassName("");
            setDescription("");

            setSelectedFacultyId("");
            setSelectedMajorId("");

            setMajors([]);

            setFacultyDropdown(false);
            setMajorDropdown(false);

            setModalVisible(true);

        };


    // ========================================================
    // MỞ FORM SỬA
    // ========================================================

    const openEditModal =
        async (item) => {

            setEditingClass(item);

            setClassCode(
                item.classCode || ""
            );

            setClassName(
                item.className || ""
            );

            setDescription(
                item.description || ""
            );

            setSelectedFacultyId(
                item.facultyId || ""
            );

            setSelectedMajorId(
                item.majorId || ""
            );

            setFacultyDropdown(false);
            setMajorDropdown(false);

            if (item.facultyId) {

                try {

                    const data =
                        await getMajorsByFaculty(
                            item.facultyId
                        );

                    setMajors(
                        Array.isArray(data)
                            ? data
                            : []
                    );

                } catch (error) {

                    console.log(
                        "LOAD EDIT MAJORS ERROR:",
                        error
                    );

                    setMajors([]);

                }

            } else {

                setMajors([]);

            }

            setModalVisible(true);

        };


    // ========================================================
    // ĐÓNG FORM
    // ========================================================

    const closeModal =
        () => {

            if (saving) {
                return;
            }

            setModalVisible(false);

            setEditingClass(null);

            setClassCode("");
            setClassName("");
            setDescription("");

            setSelectedFacultyId("");
            setSelectedMajorId("");

            setMajors([]);

            setFacultyDropdown(false);
            setMajorDropdown(false);

        };


    // ========================================================
    // LƯU LỚP
    // ========================================================

    const handleSaveClass =
        async () => {

            const cleanCode =
                classCode
                    .trim()
                    .toUpperCase();

            const cleanName =
                className.trim();

            const cleanDescription =
                description.trim();


            // ------------------------------------------------
            // VALIDATE
            // ------------------------------------------------

            if (!cleanCode) {

                Alert.alert(
                    "Thông báo",
                    "Vui lòng nhập mã lớp."
                );

                return;

            }


            if (!cleanName) {

                Alert.alert(
                    "Thông báo",
                    "Vui lòng nhập tên lớp."
                );

                return;

            }


            if (!selectedFacultyId) {

                Alert.alert(
                    "Thông báo",
                    "Vui lòng chọn khoa."
                );

                return;

            }


            if (!selectedMajorId) {

                Alert.alert(
                    "Thông báo",
                    "Vui lòng chọn ngành."
                );

                return;

            }


            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(selectedFacultyId)
                );


            const facultyName =
                faculty?.name || "";


            let majorName = "";

            const selectedMajor =
                majors.find(
                    item =>
                        String(item.id) ===
                        String(selectedMajorId)
                );

            if (selectedMajor) {

                majorName =
                    selectedMajor.name || "";

            } else {

                majorName =
                    getMajorName(
                        selectedFacultyId,
                        selectedMajorId
                    );

            }


            if (!facultyName) {

                Alert.alert(
                    "Thông báo",
                    "Không tìm thấy khoa đã chọn."
                );

                return;

            }


            if (!majorName) {

                Alert.alert(
                    "Thông báo",
                    "Không tìm thấy ngành đã chọn."
                );

                return;

            }


            // ------------------------------------------------
            // KIỂM TRA TRÙNG MÃ LỚP
            // ------------------------------------------------

            const duplicate =
                classes.some(
                    item => {

                        if (
                            editingClass &&
                            String(item.id) ===
                            String(editingClass.id)
                        ) {

                            return false;

                        }

                        return (
                            String(
                                item.classCode || ""
                            )
                                .trim()
                                .toLowerCase()
                            ===
                            cleanCode.toLowerCase()
                        );

                    }
                );


            if (duplicate) {

                Alert.alert(
                    "Thông báo",
                    "Mã lớp này đã tồn tại."
                );

                return;

            }


            // ------------------------------------------------
            // DATA
            // ------------------------------------------------

            const classData = {

                classCode:
                    cleanCode,

                className:
                    cleanName,

                facultyId:
                    selectedFacultyId,

                faculty:
                    facultyName,

                majorId:
                    selectedMajorId,

                major:
                    majorName,

                teacherId:
                    teacherId,

                teacherCode:
                    teacherCode,

                teacherName:
                    teacherName,

                description:
                    cleanDescription,

                status:
                    "active"

            };


            // ------------------------------------------------
            // SAVE
            // ------------------------------------------------

            try {

                setSaving(true);


                if (editingClass) {

                    await updateClass(
                        editingClass.id,
                        classData
                    );

                } else {

                    await addClass(
                        classData
                    );

                }


                // QUAN TRỌNG:
                // LOAD LẠI DANH SÁCH SAU KHI LƯU

                await loadClasses();


                setModalVisible(false);

                setEditingClass(null);

                setClassCode("");
                setClassName("");
                setDescription("");

                setSelectedFacultyId("");
                setSelectedMajorId("");

                setMajors([]);


                Alert.alert(
                    "Thành công",
                    editingClass
                        ? "Đã cập nhật lớp học."
                        : "Đã tạo lớp học thành công."
                );


            } catch (error) {

                console.log(
                    "SAVE CLASS ERROR:",
                    error
                );

                Alert.alert(
                    "Lỗi",
                    "Không thể lưu lớp học. Vui lòng thử lại."
                );

            } finally {

                setSaving(false);

            }

        };


    // ========================================================
    // XÓA LỚP
    // ========================================================

    const handleDeleteClass =
        (item) => {

            Alert.alert(

                "Xóa lớp học",

                `Bạn có chắc muốn xóa lớp "${item.className}"?`,

                [

                    {
                        text: "Hủy",
                        style: "cancel"
                    },

                    {
                        text: "Xóa",

                        style: "destructive",

                        onPress:
                            async () => {

                                try {

                                    await deleteClass(
                                        item.id
                                    );

                                    await loadClasses();

                                    Alert.alert(
                                        "Thành công",
                                        "Đã xóa lớp học."
                                    );

                                } catch (error) {

                                    console.log(
                                        "DELETE CLASS ERROR:",
                                        error
                                    );

                                    Alert.alert(
                                        "Lỗi",
                                        "Không thể xóa lớp học."
                                    );

                                }

                            }

                    }

                ]

            );

        };


    // ========================================================
    // XEM CHI TIẾT
    // ========================================================

    const handleViewClass =
        (item) => {

            Alert.alert(

                item.className ||
                "Thông tin lớp",

                `Mã lớp: ${
                    item.classCode || ""
                }\n\n` +

                `Khoa: ${
                    item.faculty || ""
                }\n\n` +

                `Ngành: ${
                    item.major || ""
                }\n\n` +

                `Giảng viên: ${
                    item.teacherName ||
                    teacherName ||
                    ""
                }\n\n` +

                `Số sinh viên: ${
                    item.studentIds?.length ||
                    item.totalStudent ||
                    0
                }`,

                [
                    {
                        text: "Đóng"
                    }
                ]

            );

        };


    // ========================================================
    // FILTER FACULTY
    // ========================================================

    const handleFilterFaculty =
        async (faculty) => {

            setFilterFacultyId(
                faculty?.id || ""
            );

            setFilterMajorId("");

            setFilterMajorDropdown(false);

            if (!faculty) {

                setFilterMajors([]);

                return;

            }

            try {

                const data =
                    await getMajorsByFaculty(
                        faculty.id
                    );

                setFilterMajors(
                    Array.isArray(data)
                        ? data
                        : []
                );

            } catch (error) {

                console.log(
                    "FILTER MAJOR ERROR:",
                    error
                );

                setFilterMajors([]);

            }

        };


    // ========================================================
    // FILTERED CLASSES
    // ========================================================

    const filteredClasses =
        classes.filter(
            item => {

                const keyword =
                    search
                        .trim()
                        .toLowerCase();


                const matchSearch =
                    !keyword ||
                    String(
                        item.classCode || ""
                    )
                        .toLowerCase()
                        .includes(keyword) ||

                    String(
                        item.className || ""
                    )
                        .toLowerCase()
                        .includes(keyword) ||

                    String(
                        item.faculty || ""
                    )
                        .toLowerCase()
                        .includes(keyword) ||

                    String(
                        item.major || ""
                    )
                        .toLowerCase()
                        .includes(keyword);


                const matchFaculty =
                    !filterFacultyId ||
                    String(item.facultyId) ===
                    String(filterFacultyId);


                const matchMajor =
                    !filterMajorId ||
                    String(item.majorId) ===
                    String(filterMajorId);


                return (
                    matchSearch &&
                    matchFaculty &&
                    matchMajor
                );

            }
        );


    // ========================================================
    // TÊN KHOA ĐANG CHỌN
    // ========================================================

    const selectedFaculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(selectedFacultyId)
        );


    // ========================================================
    // TÊN NGÀNH ĐANG CHỌN
    // ========================================================

    const selectedMajor =
        majors.find(
            item =>
                String(item.id) ===
                String(selectedMajorId)
        );


    // ========================================================
    // RENDER CLASS
    // ========================================================

    const renderClassItem =
        ({ item }) => {

            const studentCount =
                Array.isArray(item.studentIds)
                    ? item.studentIds.length
                    : Number(
                        item.totalStudent || 0
                    );


            return (

                <View
                    style={styles.classCard}
                >

                    {/* HEADER */}

                    <View
                        style={styles.classHeader}
                    >

                        <View
                            style={styles.classIcon}
                        >

                            <Text
                                style={
                                    styles.classIconText
                                }
                            >
                                L
                            </Text>

                        </View>


                        <View
                            style={styles.classInfo}
                        >

                            <Text
                                style={
                                    styles.classCode
                                }
                            >
                                {item.classCode}
                            </Text>


                            <Text
                                style={
                                    styles.className
                                }
                            >
                                {item.className}
                            </Text>

                        </View>

                    </View>


                    {/* KHOA */}

                    <View
                        style={styles.infoRow}
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Khoa
                        </Text>

                        <Text
                            style={
                                styles.infoValue
                            }
                        >
                            {item.faculty || "—"}
                        </Text>

                    </View>


                    {/* NGÀNH */}

                    <View
                        style={styles.infoRow}
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Ngành
                        </Text>

                        <Text
                            style={
                                styles.infoValue
                            }
                        >
                            {item.major || "—"}
                        </Text>

                    </View>


                    {/* GIẢNG VIÊN */}

                    <View
                        style={styles.infoRow}
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Giảng viên
                        </Text>

                        <Text
                            style={
                                styles.infoValue
                            }
                        >
                            {
                                item.teacherName ||
                                teacherName
                            }
                        </Text>

                    </View>


                    {/* SINH VIÊN */}

                    <View
                        style={styles.infoRow}
                    >

                        <Text
                            style={
                                styles.infoLabel
                            }
                        >
                            Sinh viên
                        </Text>

                        <Text
                            style={
                                styles.studentCount
                            }
                        >
                            {studentCount} sinh viên
                        </Text>

                    </View>


                    {/* DESCRIPTION */}

                    {
                        item.description ? (

                            <View
                                style={
                                    styles.descriptionBox
                                }
                            >

                                <Text
                                    style={
                                        styles.descriptionText
                                    }
                                >
                                    {item.description}
                                </Text>

                            </View>

                        ) : null
                    }


                    {/* ACTION */}

                    <View
                        style={
                            styles.actionContainer
                        }
                    >

                        <TouchableOpacity

                            style={[
                                styles.actionButton,
                                styles.viewButton
                            ]}

                            onPress={() =>
                                handleViewClass(item)
                            }

                        >

                            <Text
                                style={
                                    styles.viewButtonText
                                }
                            >
                                Xem
                            </Text>

                        </TouchableOpacity>


                        <TouchableOpacity

                            style={[
                                styles.actionButton,
                                styles.editButton
                            ]}

                            onPress={() =>
                                openEditModal(item)
                            }

                        >

                            <Text
                                style={
                                    styles.editButtonText
                                }
                            >
                                Sửa
                            </Text>

                        </TouchableOpacity>


                        <TouchableOpacity

                            style={[
                                styles.actionButton,
                                styles.deleteButton
                            ]}

                            onPress={() =>
                                handleDeleteClass(item)
                            }

                        >

                            <Text
                                style={
                                    styles.deleteButtonText
                                }
                            >
                                Xóa
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            );

        };


    // ========================================================
    // RENDER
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

                    style={styles.backButton}

                    onPress={() => {

                        if (
                            navigation &&
                            navigation.canGoBack()
                        ) {

                            navigation.goBack();

                        }

                    }}

                >

                    <Text
                        style={styles.backText}
                    >
                        ‹
                    </Text>

                </TouchableOpacity>


                <View
                    style={{ flex: 1 }}
                >

                    <Text
                        style={styles.headerTitle}
                    >
                        Quản lý lớp học
                    </Text>

                    <Text
                        style={styles.headerSubtitle}
                    >
                        Danh sách lớp của giảng viên
                    </Text>

                </View>

            </View>


            {/* ==================================================
                STATISTICS
            ================================================== */}

            <View
                style={styles.statsContainer}
            >

                <View
                    style={styles.statCard}
                >

                    <Text
                        style={styles.statNumber}
                    >
                        {classes.length}
                    </Text>

                    <Text
                        style={styles.statLabel}
                    >
                        Tổng lớp
                    </Text>

                </View>


                <View
                    style={styles.statCard}
                >

                    <Text
                        style={styles.statNumber}
                    >
                        {
                            classes.reduce(
                                (
                                    total,
                                    item
                                ) => {

                                    const count =
                                        Array.isArray(
                                            item.studentIds
                                        )
                                            ? item.studentIds.length
                                            : Number(
                                                item.totalStudent || 0
                                            );

                                    return (
                                        total +
                                        count
                                    );

                                },
                                0
                            )
                        }
                    </Text>

                    <Text
                        style={styles.statLabel}
                    >
                        Sinh viên
                    </Text>

                </View>

            </View>


            {/* ==================================================
                SEARCH
            ================================================== */}

            <View
                style={styles.searchContainer}
            >

                <Text
                    style={styles.searchIcon}
                >
                    🔍
                </Text>


                <TextInput

                    style={styles.searchInput}

                    value={search}

                    onChangeText={setSearch}

                    placeholder={
                        "Tìm mã lớp, tên lớp, khoa, ngành..."
                    }

                    placeholderTextColor="#999"

                />

            </View>


            {/* ==================================================
                FILTER
            ================================================== */}

            <View
                style={styles.filterRow}
            >

                {/* FILTER FACULTY */}

                <View
                    style={styles.filterWrapper}
                >

                    <TouchableOpacity

                        style={styles.filterButton}

                        onPress={() => {

                            setFilterFacultyDropdown(
                                previous =>
                                    !previous
                            );

                            setFilterMajorDropdown(
                                false
                            );

                        }}

                    >

                        <Text
                            style={
                                styles.filterButtonText
                            }
                            numberOfLines={1}
                        >
                            {
                                filterFacultyId
                                    ? (
                                        faculties.find(
                                            item =>
                                                String(item.id) ===
                                                String(filterFacultyId)
                                        )?.name
                                    )
                                    : "Tất cả khoa"
                            }
                        </Text>

                        <Text>
                            ▼
                        </Text>

                    </TouchableOpacity>


                    {
                        filterFacultyDropdown ? (

                            <View
                                style={
                                    styles.dropdown
                                }
                            >

                                <ScrollView
                                    nestedScrollEnabled
                                >

                                    <TouchableOpacity

                                        style={
                                            styles.dropdownItem
                                        }

                                        onPress={() =>
                                            handleFilterFaculty(
                                                null
                                            )
                                        }

                                    >

                                        <Text
                                            style={
                                                styles.dropdownItemText
                                            }
                                        >
                                            Tất cả khoa
                                        </Text>

                                    </TouchableOpacity>


                                    {
                                        faculties.map(
                                            faculty => (

                                                <TouchableOpacity

                                                    key={
                                                        String(
                                                            faculty.id
                                                        )
                                                    }

                                                    style={
                                                        styles.dropdownItem
                                                    }

                                                    onPress={() =>
                                                        handleFilterFaculty(
                                                            faculty
                                                        )
                                                    }

                                                >

                                                    <Text
                                                        style={
                                                            styles.dropdownItemText
                                                        }
                                                    >
                                                        {
                                                            faculty.name
                                                        }
                                                    </Text>

                                                </TouchableOpacity>

                                            )
                                        )
                                    }

                                </ScrollView>

                            </View>

                        ) : null
                    }

                </View>


                {/* FILTER MAJOR */}

                <View
                    style={styles.filterWrapper}
                >

                    <TouchableOpacity

                        style={[
                            styles.filterButton,
                            !filterFacultyId &&
                            styles.disabledButton
                        ]}

                        disabled={!filterFacultyId}

                        onPress={() => {

                            setFilterMajorDropdown(
                                previous =>
                                    !previous
                            );

                            setFilterFacultyDropdown(
                                false
                            );

                        }}

                    >

                        <Text
                            style={
                                styles.filterButtonText
                            }
                            numberOfLines={1}
                        >
                            {
                                filterMajorId
                                    ? (
                                        filterMajors.find(
                                            item =>
                                                String(item.id) ===
                                                String(filterMajorId)
                                        )?.name
                                    )
                                    : "Tất cả ngành"
                            }
                        </Text>

                        <Text>
                            ▼
                        </Text>

                    </TouchableOpacity>


                    {
                        filterMajorDropdown &&
                        filterFacultyId ? (

                            <View
                                style={
                                    styles.dropdown
                                }
                            >

                                <ScrollView
                                    nestedScrollEnabled
                                >

                                    <TouchableOpacity

                                        style={
                                            styles.dropdownItem
                                        }

                                        onPress={() => {

                                            setFilterMajorId(
                                                ""
                                            );

                                            setFilterMajorDropdown(
                                                false
                                            );

                                        }}

                                    >

                                        <Text
                                            style={
                                                styles.dropdownItemText
                                            }
                                        >
                                            Tất cả ngành
                                        </Text>

                                    </TouchableOpacity>


                                    {
                                        filterMajors.map(
                                            major => (

                                                <TouchableOpacity

                                                    key={
                                                        String(
                                                            major.id
                                                        )
                                                    }

                                                    style={
                                                        styles.dropdownItem
                                                    }

                                                    onPress={() => {

                                                        setFilterMajorId(
                                                            major.id
                                                        );

                                                        setFilterMajorDropdown(
                                                            false
                                                        );

                                                    }}

                                                >

                                                    <Text
                                                        style={
                                                            styles.dropdownItemText
                                                        }
                                                    >
                                                        {
                                                            major.name
                                                        }
                                                    </Text>

                                                </TouchableOpacity>

                                            )
                                        )
                                    }

                                </ScrollView>

                            </View>

                        ) : null
                    }

                </View>

            </View>


            {/* ==================================================
                CREATE BUTTON
            ================================================== */}

            <TouchableOpacity

                style={styles.addButton}

                activeOpacity={0.8}

                onPress={openCreateModal}

            >

                <Text
                    style={styles.addButtonText}
                >
                    ＋ Tạo lớp
                </Text>

            </TouchableOpacity>


            {/* ==================================================
                LOADING
            ================================================== */}

            {
                loading ? (

                    <View
                        style={styles.loadingContainer}
                    >

                        <ActivityIndicator
                            size="large"
                            color="#1976D2"
                        />

                        <Text
                            style={styles.loadingText}
                        >
                            Đang tải danh sách lớp...
                        </Text>

                    </View>

                ) : (

                    <FlatList

                        data={filteredClasses}

                        keyExtractor={
                            item =>
                                String(item.id)
                        }

                        renderItem={
                            renderClassItem
                        }

                        contentContainerStyle={
                            styles.listContainer
                        }

                        showsVerticalScrollIndicator={
                            false
                        }

                        keyboardShouldPersistTaps="handled"

                        ListEmptyComponent={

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
                                    📚
                                </Text>


                                <Text
                                    style={
                                        styles.emptyTitle
                                    }
                                >
                                    Chưa có lớp
                                </Text>


                                <Text
                                    style={
                                        styles.emptyText
                                    }
                                >
                                    Nhấn "Tạo lớp" để tạo lớp học đầu tiên.
                                </Text>

                            </View>

                        }

                    />

                )
            }


            {/* ==================================================
                CREATE / EDIT MODAL
            ================================================== */}

            <Modal

                visible={modalVisible}

                transparent

                animationType="slide"

                onRequestClose={closeModal}

            >

                <View
                    style={styles.modalOverlay}
                >

                    <View
                        style={styles.modalContainer}
                    >

                        {/* MODAL HEADER */}

                        <View
                            style={styles.modalHeader}
                        >

                            <Text
                                style={
                                    styles.modalTitle
                                }
                            >
                                {
                                    editingClass
                                        ? "SỬA LỚP HỌC"
                                        : "TẠO LỚP MỚI"
                                }
                            </Text>


                            <TouchableOpacity
                                onPress={closeModal}
                                disabled={saving}
                            >

                                <Text
                                    style={
                                        styles.closeText
                                    }
                                >
                                    ×
                                </Text>

                            </TouchableOpacity>

                        </View>


                        <ScrollView

                            showsVerticalScrollIndicator={
                                false
                            }

                            keyboardShouldPersistTaps="handled"

                        >

                            {/* MÃ LỚP */}

                            <Text
                                style={styles.inputLabel}
                            >
                                Mã lớp *
                            </Text>

                            <TextInput

                                style={styles.input}

                                value={classCode}

                                onChangeText={
                                    setClassCode
                                }

                                placeholder="Ví dụ: CNTT01"

                                placeholderTextColor="#999"

                                autoCapitalize="characters"

                                editable={!saving}

                            />


                            {/* TÊN LỚP */}

                            <Text
                                style={styles.inputLabel}
                            >
                                Tên lớp *
                            </Text>

                            <TextInput

                                style={styles.input}

                                value={className}

                                onChangeText={
                                    setClassName
                                }

                                placeholder={
                                    "Ví dụ: Công nghệ thông tin K17"
                                }

                                placeholderTextColor="#999"

                                editable={!saving}

                            />


                            {/* KHOA */}

                            <Text
                                style={styles.inputLabel}
                            >
                                Khoa *
                            </Text>

                            <TouchableOpacity

                                style={
                                    styles.selectButton
                                }

                                disabled={saving}

                                onPress={() => {

                                    setFacultyDropdown(
                                        previous =>
                                            !previous
                                    );

                                    setMajorDropdown(
                                        false
                                    );

                                }}

                            >

                                <Text
                                    style={[
                                        styles.selectText,
                                        !selectedFaculty &&
                                        styles.placeholderText
                                    ]}
                                    numberOfLines={1}
                                >
                                    {
                                        selectedFaculty
                                            ? selectedFaculty.name
                                            : "Chọn khoa"
                                    }
                                </Text>

                                <Text>
                                    ▼
                                </Text>

                            </TouchableOpacity>


                            {
                                facultyDropdown ? (

                                    <View
                                        style={
                                            styles.modalDropdown
                                        }
                                    >

                                        <ScrollView
                                            nestedScrollEnabled
                                            style={{
                                                maxHeight: 180
                                            }}
                                        >

                                            {
                                                faculties.length === 0
                                                    ? (

                                                        <Text
                                                            style={
                                                                styles.noDataText
                                                            }
                                                        >
                                                            Chưa có khoa.
                                                            Super Admin cần tạo khoa trước.
                                                        </Text>

                                                    )
                                                    : (

                                                        faculties.map(
                                                            faculty => (

                                                                <TouchableOpacity

                                                                    key={
                                                                        String(
                                                                            faculty.id
                                                                        )
                                                                    }

                                                                    style={
                                                                        styles.dropdownItem
                                                                    }

                                                                    onPress={() =>
                                                                        handleSelectFaculty(
                                                                            faculty
                                                                        )
                                                                    }

                                                                >

                                                                    <Text
                                                                        style={
                                                                            styles.dropdownItemText
                                                                        }
                                                                    >
                                                                        {
                                                                            faculty.name
                                                                        }
                                                                    </Text>

                                                                </TouchableOpacity>

                                                            )
                                                        )

                                                    )
                                            }

                                        </ScrollView>

                                    </View>

                                ) : null
                            }


                            {/* NGÀNH */}

                            <Text
                                style={styles.inputLabel}
                            >
                                Ngành *
                            </Text>

                            <TouchableOpacity

                                style={[
                                    styles.selectButton,
                                    !selectedFacultyId &&
                                    styles.disabledSelect
                                ]}

                                disabled={
                                    !selectedFacultyId ||
                                    saving
                                }

                                onPress={() => {

                                    setMajorDropdown(
                                        previous =>
                                            !previous
                                    );

                                    setFacultyDropdown(
                                        false
                                    );

                                }}

                            >

                                <Text
                                    style={[
                                        styles.selectText,
                                        !selectedMajor &&
                                        styles.placeholderText
                                    ]}
                                    numberOfLines={1}
                                >
                                    {
                                        selectedMajor
                                            ? selectedMajor.name
                                            : (
                                                selectedFacultyId
                                                    ? "Chọn ngành"
                                                    : "Hãy chọn khoa trước"
                                            )
                                    }
                                </Text>

                                <Text>
                                    ▼
                                </Text>

                            </TouchableOpacity>


                            {
                                majorDropdown &&
                                selectedFacultyId ? (

                                    <View
                                        style={
                                            styles.modalDropdown
                                        }
                                    >

                                        <ScrollView
                                            nestedScrollEnabled
                                            style={{
                                                maxHeight: 180
                                            }}
                                        >

                                            {
                                                majors.length === 0
                                                    ? (

                                                        <Text
                                                            style={
                                                                styles.noDataText
                                                            }
                                                        >
                                                            Khoa này chưa có ngành.
                                                        </Text>

                                                    )
                                                    : (

                                                        majors.map(
                                                            major => (

                                                                <TouchableOpacity

                                                                    key={
                                                                        String(
                                                                            major.id
                                                                        )
                                                                    }

                                                                    style={
                                                                        styles.dropdownItem
                                                                    }

                                                                    onPress={() =>
                                                                        handleSelectMajor(
                                                                            major
                                                                        )
                                                                    }

                                                                >

                                                                    <Text
                                                                        style={
                                                                            styles.dropdownItemText
                                                                        }
                                                                    >
                                                                        {
                                                                            major.name
                                                                        }
                                                                    </Text>

                                                                </TouchableOpacity>

                                                            )
                                                        )

                                                    )
                                            }

                                        </ScrollView>

                                    </View>

                                ) : null
                            }


                            {/* MÔ TẢ */}

                            <Text
                                style={styles.inputLabel}
                            >
                                Mô tả
                            </Text>

                            <TextInput

                                style={[
                                    styles.input,
                                    styles.descriptionInput
                                ]}

                                value={description}

                                onChangeText={
                                    setDescription
                                }

                                placeholder={
                                    "Nhập mô tả lớp học..."
                                }

                                placeholderTextColor="#999"

                                multiline

                                numberOfLines={4}

                                textAlignVertical="top"

                                editable={!saving}

                            />


                            {/* BUTTON */}

                            <View
                                style={
                                    styles.modalActions
                                }
                            >

                                <TouchableOpacity

                                    style={
                                        styles.cancelButton
                                    }

                                    onPress={
                                        closeModal
                                    }

                                    disabled={saving}

                                >

                                    <Text
                                        style={
                                            styles.cancelButtonText
                                        }
                                    >
                                        Hủy
                                    </Text>

                                </TouchableOpacity>


                                <TouchableOpacity

                                    style={
                                        styles.saveButton
                                    }

                                    onPress={
                                        handleSaveClass
                                    }

                                    disabled={saving}

                                >

                                    {
                                        saving ? (

                                            <ActivityIndicator
                                                color="#FFFFFF"
                                            />

                                        ) : (

                                            <Text
                                                style={
                                                    styles.saveButtonText
                                                }
                                            >
                                                {
                                                    editingClass
                                                        ? "Lưu thay đổi"
                                                        : "Tạo lớp"
                                                }
                                            </Text>

                                        )
                                    }

                                </TouchableOpacity>

                            </View>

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


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        flexDirection: "row",

        alignItems: "center",

        backgroundColor: "#FFFFFF",

        paddingHorizontal: 18,

        paddingVertical: 16,

        borderBottomWidth: 1,

        borderBottomColor: "#EEEEEE"

    },


    backButton: {

        width: 42,

        height: 42,

        borderRadius: 21,

        backgroundColor: "#F1F5F9",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 12

    },


    backText: {

        fontSize: 32,

        color: "#1976D2",

        lineHeight: 34

    },


    headerTitle: {

        fontSize: 21,

        fontWeight: "bold",

        color: "#212121"

    },


    headerSubtitle: {

        fontSize: 13,

        color: "#757575",

        marginTop: 2

    },


    // ========================================================
    // STATISTICS
    // ========================================================

    statsContainer: {

        flexDirection: "row",

        paddingHorizontal: 15,

        paddingTop: 15,

        gap: 10

    },


    statCard: {

        flex: 1,

        backgroundColor: "#FFFFFF",

        borderRadius: 14,

        paddingVertical: 15,

        alignItems: "center",

        elevation: 2

    },


    statNumber: {

        fontSize: 23,

        fontWeight: "bold",

        color: "#1976D2"

    },


    statLabel: {

        fontSize: 13,

        color: "#757575",

        marginTop: 3

    },


    // ========================================================
    // SEARCH
    // ========================================================

    searchContainer: {

        flexDirection: "row",

        alignItems: "center",

        height: 50,

        backgroundColor: "#FFFFFF",

        borderRadius: 11,

        marginHorizontal: 15,

        marginTop: 15,

        borderWidth: 1,

        borderColor: "#E0E0E0"

    },


    searchIcon: {

        fontSize: 18,

        marginLeft: 14

    },


    searchInput: {

        flex: 1,

        height: "100%",

        paddingHorizontal: 10,

        fontSize: 15,

        color: "#212121"

    },


    // ========================================================
    // FILTER
    // ========================================================

    filterRow: {

        flexDirection: "row",

        paddingHorizontal: 15,

        marginTop: 10,

        gap: 8,

        zIndex: 20

    },


    filterWrapper: {

        flex: 1,

        position: "relative"

    },


    filterButton: {

        height: 44,

        backgroundColor: "#FFFFFF",

        borderWidth: 1,

        borderColor: "#E0E0E0",

        borderRadius: 10,

        paddingHorizontal: 10,

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "space-between"

    },


    disabledButton: {

        backgroundColor: "#F1F1F1",

        opacity: 0.6

    },


    filterButtonText: {

        flex: 1,

        fontSize: 12,

        color: "#333333",

        marginRight: 5

    },


    // ========================================================
    // ADD
    // ========================================================

    addButton: {

        height: 50,

        marginHorizontal: 15,

        marginTop: 12,

        borderRadius: 11,

        backgroundColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center",

        elevation: 3

    },


    addButtonText: {

        color: "#FFFFFF",

        fontSize: 15,

        fontWeight: "bold"

    },


    // ========================================================
    // LIST
    // ========================================================

    listContainer: {

        padding: 15,

        paddingBottom: 30

    },


    classCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 15,

        padding: 16,

        marginBottom: 12,

        elevation: 2

    },


    classHeader: {

        flexDirection: "row",

        alignItems: "center",

        marginBottom: 14

    },


    classIcon: {

        width: 46,

        height: 46,

        borderRadius: 12,

        backgroundColor: "#E3F2FD",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 12

    },


    classIconText: {

        fontSize: 21,

        fontWeight: "bold",

        color: "#1976D2"

    },


    classInfo: {

        flex: 1

    },


    classCode: {

        fontSize: 13,

        fontWeight: "bold",

        color: "#1976D2",

        marginBottom: 3

    },


    className: {

        fontSize: 16,

        fontWeight: "bold",

        color: "#212121"

    },


    // ========================================================
    // INFO
    // ========================================================

    infoRow: {

        flexDirection: "row",

        paddingVertical: 6,

        borderTopWidth: 1,

        borderTopColor: "#F2F2F2"

    },


    infoLabel: {

        width: 90,

        fontSize: 13,

        color: "#757575"

    },


    infoValue: {

        flex: 1,

        fontSize: 13,

        color: "#333333",

        fontWeight: "500"

    },


    studentCount: {

        flex: 1,

        fontSize: 13,

        color: "#1976D2",

        fontWeight: "600"

    },


    descriptionBox: {

        marginTop: 8,

        padding: 10,

        backgroundColor: "#F8FAFC",

        borderRadius: 8

    },


    descriptionText: {

        fontSize: 13,

        color: "#666666"

    },


    // ========================================================
    // ACTION
    // ========================================================

    actionContainer: {

        flexDirection: "row",

        marginTop: 12,

        gap: 8

    },


    actionButton: {

        flex: 1,

        height: 38,

        borderRadius: 8,

        justifyContent: "center",

        alignItems: "center"

    },


    viewButton: {

        backgroundColor: "#E3F2FD"

    },


    editButton: {

        backgroundColor: "#FFF8E1"

    },


    deleteButton: {

        backgroundColor: "#FFEBEE"

    },


    viewButtonText: {

        color: "#1976D2",

        fontWeight: "bold",

        fontSize: 13

    },


    editButtonText: {

        color: "#F57C00",

        fontWeight: "bold",

        fontSize: 13

    },


    deleteButtonText: {

        color: "#D32F2F",

        fontWeight: "bold",

        fontSize: 13

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyContainer: {

        alignItems: "center",

        paddingTop: 60,

        paddingHorizontal: 25

    },


    emptyIcon: {

        fontSize: 45,

        marginBottom: 12

    },


    emptyTitle: {

        fontSize: 17,

        fontWeight: "bold",

        color: "#555555"

    },


    emptyText: {

        fontSize: 14,

        color: "#999999",

        marginTop: 5,

        textAlign: "center"

    },


    // ========================================================
    // LOADING
    // ========================================================

    loadingContainer: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center"

    },


    loadingText: {

        marginTop: 10,

        color: "#777777",

        fontSize: 14

    },


    // ========================================================
    // DROPDOWN
    // ========================================================

    dropdown: {

        position: "absolute",

        top: 48,

        left: 0,

        right: 0,

        backgroundColor: "#FFFFFF",

        borderRadius: 10,

        borderWidth: 1,

        borderColor: "#E0E0E0",

        elevation: 8,

        zIndex: 999,

        maxHeight: 200

    },


    modalDropdown: {

        backgroundColor: "#FFFFFF",

        borderRadius: 10,

        borderWidth: 1,

        borderColor: "#E0E0E0",

        marginTop: 5,

        marginBottom: 5

    },


    dropdownItem: {

        paddingHorizontal: 14,

        paddingVertical: 13,

        borderBottomWidth: 1,

        borderBottomColor: "#F1F1F1"

    },


    dropdownItemText: {

        fontSize: 14,

        color: "#333333"

    },


    noDataText: {

        padding: 15,

        fontSize: 13,

        color: "#999999",

        textAlign: "center"

    },


    // ========================================================
    // MODAL
    // ========================================================

    modalOverlay: {

        flex: 1,

        backgroundColor: "rgba(0,0,0,0.45)",

        justifyContent: "flex-end"

    },


    modalContainer: {

        backgroundColor: "#FFFFFF",

        borderTopLeftRadius: 22,

        borderTopRightRadius: 22,

        maxHeight: "92%",

        paddingHorizontal: 20,

        paddingTop: 18,

        paddingBottom: 25

    },


    modalHeader: {

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "space-between",

        marginBottom: 10

    },


    modalTitle: {

        fontSize: 19,

        fontWeight: "bold",

        color: "#212121"

    },


    closeText: {

        fontSize: 32,

        color: "#777777",

        lineHeight: 32

    },


    // ========================================================
    // FORM
    // ========================================================

    inputLabel: {

        fontSize: 14,

        fontWeight: "600",

        color: "#333333",

        marginTop: 14,

        marginBottom: 7

    },


    input: {

        height: 48,

        borderWidth: 1,

        borderColor: "#D9D9D9",

        borderRadius: 10,

        paddingHorizontal: 13,

        fontSize: 14,

        color: "#222222",

        backgroundColor: "#FFFFFF"

    },


    descriptionInput: {

        height: 95,

        paddingTop: 12

    },


    selectButton: {

        height: 48,

        borderWidth: 1,

        borderColor: "#D9D9D9",

        borderRadius: 10,

        paddingHorizontal: 13,

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "space-between"

    },


    disabledSelect: {

        backgroundColor: "#F3F3F3"

    },


    selectText: {

        flex: 1,

        fontSize: 14,

        color: "#222222",

        marginRight: 8

    },


    placeholderText: {

        color: "#999999"

    },


    // ========================================================
    // MODAL ACTION
    // ========================================================

    modalActions: {

        flexDirection: "row",

        gap: 10,

        marginTop: 20

    },


    cancelButton: {

        flex: 1,

        height: 48,

        borderRadius: 10,

        backgroundColor: "#F1F5F9",

        justifyContent: "center",

        alignItems: "center"

    },


    cancelButtonText: {

        color: "#555555",

        fontSize: 14,

        fontWeight: "bold"

    },


    saveButton: {

        flex: 1,

        height: 48,

        borderRadius: 10,

        backgroundColor: "#1976D2",

        justifyContent: "center",

        alignItems: "center"

    },


    saveButtonText: {

        color: "#FFFFFF",

        fontSize: 14,

        fontWeight: "bold"

    }

});
