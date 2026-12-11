import React, { useCallback, useMemo, useState } from "react";

import {
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    RefreshControl
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import {
    addSubject,
    getSubjects
} from "../../services/subjectService";

import {
    getFaculties
} from "../../services/facultyService";

import {
    assignSubjectToClass,
    getSubjectAssignments,
    removeSubjectFromClass
} from "../../services/subjectAssignmentService";

import {
    getClassesByTeacherUser
} from "../../services/classService";


export default function SubjectManagementScreen({
    user
}) {

    const [subjects, setSubjects] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjectAssignments, setSubjectAssignments] =
        useState([]);

    const [search, setSearch] = useState("");
    const [selectedFaculty, setSelectedFaculty] = useState(null);
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [expandedPicker, setExpandedPicker] = useState(null);

    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [savingSubject, setSavingSubject] = useState(false);
    const [subjectCode, setSubjectCode] = useState("");
    const [subjectName, setSubjectName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedSubject, setSelectedSubject] =
        useState(null);
    const [savingClassId, setSavingClassId] =
        useState(null);


    const loadData = useCallback(async () => {
        try {
            const [
                subjectData,
                facultyData,
                classData,
                assignmentData
            ] = await Promise.all([
                getSubjects(),
                getFaculties(),
                getClassesByTeacherUser(user),
                getSubjectAssignments()
            ]);

            setSubjects(Array.isArray(subjectData) ? subjectData : []);
            setFaculties(Array.isArray(facultyData) ? facultyData : []);
            setClasses(
                Array.isArray(classData)
                    ? classData.filter(item => item.status !== "inactive")
                    : []
            );
            setSubjectAssignments(
                Array.isArray(assignmentData)
                    ? assignmentData
                    : []
            );
        } catch (error) {
            console.error("LOAD TEACHER SUBJECTS ERROR:", error);
            Alert.alert(
                "Lỗi",
                "Không thể tải môn học và các lớp được phụ trách."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            loadData();
        }, [loadData])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
    };

    const teacherId =
        user?.id ||
        user?.userId ||
        user?.code ||
        user?.teacherCode ||
        user?.username ||
        "";

    const isAssignedToClass = (subject, classItem) =>
        subjectAssignments.some(
            assignment =>
                String(assignment.subjectId) ===
                    String(subject.id) &&
                String(assignment.classId) ===
                    String(classItem.id)
        );

    const handleToggleAssignment = async classItem => {
        if (!selectedSubject || savingClassId) {
            return;
        }

        const classId = String(classItem.id);
        const alreadyAssigned = isAssignedToClass(
            selectedSubject,
            classItem
        );

        setSavingClassId(classId);

        try {
            const result = alreadyAssigned
                ? await removeSubjectFromClass(
                    selectedSubject.id,
                    classItem.id
                )
                : await assignSubjectToClass({
                    subjectId: selectedSubject.id,
                    classItem,
                    teacherId
                });

            if (!result.success) {
                Alert.alert(
                    "Không thể cập nhật",
                    result.message
                );
                return;
            }

            setSubjectAssignments(
                await getSubjectAssignments()
            );
        } catch (error) {
            console.error(
                "UPDATE SUBJECT ASSIGNMENT ERROR:",
                error
            );
            Alert.alert(
                "Lỗi",
                "Không thể cập nhật phân công môn học."
            );
        } finally {
            setSavingClassId(null);
        }
    };

    const openAddForm = () => {
        if (!selectedFaculty || !selectedMajor) {
            Alert.alert(
                "Chưa chọn ngành",
                "Vui lòng chọn khoa và ngành trước khi thêm môn học."
            );
            return;
        }

        setSubjectCode("");
        setSubjectName("");
        setDescription("");
        setAddModalVisible(true);
    };

    const closeAddForm = () => {
        if (!savingSubject) {
            setAddModalVisible(false);
        }
    };

    const handleAddSubject = async () => {
        if (!selectedFaculty || !selectedMajor) {
            return;
        }

        try {
            setSavingSubject(true);
            const result = await addSubject({
                facultyId: selectedFaculty.id,
                majorId: selectedMajor.id,
                subjectCode,
                subjectName,
                description
            });

            if (!result.success) {
                Alert.alert(
                    "Không thể thêm môn học",
                    result.message
                );
                return;
            }

            setAddModalVisible(false);
            await loadData();
            Alert.alert("Thành công", result.message);
        } catch (error) {
            console.error("ADD TEACHER SUBJECT ERROR:", error);
            Alert.alert(
                "Lỗi",
                "Không thể thêm môn học."
            );
        } finally {
            setSavingSubject(false);
        }
    };

    const filteredSubjects = useMemo(() => {

        let result = [...subjects];


        if (selectedFaculty) {

            result = result.filter(item => {

                return (
                    String(item.facultyId) ===
                    String(selectedFaculty.id)
                );

            });

        }

        if (selectedMajor) {
            result = result.filter(
                item =>
                    String(item.majorId) ===
                    String(selectedMajor.id)
            );
        }


        const keyword =
            search.trim().toLowerCase();


        if (keyword) {

            result = result.filter(item => {

                const name =
                    String(
                        item.name ||
                        item.subjectName ||
                        item.title ||
                        ""
                    ).toLowerCase();

                const code =
                    String(
                        item.code ||
                        item.subjectCode ||
                        ""
                    ).toLowerCase();

                return (
                    name.includes(keyword) ||
                    code.includes(keyword)
                );

            });

        }


        return result;

    }, [
        subjects,
        search,
        selectedFaculty,
        selectedMajor
    ]);


    return (

        <View style={styles.container}>

            {/* HEADER */}

            <View style={styles.header}>

                <View style={{ flex: 1 }}>

                    <Text style={styles.headerSubtitle}>
                        Chọn khoa, ngành để xem hoặc thêm môn học
                    </Text>

                </View>


                <View style={styles.countBox}>

                    <Text style={styles.countNumber}>
                        {subjects.length}
                    </Text>

                    <Text style={styles.countLabel}>
                        Môn
                    </Text>

                </View>

            </View>


            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                    />
                }
            >

                <Text style={styles.filterTitle}>
                    Tìm kiếm
                </Text>

                <View style={styles.searchBox}>

                    <Text style={styles.searchIcon}>
                        🔎
                    </Text>

                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Nhập tên hoặc mã môn học..."
                        placeholderTextColor="#9AA4B2"
                        style={styles.searchInput}
                    />

                </View>


                <View style={styles.selectorGroup}>
                    <Text style={styles.filterTitle}>
                        Khoa
                    </Text>
                    <TouchableOpacity
                        style={styles.dropdownButton}
                        accessibilityRole="button"
                        accessibilityLabel={
                            expandedPicker === "faculty"
                                ? "Ẩn danh sách khoa"
                                : "Mở danh sách khoa"
                        }
                        accessibilityState={{
                            expanded: expandedPicker === "faculty"
                        }}
                        onPress={() =>
                            setExpandedPicker(
                                expandedPicker === "faculty"
                                    ? null
                                    : "faculty"
                            )
                        }
                    >
                        <Text
                            numberOfLines={1}
                            style={[
                                styles.dropdownText,
                                !selectedFaculty &&
                                    styles.dropdownPlaceholder
                            ]}
                        >
                            {selectedFaculty?.name ||
                                selectedFaculty?.facultyName ||
                                "Chọn khoa"}
                        </Text>
                        <Ionicons
                            name={
                                expandedPicker === "faculty"
                                    ? "chevron-up"
                                    : "chevron-down"
                            }
                            size={20}
                            color="#667085"
                        />
                    </TouchableOpacity>

                    {expandedPicker === "faculty" && (
                        <View style={styles.dropdownOptions}>
                            <ScrollView
                                nestedScrollEnabled
                                keyboardShouldPersistTaps="handled"
                                style={styles.dropdownScroll}
                                showsVerticalScrollIndicator
                            >
                                {faculties.map(faculty => {
                                    const selected =
                                        String(selectedFaculty?.id) ===
                                        String(faculty.id);

                                    return (
                                        <TouchableOpacity
                                            key={String(faculty.id)}
                                            style={[
                                                styles.optionButton,
                                                styles.dropdownOptionButton,
                                                selected &&
                                                    styles.optionButtonActive
                                            ]}
                                            onPress={() => {
                                                setSelectedFaculty(faculty);
                                                setSelectedMajor(null);
                                                setExpandedPicker(null);
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.optionText,
                                                    selected &&
                                                        styles.optionTextActive
                                                ]}
                                            >
                                                {faculty.name ||
                                                    faculty.facultyName}
                                            </Text>
                                            {selected && (
                                                <Ionicons
                                                    name="checkmark-circle"
                                                    size={21}
                                                    color="#0068B7"
                                                />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    )}
                </View>

                <View style={styles.selectorGroup}>
                    <Text style={styles.filterTitle}>
                        Ngành
                    </Text>
                    <TouchableOpacity
                        style={[
                            styles.dropdownButton,
                            !selectedFaculty &&
                                styles.dropdownButtonDisabled
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={
                            expandedPicker === "major"
                                ? "Ẩn danh sách ngành"
                                : "Mở danh sách ngành"
                        }
                        accessibilityState={{
                            expanded: expandedPicker === "major",
                            disabled: !selectedFaculty
                        }}
                        disabled={!selectedFaculty}
                        onPress={() =>
                            setExpandedPicker(
                                expandedPicker === "major"
                                    ? null
                                    : "major"
                            )
                        }
                    >
                        <Text
                            numberOfLines={1}
                            style={[
                                styles.dropdownText,
                                !selectedMajor &&
                                    styles.dropdownPlaceholder
                            ]}
                        >
                            {selectedMajor?.name ||
                                selectedMajor?.majorName ||
                                "Chọn ngành"}
                        </Text>
                        <Ionicons
                            name={
                                expandedPicker === "major"
                                    ? "chevron-up"
                                    : "chevron-down"
                            }
                            size={20}
                            color="#667085"
                        />
                    </TouchableOpacity>

                    {expandedPicker === "major" &&
                        selectedFaculty && (
                            <View style={styles.dropdownOptions}>
                                {(selectedFaculty.majors || []).length > 0 ? (
                                    <ScrollView
                                        nestedScrollEnabled
                                        keyboardShouldPersistTaps="handled"
                                        style={styles.dropdownScroll}
                                        showsVerticalScrollIndicator
                                    >
                                        {selectedFaculty.majors.map(major => {
                                            const selected =
                                                String(selectedMajor?.id) ===
                                                String(major.id);

                                            return (
                                                <TouchableOpacity
                                                    key={String(major.id)}
                                                    style={[
                                                        styles.optionButton,
                                                        styles.dropdownOptionButton,
                                                        selected &&
                                                            styles.optionButtonActive
                                                    ]}
                                                    onPress={() => {
                                                        setSelectedMajor(major);
                                                        setExpandedPicker(null);
                                                    }}
                                                >
                                                    <Text
                                                        style={[
                                                            styles.optionText,
                                                            selected &&
                                                                styles.optionTextActive
                                                        ]}
                                                    >
                                                        {major.name ||
                                                            major.majorName}
                                                    </Text>
                                                    {selected && (
                                                        <Ionicons
                                                            name="checkmark-circle"
                                                            size={21}
                                                            color="#0068B7"
                                                        />
                                                    )}
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </ScrollView>
                                ) : (
                                    <Text style={styles.noOptionsText}>
                                        Khoa này chưa có ngành.
                                    </Text>
                                )}
                            </View>
                        )}
                </View>

                {/* LIST */}

                <View style={styles.subjectSectionHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>
                            Môn học
                        </Text>
                        {selectedMajor ? (
                            <Text style={styles.selectedMajorName}>
                                {selectedMajor.name ||
                                    selectedMajor.majorName}
                            </Text>
                        ) : null}
                    </View>
                    <TouchableOpacity
                        accessibilityRole="button"
                        disabled={!selectedMajor}
                        onPress={openAddForm}
                        style={[
                            styles.addSubjectButton,
                            !selectedMajor &&
                                styles.addSubjectButtonDisabled
                        ]}
                    >
                        <Text
                            style={[
                                styles.addSubjectButtonText,
                                !selectedMajor &&
                                    styles.addSubjectButtonTextDisabled
                            ]}
                        >
                            + Thêm môn học
                        </Text>
                    </TouchableOpacity>
                </View>


                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color="#1976D2"
                        style={styles.loading}
                    />
                ) : !selectedMajor ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>📚</Text>
                        <Text style={styles.emptyTitle}>
                            Chọn ngành
                        </Text>
                        <Text style={styles.emptyText}>
                            Các môn học của ngành sẽ hiển thị tại đây.
                        </Text>
                    </View>
                ) : filteredSubjects.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            📚
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Không tìm thấy môn học
                        </Text>

                        <Text style={styles.emptyText}>
                            Ngành này chưa có môn học. Bạn có thể thêm môn mới.
                        </Text>

                    </View>

                ) : (

                    filteredSubjects.map(
                        (subject, index) => {

                            const subjectName =
                                subject.name ||
                                subject.subjectName ||
                                subject.title ||
                                "Chưa có tên";

                            const subjectCode =
                                subject.code ||
                                subject.subjectCode ||
                                "N/A";

                            const faculty =
                                faculties.find(
                                    item =>
                                        String(item.id) ===
                                        String(subject.facultyId)
                                );
                            const facultyName =
                                subject.facultyName ||
                                faculty?.name ||
                                faculty?.facultyName ||
                                "Chưa xác định";

                            const credits =
                                subject.credits ||
                                subject.credit ||
                                subject.creditCount ||
                                0;
                            const assignedClassCount =
                                subjectAssignments.filter(
                                    assignment =>
                                        String(assignment.subjectId) ===
                                            String(subject.id) &&
                                        classes.some(
                                            classItem =>
                                                String(classItem.id) ===
                                                String(assignment.classId)
                                        )
                                ).length;


                            return (

                                <TouchableOpacity
                                    key={
                                        subject.id ||
                                        subjectCode ||
                                        index
                                    }
                                    activeOpacity={0.8}
                                    style={styles.subjectCard}
                                    onPress={() =>
                                        setSelectedSubject(subject)
                                    }
                                >

                                    <View style={styles.subjectIcon}>

                                        <Text style={styles.subjectIconText}>
                                            📚
                                        </Text>

                                    </View>


                                    <View style={styles.subjectInfo}>

                                        <Text style={styles.subjectName}>
                                            {subjectName}
                                        </Text>

                                        <Text style={styles.subjectCode}>
                                            Mã môn: {subjectCode}
                                        </Text>

                                        <Text style={styles.facultyName}>
                                            🏫 {facultyName}
                                        </Text>


                                        {credits > 0 && (

                                            <View style={styles.creditBadge}>

                                                <Text style={styles.creditText}>
                                                    {credits} tín chỉ
                                                </Text>

                                            </View>

                                        )}

                                        <Text style={styles.assignmentCount}>
                                            Đã phân công: {assignedClassCount} lớp
                                        </Text>

                                    </View>


                                    <View style={styles.assignAction}>
                                        <Text style={styles.assignActionText}>
                                            Phân công
                                        </Text>
                                        <Text style={styles.arrow}>›</Text>
                                    </View>

                                </TouchableOpacity>

                            );

                        }
                    )

                )}

                <View style={{ height: 30 }} />

            </ScrollView>

            <Modal
                visible={Boolean(selectedSubject)}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedSubject(null)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.assignmentModal}>
                        <Text style={styles.modalTitle}>
                            Phân công môn học
                        </Text>
                        <Text style={styles.modalSubjectName}>
                            {selectedSubject?.subjectName ||
                                selectedSubject?.name ||
                                "Môn học"}
                        </Text>
                        <Text style={styles.modalDescription}>
                            Chọn các lớp bạn phụ trách để sinh viên trong lớp thấy môn này.
                        </Text>

                        <ScrollView
                            style={styles.classList}
                            keyboardShouldPersistTaps="handled"
                        >
                            {classes.length === 0 ? (
                                <Text style={styles.noClassesText}>
                                    Bạn chưa được phân công phụ trách lớp nào.
                                </Text>
                            ) : (
                                classes.map(classItem => {
                                    const assigned =
                                        selectedSubject &&
                                        isAssignedToClass(
                                            selectedSubject,
                                            classItem
                                        );
                                    const savingThisClass =
                                        savingClassId ===
                                        String(classItem.id);

                                    return (
                                        <TouchableOpacity
                                            key={String(classItem.id)}
                                            style={styles.classRow}
                                            disabled={Boolean(savingClassId)}
                                            onPress={() =>
                                                handleToggleAssignment(
                                                    classItem
                                                )
                                            }
                                        >
                                            <View style={styles.classInfo}>
                                                <Text style={styles.className}>
                                                    {classItem.classCode
                                                        ? `${classItem.classCode} · `
                                                        : ""}
                                                    {classItem.className}
                                                </Text>
                                                <Text style={styles.classMajor}>
                                                    {classItem.major || "Ngành chưa xác định"}
                                                </Text>
                                            </View>
                                            <Text
                                                style={[
                                                    styles.assignmentStatus,
                                                    assigned &&
                                                        styles.assignmentStatusActive
                                                ]}
                                            >
                                                {savingThisClass
                                                    ? "Đang lưu..."
                                                    : assigned
                                                        ? "Đã chọn"
                                                        : "Chọn"}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </ScrollView>

                        <TouchableOpacity
                            style={styles.closeModalButton}
                            onPress={() => setSelectedSubject(null)}
                        >
                            <Text style={styles.closeModalText}>
                                Đóng
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Modal
                visible={addModalVisible}
                transparent
                animationType="fade"
                onRequestClose={closeAddForm}
            >
                <KeyboardAvoidingView
                    style={styles.modalBackdrop}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <View style={styles.addSubjectModal}>
                        <Text style={styles.modalTitle}>
                            Thêm môn học
                        </Text>
                        <Text style={styles.modalDescription}>
                            {selectedFaculty?.name ||
                                selectedFaculty?.facultyName}
                            {" · "}
                            {selectedMajor?.name ||
                                selectedMajor?.majorName}
                        </Text>

                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            style={styles.addFormFields}
                        >
                            <Text style={styles.inputLabel}>
                                Mã môn học
                            </Text>
                            <TextInput
                                value={subjectCode}
                                onChangeText={setSubjectCode}
                                placeholder="Nhập mã môn"
                                placeholderTextColor="#9AA4B2"
                                autoCapitalize="characters"
                                autoCorrect={false}
                                style={styles.addSubjectInput}
                            />

                            <Text style={styles.inputLabel}>
                                Tên môn học
                            </Text>
                            <TextInput
                                value={subjectName}
                                onChangeText={setSubjectName}
                                placeholder="Nhập tên môn"
                                placeholderTextColor="#9AA4B2"
                                style={styles.addSubjectInput}
                            />

                            <Text style={styles.inputLabel}>
                                Mô tả
                            </Text>
                            <TextInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Mô tả môn học (không bắt buộc)"
                                placeholderTextColor="#9AA4B2"
                                multiline
                                textAlignVertical="top"
                                style={[
                                    styles.addSubjectInput,
                                    styles.descriptionInput
                                ]}
                            />
                        </ScrollView>

                        <View style={styles.formActions}>
                            <TouchableOpacity
                                style={styles.cancelButton}
                                disabled={savingSubject}
                                onPress={closeAddForm}
                            >
                                <Text style={styles.cancelButtonText}>
                                    Hủy
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.saveSubjectButton,
                                    savingSubject &&
                                        styles.saveSubjectButtonDisabled
                                ]}
                                disabled={savingSubject}
                                onPress={handleAddSubject}
                            >
                                <Text style={styles.saveSubjectButtonText}>
                                    {savingSubject
                                        ? "Đang lưu..."
                                        : "Lưu môn học"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

        </View>

    );
}


const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },

    header: {
        backgroundColor: "#1976D2",
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 22,
        flexDirection: "row",
        alignItems: "center"
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 24,
        fontWeight: "700"
    },

    headerSubtitle: {
        color: "#DCEBFA",
        fontSize: 14,
        marginTop: 5
    },

    countBox: {
        marginLeft: 10,
        backgroundColor: "rgba(255,255,255,0.18)",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        alignItems: "center"
    },

    countNumber: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "700"
    },

    countLabel: {
        color: "#FFFFFF",
        fontSize: 11
    },

    loading: {
        marginTop: 32
    },

    searchBox: {
        margin: 16,
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#E3E8EF"
    },

    searchIcon: {
        fontSize: 18,
        marginRight: 8
    },

    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 15,
        color: "#263238"
    },

    filterTitle: {
        marginHorizontal: 16,
        marginBottom: 8,
        fontSize: 15,
        fontWeight: "700",
        color: "#263238"
    },

    selectorGroup: {
        marginTop: 14
    },

    dropdownButton: {
        minHeight: 48,
        marginHorizontal: 16,
        paddingHorizontal: 13,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E0E5EA",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    dropdownButtonDisabled: {
        backgroundColor: "#F5F7FA"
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
        marginHorizontal: 16,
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
        fontWeight: "600"
    },

    noOptionsText: {
        paddingVertical: 12,
        paddingHorizontal: 8,
        color: "#718096",
        fontSize: 13
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#263238"
    },

    selectedMajorName: {
        marginTop: 4,
        color: "#718096",
        fontSize: 12
    },

    subjectSectionHeader: {
        marginHorizontal: 16,
        marginTop: 22,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },

    addSubjectButton: {
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 10,
        backgroundColor: "#1976D2"
    },

    addSubjectButtonDisabled: {
        backgroundColor: "#D5DEE8"
    },

    addSubjectButtonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700"
    },

    addSubjectButtonTextDisabled: {
        color: "#718096"
    },

    subjectCard: {
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 16,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        flexDirection: "row",
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 5,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    subjectIcon: {
        width: 52,
        height: 52,
        borderRadius: 15,
        backgroundColor: "#F3E5F5",
        justifyContent: "center",
        alignItems: "center"
    },

    subjectIconText: {
        fontSize: 25
    },

    subjectInfo: {
        flex: 1,
        marginLeft: 13
    },

    subjectName: {
        fontSize: 17,
        fontWeight: "700",
        color: "#263238"
    },

    subjectCode: {
        fontSize: 13,
        color: "#718096",
        marginTop: 3
    },

    facultyName: {
        fontSize: 12,
        color: "#1976D2",
        marginTop: 5
    },

    creditBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#FFF3E0",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginTop: 7
    },

    creditText: {
        color: "#EF6C00",
        fontSize: 12,
        fontWeight: "600"
    },

    assignmentCount: {
        marginTop: 7,
        color: "#526273",
        fontSize: 12
    },

    assignAction: {
        alignItems: "center",
        marginLeft: 8
    },

    assignActionText: {
        color: "#1976D2",
        fontSize: 12,
        fontWeight: "700"
    },

    arrow: {
        fontSize: 30,
        color: "#9AA4B2",
        marginLeft: 8
    },

    modalBackdrop: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: "rgba(15, 23, 42, 0.48)"
    },

    assignmentModal: {
        width: "100%",
        maxWidth: 520,
        maxHeight: "82%",
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 18
    },

    addSubjectModal: {
        width: "100%",
        maxWidth: 520,
        maxHeight: "88%",
        padding: 20,
        backgroundColor: "#FFFFFF",
        borderRadius: 18
    },

    addFormFields: {
        flexGrow: 0
    },

    inputLabel: {
        marginTop: 12,
        marginBottom: 6,
        color: "#344054",
        fontSize: 13,
        fontWeight: "600"
    },

    addSubjectInput: {
        minHeight: 44,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: "#D7E0EA",
        borderRadius: 10,
        color: "#263238",
        fontSize: 14
    },

    descriptionInput: {
        minHeight: 82
    },

    formActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 18
    },

    cancelButton: {
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#EDF2F7"
    },

    cancelButtonText: {
        color: "#526273",
        fontSize: 14,
        fontWeight: "600"
    },

    saveSubjectButton: {
        marginLeft: 10,
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#1976D2"
    },

    saveSubjectButtonDisabled: {
        opacity: 0.6
    },

    saveSubjectButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700"
    },

    modalTitle: {
        color: "#1E293B",
        fontSize: 20,
        fontWeight: "700"
    },

    modalSubjectName: {
        marginTop: 8,
        color: "#1976D2",
        fontSize: 16,
        fontWeight: "700"
    },

    modalDescription: {
        marginTop: 6,
        marginBottom: 12,
        color: "#64748B",
        fontSize: 13,
        lineHeight: 19
    },

    classList: {
        flexGrow: 0
    },

    classRow: {
        minHeight: 62,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: "#E8EDF3"
    },

    classInfo: {
        flex: 1,
        paddingRight: 12
    },

    className: {
        color: "#263238",
        fontSize: 14,
        fontWeight: "600"
    },

    classMajor: {
        marginTop: 3,
        color: "#718096",
        fontSize: 12
    },

    assignmentStatus: {
        color: "#1976D2",
        fontSize: 13,
        fontWeight: "700"
    },

    assignmentStatusActive: {
        color: "#16803C"
    },

    noClassesText: {
        paddingVertical: 20,
        color: "#718096",
        fontSize: 14,
        lineHeight: 20,
        textAlign: "center"
    },

    closeModalButton: {
        marginTop: 14,
        paddingVertical: 12,
        alignItems: "center",
        borderRadius: 10,
        backgroundColor: "#EAF3FC"
    },

    closeModalText: {
        color: "#1976D2",
        fontSize: 14,
        fontWeight: "700"
    },

    emptyCard: {
        marginHorizontal: 16,
        padding: 35,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        alignItems: "center"
    },

    emptyIcon: {
        fontSize: 42
    },

    emptyTitle: {
        fontSize: 17,
        fontWeight: "700",
        marginTop: 10,
        color: "#263238"
    },

    emptyText: {
        fontSize: 13,
        color: "#718096",
        marginTop: 5
    }

});

