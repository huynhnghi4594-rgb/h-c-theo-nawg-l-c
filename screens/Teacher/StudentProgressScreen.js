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
    getClasses
} from "../../services/classService";

import {
    getSubjects
} from "../../services/subjectService";

import {
    getUsers
} from "../../services/storageService";

import AsyncStorage
    from "@react-native-async-storage/async-storage";


const RESULT_KEYS = [
    "@DOAN2_RESULTS",
    "@adaptive_learning_results",
    "@DOAN2_STUDENT_RESULTS",
    "@DOAN2_PROGRESS"
];


export default function StudentProgressScreen({
    navigation,
    user
}) {

    const [students, setStudents] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [results, setResults] = useState([]);

    const [search, setSearch] = useState("");

    const [selectedFaculty, setSelectedFaculty] =
        useState(null);

    const [selectedClass, setSelectedClass] =
        useState(null);

    const [selectedSubject, setSelectedSubject] =
        useState(null);

    const [refreshing, setRefreshing] =
        useState(false);


    useEffect(() => {
        loadData();
    }, []);


    const loadData = async () => {

        try {

            const [
                facultyData,
                classData,
                subjectData,
                userData
            ] = await Promise.all([
                getFaculties(),
                getClasses(),
                getSubjects(),
                getUsers()
            ]);


            setFaculties(
                Array.isArray(facultyData)
                    ? facultyData
                    : []
            );

            setClasses(
                Array.isArray(classData)
                    ? classData
                    : []
            );

            setSubjects(
                Array.isArray(subjectData)
                    ? subjectData
                    : []
            );


            const studentData =
                Array.isArray(userData)
                    ? userData.filter(
                        item =>
                            item.role === "student" ||
                            item.role === "sinhvien"
                    )
                    : [];


            setStudents(studentData);


            await loadResults();

        } catch (error) {

            console.log(
                "LOAD PROGRESS ERROR:",
                error
            );

        }

    };


    const loadResults = async () => {

        try {

            let loadedResults = [];


            for (
                const key of RESULT_KEYS
            ) {

                const raw =
                    await AsyncStorage.getItem(key);

                if (!raw) {
                    continue;
                }


                const parsed =
                    JSON.parse(raw);


                if (Array.isArray(parsed)) {

                    loadedResults =
                        parsed;

                    break;

                }


                if (
                    parsed &&
                    Array.isArray(
                        parsed.results
                    )
                ) {

                    loadedResults =
                        parsed.results;

                    break;

                }

            }


            setResults(
                Array.isArray(loadedResults)
                    ? loadedResults
                    : []
            );

        } catch (error) {

            console.log(
                "LOAD RESULTS ERROR:",
                error
            );

            setResults([]);

        }

    };


    const onRefresh = async () => {

        setRefreshing(true);

        await loadData();

        setRefreshing(false);

    };


    /* =====================================================
       CLASS FILTER
    ===================================================== */

    const filteredClasses = useMemo(() => {

        if (!selectedFaculty) {
            return classes;
        }

        return classes.filter(item => {

            return (
                String(item.facultyId) ===
                String(selectedFaculty.id)
            );

        });

    }, [
        classes,
        selectedFaculty
    ]);


    /* =====================================================
       SUBJECT FILTER
    ===================================================== */

    const filteredSubjects = useMemo(() => {

        if (!selectedFaculty) {
            return subjects;
        }

        return subjects.filter(item => {

            return (
                String(item.facultyId) ===
                String(selectedFaculty.id)
            );

        });

    }, [
        subjects,
        selectedFaculty
    ]);


    /* =====================================================
       STUDENT FILTER
    ===================================================== */

    const filteredStudents = useMemo(() => {

        let result = [...students];


        if (selectedFaculty) {

            result = result.filter(student => {

                return (
                    String(student.facultyId) ===
                    String(selectedFaculty.id)
                ) ||
                    (
                        selectedFaculty.code &&
                        student.facultyCode ===
                        selectedFaculty.code
                    );

            });

        }


        if (selectedClass) {

            result = result.filter(student => {

                return (
                    String(student.classId) ===
                    String(selectedClass.id)
                ) ||
                    (
                        selectedClass.code &&
                        student.classCode ===
                        selectedClass.code
                    );

            });

        }


        const keyword =
            search.trim().toLowerCase();


        if (keyword) {

            result = result.filter(student => {

                const name =
                    String(
                        student.fullName ||
                        student.name ||
                        ""
                    ).toLowerCase();

                const code =
                    String(
                        student.studentCode ||
                        student.code ||
                        student.username ||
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
        students,
        selectedFaculty,
        selectedClass,
        search
    ]);


    /* =====================================================
       RESULT OF STUDENT
    ===================================================== */

    const getStudentResults = (
        student
    ) => {

        return results.filter(result => {

            return (
                String(
                    result.studentId ||
                    result.userId
                ) ===
                String(student.id)
            ) ||
                (
                    result.studentCode &&
                    result.studentCode ===
                    (
                        student.studentCode ||
                        student.code ||
                        student.username
                    )
                ) ||
                (
                    result.username &&
                    result.username ===
                    student.username
                );

        });

    };


    /* =====================================================
       SUBJECT RESULT
    ===================================================== */

    const getStudentSubjectResults = (
        student
    ) => {

        let studentResults =
            getStudentResults(student);


        if (selectedSubject) {

            studentResults =
                studentResults.filter(result => {

                    return (
                        String(
                            result.subjectId
                        ) ===
                        String(
                            selectedSubject.id
                        )
                    ) ||
                        (
                            result.subjectCode &&
                            result.subjectCode ===
                            (
                                selectedSubject.code ||
                                selectedSubject.subjectCode
                            )
                        );

                });

        }


        return studentResults;

    };


    /* =====================================================
       SCORE
    ===================================================== */

    const getAverageScore = (
        student
    ) => {

        const studentResults =
            getStudentSubjectResults(
                student
            );


        if (
            studentResults.length === 0
        ) {

            return null;

        }


        const scores =
            studentResults
                .map(item =>
                    Number(
                        item.score ??
                        item.point ??
                        item.totalScore ??
                        0
                    )
                )
                .filter(
                    score =>
                        !Number.isNaN(score)
                );


        if (scores.length === 0) {
            return null;
        }


        const total =
            scores.reduce(
                (sum, score) =>
                    sum + score,
                0
            );


        return (
            total / scores.length
        );

    };


    /* =====================================================
       LEVEL
    ===================================================== */

    const getLevel = (
        score
    ) => {

        if (score === null) {

            return {
                label: "Chưa có dữ liệu",
                color: "#718096",
                background: "#EDF2F7"
            };

        }


        if (score < 5) {

            return {
                label: "Cơ bản",
                color: "#D32F2F",
                background: "#FFEBEE"
            };

        }


        if (score < 8) {

            return {
                label: "Khá",
                color: "#EF6C00",
                background: "#FFF3E0"
            };

        }


        return {
            label: "Nâng cao",
            color: "#2E7D32",
            background: "#E8F5E9"
        };

    };


    /* =====================================================
       PROGRESS
    ===================================================== */

    const getProgress =
        (student) => {

            const studentResults =
                getStudentSubjectResults(
                    student
                );


            if (
                studentResults.length === 0
            ) {

                return 0;

            }


            const completed =
                studentResults.length;


            /*
             * Có kết quả thì coi như
             * sinh viên đã hoàn thành
             * ít nhất một hoạt động.
             *
             * Mức 100% được giới hạn
             * để progress không vượt quá.
             */

            return Math.min(
                completed * 20,
                100
            );

        };


    return (

        <View style={styles.container}>

            {/* HEADER */}

            <View style={styles.header}>

                <View style={{ flex: 1 }}>

                    <Text style={styles.headerTitle}>
                        Tiến độ học tập
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        Theo dõi năng lực sinh viên
                    </Text>

                </View>

                <View style={styles.headerIcon}>

                    <Text style={{ fontSize: 24 }}>
                        📈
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
                        placeholder="Tìm sinh viên..."
                        placeholderTextColor="#9AA4B2"
                        style={styles.searchInput}
                    />

                </View>


                {/* FACULTY */}

                <Text style={styles.filterTitle}>
                    Khoa
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: 16
                    }}
                >

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            !selectedFaculty &&
                            styles.filterChipActive
                        ]}
                        onPress={() => {

                            setSelectedFaculty(null);
                            setSelectedClass(null);
                            setSelectedSubject(null);

                        }}
                    >

                        <Text
                            style={[
                                styles.filterText,
                                !selectedFaculty &&
                                styles.filterTextActive
                            ]}
                        >
                            Tất cả
                        </Text>

                    </TouchableOpacity>


                    {faculties.map(
                        (faculty, index) => {

                            const active =
                                selectedFaculty &&
                                String(
                                    selectedFaculty.id
                                ) ===
                                String(faculty.id);


                            return (

                                <TouchableOpacity
                                    key={
                                        faculty.id ||
                                        index
                                    }
                                    style={[
                                        styles.filterChip,
                                        active &&
                                        styles.filterChipActive
                                    ]}
                                    onPress={() => {

                                        setSelectedFaculty(
                                            faculty
                                        );

                                        setSelectedClass(
                                            null
                                        );

                                        setSelectedSubject(
                                            null
                                        );

                                    }}
                                >

                                    <Text
                                        style={[
                                            styles.filterText,
                                            active &&
                                            styles.filterTextActive
                                        ]}
                                    >
                                        {faculty.name ||
                                            faculty.facultyName}
                                    </Text>

                                </TouchableOpacity>

                            );

                        }
                    )}

                </ScrollView>


                {/* CLASS */}

                <Text style={styles.filterTitle}>
                    Lớp
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: 16
                    }}
                >

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            !selectedClass &&
                            styles.filterChipActive
                        ]}
                        onPress={() =>
                            setSelectedClass(null)
                        }
                    >

                        <Text
                            style={[
                                styles.filterText,
                                !selectedClass &&
                                styles.filterTextActive
                            ]}
                        >
                            Tất cả
                        </Text>

                    </TouchableOpacity>


                    {filteredClasses.map(
                        (classItem, index) => {

                            const active =
                                selectedClass &&
                                String(
                                    selectedClass.id
                                ) ===
                                String(classItem.id);


                            return (

                                <TouchableOpacity
                                    key={
                                        classItem.id ||
                                        index
                                    }
                                    style={[
                                        styles.filterChip,
                                        active &&
                                        styles.filterChipActive
                                    ]}
                                    onPress={() =>
                                        setSelectedClass(
                                            classItem
                                        )
                                    }
                                >

                                    <Text
                                        style={[
                                            styles.filterText,
                                            active &&
                                            styles.filterTextActive
                                        ]}
                                    >
                                        {classItem.name ||
                                            classItem.className ||
                                            classItem.code ||
                                            classItem.classCode}
                                    </Text>

                                </TouchableOpacity>

                            );

                        }
                    )}

                </ScrollView>


                {/* SUBJECT */}

                <Text style={styles.filterTitle}>
                    Môn học
                </Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: 16
                    }}
                >

                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            !selectedSubject &&
                            styles.filterChipActive
                        ]}
                        onPress={() =>
                            setSelectedSubject(null)
                        }
                    >

                        <Text
                            style={[
                                styles.filterText,
                                !selectedSubject &&
                                styles.filterTextActive
                            ]}
                        >
                            Tất cả
                        </Text>

                    </TouchableOpacity>


                    {filteredSubjects.map(
                        (subject, index) => {

                            const active =
                                selectedSubject &&
                                String(
                                    selectedSubject.id
                                ) ===
                                String(subject.id);


                            return (

                                <TouchableOpacity
                                    key={
                                        subject.id ||
                                        index
                                    }
                                    style={[
                                        styles.filterChip,
                                        active &&
                                        styles.filterChipActive
                                    ]}
                                    onPress={() =>
                                        setSelectedSubject(
                                            subject
                                        )
                                    }
                                >

                                    <Text
                                        style={[
                                            styles.filterText,
                                            active &&
                                            styles.filterTextActive
                                        ]}
                                    >
                                        {subject.name ||
                                            subject.subjectName ||
                                            subject.title}
                                    </Text>

                                </TouchableOpacity>

                            );

                        }
                    )}

                </ScrollView>


                {/* RESULT COUNT */}

                <View style={styles.resultHeader}>

                    <Text style={styles.sectionTitle}>
                        Sinh viên
                    </Text>

                    <Text style={styles.resultCount}>
                        {filteredStudents.length} sinh viên
                    </Text>

                </View>


                {/* STUDENTS */}

                {filteredStudents.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            👨‍🎓
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Không có sinh viên
                        </Text>

                        <Text style={styles.emptyText}>
                            Không tìm thấy dữ liệu phù hợp.
                        </Text>

                    </View>

                ) : (

                    filteredStudents.map(
                        (student, index) => {

                            const score =
                                getAverageScore(
                                    student
                                );

                            const level =
                                getLevel(
                                    score
                                );

                            const progress =
                                getProgress(
                                    student
                                );

                            const studentName =
                                student.fullName ||
                                student.name ||
                                student.username ||
                                "Sinh viên";

                            const studentCode =
                                student.studentCode ||
                                student.code ||
                                student.username ||
                                "N/A";


                            return (

                                <TouchableOpacity
                                    key={
                                        student.id ||
                                        studentCode ||
                                        index
                                    }
                                    activeOpacity={0.85}
                                    style={styles.studentCard}
                                >

                                    <View style={styles.studentTop}>

                                        <View style={styles.avatar}>

                                            <Text style={styles.avatarText}>
                                                {studentName
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </Text>

                                        </View>


                                        <View style={styles.studentInfo}>

                                            <Text style={styles.studentName}>
                                                {studentName}
                                            </Text>

                                            <Text style={styles.studentCode}>
                                                MSSV: {studentCode}
                                            </Text>

                                            <Text style={styles.studentClass}>
                                                🏷️ {student.className ||
                                                    "Chưa có lớp"}
                                            </Text>

                                        </View>


                                        <View
                                            style={[
                                                styles.levelBadge,
                                                {
                                                    backgroundColor:
                                                        level.background
                                                }
                                            ]}
                                        >

                                            <Text
                                                style={[
                                                    styles.levelText,
                                                    {
                                                        color:
                                                            level.color
                                                    }
                                                ]}
                                            >
                                                {level.label}
                                            </Text>

                                        </View>

                                    </View>


                                    {/* SCORE */}

                                    <View style={styles.scoreRow}>

                                        <View>

                                            <Text style={styles.smallLabel}>
                                                Điểm trung bình
                                            </Text>

                                            <Text style={styles.score}>

                                                {score === null
                                                    ? "--"
                                                    : score.toFixed(1)}

                                            </Text>

                                        </View>


                                        <View style={styles.examInfo}>

                                            <Text style={styles.smallLabel}>
                                                Bài đã làm
                                            </Text>

                                            <Text style={styles.examCount}>
                                                {
                                                    getStudentSubjectResults(
                                                        student
                                                    ).length
                                                }
                                            </Text>

                                        </View>

                                    </View>


                                    {/* PROGRESS */}

                                    <View style={styles.progressHeader}>

                                        <Text style={styles.smallLabel}>
                                            Tiến độ học tập
                                        </Text>

                                        <Text style={styles.progressPercent}>
                                            {progress}%
                                        </Text>

                                    </View>


                                    <View style={styles.progressBackground}>

                                        <View
                                            style={[
                                                styles.progressBar,
                                                {
                                                    width:
                                                        `${progress}%`
                                                }
                                            ]}
                                        />

                                    </View>


                                    {/* INFORMATION */}

                                    <View style={styles.infoRow}>

                                        <Text style={styles.infoText}>
                                            🏫 {student.facultyName ||
                                                "Chưa có khoa"}
                                        </Text>

                                        <Text style={styles.infoText}>
                                            📚 {
                                                selectedSubject
                                                    ? (
                                                        selectedSubject.name ||
                                                        selectedSubject.subjectName
                                                    )
                                                    : "Tất cả môn"
                                            }
                                        </Text>

                                    </View>

                                </TouchableOpacity>

                            );

                        }
                    )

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

    headerIcon: {
        width: 50,
        height: 50,
        borderRadius: 15,
        backgroundColor: "rgba(255,255,255,0.18)",
        justifyContent: "center",
        alignItems: "center"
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
        marginTop: 6,
        fontSize: 15,
        fontWeight: "700",
        color: "#263238"
    },

    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 20,
        backgroundColor: "#FFFFFF",
        marginRight: 8,
        borderWidth: 1,
        borderColor: "#E0E5EC"
    },

    filterChipActive: {
        backgroundColor: "#1976D2",
        borderColor: "#1976D2"
    },

    filterText: {
        color: "#5F6B7A",
        fontSize: 13,
        fontWeight: "600"
    },

    filterTextActive: {
        color: "#FFFFFF"
    },

    resultHeader: {
        marginHorizontal: 16,
        marginTop: 22,
        marginBottom: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#263238"
    },

    resultCount: {
        color: "#1976D2",
        fontSize: 13,
        fontWeight: "600"
    },

    studentCard: {
        marginHorizontal: 16,
        marginBottom: 14,
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 2
        }
    },

    studentTop: {
        flexDirection: "row",
        alignItems: "center"
    },

    avatar: {
        width: 52,
        height: 52,
        borderRadius: 17,
        backgroundColor: "#E3F2FD",
        justifyContent: "center",
        alignItems: "center"
    },

    avatarText: {
        fontSize: 21,
        fontWeight: "700",
        color: "#1976D2"
    },

    studentInfo: {
        flex: 1,
        marginLeft: 12
    },

    studentName: {
        fontSize: 16,
        fontWeight: "700",
        color: "#263238"
    },

    studentCode: {
        fontSize: 12,
        color: "#718096",
        marginTop: 3
    },

    studentClass: {
        fontSize: 12,
        color: "#1976D2",
        marginTop: 3
    },

    levelBadge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 9
    },

    levelText: {
        fontSize: 11,
        fontWeight: "700"
    },

    scoreRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 18,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: "#EEF1F5"
    },

    smallLabel: {
        fontSize: 12,
        color: "#718096"
    },

    score: {
        fontSize: 25,
        fontWeight: "700",
        color: "#1976D2",
        marginTop: 3
    },

    examInfo: {
        alignItems: "flex-end"
    },

    examCount: {
        fontSize: 22,
        fontWeight: "700",
        color: "#263238",
        marginTop: 3
    },

    progressHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 15,
        marginBottom: 7
    },

    progressPercent: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1976D2"
    },

    progressBackground: {
        height: 9,
        backgroundColor: "#E9EEF4",
        borderRadius: 10,
        overflow: "hidden"
    },

    progressBar: {
        height: 9,
        backgroundColor: "#1976D2",
        borderRadius: 10
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 13
    },

    infoText: {
        fontSize: 11,
        color: "#718096",
        flex: 1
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
