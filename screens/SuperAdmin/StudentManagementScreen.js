import React, {
    useCallback,
    useMemo,
    useState
} from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import {
    useFocusEffect
} from "@react-navigation/native";
import {
    Ionicons
} from "@expo/vector-icons";

import {
    addUser,
    getStoredUsers,
    saveStoredUsers
} from "../../services/storageService";
import {
    getFaculties
} from "../../services/facultyService";
import {
    addClass,
    deleteClass,
    getClasses,
    updateClass
} from "../../services/classService";


const showMessage = (title, message) => {
    if (Platform.OS === "web") {
        window.alert(`${title}\n\n${message}`);
        return;
    }

    Alert.alert(title, message);
};

const getUserClass = (student, classes) =>
    classes.find(item =>
        (
            student?.classId &&
            String(item.id) === String(student.classId)
        ) ||
        (
            student?.classCode &&
            String(item.classCode).toLowerCase() ===
                String(student.classCode).toLowerCase()
        ) ||
        (
            (student?.className || student?.class) &&
            String(item.className).toLowerCase() ===
                String(student.className || student.class).toLowerCase()
        )
    );


export default function StudentManagementScreen() {
    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [classes, setClasses] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [selectedFacultyId, setSelectedFacultyId] = useState("");
    const [selectedMajorId, setSelectedMajorId] = useState("");
    const [selectedClassId, setSelectedClassId] = useState("");
    const [showClassList, setShowClassList] = useState(false);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [classModalVisible, setClassModalVisible] = useState(false);
    const [classSaving, setClassSaving] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [classCode, setClassCode] = useState("");
    const [className, setClassName] = useState("");
    const [classDescription, setClassDescription] = useState("");
    const [classFormFacultyId, setClassFormFacultyId] = useState("");
    const [classFormMajorId, setClassFormMajorId] = useState("");
    const [classPicker, setClassPicker] = useState(null);

    const [studentModalVisible, setStudentModalVisible] = useState(false);
    const [studentSaving, setStudentSaving] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [studentPicker, setStudentPicker] = useState(null);
    const [studentCode, setStudentCode] = useState("");
    const [studentName, setStudentName] = useState("");
    const [studentEmail, setStudentEmail] = useState("");
    const [studentPhone, setStudentPhone] = useState("");
    const [studentPassword, setStudentPassword] = useState("");
    const [studentPasswordConfirm, setStudentPasswordConfirm] = useState("");
    const [studentFaculty, setStudentFaculty] = useState(null);
    const [studentMajor, setStudentMajor] = useState(null);
    const [studentClass, setStudentClass] = useState(null);

    const loadData = useCallback(async () => {
        try {
            const [usersData, facultyData, classData] = await Promise.all([
                getStoredUsers(),
                getFaculties(),
                getClasses()
            ]);

            const studentData = (Array.isArray(usersData) ? usersData : [])
                .filter(user => {
                    const role = String(user?.role || "")
                        .trim()
                        .toLowerCase();
                    return ["student", "sinhvien", "sinh viên", "sv"]
                        .includes(role);
                });

            setStudents(studentData);
            setFaculties(Array.isArray(facultyData) ? facultyData : []);
            setClasses(Array.isArray(classData) ? classData : []);
        } catch (error) {
            console.error("LOAD STUDENT MANAGEMENT ERROR:", error);
            showMessage("Lỗi", "Không thể tải dữ liệu sinh viên, khoa, ngành và lớp.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            loadData();
        }, [loadData])
    );

    const selectedFaculty = faculties.find(
        faculty => String(faculty.id) === String(selectedFacultyId)
    );
    const majorOptions = Array.isArray(selectedFaculty?.majors)
        ? selectedFaculty.majors
        : [];
    const selectedMajor = majorOptions.find(
        major => String(major.id) === String(selectedMajorId)
    );

    const availableClasses = useMemo(() => {
        return classes
            .filter(classItem => {
                if (
                    selectedFacultyId &&
                    String(classItem.facultyId) !== String(selectedFacultyId)
                ) {
                    return false;
                }

                if (
                    selectedMajorId &&
                    String(classItem.majorId) !== String(selectedMajorId)
                ) {
                    return false;
                }

                return true;
            })
            .sort((a, b) => {
                const facultyA =
                    a.faculty ||
                    faculties.find(
                        item => String(item.id) === String(a.facultyId)
                    )?.name ||
                    "";
                const facultyB =
                    b.faculty ||
                    faculties.find(
                        item => String(item.id) === String(b.facultyId)
                    )?.name ||
                    "";
                const majorA = a.major || "";
                const majorB = b.major || "";

                return (
                    facultyA.localeCompare(facultyB, "vi") ||
                    majorA.localeCompare(majorB, "vi") ||
                    String(a.className || a.classCode || "")
                        .localeCompare(
                            String(b.className || b.classCode || ""),
                            "vi"
                        )
                );
            });
    }, [classes, faculties, selectedFacultyId, selectedMajorId]);

    const filteredStudents = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();
        const filterClass = classes.find(
            item => String(item.id) === String(selectedClassId)
        );

        return students.filter(student => {
            const linkedClass = getUserClass(student, classes);
            const facultyId = student.facultyId || linkedClass?.facultyId;
            const majorId = student.majorId || linkedClass?.majorId;
            const faculty = faculties.find(
                item => String(item.id) === String(facultyId)
            );
            const major = (faculty?.majors || []).find(
                item => String(item.id) === String(majorId)
            );
            const studentFacultyName =
                student.faculty || student.facultyName || linkedClass?.faculty || "";
            const studentMajorName =
                student.major || student.majorName || linkedClass?.major || "";

            if (selectedFacultyId) {
                const matchesFaculty =
                    String(facultyId || "") === String(selectedFacultyId) ||
                    String(studentFacultyName).toLowerCase() ===
                        String(selectedFaculty?.name || "").toLowerCase();
                if (!matchesFaculty) {
                    return false;
                }
            }

            if (selectedMajorId) {
                const matchesMajor =
                    String(majorId || "") === String(selectedMajorId) ||
                    String(studentMajorName).toLowerCase() ===
                        String(selectedMajor?.name || "").toLowerCase();
                if (!matchesMajor) {
                    return false;
                }
            }

            if (selectedClassId) {
                const matchesClass =
                    String(student.classId || linkedClass?.id || "") ===
                        String(filterClass?.id || "") ||
                    String(student.classCode || "").toLowerCase() ===
                        String(filterClass?.classCode || "").toLowerCase() ||
                    String(student.className || student.class || "").toLowerCase() ===
                        String(filterClass?.className || "").toLowerCase();
                if (!matchesClass) {
                    return false;
                }
            }

            if (!keyword) {
                return true;
            }

            const searchable = [
                student.username,
                student.code,
                student.studentCode,
                student.fullName,
                student.fullname,
                student.email,
                studentFacultyName,
                studentMajorName,
                linkedClass?.className,
                linkedClass?.classCode,
                faculty?.name,
                major?.name
            ].join(" ").toLowerCase();

            return searchable.includes(keyword);
        });
    }, [
        students,
        classes,
        faculties,
        selectedFacultyId,
        selectedMajorId,
        selectedClassId,
        selectedFaculty,
        selectedMajor,
        searchText
    ]);

    const getFacultyName = (student) => {
        const linkedClass = getUserClass(student, classes);
        const id = student.facultyId || linkedClass?.facultyId;
        const faculty = faculties.find(
            item => String(item.id) === String(id)
        );
        return student.faculty ||
            student.facultyName ||
            linkedClass?.faculty ||
            faculty?.name ||
            "Chưa có";
    };

    const getMajorName = (student) => {
        const linkedClass = getUserClass(student, classes);
        const facultyId = student.facultyId || linkedClass?.facultyId;
        const majorId = student.majorId || linkedClass?.majorId;
        const faculty = faculties.find(
            item => String(item.id) === String(facultyId)
        );
        const major = (faculty?.majors || []).find(
            item => String(item.id) === String(majorId)
        );
        return student.major ||
            student.majorName ||
            linkedClass?.major ||
            major?.name ||
            "Chưa có";
    };

    const getClassName = (student) => {
        const linkedClass = getUserClass(student, classes);
        return student.className ||
            (typeof student.class === "string" ? student.class : "") ||
            linkedClass?.className ||
            "Chưa có";
    };

    const resetFilters = () => {
        setSearchText("");
        setSelectedFacultyId("");
        setSelectedMajorId("");
        setSelectedClassId("");
    };

    const openClassForm = () => {
        setEditingClass(null);
        setClassCode("");
        setClassName("");
        setClassDescription("");
        setClassFormFacultyId(selectedFacultyId);
        setClassFormMajorId(selectedMajorId);
        setClassPicker(null);
        setClassModalVisible(true);
    };

    const openEditClassForm = (classItem) => {
        setEditingClass(classItem);
        setClassCode(classItem.classCode || "");
        setClassName(classItem.className || "");
        setClassDescription(classItem.description || "");
        setClassFormFacultyId(classItem.facultyId || "");
        setClassFormMajorId(classItem.majorId || "");
        setClassPicker(null);
        setClassModalVisible(true);
    };

    const closeClassForm = () => {
        if (!classSaving) {
            setClassModalVisible(false);
            setClassPicker(null);
        }
    };

    const handleSaveClass = async () => {
        const faculty = faculties.find(
            item => String(item.id) === String(classFormFacultyId)
        );
        const major = (faculty?.majors || []).find(
            item => String(item.id) === String(classFormMajorId)
        );

        if (!faculty || !major) {
            showMessage("Thiếu thông tin", "Vui lòng chọn đầy đủ khoa và ngành.");
            return;
        }

        try {
            setClassSaving(true);
            const data = {
                classCode: classCode.trim().toUpperCase(),
                className: className.trim(),
                facultyId: faculty.id,
                faculty: faculty.name || faculty.facultyName || "",
                majorId: major.id,
                major: major.name || major.majorName || "",
                description: classDescription.trim()
            };
            const savedClass = editingClass
                ? await updateClass(editingClass.id, data)
                : await addClass(data);

            setClassModalVisible(false);
            setSelectedFacultyId(String(savedClass.facultyId));
            setSelectedMajorId(String(savedClass.majorId));
            setSelectedClassId(String(savedClass.id));
            await loadData();
            setShowClassList(true);
            showMessage(
                "Thành công",
                editingClass ? "Đã cập nhật lớp." : "Đã thêm lớp vào ngành đã chọn."
            );
        } catch (error) {
            console.error("SAVE CLASS ERROR:", error);
            showMessage("Không thể lưu lớp", error?.message || "Vui lòng thử lại.");
        } finally {
            setClassSaving(false);
        }
    };

    const classFormFaculty = faculties.find(
        item => String(item.id) === String(classFormFacultyId)
    );
    const classFormMajors = Array.isArray(classFormFaculty?.majors)
        ? classFormFaculty.majors
        : [];
    const classFormMajor = classFormMajors.find(
        item => String(item.id) === String(classFormMajorId)
    );

    const openStudentForm = () => {
        setEditingStudent(null);
        setStudentCode("");
        setStudentName("");
        setStudentEmail("");
        setStudentPhone("");
        setStudentPassword("");
        setStudentPasswordConfirm("");
        setStudentFaculty(
            faculties.find(
                item => String(item.id) === String(selectedFacultyId)
            ) || null
        );
        setStudentMajor(
            majorOptions.find(
                item => String(item.id) === String(selectedMajorId)
            ) || null
        );
        setStudentClass(
            availableClasses.find(
                item => String(item.id) === String(selectedClassId)
            ) || null
        );
        setStudentPicker(null);
        setStudentModalVisible(true);
    };

    const openEditStudentForm = (student) => {
        const linkedClass = getUserClass(student, classes);
        const facultyName = student.faculty || student.facultyName || linkedClass?.faculty;
        const faculty = faculties.find(
            item => String(item.id) ===
                String(student.facultyId || linkedClass?.facultyId || "")
        ) || faculties.find(
            item => String(item.name || "").toLowerCase() ===
                String(facultyName || "").toLowerCase()
        ) || null;
        const majorName = student.major || student.majorName || linkedClass?.major;
        const major = (faculty?.majors || []).find(
            item => String(item.id) ===
                String(student.majorId || linkedClass?.majorId || "")
        ) || (faculty?.majors || []).find(
            item => String(item.name || "").toLowerCase() ===
                String(majorName || "").toLowerCase()
        ) || null;

        setEditingStudent(student);
        setStudentCode(
            student.code || student.studentCode || student.username || ""
        );
        setStudentName(
            student.fullName || student.fullname || student.name || ""
        );
        setStudentEmail(student.email || "");
        setStudentPhone(student.phone || "");
        setStudentPassword("");
        setStudentPasswordConfirm("");
        setStudentFaculty(faculty);
        setStudentMajor(major);
        setStudentClass(linkedClass || null);
        setStudentPicker(null);
        setStudentModalVisible(true);
    };

    const studentMajorOptions = Array.isArray(studentFaculty?.majors)
        ? studentFaculty.majors
        : [];
    const studentClassOptions = classes.filter(classItem =>
        String(classItem.facultyId) === String(studentFaculty?.id || "") &&
        String(classItem.majorId) === String(studentMajor?.id || "")
    );

    const handleSaveStudent = async () => {
        const code = studentCode.trim().toUpperCase();
        const fullName = studentName.trim();
        const email = studentEmail.trim();

        if (!code || !fullName || (!editingStudent && !studentPassword)) {
            showMessage(
                "Thiếu thông tin",
                editingStudent
                    ? "Vui lòng nhập mã sinh viên và họ tên."
                    : "Vui lòng nhập mã sinh viên, họ tên và mật khẩu ban đầu."
            );
            return;
        }

        if (studentPassword && studentPassword.length < 6) {
            showMessage("Mật khẩu chưa hợp lệ", "Mật khẩu cần ít nhất 6 ký tự.");
            return;
        }

        if (
            (studentPassword || studentPasswordConfirm) &&
            studentPassword !== studentPasswordConfirm
        ) {
            showMessage("Mật khẩu không khớp", "Vui lòng nhập lại mật khẩu xác nhận.");
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage("Email không hợp lệ", "Vui lòng kiểm tra lại email.");
            return;
        }

        if (!studentFaculty || !studentMajor || !studentClass) {
            showMessage(
                "Thiếu thông tin",
                "Vui lòng chọn đầy đủ khoa, ngành và lớp."
            );
            return;
        }

        try {
            setStudentSaving(true);
            const studentData = {
                code,
                username: code,
                studentCode: code,
                fullName,
                email,
                phone: studentPhone.trim(),
                facultyId: studentFaculty.id,
                faculty: studentFaculty.name || "",
                facultyName: studentFaculty.name || "",
                majorId: studentMajor.id,
                major: studentMajor.name || "",
                majorName: studentMajor.name || "",
                classId: studentClass.id,
                className: studentClass.className,
                classCode: studentClass.classCode
            };

            if (editingStudent) {
                const users = await getStoredUsers();
                const existingStudentCode = String(
                    editingStudent.code ||
                    editingStudent.username ||
                    editingStudent.studentCode ||
                    ""
                ).trim().toLowerCase();
                const editingIndex = users.findIndex(user =>
                    editingStudent.id != null && user.id != null
                        ? String(user.id) === String(editingStudent.id)
                        : String(
                            user.code || user.username || user.studentCode || ""
                        ).trim().toLowerCase() === existingStudentCode
                );

                if (editingIndex < 0) {
                    showMessage("Không tìm thấy sinh viên", "Hãy tải lại danh sách rồi thử lại.");
                    return;
                }

                const duplicate = users.some((user, index) => {
                    if (index === editingIndex) {
                        return false;
                    }
                    const existingUsername =
                        user.username || user.code || user.studentCode || "";
                    return String(existingUsername).trim().toLowerCase() ===
                        code.toLowerCase();
                });
                if (duplicate) {
                    showMessage("Mã sinh viên đã tồn tại", "Vui lòng nhập mã khác.");
                    return;
                }

                const updatedUser = {
                    ...users[editingIndex],
                    ...studentData,
                    password: studentPassword || users[editingIndex].password,
                    updatedAt: new Date().toISOString()
                };
                users[editingIndex] = updatedUser;
                const saved = await saveStoredUsers(users);
                if (!saved) {
                    showMessage("Không thể cập nhật sinh viên", "Vui lòng thử lại.");
                    return;
                }
            } else {
                const result = await addUser({
                    ...studentData,
                    password: studentPassword,
                    role: "student",
                    status: "active",
                    confirmationStatus: "approved",
                    createdAt: new Date().toISOString()
                });

                if (!result?.success) {
                    showMessage(
                        "Không thể thêm sinh viên",
                        result?.message || "Vui lòng thử lại."
                    );
                    return;
                }
            }

            setStudentModalVisible(false);
            setEditingStudent(null);
            setSelectedFacultyId(String(studentFaculty.id));
            setSelectedMajorId(String(studentMajor.id));
            setSelectedClassId(String(studentClass.id));
            await loadData();
            showMessage(
                editingStudent ? "Đã cập nhật sinh viên" : "Đã thêm sinh viên",
                editingStudent
                    ? `Đã lưu thay đổi của ${fullName}.`
                    : `${fullName} có thể đăng nhập bằng mã SV và mật khẩu vừa tạo.`
            );
        } catch (error) {
            console.error("SAVE STUDENT ERROR:", error);
            showMessage(
                "Lỗi",
                error?.message ||
                    (editingStudent
                        ? "Không thể cập nhật sinh viên."
                        : "Không thể thêm sinh viên.")
            );
        } finally {
            setStudentSaving(false);
        }
    };

    const deleteStudent = async (student) => {
        try {
            const users = await getStoredUsers();
            const studentCode = String(
                student.code || student.username || student.studentCode || ""
            ).trim().toLowerCase();
            const newUsers = users.filter(user => {
                if (student.id != null && user.id != null) {
                    return String(user.id) !== String(student.id);
                }
                const userCode = String(
                    user.code || user.username || user.studentCode || ""
                ).trim().toLowerCase();
                return userCode !== studentCode;
            });
            const saved = await saveStoredUsers(newUsers);
            if (!saved) {
                showMessage("Lỗi", "Không thể lưu thay đổi khi xóa sinh viên.");
                return;
            }
            await loadData();
        } catch (error) {
            console.error("DELETE STUDENT ERROR:", error);
            showMessage("Lỗi", error?.message || "Không thể xóa sinh viên.");
        }
    };

    const handleDeleteStudent = (student) => {
        const name = student.fullName || student.name || student.username || "sinh viên";
        const message = `Bạn có chắc muốn xóa tài khoản "${name}" không?`;
        if (Platform.OS === "web") {
            if (window.confirm(`Xóa sinh viên\n\n${message}`)) {
                deleteStudent(student);
            }
            return;
        }
        Alert.alert(
            "Xóa sinh viên",
            message,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: () => deleteStudent(student)
                }
            ]
        );
    };

    const getClassStudentCount = (classItem) =>
        students.filter(student => {
            const linkedClass = getUserClass(student, classes);
            return (
                String(student.classId || linkedClass?.id || "") ===
                    String(classItem.id) ||
                (Array.isArray(classItem.studentIds) &&
                    classItem.studentIds.some(id =>
                        String(id) === String(student.id)
                    ))
            );
        }).length;

    const deleteClassRecord = async (classItem) => {
        try {
            const deleted = await deleteClass(classItem.id);
            if (!deleted) {
                showMessage("Lỗi", "Không thể xóa lớp. Vui lòng thử lại.");
                return;
            }
            if (String(selectedClassId) === String(classItem.id)) {
                setSelectedClassId("");
            }
            await loadData();
            showMessage("Thành công", `Đã xóa lớp ${classItem.className}.`);
        } catch (error) {
            console.error("DELETE CLASS ERROR:", error);
            showMessage("Lỗi", error?.message || "Không thể xóa lớp.");
        }
    };

    const handleDeleteClass = (classItem) => {
        const studentCount = getClassStudentCount(classItem);
        if (studentCount > 0) {
            showMessage(
                "Không thể xóa lớp",
                `Lớp đang có ${studentCount} sinh viên. Hãy chuyển sinh viên sang lớp khác trước.`
            );
            return;
        }

        const message = `Bạn có chắc muốn xóa lớp "${classItem.className}" không?`;
        if (Platform.OS === "web") {
            if (window.confirm(`Xóa lớp\n\n${message}`)) {
                deleteClassRecord(classItem);
            }
            return;
        }
        Alert.alert(
            "Xóa lớp",
            message,
            [
                { text: "Hủy", style: "cancel" },
                {
                    text: "Xóa",
                    style: "destructive",
                    onPress: () => deleteClassRecord(classItem)
                }
            ]
        );
    };

    const renderChip = (label, selected, onPress, key, disabled = false) => (
        <TouchableOpacity
            key={key}
            accessibilityRole="button"
            disabled={disabled}
            onPress={onPress}
            style={[
                styles.chip,
                selected && styles.chipSelected,
                disabled && styles.chipDisabled
            ]}
        >
            <Text style={[
                styles.chipText,
                selected && styles.chipTextSelected,
                disabled && styles.chipTextDisabled
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    const renderClassCard = (classItem) => {
        const selected = String(selectedClassId) === String(classItem.id);
        const studentCount = getClassStudentCount(classItem);

        return (
            <View
                key={String(classItem.id)}
                style={[
                    styles.classCard,
                    selected && styles.classCardSelected
                ]}
            >
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Lọc sinh viên theo lớp ${classItem.className}`}
                    onPress={() => setSelectedClassId(
                        selected ? "" : String(classItem.id)
                    )}
                    style={styles.classCardContent}
                >
                    <View style={styles.classIcon}>
                        <Ionicons
                            name="people-outline"
                            size={19}
                            color={selected ? "#FFFFFF" : "#155EAA"}
                        />
                    </View>
                    <View style={styles.classDetails}>
                        <Text style={styles.className} numberOfLines={1}>
                            {classItem.className}
                        </Text>
                        <Text style={styles.classMeta} numberOfLines={1}>
                            {classItem.classCode} · {classItem.faculty} · {classItem.major}
                        </Text>
                        <Text style={styles.classCount}>
                            {studentCount} sinh viên
                        </Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Sửa lớp ${classItem.className}`}
                    onPress={() => openEditClassForm(classItem)}
                    style={styles.editClassButton}
                >
                    <Ionicons
                        name="create-outline"
                        size={18}
                        color={selected ? "#FFFFFF" : "#155EAA"}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Xóa lớp ${classItem.className}`}
                    onPress={() => handleDeleteClass(classItem)}
                    style={styles.deleteClassButton}
                >
                    <Ionicons
                        name="trash-outline"
                        size={17}
                        color={selected ? "#FFFFFF" : "#B42318"}
                    />
                </TouchableOpacity>
            </View>
        );
    };

    const renderStudent = ({ item, index }) => (
        <View style={styles.studentCard}>
            <View style={styles.studentNumber}>
                <Text style={styles.studentNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.studentInfo}>
                <Text style={styles.studentName}>
                    {item.fullName || item.fullname || item.name || "Chưa cập nhật"}
                </Text>
                <Text style={styles.studentMeta}>
                    Mã SV: {item.code || item.studentCode || "Chưa có"}
                </Text>
                {item.email ? (
                    <Text style={styles.studentMeta}>Email: {item.email}</Text>
                ) : null}
                <Text style={styles.studentMeta}>Khoa: {getFacultyName(item)}</Text>
                <Text style={styles.studentMeta}>Ngành: {getMajorName(item)}</Text>
                <Text style={styles.studentMeta}>Lớp: {getClassName(item)}</Text>
            </View>
            <View style={styles.studentActions}>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Sửa sinh viên ${item.fullName || item.name || item.username || ""}`}
                    onPress={() => openEditStudentForm(item)}
                    style={styles.editStudentButton}
                >
                    <Ionicons name="create-outline" size={17} color="#155EAA" />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Xóa sinh viên ${item.fullName || item.name || item.username || ""}`}
                    onPress={() => handleDeleteStudent(item)}
                    style={styles.deleteStudentButton}
                >
                    <Ionicons name="trash-outline" size={17} color="#B42318" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderInlineOptions = (options, selectedId, onSelect, emptyLabel) => (
        <View style={styles.inlineOptions}>
            {options.length ? options.map(option => {
                const id = option.id;
                const name = option.name || option.className || option.classCode;
                const selected = String(selectedId) === String(id);
                return (
                    <TouchableOpacity
                        key={String(id)}
                        accessibilityRole="button"
                        onPress={() => {
                            onSelect(option);
                            setClassPicker(null);
                        }}
                        style={[
                            styles.inlineOption,
                            selected && styles.inlineOptionSelected
                        ]}
                    >
                        <Text style={[
                            styles.inlineOptionText,
                            selected && styles.inlineOptionTextSelected
                        ]}>
                            {name}
                        </Text>
                    </TouchableOpacity>
                );
            }) : (
                <Text style={styles.noOptionsText}>{emptyLabel}</Text>
            )}
        </View>
    );

    const renderStudentPickerOptions = (options, selectedItem, onSelect, emptyLabel) => (
        <View style={styles.inlineOptions}>
            {options.length ? options.map(option => {
                const selected = String(selectedItem?.id) === String(option.id);
                return (
                    <TouchableOpacity
                        key={String(option.id)}
                        accessibilityRole="button"
                        onPress={() => {
                            onSelect(option);
                            setStudentPicker(null);
                        }}
                        style={[
                            styles.inlineOption,
                            selected && styles.inlineOptionSelected
                        ]}
                    >
                        <Text style={[
                            styles.inlineOptionText,
                            selected && styles.inlineOptionTextSelected
                        ]}>
                            {option.name || option.className}
                        </Text>
                    </TouchableOpacity>
                );
            }) : (
                <Text style={styles.noOptionsText}>{emptyLabel}</Text>
            )}
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#155EAA" />
                    <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
                </View>
            </SafeAreaView>
        );
    }

    const classHeader = (
        <View>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Text style={styles.headerTitle}>Quản lý sinh viên</Text>
                    <Text style={styles.headerSubtitle}>
                        Lọc sinh viên và lớp theo khoa, ngành
                    </Text>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={openStudentForm}
                        style={styles.addStudentButton}
                    >
                        <Ionicons name="person-add-outline" size={17} color="#FFFFFF" />
                        <Text style={styles.actionButtonText}>Thêm SV</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={openClassForm}
                        style={styles.addClassButton}
                    >
                        <Ionicons name="add" size={19} color="#FFFFFF" />
                        <Text style={styles.actionButtonText}>Thêm lớp</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.summaryRow}>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Sinh viên</Text>
                    <Text style={styles.summaryValue}>{students.length}</Text>
                </View>
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Lớp học</Text>
                    <Text style={styles.summaryValue}>{classes.length}</Text>
                </View>
            </View>

            <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={18} color="#7B8798" />
                <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="Tìm tên, mã SV, email hoặc lớp..."
                    placeholderTextColor="#8A95A5"
                    style={styles.searchInput}
                />
            </View>

            <View style={styles.filterCard}>
                <View style={styles.filterHeading}>
                    <Text style={styles.sectionTitle}>Khoa</Text>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={resetFilters}
                    >
                        <Text style={styles.resetText}>Xóa bộ lọc</Text>
                    </TouchableOpacity>
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                >
                    {renderChip(
                        "Tất cả khoa",
                        !selectedFacultyId,
                        () => {
                            setSelectedFacultyId("");
                            setSelectedMajorId("");
                            setSelectedClassId("");
                        },
                        "all-faculties"
                    )}
                    {faculties.map(faculty =>
                        renderChip(
                            faculty.name || faculty.facultyName,
                            String(selectedFacultyId) === String(faculty.id),
                            () => {
                                setSelectedFacultyId(String(faculty.id));
                                setSelectedMajorId("");
                                setSelectedClassId("");
                            },
                            String(faculty.id)
                        )
                    )}
                </ScrollView>

                <Text style={styles.sectionTitle}>Ngành</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                >
                    {renderChip(
                        selectedFacultyId ? "Tất cả ngành" : "Chọn khoa trước",
                        !selectedMajorId,
                        () => {
                            setSelectedMajorId("");
                            setSelectedClassId("");
                        },
                        "all-majors",
                        !selectedFacultyId
                    )}
                    {majorOptions.map(major =>
                        renderChip(
                            major.name || major.majorName,
                            String(selectedMajorId) === String(major.id),
                            () => {
                                setSelectedMajorId(String(major.id));
                                setSelectedClassId("");
                            },
                            String(major.id)
                        )
                    )}
                    {selectedFacultyId && majorOptions.length === 0 ? (
                        <Text style={styles.noOptionsText}>
                            Khoa này chưa có ngành.
                        </Text>
                    ) : null}
                </ScrollView>

                <Text style={styles.sectionTitle}>Lớp</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                >
                    {renderChip(
                        "Tất cả lớp",
                        !selectedClassId,
                        () => setSelectedClassId(""),
                        "all-classes"
                    )}
                    {availableClasses.map(classItem =>
                        renderChip(
                            `${classItem.className} (${classItem.classCode})`,
                            String(selectedClassId) === String(classItem.id),
                            () => setSelectedClassId(String(classItem.id)),
                            String(classItem.id)
                        )
                    )}
                    {!availableClasses.length ? (
                        <Text style={styles.noOptionsText}>
                            Chưa có lớp trong khoa/ngành đang chọn.
                        </Text>
                    ) : null}
                </ScrollView>
            </View>

            <View style={styles.sectionHeading}>
                <View>
                    <Text style={styles.sectionTitle}>Danh sách lớp</Text>
                    <Text style={styles.sectionSubtitle}>
                        {availableClasses.length} lớp phù hợp với bộ lọc
                    </Text>
                </View>
                <View style={styles.classSectionActions}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={showClassList ? "Thu gọn danh sách lớp" : "Mở danh sách lớp"}
                        onPress={() => setShowClassList(value => !value)}
                        style={styles.toggleClassesButton}
                    >
                        <Ionicons
                            name={showClassList ? "chevron-up" : "chevron-down"}
                            size={15}
                            color="#155EAA"
                        />
                        <Text style={styles.toggleClassesText}>
                            {showClassList ? "Thu gọn" : "Xem lớp"}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={openClassForm}
                        style={styles.smallAddButton}
                    >
                        <Ionicons name="add" size={17} color="#FFFFFF" />
                        <Text style={styles.smallAddText}>Thêm lớp</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {showClassList && (
                availableClasses.length ? (
                    <View style={styles.classesList}>
                        {availableClasses.map(renderClassCard)}
                    </View>
                ) : (
                    <View style={styles.emptyClasses}>
                        <Text style={styles.emptyClassTitle}>Chưa có lớp phù hợp</Text>
                        <Text style={styles.emptyClassText}>
                            Chọn khoa/ngành khác hoặc thêm lớp để bắt đầu.
                        </Text>
                    </View>
                )
            )}

            <View style={styles.sectionHeading}>
                <View>
                    <Text style={styles.sectionTitle}>Danh sách sinh viên</Text>
                    <Text style={styles.sectionSubtitle}>
                        Hiển thị {filteredStudents.length} / {students.length} sinh viên
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={filteredStudents}
                keyExtractor={(item, index) =>
                    String(item.id || item.username || item.code || index)
                }
                renderItem={renderStudent}
                ListHeaderComponent={classHeader}
                ListEmptyComponent={
                    <View style={styles.emptyStudents}>
                        <Ionicons name="person-outline" size={34} color="#9AA8BA" />
                        <Text style={styles.emptyClassTitle}>
                            {students.length ? "Không có sinh viên phù hợp" : "Chưa có sinh viên"}
                        </Text>
                    </View>
                }
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={async () => {
                            setRefreshing(true);
                            await loadData();
                        }}
                    />
                }
                showsVerticalScrollIndicator={false}
            />

            <Modal
                visible={classModalVisible}
                transparent
                animationType="slide"
                onRequestClose={closeClassForm}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <View style={styles.modalCard}>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.modalTitle}>
                                {editingClass ? "Chỉnh sửa lớp" : "Thêm lớp"}
                            </Text>

                            <Text style={styles.formLabel}>Khoa *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => setClassPicker(
                                    classPicker === "faculty" ? null : "faculty"
                                )}
                                style={styles.formPicker}
                            >
                                <Text style={styles.formPickerText}>
                                    {classFormFaculty?.name || "Chọn khoa"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>
                            {classPicker === "faculty"
                                ? renderInlineOptions(
                                    faculties,
                                    classFormFacultyId,
                                    faculty => {
                                        setClassFormFacultyId(faculty.id);
                                        setClassFormMajorId("");
                                    },
                                    "Chưa có khoa."
                                )
                                : null}

                            <Text style={styles.formLabel}>Ngành *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={!classFormFaculty}
                                onPress={() => setClassPicker(
                                    classPicker === "major" ? null : "major"
                                )}
                                style={[
                                    styles.formPicker,
                                    !classFormFaculty && styles.disabledPicker
                                ]}
                            >
                                <Text style={styles.formPickerText}>
                                    {classFormMajor?.name || "Chọn ngành"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>
                            {classPicker === "major"
                                ? renderInlineOptions(
                                    classFormMajors,
                                    classFormMajorId,
                                    major => setClassFormMajorId(major.id),
                                    "Khoa này chưa có ngành."
                                )
                                : null}

                            <Text style={styles.formLabel}>Mã lớp *</Text>
                            <TextInput
                                value={classCode}
                                onChangeText={setClassCode}
                                placeholder="Ví dụ: CNTT-K20A"
                                autoCapitalize="characters"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>Tên lớp *</Text>
                            <TextInput
                                value={className}
                                onChangeText={setClassName}
                                placeholder="Nhập tên lớp"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>Mô tả</Text>
                            <TextInput
                                value={classDescription}
                                onChangeText={setClassDescription}
                                placeholder="Không bắt buộc"
                                multiline
                                textAlignVertical="top"
                                style={[styles.formInput, styles.multilineInput]}
                            />
                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={classSaving}
                                    onPress={closeClassForm}
                                    style={styles.cancelButton}
                                >
                                    <Text style={styles.cancelText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={classSaving}
                                    onPress={handleSaveClass}
                                    style={styles.confirmButton}
                                >
                                    <Text style={styles.confirmButtonText}>
                                        {classSaving ? "Đang lưu..." : "Lưu lớp"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <Modal
                visible={studentModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => {
                    if (!studentSaving) {
                        setStudentModalVisible(false);
                        setStudentPicker(null);
                    }
                }}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <View style={styles.modalCard}>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <Text style={styles.modalTitle}>
                                {editingStudent ? "Chỉnh sửa sinh viên" : "Thêm sinh viên"}
                            </Text>

                            <Text style={styles.formLabel}>Mã sinh viên *</Text>
                            <TextInput
                                value={studentCode}
                                onChangeText={setStudentCode}
                                placeholder="Nhập mã sinh viên"
                                autoCapitalize="characters"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>Họ và tên *</Text>
                            <TextInput
                                value={studentName}
                                onChangeText={setStudentName}
                                placeholder="Nhập họ và tên"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>Email</Text>
                            <TextInput
                                value={studentEmail}
                                onChangeText={setStudentEmail}
                                placeholder="email@example.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>Số điện thoại</Text>
                            <TextInput
                                value={studentPhone}
                                onChangeText={setStudentPhone}
                                placeholder="Không bắt buộc"
                                keyboardType="phone-pad"
                                style={styles.formInput}
                            />

                            <Text style={styles.formLabel}>Khoa *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => setStudentPicker(
                                    studentPicker === "faculty" ? null : "faculty"
                                )}
                                style={styles.formPicker}
                            >
                                <Text style={styles.formPickerText}>
                                    {studentFaculty?.name || "Chọn khoa"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>
                            {studentPicker === "faculty"
                                ? renderStudentPickerOptions(
                                    faculties,
                                    studentFaculty,
                                    faculty => {
                                        setStudentFaculty(faculty);
                                        setStudentMajor(null);
                                        setStudentClass(null);
                                    },
                                    "Chưa có khoa."
                                )
                                : null}

                            <Text style={styles.formLabel}>Ngành *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={!studentFaculty}
                                onPress={() => setStudentPicker(
                                    studentPicker === "major" ? null : "major"
                                )}
                                style={[
                                    styles.formPicker,
                                    !studentFaculty && styles.disabledPicker
                                ]}
                            >
                                <Text style={styles.formPickerText}>
                                    {studentMajor?.name || "Chọn ngành"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>
                            {studentPicker === "major"
                                ? renderStudentPickerOptions(
                                    studentMajorOptions,
                                    studentMajor,
                                    major => {
                                        setStudentMajor(major);
                                        setStudentClass(null);
                                    },
                                    "Khoa này chưa có ngành."
                                )
                                : null}

                            <Text style={styles.formLabel}>Lớp *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={!studentMajor}
                                onPress={() => setStudentPicker(
                                    studentPicker === "class" ? null : "class"
                                )}
                                style={[
                                    styles.formPicker,
                                    !studentMajor && styles.disabledPicker
                                ]}
                            >
                                <Text style={styles.formPickerText}>
                                    {studentClass?.className || "Chọn lớp"}
                                </Text>
                                <Ionicons name="chevron-down" size={18} color="#667085" />
                            </TouchableOpacity>
                            {studentPicker === "class"
                                ? renderStudentPickerOptions(
                                    studentClassOptions,
                                    studentClass,
                                    setStudentClass,
                                    "Ngành này chưa có lớp. Hãy thêm lớp trước."
                                )
                                : null}

                            <Text style={styles.formLabel}>
                                {editingStudent
                                    ? "Mật khẩu mới (không bắt buộc)"
                                    : "Mật khẩu ban đầu *"}
                            </Text>
                            <TextInput
                                value={studentPassword}
                                onChangeText={setStudentPassword}
                                placeholder={
                                    editingStudent
                                        ? "Để trống nếu không muốn đổi"
                                        : "Ít nhất 6 ký tự"
                                }
                                secureTextEntry
                                autoCapitalize="none"
                                style={styles.formInput}
                            />
                            <Text style={styles.formLabel}>
                                {editingStudent
                                    ? "Xác nhận mật khẩu mới"
                                    : "Xác nhận mật khẩu *"}
                            </Text>
                            <TextInput
                                value={studentPasswordConfirm}
                                onChangeText={setStudentPasswordConfirm}
                                placeholder={
                                    editingStudent
                                        ? "Nhập lại mật khẩu mới nếu đổi"
                                        : "Nhập lại mật khẩu"
                                }
                                secureTextEntry
                                autoCapitalize="none"
                                style={styles.formInput}
                            />

                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={studentSaving}
                                    onPress={() => {
                                        setStudentModalVisible(false);
                                        setStudentPicker(null);
                                    }}
                                    style={styles.cancelButton}
                                >
                                    <Text style={styles.cancelText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={studentSaving}
                                    onPress={handleSaveStudent}
                                    style={styles.confirmButton}
                                >
                                    <Text style={styles.confirmButtonText}>
                                        {studentSaving
                                            ? "Đang lưu..."
                                            : editingStudent
                                                ? "Lưu thay đổi"
                                                : "Lưu sinh viên"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },
    listContent: {
        paddingBottom: 28,
        flexGrow: 1
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E8EDF5"
    },
    headerText: {
        flex: 1,
        paddingRight: 8
    },
    headerTitle: {
        color: "#172A43",
        fontSize: 20,
        fontWeight: "800"
    },
    headerSubtitle: {
        marginTop: 4,
        color: "#748197",
        fontSize: 12
    },
    headerActions: {
        flexDirection: "row",
        gap: 7
    },
    addStudentButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 9,
        borderRadius: 10,
        backgroundColor: "#0F766E"
    },
    addClassButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        paddingHorizontal: 10,
        paddingVertical: 9,
        borderRadius: 10,
        backgroundColor: "#155EAA"
    },
    actionButtonText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700"
    },
    summaryRow: {
        flexDirection: "row",
        gap: 10,
        marginHorizontal: 15,
        marginTop: 13
    },
    summaryCard: {
        flex: 1,
        padding: 12,
        borderRadius: 13,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E7EDF5"
    },
    summaryLabel: {
        color: "#718096",
        fontSize: 12
    },
    summaryValue: {
        marginTop: 3,
        color: "#155EAA",
        fontSize: 21,
        fontWeight: "800"
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        height: 45,
        marginHorizontal: 15,
        marginTop: 12,
        paddingHorizontal: 12,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: "#E0E7F0",
        backgroundColor: "#FFFFFF"
    },
    searchInput: {
        flex: 1,
        color: "#26364D",
        fontSize: 13
    },
    filterCard: {
        marginHorizontal: 15,
        marginTop: 12,
        padding: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E7EDF5",
        backgroundColor: "#FFFFFF"
    },
    filterHeading: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    sectionTitle: {
        color: "#25364E",
        fontSize: 14,
        fontWeight: "800"
    },
    resetText: {
        color: "#155EAA",
        fontSize: 11,
        fontWeight: "700"
    },
    chipRow: {
        alignItems: "center",
        gap: 7,
        paddingVertical: 8
    },
    chip: {
        paddingHorizontal: 11,
        paddingVertical: 7,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        backgroundColor: "#FFFFFF"
    },
    chipSelected: {
        borderColor: "#155EAA",
        backgroundColor: "#EAF3FF"
    },
    chipDisabled: {
        backgroundColor: "#F4F6F8"
    },
    chipText: {
        color: "#607087",
        fontSize: 11,
        fontWeight: "600"
    },
    chipTextSelected: {
        color: "#155EAA",
        fontWeight: "800"
    },
    chipTextDisabled: {
        color: "#9AA4B2"
    },
    noOptionsText: {
        paddingHorizontal: 6,
        color: "#7A879B",
        fontSize: 11
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 16,
        marginTop: 17,
        marginBottom: 8
    },
    sectionSubtitle: {
        marginTop: 3,
        color: "#7A879B",
        fontSize: 11
    },
    classSectionActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6
    },
    toggleClassesButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        paddingHorizontal: 7,
        paddingVertical: 7,
        borderRadius: 9,
        backgroundColor: "#EAF3FF"
    },
    toggleClassesText: {
        color: "#155EAA",
        fontSize: 11,
        fontWeight: "700"
    },
    smallAddButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 9,
        backgroundColor: "#155EAA"
    },
    smallAddText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700"
    },
    classesList: {
        paddingHorizontal: 15
    },
    classCard: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6,
        padding: 9,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: "#E5EBF3",
        backgroundColor: "#FFFFFF"
    },
    classCardContent: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center"
    },
    classCardSelected: {
        borderColor: "#155EAA",
        backgroundColor: "#155EAA"
    },
    classIcon: {
        width: 32,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 11,
        backgroundColor: "#EAF3FF"
    },
    classDetails: {
        flex: 1,
        marginLeft: 8
    },
    className: {
        color: "#26364D",
        fontSize: 12,
        fontWeight: "800"
    },
    classMeta: {
        marginTop: 3,
        color: "#77859A",
        fontSize: 11
    },
    classCount: {
        marginTop: 3,
        color: "#77859A",
        fontSize: 10
    },
    editClassButton: {
        padding: 7
    },
    deleteClassButton: {
        padding: 7,
        borderRadius: 8,
        backgroundColor: "#FFFFFF"
    },
    emptyClasses: {
        marginHorizontal: 15,
        padding: 16,
        borderRadius: 12,
        backgroundColor: "#FFFFFF"
    },
    emptyClassTitle: {
        color: "#26364D",
        fontSize: 14,
        fontWeight: "700"
    },
    emptyClassText: {
        marginTop: 5,
        color: "#7A879B",
        fontSize: 12
    },
    studentCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginHorizontal: 15,
        marginBottom: 9,
        padding: 13,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E7EDF5",
        backgroundColor: "#FFFFFF"
    },
    studentNumber: {
        width: 30,
        height: 30,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 15,
        backgroundColor: "#EAF3FF"
    },
    studentNumberText: {
        color: "#155EAA",
        fontSize: 11,
        fontWeight: "800"
    },
    studentInfo: {
        flex: 1,
        marginLeft: 10
    },
    studentName: {
        color: "#23354D",
        fontSize: 14,
        fontWeight: "800"
    },
    studentMeta: {
        marginTop: 4,
        color: "#6F7D91",
        fontSize: 11
    },
    studentActions: {
        flexDirection: "row",
        gap: 6
    },
    editStudentButton: {
        padding: 7,
        borderRadius: 8,
        backgroundColor: "#EAF3FF"
    },
    deleteStudentButton: {
        padding: 7,
        borderRadius: 8,
        backgroundColor: "#FFF0EF"
    },
    emptyStudents: {
        alignItems: "center",
        padding: 26,
        marginHorizontal: 15,
        borderRadius: 14,
        backgroundColor: "#FFFFFF"
    },
    loadingContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 10
    },
    loadingText: {
        color: "#667085",
        fontSize: 13
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        padding: 16,
        backgroundColor: "rgba(12, 27, 47, 0.48)"
    },
    modalCard: {
        maxHeight: "92%",
        padding: 18,
        borderRadius: 18,
        backgroundColor: "#FFFFFF"
    },
    modalTitle: {
        marginBottom: 12,
        color: "#172A43",
        fontSize: 19,
        fontWeight: "800"
    },
    formLabel: {
        marginTop: 9,
        marginBottom: 5,
        color: "#34445C",
        fontSize: 12,
        fontWeight: "700"
    },
    formInput: {
        minHeight: 43,
        paddingHorizontal: 11,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        borderRadius: 9,
        color: "#26364D",
        fontSize: 13
    },
    multilineInput: {
        minHeight: 65,
        paddingTop: 10,
        textAlignVertical: "top"
    },
    formPicker: {
        minHeight: 43,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 11,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        borderRadius: 9,
        backgroundColor: "#FFFFFF"
    },
    formPickerText: {
        color: "#35465D",
        fontSize: 13
    },
    disabledPicker: {
        backgroundColor: "#F3F5F8"
    },
    inlineOptions: {
        maxHeight: 140,
        marginTop: 5,
        borderWidth: 1,
        borderColor: "#E1E7EF",
        borderRadius: 9
    },
    inlineOption: {
        paddingHorizontal: 11,
        paddingVertical: 9,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F2F5"
    },
    inlineOptionSelected: {
        backgroundColor: "#EEF5FF"
    },
    inlineOptionText: {
        color: "#46566C",
        fontSize: 12
    },
    inlineOptionTextSelected: {
        color: "#155EAA",
        fontWeight: "700"
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 9,
        marginTop: 17,
        marginBottom: 3
    },
    cancelButton: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 76,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 9,
        backgroundColor: "#EEF1F5"
    },
    cancelText: {
        color: "#526176",
        fontSize: 12,
        fontWeight: "700"
    },
    confirmButton: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 112,
        paddingHorizontal: 13,
        paddingVertical: 10,
        borderRadius: 9,
        backgroundColor: "#155EAA"
    },
    confirmButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700"
    }
});
