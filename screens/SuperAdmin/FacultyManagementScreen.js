import React, { useEffect, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from "react-native";

import {
    getFaculties,
    addFaculty,
    addMajor,
    updateFaculty,
    updateMajor,
    deleteFaculty,
    deleteMajor
} from "../../services/facultyService";


export default function FacultyManagementScreen() {

    // =========================================================
    // STATE
    // =========================================================

    const [faculties, setFaculties] = useState([]);
    const [expandedFacultyIds, setExpandedFacultyIds] = useState([]);

    // Form khoa
    const [facultyName, setFacultyName] = useState("");
    const [editingFacultyId, setEditingFacultyId] = useState(null);

    // Form ngành
    const [majorName, setMajorName] = useState("");
    const [selectedFacultyId, setSelectedFacultyId] = useState(null);
    const [editingMajor, setEditingMajor] = useState(null);

    const [loading, setLoading] = useState(true);


    // =========================================================
    // LOAD KHOA
    // =========================================================

    useEffect(() => {
        loadFaculties();
    }, []);


    const loadFaculties = async () => {
        try {
            setLoading(true);

            const data = await getFaculties();

            setFaculties(
                Array.isArray(data) ? data : []
            );

        } catch (error) {

            console.log(
                "LOAD FACULTIES ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                "Không thể tải danh sách khoa."
            );

        } finally {

            setLoading(false);

        }
    };


    // =========================================================
    // THÊM KHOA
    // =========================================================

    const handleAddFaculty = async () => {

        const name = facultyName.trim();

        if (!name) {
            Alert.alert(
                "Thông báo",
                "Vui lòng nhập tên khoa."
            );
            return;
        }

        try {

            // Kiểm tra trùng
            const exists = faculties.some(
                (faculty) =>
                    String(faculty.name || "")
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );

            if (exists) {
                Alert.alert(
                    "Thông báo",
                    "Khoa này đã tồn tại."
                );
                return;
            }

            await addFaculty(name);

            setFacultyName("");

            await loadFaculties();

            Alert.alert(
                "Thành công",
                `Đã thêm khoa "${name}".`
            );

        } catch (error) {

            console.log(
                "ADD FACULTY ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                error?.message ||
                "Không thể thêm khoa."
            );
        }
    };


    // =========================================================
    // BẮT ĐẦU SỬA KHOA
    // =========================================================

    const handleStartEditFaculty = (faculty) => {

        // Lưu ID khoa đang sửa
        setEditingFacultyId(faculty.id);

        // Đưa tên hiện tại vào ô nhập
        setFacultyName(faculty.name);

        // Nếu đang sửa ngành thì hủy
        setEditingMajor(null);
        setMajorName("");
        setSelectedFacultyId(null);
    };


    // =========================================================
    // LƯU SỬA KHOA
    // =========================================================

    const handleUpdateFaculty = async () => {

        if (!editingFacultyId) {
            Alert.alert(
                "Lỗi",
                "Không xác định được khoa cần sửa."
            );
            return;
        }

        const name = facultyName.trim();

        if (!name) {
            Alert.alert(
                "Thông báo",
                "Vui lòng nhập tên khoa."
            );
            return;
        }

        try {

            // Kiểm tra trùng tên
            const exists = faculties.some(
                (faculty) =>
                    String(faculty.id) !==
                    String(editingFacultyId) &&
                    String(faculty.name || "")
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );

            if (exists) {
                Alert.alert(
                    "Thông báo",
                    "Tên khoa này đã tồn tại."
                );
                return;
            }

            // Gọi service cập nhật
            const result = await updateFaculty(
                editingFacultyId,
                name
            );

            if (!result) {
                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy khoa cần sửa."
                );
                return;
            }

            // Thoát chế độ sửa
            setEditingFacultyId(null);

            setFacultyName("");

            // Load lại dữ liệu
            await loadFaculties();

            Alert.alert(
                "Thành công",
                `Đã cập nhật khoa thành "${name}".`
            );

        } catch (error) {

            console.log(
                "UPDATE FACULTY ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                error?.message ||
                "Không thể cập nhật khoa."
            );
        }
    };


    // =========================================================
    // XÓA KHOA
    // =========================================================

    const handleDeleteFaculty = (faculty) => {

        Alert.alert(
            "Xóa khoa",

            `Bạn có chắc muốn xóa khoa "${faculty.name}"?\n\nCác ngành thuộc khoa này cũng sẽ bị xóa.`,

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

                            const result =
                                await deleteFaculty(
                                    faculty.id
                                );

                            if (!result) {
                                Alert.alert(
                                    "Lỗi",
                                    "Không tìm thấy khoa."
                                );
                                return;
                            }

                            // Nếu đang sửa khoa này
                            if (
                                String(editingFacultyId) ===
                                String(faculty.id)
                            ) {
                                setEditingFacultyId(null);
                                setFacultyName("");
                            }

                            // Nếu đang chọn khoa này
                            if (
                                String(selectedFacultyId) ===
                                String(faculty.id)
                            ) {
                                setSelectedFacultyId(null);
                                setMajorName("");
                            }

                            await loadFaculties();

                            Alert.alert(
                                "Thành công",
                                "Đã xóa khoa."
                            );

                        } catch (error) {

                            console.log(
                                "DELETE FACULTY ERROR:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                error?.message ||
                                "Không thể xóa khoa."
                            );
                        }
                    }
                }
            ]
        );
    };


    // =========================================================
    // CHỌN KHOA ĐỂ THÊM NGÀNH
    // =========================================================

    const handleSelectFaculty = (facultyId) => {

        // Nếu đang sửa khoa thì không mở form ngành
        if (editingFacultyId) {
            return;
        }

        const expandedId = String(facultyId);
        setExpandedFacultyIds((current) =>
            current.includes(expandedId)
                ? current
                : [...current, expandedId]
        );

        // Nếu đang sửa ngành của khoa này
        if (
            editingMajor &&
            String(editingMajor.facultyId) ===
            String(facultyId)
        ) {
            return;
        }

        if (
            String(selectedFacultyId) ===
            String(facultyId)
        ) {

            setSelectedFacultyId(null);
            setMajorName("");

        } else {

            setSelectedFacultyId(facultyId);
            setMajorName("");

        }
    };


    // =========================================================
    // THÊM NGÀNH
    // =========================================================

    const handleAddMajor = async (facultyId) => {

        const name = majorName.trim();

        if (!name) {
            Alert.alert(
                "Thông báo",
                "Vui lòng nhập tên ngành."
            );
            return;
        }

        const faculty = faculties.find(
            (item) =>
                String(item.id) ===
                String(facultyId)
        );

        if (!faculty) {
            Alert.alert(
                "Lỗi",
                "Không tìm thấy khoa."
            );
            return;
        }

        try {

            const exists = (
                faculty.majors || []
            ).some(
                (major) =>
                    String(major.name || "")
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );

            if (exists) {
                Alert.alert(
                    "Thông báo",
                    "Ngành này đã tồn tại trong khoa."
                );
                return;
            }

            await addMajor(
                facultyId,
                name
            );

            setMajorName("");
            setSelectedFacultyId(null);

            await loadFaculties();

            Alert.alert(
                "Thành công",
                `Đã thêm ngành "${name}".`
            );

        } catch (error) {

            console.log(
                "ADD MAJOR ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                error?.message ||
                "Không thể thêm ngành."
            );
        }
    };


    // =========================================================
    // BẮT ĐẦU SỬA NGÀNH
    // =========================================================

    const handleStartEditMajor = (
        facultyId,
        major
    ) => {

        // Hủy sửa khoa nếu đang sửa
        setEditingFacultyId(null);
        setFacultyName("");

        setEditingMajor({
            facultyId: facultyId,
            majorId: major.id
        });

        setMajorName(major.name);

        // Mở đúng khoa
        setSelectedFacultyId(facultyId);
        const expandedId = String(facultyId);
        setExpandedFacultyIds((current) =>
            current.includes(expandedId)
                ? current
                : [...current, expandedId]
        );
    };


    // =========================================================
    // LƯU SỬA NGÀNH
    // =========================================================

    const handleUpdateMajor = async () => {

        if (!editingMajor) {
            Alert.alert(
                "Lỗi",
                "Không xác định được ngành cần sửa."
            );
            return;
        }

        const name = majorName.trim();

        if (!name) {
            Alert.alert(
                "Thông báo",
                "Vui lòng nhập tên ngành."
            );
            return;
        }

        try {

            const faculty = faculties.find(
                (item) =>
                    String(item.id) ===
                    String(editingMajor.facultyId)
            );

            if (!faculty) {
                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy khoa."
                );
                return;
            }

            const exists = (
                faculty.majors || []
            ).some(
                (major) =>
                    String(major.id) !==
                    String(editingMajor.majorId) &&
                    String(major.name || "")
                        .trim()
                        .toLowerCase() ===
                    name.toLowerCase()
            );

            if (exists) {
                Alert.alert(
                    "Thông báo",
                    "Ngành này đã tồn tại trong khoa."
                );
                return;
            }

            const result = await updateMajor(
                editingMajor.facultyId,
                editingMajor.majorId,
                name
            );

            if (!result) {
                Alert.alert(
                    "Lỗi",
                    "Không tìm thấy ngành cần sửa."
                );
                return;
            }

            setEditingMajor(null);
            setMajorName("");
            setSelectedFacultyId(null);

            await loadFaculties();

            Alert.alert(
                "Thành công",
                `Đã cập nhật ngành thành "${name}".`
            );

        } catch (error) {

            console.log(
                "UPDATE MAJOR ERROR:",
                error
            );

            Alert.alert(
                "Lỗi",
                error?.message ||
                "Không thể cập nhật ngành."
            );
        }
    };


    // =========================================================
    // XÓA NGÀNH
    // =========================================================

    const handleDeleteMajor = (
        facultyId,
        major
    ) => {

        Alert.alert(
            "Xóa ngành",

            `Bạn có chắc muốn xóa ngành "${major.name}"?`,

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

                            const result =
                                await deleteMajor(
                                    facultyId,
                                    major.id
                                );

                            if (!result) {
                                Alert.alert(
                                    "Lỗi",
                                    "Không tìm thấy ngành."
                                );
                                return;
                            }

                            if (
                                editingMajor &&
                                String(
                                    editingMajor.majorId
                                ) ===
                                String(major.id)
                            ) {
                                setEditingMajor(null);
                                setMajorName("");
                                setSelectedFacultyId(null);
                            }

                            await loadFaculties();

                            Alert.alert(
                                "Thành công",
                                "Đã xóa ngành."
                            );

                        } catch (error) {

                            console.log(
                                "DELETE MAJOR ERROR:",
                                error
                            );

                            Alert.alert(
                                "Lỗi",
                                error?.message ||
                                "Không thể xóa ngành."
                            );
                        }
                    }
                }
            ]
        );
    };


    // =========================================================
    // HỦY CHỈNH SỬA
    // =========================================================

    const handleCancelEdit = () => {

        setEditingFacultyId(null);

        setEditingMajor(null);

        setFacultyName("");

        setMajorName("");

        setSelectedFacultyId(null);
    };


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (
            <View style={styles.loadingContainer}>

                <Text style={styles.loadingText}>
                    Đang tải dữ liệu...
                </Text>

            </View>
        );
    }


    // =========================================================
    // UI
    // =========================================================

    return (

        <KeyboardAvoidingView
            style={styles.container}
            behavior={
                Platform.OS === "ios"
                    ? "padding"
                    : undefined
            }
        >

            <ScrollView
                contentContainerStyle={
                    styles.scrollContent
                }
                keyboardShouldPersistTaps="handled"
            >

                {/* ================================================= */}
                {/* FORM KHOA */}
                {/* ================================================= */}

                <View style={styles.formCard}>

                    <Text style={styles.formTitle}>

                        {editingFacultyId
                            ? "✏️ Chỉnh sửa khoa"
                            : "➕ Thêm khoa"}

                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder={
                            editingFacultyId
                                ? "Nhập tên khoa mới..."
                                : "Nhập tên khoa..."
                        }
                        value={facultyName}
                        onChangeText={setFacultyName}
                        placeholderTextColor="#999"
                    />

                    <View style={styles.buttonRow}>

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={
                                editingFacultyId
                                    ? handleUpdateFaculty
                                    : handleAddFaculty
                            }
                        >

                            <Text style={styles.buttonText}>

                                {editingFacultyId
                                    ? "Lưu thay đổi"
                                    : "Thêm khoa"}

                            </Text>

                        </TouchableOpacity>


                        {editingFacultyId && (

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={handleCancelEdit}
                            >

                                <Text
                                    style={
                                        styles.cancelButtonText
                                    }
                                >
                                    Hủy
                                </Text>

                            </TouchableOpacity>

                        )}

                    </View>

                </View>


                {/* ================================================= */}
                {/* DANH SÁCH KHOA */}
                {/* ================================================= */}

                <Text style={styles.sectionTitle}>
                    Danh sách khoa
                </Text>


                {faculties.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyText}>
                            Chưa có khoa nào.
                        </Text>

                    </View>

                ) : (

                    faculties.map((faculty) => (

                        <View
                            key={faculty.id}
                            style={styles.facultyCard}
                        >

                            {/* ===================================== */}
                            {/* HEADER KHOA */}
                            {/* ===================================== */}

                            <View style={styles.facultyHeader}>

                                <TouchableOpacity
                                    style={styles.facultyInfo}
                                    onPress={() =>
                                        setExpandedFacultyIds((current) => {
                                            const facultyId = String(faculty.id);
                                            return current.includes(facultyId)
                                                ? current.filter((id) => id !== facultyId)
                                                : [...current, facultyId];
                                        })
                                    }
                                    accessibilityRole="button"
                                    accessibilityLabel={`${
                                        expandedFacultyIds.includes(String(faculty.id))
                                            ? "Thu gọn"
                                            : "Xem"
                                    } ngành của khoa ${faculty.name}`}
                                >

                                    <Text
                                        style={
                                            styles.facultyIcon
                                        }
                                    >
                                        🏫
                                    </Text>

                                    <View style={{ flex: 1 }}>

                                        <Text
                                            style={
                                                styles.facultyName
                                            }
                                        >
                                            {faculty.name}
                                        </Text>

                                        <Text
                                            style={
                                                styles.majorCount
                                            }
                                        >
                                            {
                                                (
                                                    faculty.majors ||
                                                    []
                                                ).length
                                            }{" "}
                                            ngành ·{" "}
                                            {expandedFacultyIds.includes(String(faculty.id))
                                                ? "Ẩn"
                                                : "Xem"}
                                        </Text>

                                    </View>

                                    <Text style={styles.expandIcon}>
                                        {expandedFacultyIds.includes(String(faculty.id))
                                            ? "−"
                                            : "+"}
                                    </Text>

                                </TouchableOpacity>


                                <View style={styles.actionRow}>

                                    <TouchableOpacity
                                        style={
                                            styles.editButton
                                        }
                                        onPress={() =>
                                            handleStartEditFaculty(
                                                faculty
                                            )
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.editButtonText
                                            }
                                        >
                                            ✏️ Sửa
                                        </Text>

                                    </TouchableOpacity>


                                    <TouchableOpacity
                                        style={
                                            styles.deleteButton
                                        }
                                        onPress={() =>
                                            handleDeleteFaculty(
                                                faculty
                                            )
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.deleteButtonText
                                            }
                                        >
                                            🗑 Xóa
                                        </Text>

                                    </TouchableOpacity>

                                </View>

                            </View>


                            {/* ===================================== */}
                            {/* DANH SÁCH NGÀNH */}
                            {/* ===================================== */}

                            {expandedFacultyIds.includes(String(faculty.id)) && (
                            <>
                            <View style={styles.majorContainer}>

                                <Text
                                    style={
                                        styles.majorTitle
                                    }
                                >
                                    Danh sách ngành
                                </Text>


                                {(faculty.majors || []).length === 0 ? (

                                    <Text
                                        style={
                                            styles.noMajorText
                                        }
                                    >
                                        Chưa có ngành.
                                    </Text>

                                ) : (

                                    faculty.majors.map(
                                        (major) => (

                                            <View
                                                key={major.id}
                                                style={
                                                    styles.majorItem
                                                }
                                            >

                                                <View
                                                    style={
                                                        styles.majorInfo
                                                    }
                                                >

                                                    <Text
                                                        style={
                                                            styles.majorBullet
                                                        }
                                                    >
                                                        •
                                                    </Text>

                                                    <Text
                                                        style={
                                                            styles.majorName
                                                        }
                                                    >
                                                        {major.name}
                                                    </Text>

                                                </View>


                                                <View
                                                    style={
                                                        styles.actionRow
                                                    }
                                                >

                                                    <TouchableOpacity
                                                        style={
                                                            styles.smallEditButton
                                                        }
                                                        onPress={() =>
                                                            handleStartEditMajor(
                                                                faculty.id,
                                                                major
                                                            )
                                                        }
                                                    >

                                                        <Text
                                                            style={
                                                                styles.smallEditText
                                                            }
                                                        >
                                                            ✏️ Sửa
                                                        </Text>

                                                    </TouchableOpacity>


                                                    <TouchableOpacity
                                                        style={
                                                            styles.smallDeleteButton
                                                        }
                                                        onPress={() =>
                                                            handleDeleteMajor(
                                                                faculty.id,
                                                                major
                                                            )
                                                        }
                                                    >

                                                        <Text
                                                            style={
                                                                styles.smallDeleteText
                                                            }
                                                        >
                                                            🗑 Xóa
                                                        </Text>

                                                    </TouchableOpacity>

                                                </View>

                                            </View>

                                        )
                                    )

                                )}

                            </View>


                            {/* ===================================== */}
                            {/* FORM THÊM / SỬA NGÀNH */}
                            {/* ===================================== */}

                            {selectedFacultyId === faculty.id && (

                                <View
                                    style={
                                        styles.addMajorBox
                                    }
                                >

                                    <Text
                                        style={
                                            styles.addMajorTitle
                                        }
                                    >

                                        {editingMajor
                                            ? "✏️ Chỉnh sửa ngành"
                                            : "➕ Thêm ngành"}

                                    </Text>


                                    <TextInput
                                        style={styles.input}
                                        placeholder={
                                            editingMajor
                                                ? "Nhập tên ngành mới..."
                                                : "Nhập tên ngành..."
                                        }
                                        value={majorName}
                                        onChangeText={
                                            setMajorName
                                        }
                                        placeholderTextColor="#999"
                                    />


                                    <View
                                        style={
                                            styles.buttonRow
                                        }
                                    >

                                        <TouchableOpacity
                                            style={
                                                styles.majorButton
                                            }
                                            onPress={() => {

                                                if (editingMajor) {

                                                    handleUpdateMajor();

                                                } else {

                                                    handleAddMajor(
                                                        faculty.id
                                                    );

                                                }

                                            }}
                                        >

                                            <Text
                                                style={
                                                    styles.buttonText
                                                }
                                            >

                                                {editingMajor
                                                    ? "Lưu ngành"
                                                    : "Thêm ngành"}

                                            </Text>

                                        </TouchableOpacity>


                                        <TouchableOpacity
                                            style={
                                                styles.cancelButton
                                            }
                                            onPress={
                                                handleCancelEdit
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

                                    </View>

                                </View>

                            )}


                            {/* ===================================== */}
                            {/* NÚT THÊM NGÀNH */}
                            {/* ===================================== */}

                            {!editingFacultyId &&
                                !editingMajor &&
                                selectedFacultyId !== faculty.id && (

                                    <TouchableOpacity
                                        style={
                                            styles.addMajorButton
                                        }
                                        onPress={() =>
                                            handleSelectFaculty(
                                                faculty.id
                                            )
                                        }
                                    >

                                        <Text
                                            style={
                                                styles.addMajorButtonText
                                            }
                                        >
                                            ＋ Thêm ngành
                                        </Text>

                                    </TouchableOpacity>

                                )}

                            </>
                            )}

                        </View>

                    ))

                )}

            </ScrollView>

        </KeyboardAvoidingView>
    );
}


// =============================================================
// STYLE
// =============================================================

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#F3F6FA"
    },

    scrollContent: {
        padding: 16,
        paddingBottom: 40
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F3F6FA"
    },

    loadingText: {
        fontSize: 16,
        color: "#666"
    },

    formCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 20,
        elevation: 3,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    formTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 12
    },

    input: {
        height: 48,
        borderWidth: 1,
        borderColor: "#D5DDE5",
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#222",
        backgroundColor: "#FAFBFC",
        marginBottom: 12
    },

    buttonRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10
    },

    primaryButton: {
        flex: 1,
        backgroundColor: "#005BAC",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center"
    },

    majorButton: {
        flex: 1,
        backgroundColor: "#16803C",
        paddingVertical: 13,
        borderRadius: 10,
        alignItems: "center"
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "bold"
    },

    cancelButton: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: "#E9EDF2"
    },

    cancelButtonText: {
        color: "#444",
        fontSize: 15,
        fontWeight: "600"
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 12
    },

    emptyCard: {
        backgroundColor: "#FFFFFF",
        padding: 25,
        borderRadius: 14,
        alignItems: "center"
    },

    emptyText: {
        color: "#777",
        fontSize: 15
    },

    facultyCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        marginBottom: 8,
        padding: 11,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    facultyHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    facultyInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        marginRight: 8
    },

    facultyIcon: {
        fontSize: 22,
        marginRight: 9
    },

    facultyName: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#222",
        marginBottom: 1
    },

    majorCount: {
        fontSize: 11,
        color: "#777"
    },

    expandIcon: {
        width: 24,
        height: 24,
        lineHeight: 22,
        borderRadius: 12,
        backgroundColor: "#F0F5FA",
        color: "#005BAC",
        fontSize: 18,
        fontWeight: "600",
        textAlign: "center",
        overflow: "hidden"
    },

    actionRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5
    },

    editButton: {
        backgroundColor: "#E8F1FF",
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 7
    },

    editButtonText: {
        color: "#005BAC",
        fontWeight: "bold",
        fontSize: 11
    },

    deleteButton: {
        backgroundColor: "#FFE9E9",
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 7
    },

    deleteButtonText: {
        color: "#D32F2F",
        fontWeight: "bold",
        fontSize: 11
    },

    majorContainer: {
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#E8ECF0",
        paddingTop: 9
    },

    majorTitle: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#444",
        marginBottom: 4
    },

    noMajorText: {
        color: "#999",
        fontSize: 14,
        fontStyle: "italic"
    },

    majorItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F2F4"
    },

    majorInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        marginRight: 8
    },

    majorBullet: {
        fontSize: 16,
        color: "#005BAC",
        marginRight: 6
    },

    majorName: {
        fontSize: 13,
        color: "#333",
        flex: 1
    },

    smallEditButton: {
        backgroundColor: "#F0F5FF",
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 7
    },

    smallEditText: {
        color: "#005BAC",
        fontSize: 12,
        fontWeight: "bold"
    },

    smallDeleteButton: {
        backgroundColor: "#FFF0F0",
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 7
    },

    smallDeleteText: {
        color: "#D32F2F",
        fontSize: 12,
        fontWeight: "bold"
    },

    addMajorButton: {
        marginTop: 8,
        borderWidth: 1,
        borderColor: "#16803C",
        borderRadius: 9,
        paddingVertical: 8,
        alignItems: "center"
    },

    addMajorButtonText: {
        color: "#16803C",
        fontWeight: "bold",
        fontSize: 14
    },

    addMajorBox: {
        marginTop: 14,
        backgroundColor: "#F4FAF6",
        borderRadius: 10,
        padding: 14
    },

    addMajorTitle: {
        fontSize: 15,
        fontWeight: "bold",
        color: "#16803C",
        marginBottom: 10
    }

});