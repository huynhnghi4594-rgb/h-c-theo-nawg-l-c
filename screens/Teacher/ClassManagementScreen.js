import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Modal,
    Alert,
    ActivityIndicator
} from "react-native";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getClasses,
    addClass,
    updateClass,
    deleteClass
} from "../../services/classService";

import {
    getFaculties,
    getMajorsByFaculty
} from "../../services/facultyService";


export default function ClassManagementScreen({
    navigation,
    route,
    user
}) {

    // =========================================================
    // USER NHẬN TỪ TEACHER HOME
    // =========================================================

    const routeUser =
        route?.params?.user || user || null;

    const routeTeacherId =
        route?.params?.teacherId || "";

    // =========================================================
    // XÁC ĐỊNH GIẢNG VIÊN
    // =========================================================

    const teacherId =
        routeTeacherId ||
        routeUser?.id ||
        routeUser?.userId ||
        routeUser?.code ||
        routeUser?.teacherCode ||
        routeUser?.username ||
        "";

    const teacherCode =
        routeUser?.teacherCode ||
        routeUser?.code ||
        "";

    const teacherName =
        routeUser?.fullName ||
        routeUser?.fullname ||
        routeUser?.name ||
        routeUser?.username ||
        "Giảng viên";


    // =========================================================
    // DATA
    // =========================================================

    const [classes, setClasses] = useState([]);

    const [faculties, setFaculties] = useState([]);

    const [majors, setMajors] = useState([]);


    // =========================================================
    // SEARCH / FILTER
    // =========================================================

    const [searchText, setSearchText] =
        useState("");

    const [selectedFacultyId, setSelectedFacultyId] =
        useState("");

    const [selectedMajorId, setSelectedMajorId] =
        useState("");


    // =========================================================
    // FORM
    // =========================================================

    const [classCode, setClassCode] =
        useState("");

    const [className, setClassName] =
        useState("");

    const [description, setDescription] =
        useState("");


    // =========================================================
    // FORM FACULTY / MAJOR
    // =========================================================

    const [formFacultyId, setFormFacultyId] =
        useState("");

    const [formMajorId, setFormMajorId] =
        useState("");

    const [formMajors, setFormMajors] =
        useState([]);


    // =========================================================
    // MODAL
    // =========================================================

    const [showForm, setShowForm] =
        useState(false);

    const [showFacultyModal, setShowFacultyModal] =
        useState(false);

    const [showMajorModal, setShowMajorModal] =
        useState(false);


    // =========================================================
    // EDIT
    // =========================================================

    const [editingClass, setEditingClass] =
        useState(null);


    // =========================================================
    // LOADING
    // =========================================================

    const [loading, setLoading] =
        useState(true);


    // =========================================================
    // LOAD DATA
    // =========================================================

    const loadData = useCallback(async () => {

        try {

            setLoading(true);

            const [
                classData,
                facultyData
            ] = await Promise.all([
                getClasses(),
                getFaculties()
            ]);

            setClasses(
                Array.isArray(classData)
                    ? classData
                    : []
            );

            setFaculties(
                Array.isArray(facultyData)
                    ? facultyData
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD CLASS MANAGEMENT ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách lớp."
            );

        } finally {

            setLoading(false);

        }

    }, []);


    // =========================================================
    // LOAD MỖI KHI MỞ LẠI SCREEN
    // =========================================================

    useFocusEffect(
        useCallback(() => {

            loadData();

        }, [loadData])
    );


    // =========================================================
    // KIỂM TRA LỚP THUỘC GIẢNG VIÊN HIỆN TẠI
    // =========================================================

    const isMyClass = (item) => {

        if (!item) {
            return false;
        }

        const currentIds = [
            teacherId,
            routeUser?.id,
            routeUser?.userId,
            routeUser?.code,
            routeUser?.teacherCode,
            routeUser?.username
        ]
            .filter(Boolean)
            .map(value =>
                String(value).trim().toLowerCase()
            );


        const itemIds = [
            item?.teacherId,
            item?.teacherCode,
            item?.teacherUserId
        ]
            .filter(Boolean)
            .map(value =>
                String(value).trim().toLowerCase()
            );


        if (
            currentIds.length === 0 ||
            itemIds.length === 0
        ) {

            return false;

        }


        return itemIds.some(id =>
            currentIds.includes(id)
        );

    };


    // =========================================================
    // LỚP CỦA GIẢNG VIÊN HIỆN TẠI
    // =========================================================

    const teacherClasses =
        classes.filter(item =>
            isMyClass(item)
        );


    // =========================================================
    // FILTER
    // =========================================================

    const filteredClasses =
        teacherClasses.filter(item => {

            const keyword =
                searchText
                    .trim()
                    .toLowerCase();


            // -------------------------------------------------
            // SEARCH
            // -------------------------------------------------

            if (keyword) {

                const code =
                    String(
                        item?.classCode || ""
                    ).toLowerCase();

                const name =
                    String(
                        item?.className || ""
                    ).toLowerCase();

                const faculty =
                    String(
                        item?.faculty || ""
                    ).toLowerCase();

                const major =
                    String(
                        item?.major || ""
                    ).toLowerCase();


                if (
                    !code.includes(keyword) &&
                    !name.includes(keyword) &&
                    !faculty.includes(keyword) &&
                    !major.includes(keyword)
                ) {

                    return false;

                }

            }


            // -------------------------------------------------
            // KHOA
            // -------------------------------------------------

            if (selectedFacultyId) {

                if (
                    String(item?.facultyId) !==
                    String(selectedFacultyId)
                ) {

                    return false;

                }

            }


            // -------------------------------------------------
            // NGÀNH
            // -------------------------------------------------

            if (selectedMajorId) {

                if (
                    String(item?.majorId) !==
                    String(selectedMajorId)
                ) {

                    return false;

                }

            }


            return true;

        });


    // =========================================================
    // CHỌN KHOA TRONG FORM
    // =========================================================

    const handleSelectFormFaculty =
        async (faculty) => {

            try {

                setFormFacultyId(
                    faculty.id
                );

                setFormMajorId("");

                const majorData =
                    await getMajorsByFaculty(
                        faculty.id
                    );

                setFormMajors(
                    Array.isArray(majorData)
                        ? majorData
                        : []
                );

                setShowFacultyModal(false);

            } catch (error) {

                console.log(
                    "LOAD FORM MAJOR ERROR:",
                    error
                );

                setFormMajors([]);

                Alert.alert(
                    "Lỗi",
                    "Không thể tải danh sách ngành."
                );

            }

        };


    // =========================================================
    // CHỌN NGÀNH TRONG FORM
    // =========================================================

    const handleSelectFormMajor =
        (major) => {

            setFormMajorId(
                major.id
            );

            setShowMajorModal(false);

        };


    // =========================================================
    // RESET FORM
    // =========================================================

    const resetForm = () => {

        setClassCode("");

        setClassName("");

        setDescription("");

        setFormFacultyId("");

        setFormMajorId("");

        setFormMajors([]);

        setEditingClass(null);

    };


    // =========================================================
    // MỞ FORM THÊM
    // =========================================================

    const handleAddClass = () => {

        resetForm();

        setShowForm(true);

    };


    // =========================================================
    // MỞ FORM SỬA
    // =========================================================

    const handleEditClass =
        async (item) => {

            setEditingClass(item);

            setClassCode(
                item?.classCode || ""
            );

            setClassName(
                item?.className || ""
            );

            setDescription(
                item?.description || ""
            );

            setFormFacultyId(
                item?.facultyId || ""
            );

            setFormMajorId(
                item?.majorId || ""
            );


            if (item?.facultyId) {

                try {

                    const majorData =
                        await getMajorsByFaculty(
                            item.facultyId
                        );

                    setFormMajors(
                        Array.isArray(majorData)
                            ? majorData
                            : []
                    );

                } catch (error) {

                    console.log(
                        "LOAD EDIT MAJOR ERROR:",
                        error
                    );

                    setFormMajors([]);

                }

            } else {

                setFormMajors([]);

            }


            setShowForm(true);

        };


    // =========================================================
    // LƯU LỚP
    // =========================================================

    const handleSaveClass =
        async () => {

            const code =
                classCode.trim();

            const name =
                className.trim();


            // -------------------------------------------------
            // VALIDATE GIẢNG VIÊN
            // -------------------------------------------------

            if (!teacherId) {

                Alert.alert(
                    "Lỗi",
                    "Không xác định được tài khoản giảng viên."
                );

                return;

            }


            // -------------------------------------------------
            // VALIDATE KHOA
            // -------------------------------------------------

            if (!formFacultyId) {

                Alert.alert(
                    "Thiếu thông tin",
                    "Vui lòng chọn khoa."
                );

                return;

            }


            // -------------------------------------------------
            // VALIDATE NGÀNH
            // -------------------------------------------------

            if (!formMajorId) {

                Alert.alert(
                    "Thiếu thông tin",
                    "Vui lòng chọn ngành."
                );

                return;

            }


            // -------------------------------------------------
            // VALIDATE MÃ LỚP
            // -------------------------------------------------

            if (!code) {

                Alert.alert(
                    "Thiếu thông tin",
                    "Vui lòng nhập mã lớp."
                );

                return;

            }


            // -------------------------------------------------
            // VALIDATE TÊN LỚP
            // -------------------------------------------------

            if (!name) {

                Alert.alert(
                    "Thiếu thông tin",
                    "Vui lòng nhập tên lớp."
                );

                return;

            }


            // -------------------------------------------------
            // TÌM KHOA
            // -------------------------------------------------

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(formFacultyId)
                );


            if (!faculty) {

                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy khoa."
                );

                return;

            }


            // -------------------------------------------------
            // TÌM NGÀNH
            // -------------------------------------------------

            const major =
                formMajors.find(
                    item =>
                        String(item.id) ===
                        String(formMajorId)
                );


            if (!major) {

                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy ngành."
                );

                return;

            }


            try {

                let result;


                // =================================================
                // THÊM LỚP
                // =================================================

                if (!editingClass) {

                    result =
                        await addClass({

                            classCode: code,

                            className: name,

                            facultyId:
                                faculty.id,

                            faculty:
                                faculty.name,

                            majorId:
                                major.id,

                            major:
                                major.name,

                            // QUAN TRỌNG
                            teacherId:
                                teacherId,

                            teacherCode:
                                teacherCode,

                            teacherUserId:
                                routeUser?.id ||
                                routeUser?.userId ||
                                teacherId,

                            teacherName:
                                teacherName,

                            totalStudent: 0,

                            studentIds: [],

                            status: "active",

                            description:
                                description.trim()

                        });

                }


                // =================================================
                // SỬA LỚP
                // =================================================

                else {

                    result =
                        await updateClass(
                            editingClass.id,
                            {

                                classCode: code,

                                className: name,

                                facultyId:
                                    faculty.id,

                                faculty:
                                    faculty.name,

                                majorId:
                                    major.id,

                                major:
                                    major.name,

                                teacherId:
                                    editingClass.teacherId ||
                                    teacherId,

                                teacherCode:
                                    editingClass.teacherCode ||
                                    teacherCode,

                                teacherUserId:
                                    editingClass.teacherUserId ||
                                    routeUser?.id ||
                                    routeUser?.userId ||
                                    teacherId,

                                teacherName:
                                    editingClass.teacherName ||
                                    teacherName,

                                description:
                                    description.trim()

                            }
                        );

                }


                // =================================================
                // KIỂM TRA KẾT QUẢ
                // =================================================

                if (!result) {

                    Alert.alert(
                        "Lỗi",
                        "Không thể lưu lớp."
                    );

                    return;

                }


                // =================================================
                // ĐÓNG FORM
                // =================================================

                setShowForm(false);

                resetForm();


                // =================================================
                // LOAD LẠI DANH SÁCH
                // =================================================

                await loadData();


                Alert.alert(
                    "Thành công",
                    editingClass
                        ? "Đã cập nhật lớp."
                        : "Đã tạo lớp thành công."
                );


            } catch (error) {

                console.log(
                    "SAVE CLASS ERROR:",
                    error
                );

                Alert.alert(
                    "Không thể lưu",
                    error?.message ||
                    "Có lỗi xảy ra khi lưu lớp."
                );

            }

        };


    // =========================================================
    // XÓA LỚP
    // =========================================================

    const handleDeleteClass =
        (item) => {

            Alert.alert(
                "Xóa lớp",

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

                                    const result =
                                        await deleteClass(
                                            item.id
                                        );


                                    if (!result) {

                                        Alert.alert(
                                            "Lỗi",
                                            "Không thể xóa lớp."
                                        );

                                        return;

                                    }


                                    await loadData();


                                    Alert.alert(
                                        "Thành công",
                                        "Đã xóa lớp."
                                    );


                                } catch (error) {

                                    console.log(
                                        "DELETE CLASS ERROR:",
                                        error
                                    );

                                    Alert.alert(
                                        "Lỗi",
                                        error?.message ||
                                        "Không thể xóa lớp."
                                    );

                                }

                            }

                    }

                ]

            );

        };


    // =========================================================
    // KHOA ĐANG LỌC
    // =========================================================

    const selectedFilterFaculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(selectedFacultyId)
        );


    // =========================================================
    // NGÀNH ĐANG LỌC
    // =========================================================

    const selectedFilterMajor =
        faculties
            .flatMap(
                faculty =>
                    Array.isArray(
                        faculty.majors
                    )
                        ? faculty.majors
                        : []
            )
            .find(
                item =>
                    String(item.id) ===
                    String(selectedMajorId)
            );


    // =========================================================
    // KHOA FORM
    // =========================================================

    const formFaculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(formFacultyId)
        );


    // =========================================================
    // NGÀNH FORM
    // =========================================================

    const formMajor =
        formMajors.find(
            item =>
                String(item.id) ===
                String(formMajorId)
        );


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (

            <View style={styles.loading}>

                <ActivityIndicator
                    size="large"
                    color="#005BAC"
                />

                <Text style={styles.loadingText}>
                    Đang tải danh sách lớp...
                </Text>

            </View>

        );

    }


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <View style={styles.container}>

            {/* =================================================
                HEADER
            ================================================= */}

            <View style={styles.header}>

                <View>

                    <Text style={styles.title}>
                        Quản lý lớp
                    </Text>

                    <Text style={styles.subtitle}>
                        Lớp do bạn phụ trách
                    </Text>

                </View>


                <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleAddClass}
                >

                    <Text style={styles.addButtonText}>
                        + Tạo lớp
                
                    </Text>

                </TouchableOpacity>

            </View>


            {/* =================================================
                SEARCH
            ================================================= */}

            <TextInput
                style={styles.search}
                placeholder="Tìm mã lớp, tên lớp, khoa, ngành..."
                placeholderTextColor="#999"
                value={searchText}
                onChangeText={setSearchText}
            />


            {/* =================================================
                FILTER KHOA
            ================================================= */}

            <TouchableOpacity
                style={styles.filterButton}
                onPress={() =>
                    setShowFacultyModal(true)
                }
            >

                <View>

                    <Text style={styles.filterLabel}>
                        Khoa
                    </Text>

                    <Text style={styles.filterValue}>
                        {
                            selectedFilterFaculty?.name ||
                            "Tất cả khoa"
                        }
                    </Text>

                </View>

                <Text>▼</Text>

            </TouchableOpacity>


            {/* =================================================
                FILTER NGÀNH
            ================================================= */}

            <TouchableOpacity
                style={[
                    styles.filterButton,
                    !selectedFacultyId &&
                    styles.disabled
                ]}
                disabled={!selectedFacultyId}
                onPress={() =>
                    setShowMajorModal(true)
                }
            >

                <View>

                    <Text style={styles.filterLabel}>
                        Ngành
                    </Text>

                    <Text style={styles.filterValue}>

                        {
                            selectedFilterMajor?.name ||
                            (
                                selectedFacultyId
                                    ? "Tất cả ngành"
                                    : "Chọn khoa trước"
                            )
                        }

                    </Text>

                </View>

                <Text>▼</Text>

            </TouchableOpacity>


            {/* =================================================
                RESET
            ================================================= */}

            <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {

                    setSearchText("");

                    setSelectedFacultyId("");

                    setSelectedMajorId("");

                }}
            >

                <Text style={styles.resetText}>
                    ↻ Xóa bộ lọc
                </Text>

            </TouchableOpacity>


            {/* =================================================
                COUNT
            ================================================= */}

            <Text style={styles.countText}>
                {filteredClasses.length} lớp
            </Text>


            {/* =================================================
                LIST
            ================================================= */}

            <FlatList

                data={filteredClasses}

                keyExtractor={item =>
                    String(item.id)
                }

                showsVerticalScrollIndicator={false}

                renderItem={({ item }) => (

                    <View style={styles.classCard}>

                        {/* CODE */}

                        <View style={styles.codeBox}>

                            <Text
                                style={styles.codeText}
                                numberOfLines={2}
                            >
                                {item.classCode}
                            </Text>

                        </View>


                        {/* INFO */}

                        <View style={styles.classInfo}>

                            <Text
                                style={styles.className}
                                numberOfLines={1}
                            >
                                {item.className}
                            </Text>


                            <Text style={styles.info} numberOfLines={1}>
                                {item.faculty || "Chưa có khoa"} ·{" "}
                                {item.major || "Chưa có ngành"}
                            </Text>


                            <View style={styles.classMetaRow}>
                                <Text style={styles.studentCount}>
                                👨‍🎓 Sinh viên:{" "}
                                {
                                    Array.isArray(
                                        item.studentIds
                                    )
                                        ? item.studentIds.length
                                        : (
                                            item.totalStudent ||
                                            0
                                        )
                                }
                                </Text>


                                <Text style={styles.status}>
                                    ●{" "}
                                    {
                                        item.status === "active"
                                            ? "Hoạt động"
                                            : "Không hoạt động"
                                    }
                                </Text>
                            </View>


                            {/* ACTION */}

                            <View style={styles.actions}>

                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() =>
                                        handleEditClass(item)
                                    }
                                >

                                    <Text style={styles.editText}>
                                        ✏ Sửa
                                    </Text>

                                </TouchableOpacity>


                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() =>
                                        handleDeleteClass(item)
                                    }
                                >

                                    <Text style={styles.deleteText}>
                                        🗑 Xóa
                                    </Text>

                                </TouchableOpacity>

                            </View>

                        </View>

                    </View>

                )}


                ListEmptyComponent={

    <View style={styles.empty}>

        <Text style={styles.emptyIcon}>
            🏫
        </Text>

        <Text style={styles.emptyTitle}>
            Chưa có lớp
        </Text>

        <Text style={styles.emptyText}>
            Bạn chưa tạo lớp nào.
        </Text>

        <TouchableOpacity
            style={styles.emptyCreateButton}
            onPress={handleAddClass}
        >
            <Text style={styles.emptyCreateButtonText}>
                + Tạo lớp
            </Text>
        </TouchableOpacity>

    </View>

}

            />


            {/* =================================================
                MODAL THÊM / SỬA
            ================================================= */}

            <Modal
                visible={showForm}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    setShowForm(false);
                    resetForm();
                }}
            >

                <View style={styles.overlay}>

                    <View style={styles.formModal}>

                        <Text style={styles.modalTitle}>
                            {
                                editingClass
                                    ? "Chỉnh sửa lớp"
                                    : "Thêm lớp mới"
                            }
                        </Text>


                        {/* KHOA */}

                        <Text style={styles.inputLabel}>
                            Khoa *
                        </Text>


                        <TouchableOpacity
                            style={styles.selectInput}
                            onPress={() =>
                                setShowFacultyModal(true)
                            }
                        >

                            <Text
                                style={
                                    formFaculty
                                        ? styles.selectText
                                        : styles.placeholder
                                }
                            >

                                {
                                    formFaculty?.name ||
                                    "Chọn khoa"
                                }

                            </Text>

                            <Text>▼</Text>

                        </TouchableOpacity>


                        {/* NGÀNH */}

                        <Text style={styles.inputLabel}>
                            Ngành *
                        </Text>


                        <TouchableOpacity
                            style={[
                                styles.selectInput,
                                !formFacultyId &&
                                styles.disabled
                            ]}
                            disabled={!formFacultyId}
                            onPress={() =>
                                setShowMajorModal(true)
                            }
                        >

                            <Text
                                style={
                                    formMajor
                                        ? styles.selectText
                                        : styles.placeholder
                                }
                            >

                                {
                                    formMajor?.name ||
                                    (
                                        formFacultyId
                                            ? "Chọn ngành"
                                            : "Chọn khoa trước"
                                    )
                                }

                            </Text>

                            <Text>▼</Text>

                        </TouchableOpacity>


                        {/* MÃ LỚP */}

                        <Text style={styles.inputLabel}>
                            Mã lớp *
                        </Text>


                        <TextInput
                            style={styles.input}
                            placeholder="Ví dụ: K19-CNPM-01"
                            placeholderTextColor="#999"
                            value={classCode}
                            onChangeText={setClassCode}
                            autoCapitalize="characters"
                        />


                        {/* TÊN LỚP */}

                        <Text style={styles.inputLabel}>
                            Tên lớp *
                        </Text>


                        <TextInput
                            style={styles.input}
                            placeholder="Ví dụ: K19 Công nghệ phần mềm"
                            placeholderTextColor="#999"
                            value={className}
                            onChangeText={setClassName}
                        />


                        {/* MÔ TẢ */}

                        <Text style={styles.inputLabel}>
                            Mô tả
                        </Text>


                        <TextInput
                            style={[
                                styles.input,
                                styles.textArea
                            ]}
                            placeholder="Mô tả lớp..."
                            placeholderTextColor="#999"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                        />


                        {/* BUTTON */}

                        <View style={styles.formButtons}>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => {

                                    setShowForm(false);

                                    resetForm();

                                }}
                            >

                                <Text style={styles.cancelText}>
                                    Hủy
                                </Text>

                            </TouchableOpacity>


                            <TouchableOpacity
                                style={styles.saveButton}
                                onPress={handleSaveClass}
                            >

                                <Text style={styles.saveText}>
                                    {
                                        editingClass
                                            ? "Lưu thay đổi"
                                            : "Thêm lớp"
                                    }
                                </Text>

                            </TouchableOpacity>

                        </View>

                    </View>

                </View>

            </Modal>


            {/* =================================================
                MODAL KHOA
            ================================================= */}

            <Modal
                visible={showFacultyModal}
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setShowFacultyModal(false)
                }
            >

                <View style={styles.overlay}>

                    <View style={styles.modal}>

                        <Text style={styles.modalTitle}>
                            Chọn khoa
                        </Text>


                        <FlatList
                            data={faculties}
                            keyExtractor={item =>
                                String(item.id)
                            }

                            renderItem={({ item }) => (

                                <TouchableOpacity
                                    style={styles.modalItem}
                                    onPress={() => {

                                        // FORM
                                        if (showForm) {

                                            handleSelectFormFaculty(
                                                item
                                            );

                                            return;

                                        }


                                        // FILTER
                                        setSelectedFacultyId(
                                            item.id
                                        );

                                        setSelectedMajorId("");

                                        setShowFacultyModal(
                                            false
                                        );

                                    }}
                                >

                                    <Text
                                        style={
                                            styles.modalItemText
                                        }
                                    >
                                        {item.name}
                                    </Text>


                                    <Text style={styles.subText}>
                                        {
                                            Array.isArray(
                                                item.majors
                                            )
                                                ? item.majors.length
                                                : 0
                                        } ngành
                                    </Text>

                                </TouchableOpacity>

                            )}

                        />


                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() =>
                                setShowFacultyModal(false)
                            }
                        >

                            <Text style={styles.closeText}>
                                Đóng
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            </Modal>


            {/* =================================================
                MODAL NGÀNH
            ================================================= */}

            <Modal
                visible={showMajorModal}
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setShowMajorModal(false)
                }
            >

                <View style={styles.overlay}>

                    <View style={styles.modal}>

                        <Text style={styles.modalTitle}>
                            Chọn ngành
                        </Text>


                        {formMajors.length === 0 &&
                        showForm ? (

                            <View style={styles.noData}>

                                <Text>
                                    Khoa này chưa có ngành.
                                </Text>

                            </View>

                        ) : (

                            <FlatList

                                data={
                                    showForm
                                        ? formMajors
                                        : (
                                            selectedFacultyId
                                                ? (
                                                    faculties.find(
                                                        faculty =>
                                                            String(
                                                                faculty.id
                                                            ) ===
                                                            String(
                                                                selectedFacultyId
                                                            )
                                                    )?.majors || []
                                                )
                                                : []
                                        )
                                }

                                keyExtractor={item =>
                                    String(item.id)
                                }

                                renderItem={({ item }) => (

                                    <TouchableOpacity
                                        style={styles.modalItem}
                                        onPress={() => {

                                            if (showForm) {

                                                handleSelectFormMajor(
                                                    item
                                                );

                                            } else {

                                                setSelectedMajorId(
                                                    item.id
                                                );

                                                setShowMajorModal(
                                                    false
                                                );

                                            }

                                        }}
                                    >

                                        <Text
                                            style={
                                                styles.modalItemText
                                            }
                                        >
                                            {item.name}
                                        </Text>

                                    </TouchableOpacity>

                                )}

                            />

                        )}


                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() =>
                                setShowMajorModal(false)
                            }
                        >

                            <Text style={styles.closeText}>
                                Đóng
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            </Modal>

        </View>

    );

}


// =============================================================
// STYLE
// =============================================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F4F7FB",
        padding: 16
    },

    loading: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },

    loadingText: {
        marginTop: 10,
        color: "#666"
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 15
    },

    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#005BAC"
    },

    subtitle: {
        color: "#777",
        marginTop: 3
    },

    addButton: {
        backgroundColor: "#005BAC",
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10
    },

    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    },

    search: {
        height: 48,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 10,
        paddingHorizontal: 14,
        color: "#222",
        marginBottom: 10
    },

    filterButton: {
        minHeight: 56,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    filterLabel: {
        fontSize: 12,
        color: "#777"
    },

    filterValue: {
        marginTop: 3,
        fontSize: 15,
        fontWeight: "600",
        color: "#222"
    },

    disabled: {
        opacity: 0.45
    },

    resetButton: {
        alignSelf: "flex-end",
        marginBottom: 8
    },

    resetText: {
        color: "#005BAC",
        fontWeight: "bold"
    },

    countText: {
        color: "#555",
        fontWeight: "600",
        marginBottom: 10
    },

    classCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 10,
        marginBottom: 8,
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "#E1E8F0"
    },

    codeBox: {
        width: 70,
        height: 44,
        borderRadius: 10,
        backgroundColor: "#EAF4FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10
    },

    codeText: {
        color: "#005BAC",
        fontWeight: "bold",
        fontSize: 11,
        textAlign: "center"
    },

    classInfo: {
        flex: 1
    },

    className: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 3
    },

    info: {
        color: "#555",
        fontSize: 12,
        marginBottom: 2
    },

    classMetaRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },

    studentCount: {
        color: "#555",
        fontSize: 11,
        flexShrink: 1
    },

    status: {
        color: "#16833B",
        fontSize: 11,
        fontWeight: "600"
    },

    actions: {
        flexDirection: "row",
        marginTop: 6,
        gap: 6
    },

    editButton: {
        backgroundColor: "#EAF4FF",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8
    },

    editText: {
        color: "#005BAC",
        fontWeight: "bold"
    },

    deleteButton: {
        backgroundColor: "#FFE9E9",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8
    },

    deleteText: {
        color: "#D00000",
        fontWeight: "bold"
    },

    empty: {
        alignItems: "center",
        marginTop: 70
    },

    emptyIcon: {
        fontSize: 50
    },

    emptyTitle: {
        fontSize: 19,
        fontWeight: "bold",
        marginTop: 10,
        color: "#222"
    },

    emptyText: {
        color: "#777",
        marginTop: 5,
        textAlign: "center"
    },

    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "flex-end"
    },

    formModal: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: "90%"
    },

    modal: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: "80%"
    },

    modalTitle: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#005BAC",
        marginBottom: 15
    },

    inputLabel: {
        fontSize: 14,
        fontWeight: "600",
        color: "#444",
        marginBottom: 6,
        marginTop: 8
    },

    input: {
        height: 48,
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 10,
        paddingHorizontal: 13,
        color: "#222",
        backgroundColor: "#FAFCFE"
    },

    textArea: {
        height: 80,
        paddingTop: 12,
        textAlignVertical: "top"
    },

    selectInput: {
        height: 48,
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 10,
        paddingHorizontal: 13,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#FAFCFE"
    },

    selectText: {
        color: "#222",
        fontWeight: "500"
    },

    placeholder: {
        color: "#999"
    },

    formButtons: {
        flexDirection: "row",
        gap: 10,
        marginTop: 20
    },

    cancelButton: {
        flex: 1,
        backgroundColor: "#E9EEF3",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center"
    },

    cancelText: {
        color: "#555",
        fontWeight: "bold"
    },

    saveButton: {
        flex: 1,
        backgroundColor: "#005BAC",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center"
    },

    saveText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    },

    modalItem: {
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE"
    },

    modalItemText: {
        fontSize: 16,
        color: "#222",
        fontWeight: "500"
    },

    subText: {
        color: "#888",
        fontSize: 12,
        marginTop: 3
    },

    noData: {
        padding: 30,
        alignItems: "center"
    },

    closeButton: {
        backgroundColor: "#005BAC",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 15
    },

    closeText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    }

});