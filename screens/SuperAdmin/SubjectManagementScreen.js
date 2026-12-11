import React, {
    useCallback,
    useMemo,
    useState
} from "react";

import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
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
    addSubject,
    deleteSubject,
    getSubjects,
    updateSubject
} from "../../services/subjectService";
import {
    getFaculties
} from "../../services/facultyService";


export default function SubjectManagementScreen() {
    const [subjects, setSubjects] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [search, setSearch] = useState("");
    const [facultyFilter, setFacultyFilter] = useState(null);
    const [majorFilter, setMajorFilter] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [subjectToDelete, setSubjectToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [editingSubject, setEditingSubject] = useState(null);
    const [formFacultyId, setFormFacultyId] = useState(null);
    const [formMajorId, setFormMajorId] = useState(null);
    const [subjectCode, setSubjectCode] = useState("");
    const [subjectName, setSubjectName] = useState("");
    const [description, setDescription] = useState("");
    const [expandedPicker, setExpandedPicker] = useState(null);

    const loadData = useCallback(async (isMounted) => {
        try {
            const [subjectData, facultyData] = await Promise.all([
                getSubjects(),
                getFaculties()
            ]);

            if (isMounted()) {
                setSubjects(Array.isArray(subjectData) ? subjectData : []);
                setFaculties(Array.isArray(facultyData) ? facultyData : []);
            }
        } catch (error) {
            console.error("LOAD SUBJECT MANAGEMENT ERROR:", error);
            if (isMounted()) {
                Alert.alert("Lỗi", "Không thể tải danh sách môn học.");
            }
        } finally {
            if (isMounted()) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            let active = true;
            setLoading(true);
            loadData(() => active);

            return () => {
                active = false;
            };
        }, [loadData])
    );

    const selectedFormFaculty = faculties.find(
        faculty => String(faculty.id) === String(formFacultyId)
    );
    const formMajors = Array.isArray(selectedFormFaculty?.majors)
        ? selectedFormFaculty.majors
        : [];
    const selectedFormMajor = formMajors.find(
        major => String(major.id) === String(formMajorId)
    );

    const visibleSubjects = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return subjects.filter(subject => {
            if (
                facultyFilter &&
                String(subject.facultyId) !== String(facultyFilter.id)
            ) {
                return false;
            }

            if (
                majorFilter &&
                String(subject.majorId) !== String(majorFilter.id)
            ) {
                return false;
            }

            if (!keyword) {
                return true;
            }

            const faculty = faculties.find(
                item => String(item.id) === String(subject.facultyId)
            );
            const major = (faculty?.majors || []).find(
                item => String(item.id) === String(subject.majorId)
            );
            const searchableText = [
                subject.subjectName,
                subject.subjectCode,
                subject.description,
                faculty?.name,
                major?.name
            ].join(" ").toLowerCase();

            return searchableText.includes(keyword);
        }).sort((a, b) => {
            const codeA = String(a.subjectCode || "").trim();
            const codeB = String(b.subjectCode || "").trim();

            if (!codeA || !codeB) {
                if (!codeA && codeB) return 1;
                if (codeA && !codeB) return -1;
            }

            return codeA.localeCompare(codeB, "vi", {
                numeric: true,
                sensitivity: "base"
            }) || String(a.subjectName || "").localeCompare(
                String(b.subjectName || ""),
                "vi"
            );
        });
    }, [subjects, faculties, facultyFilter, majorFilter, search]);

    const resetForm = () => {
        setEditingSubject(null);
        setFormFacultyId(null);
        setFormMajorId(null);
        setSubjectCode("");
        setSubjectName("");
        setDescription("");
        setExpandedPicker(null);
    };

    const openAddForm = () => {
        resetForm();
        setFormFacultyId(facultyFilter?.id || null);
        setFormMajorId(majorFilter?.id || null);
        setModalVisible(true);
    };

    const openEditForm = subject => {
        setEditingSubject(subject);
        setFormFacultyId(subject.facultyId);
        setFormMajorId(subject.majorId);
        setSubjectCode(subject.subjectCode || "");
        setSubjectName(subject.subjectName || "");
        setDescription(subject.description || "");
        setExpandedPicker(null);
        setModalVisible(true);
    };

    const closeForm = () => {
        if (saving) {
            return;
        }
        setModalVisible(false);
        resetForm();
    };

    const handleSave = async () => {
        if (!formFacultyId) {
            Alert.alert("Thiếu thông tin", "Vui lòng chọn khoa.");
            return;
        }

        if (!formMajorId) {
            Alert.alert("Thiếu thông tin", "Vui lòng chọn ngành.");
            return;
        }

        const payload = {
            facultyId: formFacultyId,
            majorId: formMajorId,
            subjectCode,
            subjectName,
            description
        };

        try {
            setSaving(true);
            const result = editingSubject
                ? await updateSubject(editingSubject.id, payload)
                : await addSubject(payload);

            if (!result?.success) {
                Alert.alert("Không thể lưu", result?.message || "Vui lòng thử lại.");
                return;
            }

            setModalVisible(false);
            resetForm();
            await loadData(() => true);
            Alert.alert("Thành công", result.message);
        } catch (error) {
            console.error("SAVE SUBJECT ERROR:", error);
            Alert.alert("Lỗi", error?.message || "Không thể lưu môn học.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = subject => {
        setDeleteError("");
        setSubjectToDelete(subject);
    };

    const confirmDelete = async () => {
        if (!subjectToDelete || deleting) {
            return;
        }

        try {
            setDeleting(true);
            setDeleteError("");
            const result = await deleteSubject(subjectToDelete.id);

            if (!result?.success) {
                setDeleteError(result?.message || "Không thể xóa môn học.");
                return;
            }

            await loadData(() => true);
            setSubjectToDelete(null);
        } catch (error) {
            console.error("DELETE SUBJECT ERROR:", error);
            setDeleteError(error?.message || "Không thể xóa môn học.");
        } finally {
            setDeleting(false);
        }
    };

    const getFacultyName = facultyId =>
        faculties.find(
            faculty => String(faculty.id) === String(facultyId)
        )?.name || "Chưa gắn khoa";

    const getMajorName = subject => {
        const faculty = faculties.find(
            item => String(item.id) === String(subject.facultyId)
        );
        return (faculty?.majors || []).find(
            major => String(major.id) === String(subject.majorId)
        )?.name || "Chưa gắn ngành";
    };

    const renderSubject = ({ item }) => (
        <View style={styles.subjectCard}>
            <View style={styles.subjectHeader}>
                <View style={styles.codeBadge}>
                    <Text style={styles.codeText}>
                        {item.subjectCode || "—"}
                    </Text>
                </View>
                <View style={styles.subjectInfo}>
                    <Text style={styles.subjectName}>
                        {item.subjectName || "Chưa đặt tên"}
                    </Text>
                    <Text style={styles.subjectMeta}>
                        {getFacultyName(item.facultyId)} · {getMajorName(item)}
                    </Text>
                </View>
                <View
                    style={[
                        styles.statusBadge,
                        item.status === "inactive" && styles.inactiveBadge
                    ]}
                >
                    <Text
                        style={[
                            styles.statusText,
                            item.status === "inactive" && styles.inactiveText
                        ]}
                    >
                        {item.status === "inactive" ? "Ngừng" : "Hoạt động"}
                    </Text>
                </View>
            </View>

            {item.description ? (
                <Text style={styles.description}>{item.description}</Text>
            ) : null}

            <View style={styles.cardActions}>
                <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => openEditForm(item)}
                    style={styles.editButton}
                >
                    <Ionicons name="create-outline" size={17} color="#155EAA" />
                    <Text style={styles.editText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => handleDelete(item)}
                    style={styles.deleteButton}
                >
                    <Ionicons name="trash-outline" size={17} color="#C2413B" />
                    <Text style={styles.deleteText}>Xóa</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderPickerOptions = (type, options, selectedId, onSelect) => (
        <View style={styles.pickerOptions}>
            {options.length ? options.map(option => {
                const id = option.id;
                const label = option.name || option.facultyName || "—";
                const selected = String(selectedId) === String(id);

                return (
                    <TouchableOpacity
                        key={String(id)}
                        accessibilityRole="button"
                        onPress={() => {
                            onSelect(id);
                            setExpandedPicker(null);
                        }}
                        style={[
                            styles.pickerOption,
                            selected && styles.pickerOptionSelected
                        ]}
                    >
                        <Text
                            style={[
                                styles.pickerOptionText,
                                selected && styles.pickerOptionTextSelected
                            ]}
                        >
                            {label}
                        </Text>
                        {selected ? (
                            <Ionicons name="checkmark" size={18} color="#155EAA" />
                        ) : null}
                    </TouchableOpacity>
                );
            }) : (
                <Text style={styles.noOptionsText}>
                    {type === "major"
                        ? "Khoa này chưa có ngành. Hãy thêm ngành trong Quản lý khoa & ngành."
                        : "Chưa có khoa trong danh sách."}
                </Text>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Text style={styles.headerTitle}>Quản lý môn học</Text>
                    <Text style={styles.headerSubtitle}>
                        Thêm và gắn môn học với khoa, ngành trong hệ thống
                    </Text>
                </View>
            </View>

            <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={19} color="#7B8798" />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Tìm mã, tên môn, khoa hoặc ngành..."
                    placeholderTextColor="#8A95A5"
                    style={styles.searchInput}
                />
            </View>

            <View style={styles.summary}>
                <Text style={styles.summaryText}>
                    {visibleSubjects.length} / {subjects.length} môn học
                </Text>
                <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => {
                        setRefreshing(true);
                        loadData(() => true);
                    }}
                    style={styles.refreshButton}
                >
                    <Ionicons name="refresh-outline" size={17} color="#155EAA" />
                    <Text style={styles.refreshText}>Làm mới</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Khoa</Text>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.facultyFilters}
            >
                <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => {
                        setFacultyFilter(null);
                        setMajorFilter(null);
                    }}
                    style={[
                        styles.filterChip,
                        !facultyFilter && styles.filterChipActive
                    ]}
                >
                    <Text
                        style={[
                            styles.filterText,
                            !facultyFilter && styles.filterTextActive
                        ]}
                    >
                        Tất cả khoa
                    </Text>
                </TouchableOpacity>
                {faculties.map(faculty => {
                    const selected =
                        String(facultyFilter?.id) === String(faculty.id);

                    return (
                        <TouchableOpacity
                            key={String(faculty.id)}
                            accessibilityRole="button"
                            onPress={() => {
                                setFacultyFilter(faculty);
                                setMajorFilter(null);
                            }}
                            style={[
                                styles.filterChip,
                                selected && styles.filterChipActive
                            ]}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    selected && styles.filterTextActive
                                ]}
                            >
                                {faculty.name || faculty.facultyName}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Ngành</Text>
                {facultyFilter ? (
                    <Text style={styles.sectionHint}>
                        {facultyFilter.name || facultyFilter.facultyName}
                    </Text>
                ) : null}
            </View>

            {facultyFilter ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.facultyFilters}
                >
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={() => setMajorFilter(null)}
                        style={[
                            styles.filterChip,
                            !majorFilter && styles.filterChipActive
                        ]}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                !majorFilter && styles.filterTextActive
                            ]}
                        >
                            Tất cả ngành
                        </Text>
                    </TouchableOpacity>
                    {(facultyFilter.majors || []).map(major => {
                        const selected =
                            String(majorFilter?.id) === String(major.id);

                        return (
                            <TouchableOpacity
                                key={String(major.id)}
                                accessibilityRole="button"
                                onPress={() => setMajorFilter(major)}
                                style={[
                                    styles.filterChip,
                                    selected && styles.filterChipActive
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.filterText,
                                        selected && styles.filterTextActive
                                    ]}
                                >
                                    {major.name || major.majorName}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                    {!(facultyFilter.majors || []).length ? (
                        <Text style={styles.noMajorsText}>
                            Khoa này chưa có ngành. Thêm ngành tại mục Quản lý khoa & ngành.
                        </Text>
                    ) : null}
                </ScrollView>
            ) : (
                <Text style={styles.noMajorsText}>
                    Chọn khoa để xem danh sách ngành.
                </Text>
            )}

            <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Môn học</Text>
                <View style={styles.subjectSectionActions}>
                    <Text style={styles.sectionHint}>
                        {majorFilter?.name || facultyFilter?.name || "Tất cả khoa"}
                    </Text>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={openAddForm}
                        style={styles.inlineAddButton}
                    >
                        <Ionicons name="add" size={17} color="#FFFFFF" />
                        <Text style={styles.inlineAddText}>Thêm môn</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={visibleSubjects}
                keyExtractor={item => String(item.id)}
                renderItem={renderSubject}
                contentContainerStyle={styles.list}
                refreshing={refreshing || loading}
                onRefresh={() => {
                    setRefreshing(true);
                    loadData(() => true);
                }}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Ionicons
                            name="book-outline"
                            size={34}
                            color="#9AA8BA"
                        />
                        <Text style={styles.emptyTitle}>
                            {loading
                                ? "Đang tải môn học..."
                                : majorFilter
                                  ? "Ngành này chưa có môn học"
                                  : facultyFilter
                                    ? "Khoa này chưa có môn học"
                                    : "Chưa có môn học"}
                        </Text>
                        <Text style={styles.emptyText}>
                            {loading
                                ? "Vui lòng chờ trong giây lát."
                                : majorFilter
                                  ? `Thêm môn học cho ngành ${majorFilter.name || majorFilter.majorName} hoặc chọn ngành khác.`
                                  : facultyFilter
                                    ? "Thêm môn học cho khoa này hoặc chọn khoa khác."
                                    : "Chọn khoa và ngành để xem môn học, hoặc thêm môn mới."}
                        </Text>
                    </View>
                }
            />

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent
                onRequestClose={closeForm}
            >
                <KeyboardAvoidingView
                    style={styles.modalBackground}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <View style={styles.modalCard}>
                        <ScrollView
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>
                                    {editingSubject ? "Sửa môn học" : "Thêm môn học"}
                                </Text>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityLabel="Đóng"
                                    onPress={closeForm}
                                    style={styles.closeButton}
                                >
                                    <Ionicons name="close" size={22} color="#64748B" />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.label}>Khoa *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => setExpandedPicker(
                                    expandedPicker === "faculty" ? null : "faculty"
                                )}
                                style={styles.selectButton}
                            >
                                <Text
                                    style={[
                                        styles.selectText,
                                        !selectedFormFaculty && styles.placeholderText
                                    ]}
                                >
                                    {selectedFormFaculty?.name || "Chọn khoa"}
                                </Text>
                                <Ionicons
                                    name={expandedPicker === "faculty"
                                        ? "chevron-up"
                                        : "chevron-down"}
                                    size={18}
                                    color="#64748B"
                                />
                            </TouchableOpacity>
                            {expandedPicker === "faculty"
                                ? renderPickerOptions(
                                    "faculty",
                                    faculties,
                                    formFacultyId,
                                    id => {
                                        setFormFacultyId(id);
                                        setFormMajorId(null);
                                    }
                                )
                                : null}

                            <Text style={styles.label}>Ngành *</Text>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={!selectedFormFaculty}
                                onPress={() => setExpandedPicker(
                                    expandedPicker === "major" ? null : "major"
                                )}
                                style={[
                                    styles.selectButton,
                                    !selectedFormFaculty && styles.disabledSelect
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.selectText,
                                        !selectedFormMajor && styles.placeholderText
                                    ]}
                                >
                                    {selectedFormMajor?.name || "Chọn ngành"}
                                </Text>
                                <Ionicons
                                    name={expandedPicker === "major"
                                        ? "chevron-up"
                                        : "chevron-down"}
                                    size={18}
                                    color="#64748B"
                                />
                            </TouchableOpacity>
                            {expandedPicker === "major"
                                ? renderPickerOptions(
                                    "major",
                                    formMajors,
                                    formMajorId,
                                    setFormMajorId
                                )
                                : null}

                            <Text style={styles.label}>Mã môn học *</Text>
                            <TextInput
                                value={subjectCode}
                                onChangeText={setSubjectCode}
                                placeholder="Ví dụ: LTJAVA"
                                placeholderTextColor="#8A95A5"
                                autoCapitalize="characters"
                                style={styles.input}
                            />

                            <Text style={styles.label}>Tên môn học *</Text>
                            <TextInput
                                value={subjectName}
                                onChangeText={setSubjectName}
                                placeholder="Nhập tên môn học"
                                placeholderTextColor="#8A95A5"
                                style={styles.input}
                            />

                            <Text style={styles.label}>Mô tả</Text>
                            <TextInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Thông tin thêm về môn học (không bắt buộc)"
                                placeholderTextColor="#8A95A5"
                                multiline
                                textAlignVertical="top"
                                style={[styles.input, styles.descriptionInput]}
                            />

                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={saving}
                                    onPress={closeForm}
                                    style={styles.cancelButton}
                                >
                                    <Text style={styles.cancelText}>Hủy</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    disabled={saving}
                                    onPress={handleSave}
                                    style={[
                                        styles.saveButton,
                                        saving && styles.disabledButton
                                    ]}
                                >
                                    <Text style={styles.saveText}>
                                        {saving ? "Đang lưu..." : "Lưu môn học"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <Modal
                visible={Boolean(subjectToDelete)}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    if (!deleting) {
                        setSubjectToDelete(null);
                    }
                }}
            >
                <View style={styles.confirmOverlay}>
                    <View style={styles.confirmCard}>
                        <Text style={styles.confirmTitle}>Xóa môn học?</Text>
                        <Text style={styles.confirmMessage}>
                            Bạn có chắc muốn xóa “{subjectToDelete?.subjectName}” không?
                        </Text>
                        {deleteError ? (
                            <Text style={styles.confirmError}>{deleteError}</Text>
                        ) : null}
                        <View style={styles.confirmActions}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={deleting}
                                onPress={() => setSubjectToDelete(null)}
                                style={styles.cancelButton}
                            >
                                <Text style={styles.cancelText}>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                accessibilityRole="button"
                                disabled={deleting}
                                onPress={confirmDelete}
                                style={[
                                    styles.confirmDeleteButton,
                                    deleting && styles.disabledButton
                                ]}
                            >
                                <Text style={styles.confirmDeleteText}>
                                    {deleting ? "Đang xóa..." : "Xóa môn học"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        paddingVertical: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E8EDF5"
    },
    headerText: {
        flex: 1,
        paddingRight: 10
    },
    headerTitle: {
        color: "#15243B",
        fontSize: 21,
        fontWeight: "800"
    },
    headerSubtitle: {
        marginTop: 4,
        color: "#748197",
        fontSize: 12
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 9,
        marginHorizontal: 16,
        marginTop: 15,
        paddingHorizontal: 13,
        height: 46,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        backgroundColor: "#FFFFFF"
    },
    searchInput: {
        flex: 1,
        color: "#223047",
        fontSize: 14
    },
    summary: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: 18,
        marginTop: 14,
        marginBottom: 8
    },
    summaryText: {
        color: "#57677D",
        fontSize: 13,
        fontWeight: "700"
    },
    refreshButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        padding: 5
    },
    refreshText: {
        color: "#155EAA",
        fontSize: 12,
        fontWeight: "600"
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        marginTop: 8,
        marginBottom: 2
    },
    sectionTitle: {
        color: "#283A53",
        fontSize: 14,
        fontWeight: "800"
    },
    sectionHint: {
        flex: 1,
        marginLeft: 10,
        color: "#7A879B",
        fontSize: 11,
        textAlign: "right"
    },
    subjectSectionActions: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8
    },
    inlineAddButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        paddingHorizontal: 9,
        paddingVertical: 7,
        borderRadius: 9,
        backgroundColor: "#155EAA"
    },
    inlineAddText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "700"
    },
    noMajorsText: {
        paddingHorizontal: 18,
        paddingVertical: 8,
        color: "#77859A",
        fontSize: 12
    },
    facultyFilters: {
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 5
    },
    filterChip: {
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        backgroundColor: "#FFFFFF"
    },
    filterChipActive: {
        borderColor: "#155EAA",
        backgroundColor: "#EAF3FF"
    },
    filterText: {
        color: "#5E6D82",
        fontSize: 12,
        fontWeight: "600"
    },
    filterTextActive: {
        color: "#155EAA"
    },
    list: {
        padding: 16,
        paddingBottom: 32,
        flexGrow: 1
    },
    subjectCard: {
        marginBottom: 11,
        padding: 15,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#E8EDF5",
        backgroundColor: "#FFFFFF",
        elevation: 1
    },
    subjectHeader: {
        flexDirection: "row",
        alignItems: "center"
    },
    codeBadge: {
        minWidth: 58,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        borderRadius: 11,
        backgroundColor: "#EAF3FF"
    },
    codeText: {
        color: "#155EAA",
        fontSize: 11,
        fontWeight: "800"
    },
    subjectInfo: {
        flex: 1,
        marginLeft: 11
    },
    subjectName: {
        color: "#1C2C43",
        fontSize: 15,
        fontWeight: "700"
    },
    subjectMeta: {
        marginTop: 4,
        color: "#76849A",
        fontSize: 11
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 12,
        backgroundColor: "#E8F8EF"
    },
    inactiveBadge: {
        backgroundColor: "#F1F3F6"
    },
    statusText: {
        color: "#17834F",
        fontSize: 10,
        fontWeight: "700"
    },
    inactiveText: {
        color: "#687588"
    },
    description: {
        marginTop: 10,
        color: "#637188",
        fontSize: 12,
        lineHeight: 18
    },
    cardActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 9,
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#EEF1F5"
    },
    editButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 9,
        backgroundColor: "#EEF5FF"
    },
    editText: {
        color: "#155EAA",
        fontSize: 12,
        fontWeight: "700"
    },
    deleteButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 9,
        backgroundColor: "#FFF0EF"
    },
    deleteText: {
        color: "#C2413B",
        fontSize: 12,
        fontWeight: "700"
    },
    empty: {
        alignItems: "center",
        padding: 32,
        marginTop: 20,
        borderRadius: 16,
        backgroundColor: "#FFFFFF"
    },
    emptyTitle: {
        marginTop: 10,
        color: "#26364D",
        fontSize: 15,
        fontWeight: "700"
    },
    emptyText: {
        marginTop: 6,
        color: "#7A879B",
        fontSize: 12,
        textAlign: "center",
        lineHeight: 18
    },
    modalBackground: {
        flex: 1,
        justifyContent: "center",
        padding: 18,
        backgroundColor: "rgba(12, 27, 47, 0.48)"
    },
    modalCard: {
        maxHeight: "92%",
        padding: 19,
        borderRadius: 19,
        backgroundColor: "#FFFFFF"
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
    },
    modalTitle: {
        color: "#172A43",
        fontSize: 20,
        fontWeight: "800"
    },
    closeButton: {
        padding: 4
    },
    label: {
        marginTop: 9,
        marginBottom: 6,
        color: "#34445C",
        fontSize: 13,
        fontWeight: "700"
    },
    selectButton: {
        minHeight: 45,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        borderRadius: 10,
        backgroundColor: "#FFFFFF"
    },
    disabledSelect: {
        backgroundColor: "#F3F5F8"
    },
    selectText: {
        color: "#26364D",
        fontSize: 14
    },
    placeholderText: {
        color: "#8793A4"
    },
    pickerOptions: {
        maxHeight: 150,
        marginTop: 5,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        borderRadius: 10,
        backgroundColor: "#FFFFFF"
    },
    pickerOption: {
        minHeight: 40,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 11,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F2F5"
    },
    pickerOptionSelected: {
        backgroundColor: "#EEF5FF"
    },
    pickerOptionText: {
        color: "#43536A",
        fontSize: 13
    },
    pickerOptionTextSelected: {
        color: "#155EAA",
        fontWeight: "700"
    },
    noOptionsText: {
        padding: 12,
        color: "#78869A",
        fontSize: 12,
        lineHeight: 17
    },
    input: {
        minHeight: 45,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: "#DCE4EF",
        borderRadius: 10,
        color: "#26364D",
        fontSize: 14
    },
    descriptionInput: {
        minHeight: 76,
        paddingTop: 11
    },
    modalActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 18,
        marginBottom: 3
    },
    cancelButton: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 82,
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#EEF1F5"
    },
    cancelText: {
        color: "#526176",
        fontSize: 13,
        fontWeight: "700"
    },
    saveButton: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 128,
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#155EAA"
    },
    disabledButton: {
        opacity: 0.65
    },
    saveText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700"
    },
    confirmOverlay: {
        flex: 1,
        justifyContent: "center",
        padding: 22,
        backgroundColor: "rgba(12, 27, 47, 0.48)"
    },
    confirmCard: {
        padding: 20,
        borderRadius: 18,
        backgroundColor: "#FFFFFF"
    },
    confirmTitle: {
        color: "#172A43",
        fontSize: 19,
        fontWeight: "800"
    },
    confirmMessage: {
        marginTop: 9,
        color: "#58677D",
        fontSize: 14,
        lineHeight: 21
    },
    confirmError: {
        marginTop: 10,
        color: "#B42318",
        fontSize: 13,
        lineHeight: 18
    },
    confirmActions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 20
    },
    confirmDeleteButton: {
        alignItems: "center",
        justifyContent: "center",
        minWidth: 120,
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10,
        backgroundColor: "#C2413B"
    },
    confirmDeleteText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700"
    }
});
