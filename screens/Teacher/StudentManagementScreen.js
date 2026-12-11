import React, {
    useCallback,
    useState
} from "react";

import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    Modal,
    Alert,
    ActivityIndicator,
    ScrollView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getUsers,
    addUser
} from "../../services/storageService";

import {
    getFaculties,
    getMajorsByFaculty
} from "../../services/facultyService";

import {
    getClasses
} from "../../services/classService";

const formatStudentDate = (value) => {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "Chưa cập nhật"
        : date.toLocaleDateString("vi-VN");
};


export default function StudentManagementScreen({
    navigation,
    user
}) {

    // =========================================================
    // DATA
    // =========================================================

    const [students, setStudents] = useState([]);

    const [faculties, setFaculties] = useState([]);

    const [majors, setMajors] = useState([]);

    const [classes, setClasses] = useState([]);


    // =========================================================
    // FILTER
    // =========================================================

    const [searchText, setSearchText] = useState("");

    const [selectedFacultyId, setSelectedFacultyId] =
        useState("");

    const [selectedMajorId, setSelectedMajorId] =
        useState("");

    const [selectedClassId, setSelectedClassId] =
        useState("");


    // =========================================================
    // MODAL
    // =========================================================

    const [facultyModal, setFacultyModal] =
        useState(false);

    const [majorModal, setMajorModal] =
        useState(false);

    const [classModal, setClassModal] =
        useState(false);

    const [addStudentModal, setAddStudentModal] =
        useState(false);

    const [studentPickerType, setStudentPickerType] =
        useState(null);

    const [savingStudent, setSavingStudent] =
        useState(false);

    const [showStudentPassword, setShowStudentPassword] =
        useState(false);

    const [studentCodeInput, setStudentCodeInput] =
        useState("");

    const [studentNameInput, setStudentNameInput] =
        useState("");

    const [studentEmailInput, setStudentEmailInput] =
        useState("");

    const [studentPhoneInput, setStudentPhoneInput] =
        useState("");

    const [studentPasswordInput, setStudentPasswordInput] =
        useState("");

    const [studentPasswordConfirm, setStudentPasswordConfirm] =
        useState("");

    const [formFaculty, setFormFaculty] =
        useState(null);

    const [formMajor, setFormMajor] =
        useState(null);

    const [formClass, setFormClass] =
        useState(null);


    const [loading, setLoading] =
        useState(true);


    // =========================================================
    // LOAD DATA
    // =========================================================

    const loadData = useCallback(async () => {

        try {

            setLoading(true);

            const users = await getUsers();

            const facultyData =
                await getFaculties();

            const classData =
                await getClasses();


            // -------------------------------------------------
            // CHỈ LẤY SINH VIÊN
            // -------------------------------------------------

            const studentData =
                (users || []).filter(
                    item => {
                        const role = String(
                            item?.role || ""
                        )
                            .trim()
                            .toLowerCase();

                        return [
                            "student",
                            "sinhvien",
                            "sinh viên",
                            "sv"
                        ].includes(role);
                    }
                );


            setStudents(studentData);


            // -------------------------------------------------
            // KHOA
            // -------------------------------------------------

            setFaculties(
                Array.isArray(facultyData)
                    ? facultyData
                    : []
            );


            // -------------------------------------------------
            // LỚP
            // -------------------------------------------------

            setClasses(
                Array.isArray(classData)
                    ? classData
                    : []
            );


            // -------------------------------------------------
            // NGÀNH CỦA KHOA ĐANG CHỌN
            // -------------------------------------------------

            if (selectedFacultyId) {

                const majorData =
                    await getMajorsByFaculty(
                        selectedFacultyId
                    );

                setMajors(
                    Array.isArray(majorData)
                        ? majorData
                        : []
                );

            } else {

                setMajors([]);

            }

        } catch (error) {

            console.log(
                "STUDENT MANAGEMENT LOAD ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải dữ liệu."
            );

        } finally {

            setLoading(false);
        }

    }, [selectedFacultyId]);


    // =========================================================
    // LOAD KHI MỞ MÀN HÌNH
    // =========================================================

    useFocusEffect(
        useCallback(() => {

            loadData();

        }, [loadData])
    );


    // =========================================================
    // LẤY KHOA CỦA SINH VIÊN
    // =========================================================

    const getStudentFaculty = (student) => {

        if (student?.faculty) {
            return student.faculty;
        }

        if (student?.facultyName) {
            return student.facultyName;
        }

        if (student?.facultyId) {

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(student.facultyId)
                );

            return faculty?.name || "";
        }

        return "";
    };


    // =========================================================
    // LẤY NGÀNH CỦA SINH VIÊN
    // =========================================================

    const getStudentMajor = (student) => {

        if (student?.major) {
            return student.major;
        }

        if (student?.majorName) {
            return student.majorName;
        }

        if (
            student?.majorId &&
            student?.facultyId
        ) {

            const faculty =
                faculties.find(
                    item =>
                        String(item.id) ===
                        String(student.facultyId)
                );

            const facultyMajors =
                Array.isArray(faculty?.majors)
                    ? faculty.majors
                    : [];

            const major =
                facultyMajors.find(
                    item =>
                        String(item.id) ===
                        String(student.majorId)
                );

            return major?.name || "";
        }

        return "";
    };


    // =========================================================
    // LẤY LỚP CỦA SINH VIÊN
    // =========================================================

    const getStudentClass = (student) => {

        // Nếu student đã lưu className
        if (student?.className) {
            return student.className;
        }

        // Một số dữ liệu cũ có field class
        if (
            student?.class &&
            typeof student.class === "string"
        ) {
            return student.class;
        }

        // Tìm bằng classId
        if (student?.classId) {

            const classItem =
                classes.find(
                    item =>
                        String(item.id) ===
                        String(student.classId)
                );

            if (classItem) {
                return classItem.className || "";
            }
        }

        // Tìm bằng classCode
        if (student?.classCode) {

            const classItem =
                classes.find(
                    item =>
                        String(item.classCode || "")
                            .toLowerCase() ===
                        String(student.classCode)
                            .toLowerCase()
                );

            if (classItem) {
                return classItem.className || "";
            }
        }

        return "";
    };


    // =========================================================
    // FILTER STUDENTS
    // =========================================================

    const filteredStudents =
        students.filter(student => {

            // -------------------------------------------------
            // SEARCH
            // -------------------------------------------------

            const keyword =
                searchText
                    .trim()
                    .toLowerCase();


            if (keyword) {

                const code =
                    String(
                        student?.code ||
                        student?.studentCode ||
                        ""
                    ).toLowerCase();

                const name =
                    String(
                        student?.fullName ||
                        student?.fullname ||
                        ""
                    ).toLowerCase();

                const email =
                    String(student?.email || "").toLowerCase();

                const faculty =
                    getStudentFaculty(
                        student
                    ).toLowerCase();

                const major =
                    getStudentMajor(
                        student
                    ).toLowerCase();

                const className =
                    getStudentClass(
                        student
                    ).toLowerCase();


                const matched =
                    code.includes(keyword) ||
                    name.includes(keyword) ||
                    email.includes(keyword) ||
                    faculty.includes(keyword) ||
                    major.includes(keyword) ||
                    className.includes(keyword);


                if (!matched) {
                    return false;
                }
            }


            // -------------------------------------------------
            // KHOA
            // -------------------------------------------------

            if (selectedFacultyId) {

                const faculty =
                    faculties.find(
                        item =>
                            String(item.id) ===
                            String(selectedFacultyId)
                    );


                const facultyName =
                    faculty?.name || "";


                const matchedFaculty =
                    String(
                        student?.facultyId || ""
                    ) ===
                    String(selectedFacultyId)

                    ||

                    String(
                        student?.faculty || ""
                    ) ===
                    String(facultyName)

                    ||

                    String(
                        student?.facultyName || ""
                    ) ===
                    String(facultyName);


                if (!matchedFaculty) {
                    return false;
                }
            }


            // -------------------------------------------------
            // NGÀNH
            // -------------------------------------------------

            if (selectedMajorId) {

                const selectedMajor =
                    majors.find(
                        item =>
                            String(item.id) ===
                            String(selectedMajorId)
                    );


                const majorName =
                    selectedMajor?.name || "";


                const matchedMajor =
                    String(
                        student?.majorId || ""
                    ) ===
                    String(selectedMajorId)

                    ||

                    String(
                        student?.major || ""
                    ) ===
                    String(majorName)

                    ||

                    String(
                        student?.majorName || ""
                    ) ===
                    String(majorName);


                if (!matchedMajor) {
                    return false;
                }
            }


            // -------------------------------------------------
            // LỚP
            // -------------------------------------------------

            if (selectedClassId) {

                const selectedClass =
                    classes.find(
                        item =>
                            String(item.id) ===
                            String(selectedClassId)
                    );


                if (!selectedClass) {
                    return false;
                }


                const matchedClass =
                    String(
                        student?.classId || ""
                    ) ===
                    String(selectedClass.id)

                    ||

                    String(
                        student?.classCode || ""
                    ) ===
                    String(
                        selectedClass.classCode || ""
                    )

                    ||

                    String(
                        student?.className || ""
                    ) ===
                    String(
                        selectedClass.className || ""
                    )

                    ||

                    String(
                        student?.class || ""
                    ) ===
                    String(
                        selectedClass.className || ""
                    );


                if (!matchedClass) {
                    return false;
                }
            }


            return true;

        });


    // =========================================================
    // CHỌN KHOA
    // =========================================================

    const handleSelectFaculty = async (faculty) => {

        const facultyId =
            faculty?.id || "";


        setSelectedFacultyId(
            facultyId
        );

        setSelectedMajorId("");

        setSelectedClassId("");


        // QUAN TRỌNG:
        // Ngành nằm bên trong faculty.majors
        // nên phải lấy bằng getMajorsByFaculty()

        if (facultyId) {

            const majorData =
                await getMajorsByFaculty(
                    facultyId
                );

            setMajors(
                Array.isArray(majorData)
                    ? majorData
                    : []
            );

        } else {

            setMajors([]);
        }


        setFacultyModal(false);
    };


    // =========================================================
    // CHỌN NGÀNH
    // =========================================================

    const handleSelectMajor = (major) => {

        setSelectedMajorId(
            major?.id || ""
        );

        setSelectedClassId("");

        setMajorModal(false);
    };


    // =========================================================
    // CHỌN LỚP
    // =========================================================

    const handleSelectClass = (classItem) => {

        setSelectedClassId(
            classItem?.id || ""
        );

        setClassModal(false);
    };


    // =========================================================
    // LỚP THEO KHOA + NGÀNH
    // =========================================================

    const availableClasses =
        classes.filter(classItem => {

            // Có chọn khoa
            if (
                selectedFacultyId &&
                String(
                    classItem.facultyId
                ) !==
                String(
                    selectedFacultyId
                )
            ) {
                return false;
            }


            // Có chọn ngành
            if (
                selectedMajorId &&
                String(
                    classItem.majorId
                ) !==
                String(
                    selectedMajorId
                )
            ) {
                return false;
            }


            return true;

        });


    const formMajorOptions =
        Array.isArray(formFaculty?.majors)
            ? formFaculty.majors
            : [];
    const formClassOptions =
        classes.filter(classItem => {
            const facultyMatches =
                String(classItem.facultyId || "") ===
                    String(formFaculty?.id || "") ||
                String(classItem.faculty || "")
                    .trim()
                    .toLowerCase() ===
                    String(formFaculty?.name || "")
                        .trim()
                        .toLowerCase();
            const majorMatches =
                String(classItem.majorId || "") ===
                    String(formMajor?.id || "") ||
                String(classItem.major || "")
                    .trim()
                    .toLowerCase() ===
                    String(formMajor?.name || "")
                        .trim()
                        .toLowerCase();

            return facultyMatches && majorMatches;
        });
    const studentPickerOptions =
        studentPickerType === "faculty"
            ? faculties
            : studentPickerType === "major"
              ? formMajorOptions
              : studentPickerType === "class"
                ? formClassOptions
                : [];
    const studentPickerTitle =
        studentPickerType === "faculty"
            ? "Chọn khoa"
            : studentPickerType === "major"
              ? "Chọn ngành"
              : "Chọn lớp";

    const resetStudentForm = () => {
        setStudentCodeInput("");
        setStudentNameInput("");
        setStudentEmailInput("");
        setStudentPhoneInput("");
        setStudentPasswordInput("");
        setStudentPasswordConfirm("");
        setFormFaculty(null);
        setFormMajor(null);
        setFormClass(null);
        setShowStudentPassword(false);
        setStudentPickerType(null);
    };

    const closeAddStudentModal = () => {
        if (savingStudent) {
            return;
        }

        setAddStudentModal(false);
        resetStudentForm();
    };

    const handleSelectStudentOption = (item) => {
        if (studentPickerType === "faculty") {
            setFormFaculty(item);
            setFormMajor(null);
            setFormClass(null);
        } else if (studentPickerType === "major") {
            setFormMajor(item);
            setFormClass(null);
        } else {
            setFormClass(item);
        }

        setStudentPickerType(null);
    };

    const handleAddStudent = async () => {
        const code = studentCodeInput.trim().toUpperCase();
        const fullName = studentNameInput.trim();
        const email = studentEmailInput.trim();

        if (!code || !fullName) {
            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng nhập mã sinh viên và họ tên."
            );
            return;
        }

        if (
            email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            Alert.alert("Email không hợp lệ", "Vui lòng kiểm tra lại email.");
            return;
        }

        if (studentPasswordInput.length < 6) {
            Alert.alert(
                "Mật khẩu chưa hợp lệ",
                "Mật khẩu ban đầu phải có ít nhất 6 ký tự."
            );
            return;
        }

        if (studentPasswordInput !== studentPasswordConfirm) {
            Alert.alert(
                "Mật khẩu không khớp",
                "Vui lòng nhập lại mật khẩu xác nhận."
            );
            return;
        }

        if (!formFaculty || !formMajor || !formClass) {
            Alert.alert(
                "Thiếu thông tin",
                "Vui lòng chọn đầy đủ khoa, ngành và lớp."
            );
            return;
        }

        setSavingStudent(true);

        try {
            const result = await addUser({
                code,
                username: code,
                studentCode: code,
                password: studentPasswordInput,
                fullName,
                email,
                phone: studentPhoneInput.trim(),
                role: "student",
                status: "active",
                confirmationStatus: "approved",
                facultyId: formFaculty.id,
                faculty: formFaculty.name || "",
                facultyName: formFaculty.name || "",
                majorId: formMajor.id,
                major: formMajor.name || "",
                majorName: formMajor.name || "",
                classId: formClass.id,
                className:
                    formClass.className ||
                    formClass.name ||
                    "",
                classCode: formClass.classCode || "",
                createdAt: new Date().toISOString()
            });

            if (!result?.success) {
                Alert.alert(
                    "Không thể thêm sinh viên",
                    result?.message || "Vui lòng thử lại."
                );
                return;
            }

            setStudents(currentStudents => [
                result.user,
                ...currentStudents
            ]);
            setAddStudentModal(false);
            resetStudentForm();
            Alert.alert(
                "Đã thêm sinh viên",
                `${fullName} có thể đăng nhập bằng mã SV và mật khẩu vừa tạo.`
            );
        } catch (error) {
            console.log("ADD STUDENT ERROR:", error);
            Alert.alert(
                "Lỗi",
                "Không thể thêm sinh viên. Vui lòng thử lại."
            );
        } finally {
            setSavingStudent(false);
        }
    };


    // =========================================================
    // RESET FILTER
    // =========================================================

    const resetFilter = () => {

        setSearchText("");

        setSelectedFacultyId("");

        setSelectedMajorId("");

        setSelectedClassId("");

        setMajors([]);
    };


    // =========================================================
    // TÊN ĐANG CHỌN
    // =========================================================

    const selectedFaculty =
        faculties.find(
            item =>
                String(item.id) ===
                String(selectedFacultyId)
        );


    const selectedMajor =
        majors.find(
            item =>
                String(item.id) ===
                String(selectedMajorId)
        );


    const selectedClass =
        classes.find(
            item =>
                String(item.id) ===
                String(selectedClassId)
        );


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (

            <View
                style={styles.loading}
            >

                <ActivityIndicator
                    size="large"
                    color="#005BAC"
                />

                <Text
                    style={styles.loadingText}
                >
                    Đang tải dữ liệu...
                </Text>

            </View>

        );
    }


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <View
            style={styles.container}
        >

            {/* HEADER */}

            <Text
                style={styles.title}
            >
                Quản lý sinh viên
            </Text>


            <Text
                style={styles.total}
            >
                Tổng số: {students.length} sinh viên
            </Text>

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => setAddStudentModal(true)}
            >
                <Ionicons name="person-add-outline" size={18} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Thêm sinh viên</Text>
            </TouchableOpacity>


            {/* SEARCH */}

            <TextInput
                style={styles.search}
                placeholder="Tìm mã SV, họ tên hoặc email..."
                placeholderTextColor="#999"
                value={searchText}
                onChangeText={
                    setSearchText
                }
            />


            {/* =================================================
                KHOA
            ================================================= */}

            <TouchableOpacity
                style={styles.select}
                onPress={() =>
                    setFacultyModal(true)
                }
            >

                <View
                    style={styles.selectLeft}
                >

                    <Text
                        style={styles.label}
                    >
                        Khoa
                    </Text>

                    <Text
                        style={styles.value}
                    >
                        {
                            selectedFaculty?.name ||
                            "Tất cả khoa"
                        }
                    </Text>

                </View>

                <Text>▼</Text>

            </TouchableOpacity>


            {/* =================================================
                NGÀNH
            ================================================= */}

            <TouchableOpacity
                style={[
                    styles.select,
                    !selectedFacultyId &&
                    styles.disabled
                ]}
                disabled={
                    !selectedFacultyId
                }
                onPress={() =>
                    setMajorModal(true)
                }
            >

                <View
                    style={styles.selectLeft}
                >

                    <Text
                        style={styles.label}
                    >
                        Ngành
                    </Text>

                    <Text
                        style={styles.value}
                    >
                        {
                            selectedMajor?.name ||
                            (
                                selectedFacultyId
                                    ? "Chọn ngành"
                                    : "Vui lòng chọn khoa trước"
                            )
                        }
                    </Text>

                </View>

                <Text>▼</Text>

            </TouchableOpacity>


            {/* =================================================
                LỚP
            ================================================= */}

            <TouchableOpacity
                style={[
                    styles.select,
                    !selectedMajorId &&
                    styles.disabled
                ]}
                disabled={
                    !selectedMajorId
                }
                onPress={() =>
                    setClassModal(true)
                }
            >

                <View
                    style={styles.selectLeft}
                >

                    <Text
                        style={styles.label}
                    >
                        Lớp
                    </Text>

                    <Text
                        style={styles.value}
                    >
                        {
                            selectedClass?.className ||
                            (
                                selectedMajorId
                                    ? "Chọn lớp"
                                    : "Vui lòng chọn ngành trước"
                            )
                        }
                    </Text>

                </View>

                <Text>▼</Text>

            </TouchableOpacity>


            {/* RESET */}

            <TouchableOpacity
                style={styles.reset}
                onPress={
                    resetFilter
                }
            >

                <Text
                    style={styles.resetText}
                >
                    ↻ Xóa bộ lọc
                </Text>

            </TouchableOpacity>


            {/* RESULT */}

            <Text
                style={styles.result}
            >
                Hiển thị{" "}
                {filteredStudents.length}
                {" / "}
                {students.length}
                {" "}sinh viên
            </Text>


            {/* STUDENTS */}

            <FlatList
                data={
                    filteredStudents
                }
                keyExtractor={(
                    item,
                    index
                ) =>
                    String(
                        item?.id ||
                        item?.code ||
                        index
                    )
                }
                renderItem={({
                    item
                }) => {

                    const name =
                        item?.fullName ||
                        item?.fullname ||
                        "Chưa có tên";


                    const code =
                        item?.code ||
                        item?.studentCode ||
                        "Chưa có mã";


                    return (

                        <View
                            style={
                                styles.studentCard
                            }
                        >

                            <View
                                style={
                                    styles.avatar
                                }
                            >

                                <Text
                                    style={
                                        styles.avatarText
                                    }
                                >
                                    {name
                                        .charAt(0)
                                        .toUpperCase()}
                                </Text>

                            </View>


                            <View
                                style={
                                    styles.studentInfo
                                }
                            >

                                <Text
                                    style={
                                        styles.studentName
                                    }
                                >
                                    {name}
                                </Text>


                                <Text
                                    style={
                                        styles.info
                                    }
                                >
                                    Mã SV: {code}
                                </Text>

                                {!!item?.email && (
                                    <Text style={styles.info}>
                                        Email: {item.email}
                                    </Text>
                                )}

                                {!!item?.phone && (
                                    <Text style={styles.info}>
                                        Điện thoại: {item.phone}
                                    </Text>
                                )}


                                <Text
                                    style={
                                        styles.info
                                    }
                                >
                                    Khoa:{" "}
                                    {
                                        getStudentFaculty(
                                            item
                                        ) ||
                                        "Chưa có"
                                    }
                                </Text>


                                <Text
                                    style={
                                        styles.info
                                    }
                                >
                                    Ngành:{" "}
                                    {
                                        getStudentMajor(
                                            item
                                        ) ||
                                        "Chưa có"
                                    }
                                </Text>


                                <Text
                                    style={
                                        styles.info
                                    }
                                >
                                    Lớp:{" "}
                                    {
                                        getStudentClass(
                                            item
                                        ) ||
                                        "Chưa có"
                                    }
                                </Text>

                                <Text style={styles.info}>
                                    Trạng thái:{" "}
                                    {item?.status === "active"
                                        ? "Đang hoạt động"
                                        : item?.status || "Chưa cập nhật"}
                                </Text>

                                <Text style={styles.info}>
                                    Ngày tạo:{" "}
                                    {formatStudentDate(
                                        item?.createdAt || item?.registeredAt
                                    )}
                                </Text>

                            </View>

                        </View>

                    );

                }}


                ListEmptyComponent={

                    <View
                        style={
                            styles.empty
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
                            {students.length === 0
                                ? "Chưa có tài khoản sinh viên"
                                : "Không có sinh viên phù hợp"}
                        </Text>

                        <Text
                            style={
                                styles.emptyText
                            }
                        >
                            {students.length === 0
                                ? "Nhấn “Thêm sinh viên” để tạo tài khoản, hoặc sinh viên có thể tự đăng ký."
                                : "Thử đổi từ khóa tìm kiếm hoặc xóa bộ lọc."}
                        </Text>

                    </View>

                }
            />


            {/* =================================================
                MODAL KHOA
            ================================================= */}

            <Modal
                visible={
                    facultyModal
                }
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setFacultyModal(false)
                }
            >

                <View
                    style={styles.overlay}
                >

                    <View
                        style={styles.modal}
                    >

                        <Text
                            style={
                                styles.modalTitle
                            }
                        >
                            Chọn khoa
                        </Text>


                        <TouchableOpacity
                            style={
                                styles.modalItem
                            }
                            onPress={() => {

                                setSelectedFacultyId("");

                                setSelectedMajorId("");

                                setSelectedClassId("");

                                setMajors([]);

                                setFacultyModal(
                                    false
                                );

                            }}
                        >

                            <Text
                                style={
                                    styles.modalItemText
                                }
                            >
                                Tất cả khoa
                            </Text>

                        </TouchableOpacity>


                        <FlatList
                            data={
                                faculties
                            }
                            keyExtractor={
                                item =>
                                    String(
                                        item.id
                                    )
                            }
                            renderItem={({
                                item
                            }) => (

                                <TouchableOpacity
                                    style={
                                        styles.modalItem
                                    }
                                    onPress={() =>
                                        handleSelectFaculty(
                                            item
                                        )
                                    }
                                >

                                    <Text
                                        style={
                                            styles.modalItemText
                                        }
                                    >
                                        {item.name}
                                    </Text>

                                    <Text
                                        style={
                                            styles.subText
                                        }
                                    >
                                        {
                                            Array.isArray(
                                                item.majors
                                            )
                                                ? item.majors.length
                                                : 0
                                        }{" "}
                                        ngành
                                    </Text>

                                </TouchableOpacity>

                            )}
                        />


                        <TouchableOpacity
                            style={
                                styles.closeButton
                            }
                            onPress={() =>
                                setFacultyModal(
                                    false
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.closeText
                                }
                            >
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
                visible={
                    majorModal
                }
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setMajorModal(false)
                }
            >

                <View
                    style={styles.overlay}
                >

                    <View
                        style={styles.modal}
                    >

                        <Text
                            style={
                                styles.modalTitle
                            }
                        >
                            Chọn ngành
                        </Text>


                        <TouchableOpacity
                            style={
                                styles.modalItem
                            }
                            onPress={() => {

                                setSelectedMajorId("");

                                setSelectedClassId("");

                                setMajorModal(
                                    false
                                );

                            }}
                        >

                            <Text
                                style={
                                    styles.modalItemText
                                }
                            >
                                Tất cả ngành
                            </Text>

                        </TouchableOpacity>


                        {majors.length === 0 ? (

                            <View
                                style={
                                    styles.noData
                                }
                            >

                                <Text>
                                    Khoa này chưa có ngành.
                                </Text>

                            </View>

                        ) : (

                            <FlatList
                                data={
                                    majors
                                }
                                keyExtractor={
                                    item =>
                                        String(
                                            item.id
                                        )
                                }
                                renderItem={({
                                    item
                                }) => (

                                    <TouchableOpacity
                                        style={
                                            styles.modalItem
                                        }
                                        onPress={() =>
                                            handleSelectMajor(
                                                item
                                            )
                                        }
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
                            style={
                                styles.closeButton
                            }
                            onPress={() =>
                                setMajorModal(
                                    false
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.closeText
                                }
                            >
                                Đóng
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            </Modal>


            {/* =================================================
                MODAL LỚP
            ================================================= */}

            <Modal
                visible={
                    classModal
                }
                transparent
                animationType="slide"
                onRequestClose={() =>
                    setClassModal(false)
                }
            >

                <View
                    style={styles.overlay}
                >

                    <View
                        style={styles.modal}
                    >

                        <Text
                            style={
                                styles.modalTitle
                            }
                        >
                            Chọn lớp
                        </Text>


                        <TouchableOpacity
                            style={
                                styles.modalItem
                            }
                            onPress={() => {

                                setSelectedClassId("");

                                setClassModal(
                                    false
                                );

                            }}
                        >

                            <Text
                                style={
                                    styles.modalItemText
                                }
                            >
                                Tất cả lớp
                            </Text>

                        </TouchableOpacity>


                        {availableClasses.length === 0 ? (

                            <View
                                style={
                                    styles.noData
                                }
                            >

                                <Text>
                                    Ngành này chưa có lớp.
                                </Text>

                            </View>

                        ) : (

                            <FlatList
                                data={
                                    availableClasses
                                }
                                keyExtractor={
                                    item =>
                                        String(
                                            item.id
                                        )
                                }
                                renderItem={({
                                    item
                                }) => (

                                    <TouchableOpacity
                                        style={
                                            styles.modalItem
                                        }
                                        onPress={() =>
                                            handleSelectClass(
                                                item
                                            )
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.modalItemText
                                            }
                                        >
                                            {
                                                item.className
                                            }
                                        </Text>

                                        <Text
                                            style={
                                                styles.subText
                                            }
                                        >
                                            Mã lớp:{" "}
                                            {
                                                item.classCode
                                            }
                                        </Text>

                                    </TouchableOpacity>

                                )}
                            />

                        )}


                        <TouchableOpacity
                            style={
                                styles.closeButton
                            }
                            onPress={() =>
                                setClassModal(
                                    false
                                )
                            }
                        >

                            <Text
                                style={
                                    styles.closeText
                                }
                            >
                                Đóng
                            </Text>

                        </TouchableOpacity>

                    </View>

                </View>

            </Modal>

            <Modal
                visible={addStudentModal}
                transparent
                animationType="slide"
                onRequestClose={closeAddStudentModal}
            >
                <View style={styles.overlay}>
                    <View style={styles.addStudentModal}>
                        <View style={styles.formHeader}>
                            {studentPickerType ? (
                                <View style={styles.pickerHeader}>
                                    <TouchableOpacity
                                        onPress={() => setStudentPickerType(null)}
                                        accessibilityLabel="Quay lại biểu mẫu"
                                    >
                                        <Ionicons
                                            name="arrow-back"
                                            size={22}
                                            color="#005BAC"
                                        />
                                    </TouchableOpacity>
                                    <Text style={styles.modalTitle}>
                                        {studentPickerTitle}
                                    </Text>
                                </View>
                            ) : (
                                <Text style={styles.modalTitle}>
                                    Thêm tài khoản sinh viên
                                </Text>
                            )}
                            <TouchableOpacity
                                onPress={closeAddStudentModal}
                                disabled={savingStudent}
                                accessibilityLabel="Đóng"
                            >
                                <Ionicons
                                    name="close"
                                    size={24}
                                    color="#555"
                                />
                            </TouchableOpacity>
                        </View>

                        {studentPickerType ? (
                            studentPickerOptions.length === 0 ? (
                                <View style={styles.noData}>
                                    <Text>
                                        {studentPickerType === "class"
                                            ? "Ngành này chưa có lớp."
                                            : studentPickerType === "major"
                                              ? "Khoa này chưa có ngành."
                                              : "Chưa có dữ liệu."}
                                    </Text>
                                </View>
                            ) : (
                                <FlatList
                                    data={studentPickerOptions}
                                    keyExtractor={(item, index) =>
                                        String(item?.id || item?.classCode || index)
                                    }
                                    renderItem={({ item }) => {
                                        const label =
                                            studentPickerType === "class"
                                                ? item.className || item.name
                                                : item.name;
                                        const detail =
                                            studentPickerType === "class"
                                                ? item.classCode
                                                : "";

                                        return (
                                            <TouchableOpacity
                                                style={styles.modalItem}
                                                onPress={() =>
                                                    handleSelectStudentOption(item)
                                                }
                                            >
                                                <Text style={styles.modalItemText}>
                                                    {label}
                                                </Text>
                                                {!!detail && (
                                                    <Text style={styles.subText}>
                                                        Mã lớp: {detail}
                                                    </Text>
                                                )}
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            )
                        ) : (
                            <>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.formLabel}>Mã sinh viên *</Text>
                            <TextInput
                                style={styles.formInput}
                                value={studentCodeInput}
                                onChangeText={setStudentCodeInput}
                                placeholder="Nhập mã sinh viên"
                                autoCapitalize="characters"
                                editable={!savingStudent}
                            />

                            <Text style={styles.formLabel}>Họ và tên *</Text>
                            <TextInput
                                style={styles.formInput}
                                value={studentNameInput}
                                onChangeText={setStudentNameInput}
                                placeholder="Nhập họ và tên"
                                editable={!savingStudent}
                            />

                            <Text style={styles.formLabel}>Email</Text>
                            <TextInput
                                style={styles.formInput}
                                value={studentEmailInput}
                                onChangeText={setStudentEmailInput}
                                placeholder="email@example.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!savingStudent}
                            />

                            <Text style={styles.formLabel}>Số điện thoại</Text>
                            <TextInput
                                style={styles.formInput}
                                value={studentPhoneInput}
                                onChangeText={setStudentPhoneInput}
                                placeholder="Không bắt buộc"
                                keyboardType="phone-pad"
                                editable={!savingStudent}
                            />

                            <Text style={styles.formLabel}>Khoa *</Text>
                            <TouchableOpacity
                                style={styles.formPicker}
                                onPress={() => setStudentPickerType("faculty")}
                                disabled={savingStudent}
                            >
                                <Text style={formFaculty ? styles.formPickerText : styles.formPickerPlaceholder}>
                                    {formFaculty?.name || "Chọn khoa"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>

                            <Text style={styles.formLabel}>Ngành *</Text>
                            <TouchableOpacity
                                style={[
                                    styles.formPicker,
                                    !formFaculty && styles.disabled
                                ]}
                                onPress={() => setStudentPickerType("major")}
                                disabled={!formFaculty || savingStudent}
                            >
                                <Text style={formMajor ? styles.formPickerText : styles.formPickerPlaceholder}>
                                    {formMajor?.name || "Chọn ngành"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>

                            <Text style={styles.formLabel}>Lớp *</Text>
                            <TouchableOpacity
                                style={[
                                    styles.formPicker,
                                    !formMajor && styles.disabled
                                ]}
                                onPress={() => setStudentPickerType("class")}
                                disabled={!formMajor || savingStudent}
                            >
                                <Text style={formClass ? styles.formPickerText : styles.formPickerPlaceholder}>
                                    {formClass?.className || formClass?.name || "Chọn lớp"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>

                            <Text style={styles.formLabel}>Mật khẩu ban đầu *</Text>
                            <View style={styles.passwordInputRow}>
                                <TextInput
                                    style={styles.passwordInput}
                                    value={studentPasswordInput}
                                    onChangeText={setStudentPasswordInput}
                                    placeholder="Ít nhất 6 ký tự"
                                    secureTextEntry={!showStudentPassword}
                                    autoCapitalize="none"
                                    editable={!savingStudent}
                                />
                                <TouchableOpacity
                                    style={styles.passwordToggle}
                                    onPress={() => setShowStudentPassword(value => !value)}
                                    accessibilityLabel={
                                        showStudentPassword
                                            ? "Ẩn mật khẩu"
                                            : "Hiện mật khẩu"
                                    }
                                >
                                    <Ionicons
                                        name={showStudentPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color="#667085"
                                    />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.formLabel}>Xác nhận mật khẩu *</Text>
                            <TextInput
                                style={styles.formInput}
                                value={studentPasswordConfirm}
                                onChangeText={setStudentPasswordConfirm}
                                placeholder="Nhập lại mật khẩu"
                                secureTextEntry={!showStudentPassword}
                                autoCapitalize="none"
                                editable={!savingStudent}
                            />
                        </ScrollView>

                        <View style={styles.formActions}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={closeAddStudentModal}
                                disabled={savingStudent}
                            >
                                <Text style={styles.cancelButtonText}>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    savingStudent && styles.savingButton
                                ]}
                                onPress={handleAddStudent}
                                disabled={savingStudent}
                            >
                                {savingStudent ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.saveButtonText}>
                                        Tạo tài khoản
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                            </>
                        )}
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

    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#005BAC"
    },

    total: {
        marginTop: 5,
        marginBottom: 15,
        color: "#666"
    },

    addButton: {
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#005BAC",
        borderRadius: 10,
        marginBottom: 12,
        gap: 8
    },

    addButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
        fontSize: 15
    },

    search: {
        height: 48,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#D8E1EA",
        paddingHorizontal: 15,
        marginBottom: 10,
        color: "#222"
    },

    select: {
        minHeight: 58,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#D8E1EA",
        paddingHorizontal: 14,
        paddingVertical: 9,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },

    selectLeft: {
        flex: 1
    },

    label: {
        fontSize: 12,
        color: "#777"
    },

    value: {
        marginTop: 3,
        fontSize: 15,
        fontWeight: "600",
        color: "#222"
    },

    disabled: {
        opacity: 0.45
    },

    reset: {
        alignSelf: "flex-end",
        marginBottom: 8
    },

    resetText: {
        color: "#005BAC",
        fontWeight: "bold"
    },

    result: {
        color: "#555",
        fontWeight: "600",
        marginBottom: 10
    },

    studentCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "#E1E8F0"
    },

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#005BAC",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12
    },

    avatarText: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "bold"
    },

    studentInfo: {
        flex: 1
    },

    studentName: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 5
    },

    info: {
        fontSize: 13,
        color: "#555",
        marginBottom: 3
    },

    empty: {
        alignItems: "center",
        marginTop: 70
    },

    emptyIcon: {
        fontSize: 45
    },

    emptyTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginTop: 10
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

    modal: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: "80%"
    },

    addStudentModal: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        height: "92%"
    },

    formHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8
    },

    pickerHeader: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12
    },

    formLabel: {
        color: "#344054",
        fontSize: 14,
        fontWeight: "600",
        marginTop: 12,
        marginBottom: 6
    },

    formInput: {
        minHeight: 46,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 9,
        paddingHorizontal: 12,
        color: "#222"
    },

    formPicker: {
        minHeight: 46,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 9,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },

    formPickerText: {
        color: "#222",
        fontSize: 15
    },

    formPickerPlaceholder: {
        color: "#888",
        fontSize: 15
    },

    passwordInputRow: {
        minHeight: 46,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#D8E1EA",
        borderRadius: 9,
        paddingLeft: 12
    },

    passwordInput: {
        flex: 1,
        minHeight: 44,
        color: "#222"
    },

    passwordToggle: {
        paddingHorizontal: 12,
        paddingVertical: 10
    },

    formActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
        gap: 10
    },

    cancelButton: {
        flex: 1,
        minHeight: 46,
        borderWidth: 1,
        borderColor: "#D0D5DD",
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center"
    },

    cancelButtonText: {
        color: "#344054",
        fontWeight: "600"
    },

    saveButton: {
        flex: 1,
        minHeight: 46,
        backgroundColor: "#005BAC",
        borderRadius: 9,
        alignItems: "center",
        justifyContent: "center"
    },

    savingButton: {
        opacity: 0.7
    },

    saveButtonText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#005BAC",
        marginBottom: 10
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
        marginTop: 3,
        fontSize: 12,
        color: "#888"
    },

    noData: {
        padding: 25,
        alignItems: "center"
    },

    closeButton: {
        marginTop: 15,
        backgroundColor: "#005BAC",
        padding: 14,
        borderRadius: 10,
        alignItems: "center"
    },

    closeText: {
        color: "#FFFFFF",
        fontWeight: "bold"
    }

});