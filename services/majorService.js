import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    SafeAreaView,
    Alert,
    ActivityIndicator,
    RefreshControl,
    Modal,
    ScrollView
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getUsers,
    saveUsers
} from "../../services/storageService";

import {
    getFaculties
} from "../../services/facultyService";

import {
    getClassesByFaculty
} from "../../services/classService";

import {
    getMajorsByFaculty
} from "../../services/majorService";


// ============================================================
// SCREEN
// ============================================================

export default function StudentManagementScreen({
    navigation
}) {

    const [students, setStudents] =
        useState([]);

    const [faculties, setFaculties] =
        useState([]);

    const [majors, setMajors] =
        useState([]);

    const [classes, setClasses] =
        useState([]);

    const [searchText, setSearchText] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [modalVisible, setModalVisible] =
        useState(false);

    const [selectedStudent, setSelectedStudent] =
        useState(null);

    const [selectedFaculty, setSelectedFaculty] =
        useState(null);

    const [selectedMajor, setSelectedMajor] =
        useState(null);

    const [selectedClass, setSelectedClass] =
        useState(null);

    const [studentCode, setStudentCode] =
        useState("");

    const [fullName, setFullName] =
        useState("");

    const [saving, setSaving] =
        useState(false);

    const [selector, setSelector] =
        useState(null);


    // ========================================================
    // LOAD
    // ========================================================

    const loadData = async () => {

        try {

            setLoading(true);

            const [
                users,
                facultyData
            ] = await Promise.all([
                getUsers(),
                getFaculties()
            ]);

            const studentUsers =
                Array.isArray(users)
                    ? users.filter(
                        user =>
                            user.role ===
                            "student"
                    )
                    : [];

            setStudents(
                studentUsers
            );

            setFaculties(
                Array.isArray(
                    facultyData
                )
                    ? facultyData
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD STUDENTS ERROR:",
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


    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );


    // ========================================================
    // REFRESH
    // ========================================================

    const handleRefresh = async () => {

        try {

            setRefreshing(true);

            const users =
                await getUsers();

            const facultyData =
                await getFaculties();

            setStudents(
                Array.isArray(users)
                    ? users.filter(
                        user =>
                            user.role ===
                            "student"
                    )
                    : []
            );

            setFaculties(
                Array.isArray(
                    facultyData
                )
                    ? facultyData
                    : []
            );

        } catch (error) {

            console.log(
                "REFRESH ERROR:",
                error
            );

        } finally {

            setRefreshing(false);

        }
    };


    // ========================================================
    // MỞ FORM GÁN THÔNG TIN
    // ========================================================

    const openAssignModal = async (
        student
    ) => {

        try {

            setSelectedStudent(
                student
            );

            setStudentCode(
                student.studentCode ||
                student.code ||
                student.username ||
                ""
            );

            setFullName(
                student.fullName ||
                student.fullname ||
                student.name ||
                ""
            );

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(
                            student.facultyId
                        )
                );

            setSelectedFaculty(
                faculty || null
            );

            let facultyMajors = [];

            if (faculty) {

                facultyMajors =
                    await getMajorsByFaculty(
                        faculty.id
                    );

            }

            setMajors(
                facultyMajors
            );

            const major =
                facultyMajors.find(
                    item =>
                        String(item.id) ===
                        String(
                            student.majorId
                        )
                );

            setSelectedMajor(
                major || null
            );

            let facultyClasses = [];

            if (faculty) {

                facultyClasses =
                    await getClassesByFaculty(
                        faculty.id
                    );

            }

            setClasses(
                Array.isArray(
                    facultyClasses
                )
                    ? facultyClasses
                    : []
            );

            const classItem =
                facultyClasses.find(
                    item =>
                        String(item.id) ===
                        String(
                            student.classId
                        )
                );

            setSelectedClass(
                classItem || null
            );

            setModalVisible(true);

        } catch (error) {

            console.log(
                "OPEN ASSIGN MODAL ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể mở thông tin sinh viên."
            );
        }
    };


    // ========================================================
    // CHỌN KHOA
    // ========================================================

    const handleSelectFaculty = async (
        faculty
    ) => {

        setSelectedFaculty(
            faculty
        );

        setSelectedMajor(null);
        setSelectedClass(null);

        setMajors([]);
        setClasses([]);

        setSelector(null);

        try {

            const [
                facultyMajors,
                facultyClasses
            ] = await Promise.all([
                getMajorsByFaculty(
                    faculty.id
                ),
                getClassesByFaculty(
                    faculty.id
                )
            ]);

            setMajors(
                Array.isArray(
                    facultyMajors
                )
                    ? facultyMajors
                    : []
            );

            setClasses(
                Array.isArray(
                    facultyClasses
                )
                    ? facultyClasses
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD FACULTY DATA ERROR:",
                error
            );
        }
    };


    // ========================================================
    // LƯU THÔNG TIN
    // ========================================================

    const handleSave = async () => {

        if (!selectedStudent) {
            return;
        }

        if (!selectedFaculty) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn Khoa."
            );

            return;
        }

        if (!selectedMajor) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn Ngành."
            );

            return;
        }

        if (!selectedClass) {

            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn Lớp."
            );

            return;
        }

        try {

            setSaving(true);

            const users =
                await getUsers();

            const updatedUsers =
                users.map(user => {

                    if (
                        String(user.id) !==
                        String(
                            selectedStudent.id
                        )
                    ) {
                        return user;
                    }

                    return {

                        ...user,

                        studentCode:
                            studentCode.trim(),

                        code:
                            studentCode.trim(),

                        fullName:
                            fullName.trim(),

                        facultyId:
                            selectedFaculty.id,

                        facultyName:
                            selectedFaculty.facultyName ||
                            selectedFaculty.name ||
                            selectedFaculty.title ||
                            "",

                        facultyCode:
                            selectedFaculty.facultyCode ||
                            selectedFaculty.code ||
                            "",

                        majorId:
                            selectedMajor.id,

                        majorName:
                            selectedMajor.majorName ||
                            selectedMajor.name ||
                            "",

                        majorCode:
                            selectedMajor.majorCode ||
                            selectedMajor.code ||
                            "",

                        classId:
                            selectedClass.id,

                        className:
                            selectedClass.className ||
                            selectedClass.name ||
                            selectedClass.title ||
                            "",

                        classCode:
                            selectedClass.classCode ||
                            selectedClass.code ||
                            "",

                        updatedAt:
                            new Date().toISOString()
                    };

                });

            const saved =
                await saveUsers(
                    updatedUsers
                );

            if (!saved) {

                Alert.alert(
                    "Lỗi",
                    "Không thể lưu thông tin."
                );

                return;
            }

            setStudents(
                updatedUsers.filter(
                    user =>
                        user.role ===
                        "student"
                )
            );

            setModalVisible(false);

            Alert.alert(
                "Thành công",
                "Đã cập nhật Khoa, Ngành và Lớp cho sinh viên."
            );

        } catch (error) {

            console.log(
                "SAVE STUDENT INFO ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể cập nhật sinh viên."
            );

        } finally {

            setSaving(false);

        }
    };


    // ========================================================
    // XÓA
    // ========================================================

    const handleDelete = (
        student
    ) => {

        const name =
            student.fullName ||
            student.fullname ||
            student.name ||
            student.username ||
            "sinh viên";

        Alert.alert(

            "Xóa sinh viên",

            `Bạn có chắc muốn xóa tài khoản "${name}" không?`,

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

                            const users =
                                await getUsers();

                            const newUsers =
                                users.filter(
                                    user =>
                                        String(
                                            user.id
                                        ) !==
                                        String(
                                            student.id
                                        )
                                );

                            const saved =
                                await saveUsers(
                                    newUsers
                                );

                            if (!saved) {

                                Alert.alert(
                                    "Lỗi",
                                    "Không thể xóa sinh viên."
                                );

                                return;
                            }

                            setStudents(
                                newUsers.filter(
                                    user =>
                                        user.role ===
                                        "student"
                                )
                            );

                            Alert.alert(
                                "Thành công",
                                "Đã xóa sinh viên."
                            );

                        } catch (error) {

                            console.log(
                                "DELETE STUDENT ERROR:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                "Không thể xóa sinh viên."
                            );
                        }
                    }
                }
            ]
        );
    };


    // ========================================================
    // SEARCH
    // ========================================================

    const filteredStudents =
        students.filter(
            student => {

                const keyword =
                    searchText
                        .trim()
                        .toLowerCase();

                if (!keyword) {
                    return true;
                }

                const values = [

                    student.username,

                    student.studentCode,

                    student.code,

                    student.fullName,

                    student.fullname,

                    student.name,

                    student.email,

                    student.facultyName,

                    student.majorName,

                    student.className

                ];

                return values.some(
                    value =>
                        String(
                            value || ""
                        )
                            .toLowerCase()
                            .includes(
                                keyword
                            )
                );
            }
        );


    // ========================================================
    // SELECTOR
    // ========================================================

    const openSelector = (
        type
    ) => {

        if (
            type === "major" &&
            !selectedFaculty
        ) {

            Alert.alert(
                "Thông báo",
                "Vui lòng chọn Khoa trước."
            );

            return;
        }

        if (
            type === "class" &&
            !selectedFaculty
        ) {

            Alert.alert(
                "Thông báo",
                "Vui lòng chọn Khoa trước."
            );

            return;
        }

        if (
            type === "major" &&
            majors.length === 0
        ) {

            Alert.alert(
                "Thông báo",
                "Khoa này chưa có Ngành."
            );

            return;
        }

        if (
            type === "class" &&
            classes.length === 0
        ) {

            Alert.alert(
                "Thông báo",
                "Khoa này chưa có Lớp."
            );

            return;
        }

        setSelector(type);
    };


    const getSelectorData = () => {

        if (
            selector === "faculty"
        ) {
            return faculties;
        }

        if (
            selector === "major"
        ) {
            return majors;
        }

        if (
            selector === "class"
        ) {
            return classes;
        }

        return [];
    };


    const getItemLabel = (
        item
    ) => {

        if (
            selector === "faculty"
        ) {

            return (
                item.facultyName ||
                item.name ||
                item.title ||
                item.code ||
                "Khoa"
            );
        }

        if (
            selector === "major"
        ) {

            return (
                item.majorName ||
                item.name ||
                item.title ||
                item.code ||
                "Ngành"
            );
        }

        return (
            item.className ||
            item.name ||
            item.title ||
            item.code ||
            "Lớp"
        );
    };


    // ========================================================
    // RENDER STUDENT
    // ========================================================

    const renderStudent = ({
        item,
        index
    }) => {

        const fullName =
            item.fullName ||
            item.fullname ||
            item.name ||
            "Chưa cập nhật";

        const code =
            item.studentCode ||
            item.code ||
            item.username ||
            "Chưa có";

        return (

            <View
                style={styles.studentCard}
            >

                <View
                    style={styles.numberBox}
                >

                    <Text
                        style={styles.numberText}
                    >
                        {index + 1}
                    </Text>

                </View>


                <View
                    style={styles.studentInfo}
                >

                    <Text
                        style={styles.studentName}
                    >
                        {fullName}
                    </Text>

                    <Text
                        style={styles.infoText}
                    >
                        Mã SV: {code}
                    </Text>

                    <Text
                        style={styles.infoText}
                    >
                        Khoa: {
                            item.facultyName ||
                            "Chưa gán"
                        }
                    </Text>

                    <Text
                        style={styles.infoText}
                    >
                        Ngành: {
                            item.majorName ||
                            "Chưa gán"
                        }
                    </Text>

                    <Text
                        style={styles.infoText}
                    >
                        Lớp: {
                            item.className ||
                            "Chưa gán"
                        }
                    </Text>

                    <View
                        style={styles.statusBadge}
                    >

                        <Text
                            style={styles.statusText}
                        >
                            {item.status ===
                            "inactive"
                                ? "Không hoạt động"
                                : "Đang hoạt động"}
                        </Text>

                    </View>

                </View>


                <View
                    style={styles.actionColumn}
                >

                    <TouchableOpacity
                        style={
                            styles.assignButton
                        }
                        onPress={() =>
                            openAssignModal(
                                item
                            )
                        }
                    >

                        <Text
                            style={
                                styles.assignText
                            }
                        >
                            Gán
                        </Text>

                    </TouchableOpacity>


                    <TouchableOpacity
                        style={
                            styles.deleteButton
                        }
                        onPress={() =>
                            handleDelete(
                                item
                            )
                        }
                    >

                        <Text
                            style={
                                styles.deleteText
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
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <SafeAreaView
                style={styles.container}
            >

                <View
                    style={
                        styles.loadingContainer
                    }
                >

                    <ActivityIndicator
                        size="large"
                        color="#1976D2"
                    />

                    <Text
                        style={
                            styles.loadingText
                        }
                    >
                        Đang tải danh sách sinh viên...
                    </Text>

                </View>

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

            <View
                style={styles.header}
            >

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() =>
                        navigation.goBack()
                    }
                >

                    <Text
                        style={styles.backText}
                    >
                        ‹
                    </Text>

                </TouchableOpacity>


                <View
                    style={
                        styles.headerTitleContainer
                    }
                >

                    <Text
                        style={styles.headerTitle}
                    >
                        Quản lý sinh viên
                    </Text>

                    <Text
                        style={styles.headerSubtitle}
                    >
                        Gán Khoa - Ngành - Lớp
                    </Text>

                </View>

            </View>


            <View
                style={styles.statCard}
            >

                <View
                    style={styles.statIcon}
                >

                    <Text>
                        👨‍🎓
                    </Text>

                </View>

                <View>

                    <Text
                        style={styles.statLabel}
                    >
                        Tổng số sinh viên
                    </Text>

                    <Text
                        style={styles.statNumber}
                    >
                        {students.length}
                    </Text>

                </View>

            </View>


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
                    value={searchText}
                    onChangeText={
                        setSearchText
                    }
                    placeholder="Tìm tên, mã SV, khoa, ngành, lớp..."
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                />

                {searchText.length > 0 && (

                    <TouchableOpacity
                        onPress={() =>
                            setSearchText("")
                        }
                    >

                        <Text
                            style={styles.clearText}
                        >
                            ✕
                        </Text>

                    </TouchableOpacity>

                )}

            </View>


            <Text
                style={styles.resultText}
            >
                Hiển thị {
                    filteredStudents.length
                } / {
                    students.length
                } sinh viên
            </Text>


            <FlatList
                data={filteredStudents}
                keyExtractor={(
                    item,
                    index
                ) =>
                    String(
                        item.id ||
                        item.username ||
                        index
                    )
                }
                renderItem={
                    renderStudent
                }
                contentContainerStyle={
                    styles.list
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
                            👨‍🎓
                        </Text>

                        <Text
                            style={
                                styles.emptyTitle
                            }
                        >
                            Không có sinh viên
                        </Text>

                        <Text
                            style={
                                styles.emptyText
                            }
                        >
                            Chưa có tài khoản sinh viên.
                        </Text>

                    </View>
                }
            />


            {/* ==================================================
                MODAL GÁN THÔNG TIN
            ================================================== */}

            <Modal
                visible={
                    modalVisible
                }
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setModalVisible(false)
                }
            >

                <View
                    style={
                        styles.modalOverlay
                    }
                >

                    <View
                        style={
                            styles.modalBox
                        }
                    >

                        <ScrollView
                            showsVerticalScrollIndicator={
                                false
                            }
                        >

                            <Text
                                style={
                                    styles.modalTitle
                                }
                            >
                                Gán thông tin sinh viên
                            </Text>


                            <Text
                                style={
                                    styles.modalStudentName
                                }
                            >
                                {fullName ||
                                    "Sinh viên"}
                            </Text>


                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Mã sinh viên
                            </Text>

                            <TextInput
                                style={
                                    styles.input
                                }
                                value={
                                    studentCode
                                }
                                onChangeText={
                                    setStudentCode
                                }
                                placeholder="SV0001"
                                placeholderTextColor="#999"
                            />


                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Họ tên
                            </Text>

                            <TextInput
                                style={
                                    styles.input
                                }
                                value={
                                    fullName
                                }
                                onChangeText={
                                    setFullName
                                }
                                placeholder="Nguyễn Văn B"
                                placeholderTextColor="#999"
                            />


                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Khoa
                            </Text>

                            <TouchableOpacity
                                style={
                                    styles.selectButton
                                }
                                onPress={() =>
                                    openSelector(
                                        "faculty"
                                    )
                                }
                            >

                                <Text
                                    style={
                                        selectedFaculty
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {
                                        selectedFaculty
                                            ? (
                                                selectedFaculty.facultyName ||
                                                selectedFaculty.name ||
                                                selectedFaculty.title
                                            )
                                            : "Chọn Khoa"
                                    }
                                </Text>

                                <Text>
                                    ▼
                                </Text>

                            </TouchableOpacity>


                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Ngành
                            </Text>

                            <TouchableOpacity
                                style={
                                    styles.selectButton
                                }
                                onPress={() =>
                                    openSelector(
                                        "major"
                                    )
                                }
                            >

                                <Text
                                    style={
                                        selectedMajor
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {
                                        selectedMajor
                                            ? (
                                                selectedMajor.majorName ||
                                                selectedMajor.name ||
                                                selectedMajor.title
                                            )
                                            : "Chọn Ngành"
                                    }
                                </Text>

                                <Text>
                                    ▼
                                </Text>

                            </TouchableOpacity>


                            <Text
                                style={
                                    styles.label
                                }
                            >
                                Lớp
                            </Text>

                            <TouchableOpacity
                                style={
                                    styles.selectButton
                                }
                                onPress={() =>
                                    openSelector(
                                        "class"
                                    )
                                }
                            >

                                <Text
                                    style={
                                        selectedClass
                                            ? styles.selectText
                                            : styles.placeholderText
                                    }
                                >
                                    {
                                        selectedClass
                                            ? (
                                                selectedClass.className ||
                                                selectedClass.name ||
                                                selectedClass.title
                                            )
                                            : "Chọn Lớp"
                                    }
                                </Text>

                                <Text>
                                    ▼
                                </Text>

                            </TouchableOpacity>


                            <View
                                style={
                                    styles.modalActions
                                }
                            >

                                <TouchableOpacity
                                    style={
                                        styles.cancelButton
                                    }
                                    onPress={() =>
                                        setModalVisible(
                                            false
                                        )
                                    }
                                    disabled={
                                        saving
                                    }
                                >

                                    <Text
                                        style={
                                            styles.cancelText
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
                                                styles.saveText
                                            }
                                        >
                                            Lưu thông tin
                                        </Text>

                                    )}

                                </TouchableOpacity>

                            </View>

                        </ScrollView>

                    </View>

                </View>

            </Modal>


            {/* ==================================================
                MODAL CHỌN
            ================================================== */}

            <Modal
                visible={
                    selector !== null
                }
                transparent
                animationType="fade"
                onRequestClose={() =>
                    setSelector(null)
                }
            >

                <View
                    style={
                        styles.modalOverlay
                    }
                >

                    <View
                        style={
                            styles.selectorBox
                        }
                    >

                        <Text
                            style={
                                styles.selectorTitle
                            }
                        >
                            {selector === "faculty"
                                ? "Chọn Khoa"
                                : selector === "major"
                                    ? "Chọn Ngành"
                                    : "Chọn Lớp"}
                        </Text>


                        <FlatList
                            data={
                                getSelectorData()
                            }
                            keyExtractor={(
                                item,
                                index
                            ) =>
                                String(
                                    item.id ||
                                    item.code ||
                                    index
                                )
                            }
                            renderItem={({
                                item
                            }) => (

                                <TouchableOpacity
                                    style={
                                        styles.selectorItem
                                    }
                                    onPress={async () => {

                                        if (
                                            selector ===
                                            "faculty"
                                        ) {

                                            await handleSelectFaculty(
                                                item
                                            );

                                        } else if (
                                            selector ===
                                            "major"
                                        ) {

                                            setSelectedMajor(
                                                item
                                            );

                                            setSelector(
                                                null
                                            );

                                        } else {

                                            setSelectedClass(
                                                item
                                            );

                                            setSelector(
                                                null
                                            );
                                        }

                                    }}
                                >

                                    <Text
                                        style={
                                            styles.selectorItemText
                                        }
                                    >
                                        {
                                            getItemLabel(
                                                item
                                            )
                                        }
                                    </Text>

                                </TouchableOpacity>

                            )}
                            ListEmptyComponent={

                                <Text
                                    style={
                                        styles.noDataText
                                    }
                                >
                                    Không có dữ liệu
                                </Text>

                            }
                        />


                        <TouchableOpacity
                            style={
                                styles.selectorClose
                            }
                            onPress={() =>
                                setSelector(null)
                            }
                        >

                            <Text
                                style={
                                    styles.selectorCloseText
                                }
                            >
                                Đóng
                            </Text>

                        </TouchableOpacity>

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

    header: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    },

    backButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center"
    },

    backText: {
        fontSize: 32,
        color: "#1976D2",
        lineHeight: 35
    },

    headerTitleContainer: {
        flex: 1,
        marginLeft: 12
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#212121"
    },

    headerSubtitle: {
        fontSize: 13,
        color: "#757575",
        marginTop: 3
    },

    statCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        marginHorizontal: 15,
        marginTop: 15,
        padding: 15,
        borderRadius: 15,
        elevation: 2
    },

    statIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12
    },

    statLabel: {
        fontSize: 13,
        color: "#757575"
    },

    statNumber: {
        fontSize: 25,
        fontWeight: "bold",
        color: "#1976D2",
        marginTop: 2
    },

    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        marginHorizontal: 15,
        marginTop: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#DDDDDD",
        paddingHorizontal: 12
    },

    searchIcon: {
        fontSize: 18,
        marginRight: 8
    },

    searchInput: {
        flex: 1,
        height: 48,
        fontSize: 14,
        color: "#212121"
    },

    clearText: {
        fontSize: 17,
        color: "#777777",
        paddingHorizontal: 5
    },

    resultText: {
        marginHorizontal: 18,
        marginTop: 12,
        marginBottom: 5,
        fontSize: 13,
        color: "#757575"
    },

    list: {
        padding: 15,
        paddingTop: 8,
        paddingBottom: 30
    },

    studentCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 15,
        padding: 14,
        marginBottom: 12,
        elevation: 2
    },

    numberBox: {
        width: 35,
        height: 35,
        borderRadius: 18,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10
    },

    numberText: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#1976D2"
    },

    studentInfo: {
        flex: 1,
        paddingRight: 8
    },

    studentName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#212121",
        marginBottom: 5
    },

    infoText: {
        fontSize: 12,
        color: "#666666",
        marginTop: 2
    },

    statusBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#E8F5E9",
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 3,
        marginTop: 6
    },

    statusText: {
        fontSize: 10,
        color: "#2E7D32",
        fontWeight: "600"
    },

    actionColumn: {
        justifyContent: "center",
        alignItems: "center",
        gap: 8
    },

    assignButton: {
        backgroundColor: "#E3F2FD",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 9
    },

    assignText: {
        color: "#1976D2",
        fontSize: 12,
        fontWeight: "bold"
    },

    deleteButton: {
        backgroundColor: "#FFEBEE",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 9
    },

    deleteText: {
        color: "#D32F2F",
        fontSize: 12,
        fontWeight: "bold"
    },

    emptyContainer: {
        alignItems: "center",
        padding: 50
    },

    emptyIcon: {
        fontSize: 50,
        marginBottom: 10
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#333333"
    },

    emptyText: {
        fontSize: 13,
        color: "#777777",
        textAlign: "center",
        marginTop: 7
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },

    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: "#777777"
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        padding: 20
    },

    modalBox: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        maxHeight: "90%"
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#212121",
        textAlign: "center"
    },

    modalStudentName: {
        fontSize: 15,
        color: "#1976D2",
        fontWeight: "600",
        textAlign: "center",
        marginTop: 5,
        marginBottom: 15
    },

    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#444444",
        marginTop: 12,
        marginBottom: 6
    },

    input: {
        height: 46,
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 10,
        paddingHorizontal: 12,
        fontSize: 14,
        color: "#222222",
        backgroundColor: "#FAFAFA"
    },

    selectButton: {
        minHeight: 48,
        borderWidth: 1,
        borderColor: "#DDDDDD",
        borderRadius: 10,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FAFAFA"
    },

    selectText: {
        flex: 1,
        fontSize: 14,
        color: "#222222"
    },

    placeholderText: {
        flex: 1,
        fontSize: 14,
        color: "#999999"
    },

    modalActions: {
        flexDirection: "row",
        gap: 10,
        marginTop: 25
    },

    cancelButton: {
        flex: 1,
        height: 48,
        borderRadius: 10,
        backgroundColor: "#EEEEEE",
        justifyContent: "center",
        alignItems: "center"
    },

    cancelText: {
        color: "#555555",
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

    saveText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    },

    selectorBox: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        maxHeight: "70%"
    },

    selectorTitle: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#222222",
        marginBottom: 10,
        textAlign: "center"
    },

    selectorItem: {
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    },

    selectorItemText: {
        fontSize: 15,
        color: "#222222"
    },

    selectorClose: {
        marginTop: 15,
        height: 45,
        borderRadius: 10,
        backgroundColor: "#EEEEEE",
        justifyContent: "center",
        alignItems: "center"
    },

    selectorCloseText: {
        fontWeight: "bold",
        color: "#555555"
    },

    noDataText: {
        textAlign: "center",
        color: "#888888",
        padding: 25
    }

});