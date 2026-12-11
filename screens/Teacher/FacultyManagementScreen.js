import React, { useEffect, useMemo, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    RefreshControl
} from "react-native";

import {
    getFaculties
} from "../../services/facultyService";

import {
    getUsers
} from "../../services/storageService";


export default function FacultyManagementScreen({
    navigation,
    user
}) {

    const [faculties, setFaculties] = useState([]);
    const [students, setStudents] = useState([]);

    const [search, setSearch] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {

        try {

            const facultyData = await getFaculties();
            const userData = await getUsers();

            setFaculties(Array.isArray(facultyData) ? facultyData : []);

            const studentData = Array.isArray(userData)
                ? userData.filter(
                    item =>
                        item.role === "student" ||
                        item.role === "sinhvien"
                )
                : [];

            setStudents(studentData);

        } catch (error) {

            console.log(
                "LOAD FACULTY ERROR:",
                error
            );

        }
    };


    const onRefresh = async () => {

        setRefreshing(true);

        await loadData();

        setRefreshing(false);
    };


    const filteredFaculties = useMemo(() => {

        const keyword =
            search.trim().toLowerCase();

        if (!keyword) {
            return faculties;
        }

        return faculties.filter(item => {

            const name =
                String(
                    item.name ||
                    item.facultyName ||
                    ""
                ).toLowerCase();

            const code =
                String(
                    item.code ||
                    item.facultyCode ||
                    ""
                ).toLowerCase();

            return (
                name.includes(keyword) ||
                code.includes(keyword)
            );

        });

    }, [faculties, search]);


    const getFacultyStudentCount = (faculty) => {

        const facultyId =
            faculty.id;

        const facultyCode =
            faculty.code ||
            faculty.facultyCode;

        const facultyName =
            faculty.name ||
            faculty.facultyName;

        return students.filter(student => {

            return (
                String(student.facultyId) ===
                String(facultyId)
            ) ||
                (
                    facultyCode &&
                    (
                        student.facultyCode ===
                        facultyCode
                    )
                ) ||
                (
                    facultyName &&
                    (
                        student.facultyName ===
                        facultyName
                    )
                );

        }).length;
    };


    return (

        <View style={styles.container}>

            {/* HEADER */}

            <View style={styles.header}>

                <View>
                    <Text style={styles.headerTitle}>
                        Quản lý khoa
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Xem khoa và sinh viên thuộc khoa
                    </Text>
                </View>

                <View style={styles.countBox}>

                    <Text style={styles.countNumber}>
                        {faculties.length}
                    </Text>

                    <Text style={styles.countLabel}>
                        Khoa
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

                {/* SEARCH */}

                <View style={styles.searchBox}>

                    <Text style={styles.searchIcon}>
                        🔎
                    </Text>

                    <TextInput
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Tìm theo tên hoặc mã khoa..."
                        placeholderTextColor="#9AA4B2"
                        style={styles.searchInput}
                    />

                </View>


                {/* SUMMARY */}

                <View style={styles.summaryCard}>

                    <View style={styles.summaryIcon}>
                        <Text style={styles.summaryIconText}>
                            🏫
                        </Text>
                    </View>

                    <View style={styles.summaryContent}>

                        <Text style={styles.summaryTitle}>
                            Hệ thống khoa
                        </Text>

                        <Text style={styles.summaryText}>
                            {faculties.length} khoa đang được quản lý
                        </Text>

                    </View>

                </View>


                {/* LIST */}

                <Text style={styles.sectionTitle}>
                    Danh sách khoa
                </Text>


                {filteredFaculties.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            🏫
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Không tìm thấy khoa
                        </Text>

                        <Text style={styles.emptyText}>
                            Thử thay đổi từ khóa tìm kiếm.
                        </Text>

                    </View>

                ) : (

                    filteredFaculties.map((faculty, index) => {

                        const facultyName =
                            faculty.name ||
                            faculty.facultyName ||
                            "Chưa có tên";

                        const facultyCode =
                            faculty.code ||
                            faculty.facultyCode ||
                            "N/A";

                        const studentCount =
                            getFacultyStudentCount(
                                faculty
                            );

                        return (

                            <TouchableOpacity
                                key={
                                    faculty.id ||
                                    facultyCode ||
                                    index
                                }
                                activeOpacity={0.8}
                                style={styles.facultyCard}
                                onPress={() =>
                                    navigation.navigate(
                                        "StudentManagement",
                                        {
                                            facultyId:
                                                faculty.id,
                                            facultyName:
                                                facultyName
                                        }
                                    )
                                }
                            >

                                <View style={styles.facultyIcon}>

                                    <Text style={styles.facultyIconText}>
                                        🏫
                                    </Text>

                                </View>


                                <View style={styles.facultyInfo}>

                                    <Text style={styles.facultyName}>
                                        {facultyName}
                                    </Text>

                                    <Text style={styles.facultyCode}>
                                        Mã khoa: {facultyCode}
                                    </Text>

                                    <View style={styles.studentBadge}>

                                        <Text style={styles.studentBadgeText}>
                                            👨‍🎓 {studentCount} sinh viên
                                        </Text>

                                    </View>

                                </View>


                                <Text style={styles.arrow}>
                                    ›
                                </Text>

                            </TouchableOpacity>

                        );

                    })

                )}

                <View style={{ height: 30 }} />

            </ScrollView>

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
        justifyContent: "space-between",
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

    summaryCard: {
        marginHorizontal: 16,
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    summaryIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center"
    },

    summaryIconText: {
        fontSize: 24
    },

    summaryContent: {
        marginLeft: 12
    },

    summaryTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#263238"
    },

    summaryText: {
        marginTop: 4,
        fontSize: 13,
        color: "#718096"
    },

    sectionTitle: {
        marginHorizontal: 16,
        marginTop: 22,
        marginBottom: 10,
        fontSize: 18,
        fontWeight: "700",
        color: "#263238"
    },

    facultyCard: {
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

    facultyIcon: {
        width: 52,
        height: 52,
        borderRadius: 15,
        backgroundColor: "#E8F5E9",
        justifyContent: "center",
        alignItems: "center"
    },

    facultyIconText: {
        fontSize: 25
    },

    facultyInfo: {
        flex: 1,
        marginLeft: 13
    },

    facultyName: {
        fontSize: 17,
        fontWeight: "700",
        color: "#263238"
    },

    facultyCode: {
        fontSize: 13,
        color: "#718096",
        marginTop: 4
    },

    studentBadge: {
        alignSelf: "flex-start",
        backgroundColor: "#E3F2FD",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginTop: 7
    },

    studentBadgeText: {
        color: "#1976D2",
        fontSize: 12,
        fontWeight: "600"
    },

    arrow: {
        fontSize: 30,
        color: "#9AA4B2",
        marginLeft: 8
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
