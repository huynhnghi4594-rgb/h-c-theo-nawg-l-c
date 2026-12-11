import React, {
    useCallback,
    useMemo,
    useState
} from "react";

import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
    useFocusEffect
} from "@react-navigation/native";

import {
    getClasses
} from "../../services/classService";

import {
    getFaculties
} from "../../services/facultyService";

import {
    getExamByTeacher,
    openExam
} from "../../services/examService";

import {
    createAssignment,
    deleteAssignment,
    getAssignmentsByTeacher
} from "../../services/assignmentService";

const sameId = (left, right) =>
    left !== undefined &&
    left !== null &&
    right !== undefined &&
    right !== null &&
    String(left) === String(right);

const resolveExamMajor = (exam, classes, faculties) => {
    const classInfo = classes.find(
        item => sameId(item.id, exam.classId)
    );

    const facultyId =
        exam.facultyId || classInfo?.facultyId || "";
    const majorId =
        exam.majorId || classInfo?.majorId || "";

    const faculty = faculties.find(
        item => sameId(item.id, facultyId)
    );
    const major = faculty?.majors?.find(
        item => sameId(item.id, majorId)
    );

    return {
        ...exam,
        targetFacultyId: facultyId,
        targetMajorId: majorId,
        targetFacultyName:
            exam.facultyName ||
            classInfo?.faculty ||
            faculty?.name ||
            "Khoa chưa xác định",
        targetMajorName:
            exam.majorName ||
            classInfo?.major ||
            major?.name ||
            (majorId ? `Ngành ${majorId}` : "Chưa xác định ngành")
    };
};

export default function AssignmentScreen({
    navigation,
    route,
    user
}) {
    const teacherId =
        route?.params?.teacherId ||
        user?.id ||
        user?.userId ||
        "";

    const [exams, setExams] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [assigningExamId, setAssigningExamId] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [expandedGroupKey, setExpandedGroupKey] = useState(null);

    const loadData = useCallback(async () => {
        setLoading(true);

        try {
            if (!teacherId) {
                setExams([]);
                setFaculties([]);
                setAssignments([]);
                setFeedback({
                    type: "error",
                    text: "Không xác định được tài khoản giảng viên."
                });
                return;
            }

            const [
                teacherExams,
                classes,
                faculties,
                teacherAssignments
            ] = await Promise.all([
                getExamByTeacher(teacherId),
                getClasses(),
                getFaculties(),
                getAssignmentsByTeacher(teacherId)
            ]);

            const classList =
                Array.isArray(classes) ? classes : [];
            const facultyList =
                Array.isArray(faculties) ? faculties : [];

            setExams(
                (Array.isArray(teacherExams)
                    ? teacherExams
                    : []
                ).map(exam =>
                    resolveExamMajor(
                        exam,
                        classList,
                        facultyList
                    )
                )
            );
            setFaculties(facultyList);
            setAssignments(
                Array.isArray(teacherAssignments)
                    ? teacherAssignments
                    : []
            );
        } catch (error) {
            console.log("LOAD MAJOR ASSIGNMENTS ERROR:", error);
            setFeedback({
                type: "error",
                text: "Không thể tải danh sách đề và ngành."
            });
        } finally {
            setLoading(false);
        }
    }, [teacherId]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const groups = useMemo(() => {
        const grouped = new Map();

        faculties.forEach(faculty => {
            const majors = Array.isArray(faculty.majors)
                ? faculty.majors
                : [];

            majors.forEach(major => {
                if (
                    faculty.id === undefined ||
                    faculty.id === null ||
                    major.id === undefined ||
                    major.id === null
                ) {
                    return;
                }

                const key = `${faculty.id}:${major.id}`;
                grouped.set(key, {
                    key,
                    facultyId: faculty.id,
                    majorId: major.id,
                    facultyName: faculty.name || "Khoa chưa xác định",
                    majorName: major.name || `Ngành ${major.id}`,
                    exams: []
                });
            });
        });

        exams.forEach(exam => {
            const key =
                `${exam.targetFacultyId || "unknown"}:` +
                `${exam.targetMajorId || "unknown"}`;

            if (!grouped.has(key)) {
                grouped.set(key, {
                    key,
                    facultyId: exam.targetFacultyId,
                    majorId: exam.targetMajorId,
                    facultyName: exam.targetFacultyName,
                    majorName: exam.targetMajorName,
                    exams: []
                });
            }

            grouped.get(key).exams.push(exam);
        });

        return Array.from(grouped.values()).sort(
            (left, right) =>
                left.facultyName.localeCompare(right.facultyName) ||
                left.majorName.localeCompare(right.majorName)
        );
    }, [exams, faculties]);

    const isExamAssigned = (exam, group) =>
        assignments.some(assignment => {
            if (
                !sameId(assignment.examId, exam.id) ||
                assignment.status !== "assigned"
            ) {
                return false;
            }

            const matchesMajor =
                sameId(assignment.facultyId, group.facultyId) &&
                sameId(assignment.majorId, group.majorId);
            const matchesLegacyClass =
                exam.classId &&
                sameId(assignment.classId, exam.classId);

            return matchesMajor || matchesLegacyClass;
        });

    const handleAssign = async (exam, group) => {
        if (assigningExamId) {
            return;
        }

        setAssigningExamId(exam.id);
        setFeedback(null);

        try {
            const result = await createAssignment({
                examId: exam.id,
                teacherId,
                classId: null,
                facultyId: group.facultyId,
                facultyName: group.facultyName,
                majorId: group.majorId,
                majorName: group.majorName,
                subjectId: exam.subjectId,
                title: exam.title || exam.name,
                duration: exam.duration
            });

            if (!result?.success) {
                setFeedback({
                    type: "error",
                    text: result?.message || "Không thể giao đề."
                });
                return;
            }

            const opened = await openExam(exam.id);

            if (!opened?.success) {
                const rollback = await deleteAssignment(
                    result.assignment.id
                );
                setFeedback({
                    type: "error",
                    text: rollback?.success
                        ? opened?.message || "Không thể mở đề cho sinh viên."
                        : "Không thể mở đề và không xóa được bản giao. Vui lòng kiểm tra lại."
                });
                return;
            }

            setFeedback({
                type: "success",
                text: `Đã giao "${exam.title || exam.name}" cho ngành ${group.majorName}.`
            });
            await loadData();
        } catch (error) {
            console.log("ASSIGN EXAM TO MAJOR ERROR:", error);
            setFeedback({
                type: "error",
                text: "Có lỗi khi giao đề. Vui lòng thử lại."
            });
        } finally {
            setAssigningExamId(null);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                    >
                        <Text style={styles.backText}>‹</Text>
                    </TouchableOpacity>
                    <View style={styles.headerCopy}>
                        <Text style={styles.title}>Giao đề theo ngành</Text>
                        <Text style={styles.subtitle}>
                            Chọn một ngành để xem đề và giao bài cho sinh viên thuộc ngành đó.
                        </Text>
                    </View>
                </View>

                <View style={styles.notice}>
                    <Text style={styles.noticeIcon}>ℹ</Text>
                    <Text style={styles.noticeText}>
                        Khi giao đề, đề sẽ được mở và chỉ hiển thị với sinh viên đúng khoa, ngành
                        (hoặc lớp nếu đề cũ được giao theo lớp).
                    </Text>
                </View>

                {feedback && (
                    <View
                        style={[
                            styles.feedback,
                            feedback.type === "error" &&
                                styles.feedbackError
                        ]}
                    >
                        <Text style={styles.feedbackText}>
                            {feedback.text}
                        </Text>
                    </View>
                )}

                {loading ? (
                    <ActivityIndicator
                        color="#2563EB"
                        size="large"
                        style={styles.loader}
                    />
                ) : groups.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>📝</Text>
                        <Text style={styles.emptyTitle}>
                            Chưa có ngành để giao đề
                        </Text>
                        <Text style={styles.emptyText}>
                            Hãy thêm khoa và ngành trước khi giao đề cho sinh viên.
                        </Text>
                    </View>
                ) : (
                    <>
                        <View style={styles.listHeader}>
                            <Text style={styles.listTitle}>
                                Danh sách ngành
                            </Text>
                            <Text style={styles.listMeta}>
                                {groups.length} ngành · {exams.length} đề
                            </Text>
                        </View>

                        {groups.map(group => {
                            const isExpanded =
                                expandedGroupKey === group.key;

                            return (
                                <View
                                    key={group.key}
                                    style={styles.groupCard}
                                >
                                    <TouchableOpacity
                                        accessibilityRole="button"
                                        accessibilityLabel={
                                            `${group.facultyName}, ngành ` +
                                            `${group.majorName}, ` +
                                            `${group.exams.length} đề`
                                        }
                                        accessibilityState={{
                                            expanded: isExpanded
                                        }}
                                        activeOpacity={0.8}
                                        onPress={() =>
                                            setExpandedGroupKey(
                                                isExpanded
                                                    ? null
                                                    : group.key
                                            )
                                        }
                                        style={styles.groupHeader}
                                    >
                                        <View style={styles.majorIcon}>
                                            <Text style={styles.majorIconText}>
                                                ⌂
                                            </Text>
                                        </View>
                                        <View style={styles.groupHeading}>
                                            <Text style={styles.facultyName}>
                                                {group.facultyName}
                                            </Text>
                                            <Text style={styles.majorName}>
                                                {group.majorName}
                                            </Text>
                                        </View>
                                        <View style={styles.groupActions}>
                                            <View style={styles.countBadge}>
                                                <Text style={styles.countText}>
                                                    {group.exams.length} đề
                                                </Text>
                                            </View>
                                            <Ionicons
                                                name={
                                                    isExpanded
                                                        ? "chevron-up"
                                                        : "chevron-down"
                                                }
                                                size={20}
                                                color="#66758B"
                                            />
                                        </View>
                                    </TouchableOpacity>

                                    {isExpanded && (
                                        group.exams.length > 0
                                            ? group.exams.map(exam => {
                                                const assigned =
                                                    isExamAssigned(exam, group);
                                                const canAssign =
                                                    Boolean(
                                                        group.facultyId &&
                                                        group.majorId &&
                                                        exam.subjectId &&
                                                        teacherId
                                                    );
                                                const isAssigning =
                                                    sameId(
                                                        assigningExamId,
                                                        exam.id
                                                    );

                                                return (
                                                    <View
                                                        key={String(exam.id)}
                                                        style={styles.examRow}
                                                    >
                                                        <View
                                                            style={styles.examInfo}
                                                        >
                                                            <Text
                                                                style={styles.examTitle}
                                                            >
                                                                {exam.title ||
                                                                    exam.name ||
                                                                    "Đề kiểm tra"}
                                                            </Text>
                                                            <Text
                                                                style={styles.examMeta}
                                                            >
                                                                {exam.subjectName ||
                                                                    exam.subject ||
                                                                    "Chưa xác định môn"}
                                                                {"  ·  "}
                                                                {exam.duration || 0} phút
                                                            </Text>
                                                            <Text
                                                                style={styles.examCode}
                                                            >
                                                                Mã đề:{" "}
                                                                {exam.code ||
                                                                    exam.examCode ||
                                                                    "—"}
                                                            </Text>
                                                        </View>
                                                        <TouchableOpacity
                                                            accessibilityRole="button"
                                                            disabled={
                                                                assigned ||
                                                                !canAssign ||
                                                                Boolean(
                                                                    assigningExamId
                                                                )
                                                            }
                                                            onPress={() =>
                                                                handleAssign(
                                                                    exam,
                                                                    group
                                                                )
                                                            }
                                                            style={[
                                                                styles.assignButton,
                                                                assigned &&
                                                                    styles.assignedButton,
                                                                (!canAssign ||
                                                                    Boolean(
                                                                        assigningExamId
                                                                    )) &&
                                                                    !assigned &&
                                                                    styles.disabledButton
                                                            ]}
                                                        >
                                                            {isAssigning ? (
                                                                <ActivityIndicator
                                                                    color="#FFFFFF"
                                                                    size="small"
                                                                />
                                                            ) : (
                                                                <Text
                                                                    style={[
                                                                        styles.assignButtonText,
                                                                        assigned &&
                                                                            styles.assignedButtonText
                                                                    ]}
                                                                >
                                                                    {assigned
                                                                        ? "Đã giao"
                                                                        : canAssign
                                                                          ? "Giao đề"
                                                                          : "Thiếu thông tin"}
                                                                </Text>
                                                            )}
                                                        </TouchableOpacity>
                                                    </View>
                                                );
                                            })
                                            : (
                                                <View style={styles.emptyGroup}>
                                                    <Text
                                                        style={styles.emptyGroupTitle}
                                                    >
                                                        Chưa có đề trong ngành này
                                                    </Text>
                                                    <Text
                                                        style={styles.emptyGroupText}
                                                    >
                                                        Đề được tạo và gắn với ngành này sẽ xuất hiện tại đây.
                                                    </Text>
                                                </View>
                                            )
                                    )}
                                </View>
                            );
                        })}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F7FB"
    },
    content: {
        padding: 18,
        paddingBottom: 36
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 18
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FFFFFF",
        marginRight: 12
    },
    backText: {
        color: "#1E3A8A",
        fontSize: 30,
        lineHeight: 34
    },
    headerCopy: {
        flex: 1
    },
    title: {
        color: "#102A56",
        fontSize: 23,
        fontWeight: "800"
    },
    subtitle: {
        color: "#66758B",
        fontSize: 13,
        lineHeight: 19,
        marginTop: 4
    },
    notice: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#E8F1FF",
        borderColor: "#C9DCFF",
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        marginBottom: 18
    },
    noticeIcon: {
        color: "#2563EB",
        fontSize: 17,
        fontWeight: "800",
        marginRight: 10
    },
    noticeText: {
        color: "#31527F",
        flex: 1,
        fontSize: 13,
        lineHeight: 19
    },
    listHeader: {
        alignItems: "baseline",
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
        marginTop: 4
    },
    listTitle: {
        color: "#102A56",
        fontSize: 16,
        fontWeight: "700"
    },
    listMeta: {
        color: "#66758B",
        fontSize: 12
    },
    feedback: {
        backgroundColor: "#EAF8F0",
        borderColor: "#B7E4C7",
        borderWidth: 1,
        borderRadius: 12,
        marginBottom: 16,
        padding: 12
    },
    feedbackError: {
        backgroundColor: "#FFF1F0",
        borderColor: "#F5C2C0"
    },
    feedbackText: {
        color: "#24583A",
        fontSize: 13,
        lineHeight: 19
    },
    loader: {
        marginTop: 48
    },
    emptyCard: {
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 28
    },
    emptyIcon: {
        fontSize: 34,
        marginBottom: 12
    },
    emptyTitle: {
        color: "#102A56",
        fontSize: 17,
        fontWeight: "700"
    },
    emptyText: {
        color: "#66758B",
        fontSize: 13,
        lineHeight: 20,
        marginTop: 8,
        textAlign: "center"
    },
    groupCard: {
        backgroundColor: "#FFFFFF",
        borderColor: "#E4EAF2",
        borderWidth: 1,
        borderRadius: 18,
        marginBottom: 16,
        overflow: "hidden"
    },
    groupHeader: {
        alignItems: "center",
        backgroundColor: "#F8FAFD",
        flexDirection: "row",
        padding: 16
    },
    majorIcon: {
        alignItems: "center",
        backgroundColor: "#E7F0FF",
        borderRadius: 13,
        height: 42,
        justifyContent: "center",
        marginRight: 12,
        width: 42
    },
    majorIconText: {
        color: "#2563EB",
        fontSize: 22,
        fontWeight: "700"
    },
    groupHeading: {
        flex: 1
    },
    groupActions: {
        alignItems: "center",
        flexDirection: "row",
        gap: 8
    },
    emptyGroup: {
        paddingHorizontal: 16,
        paddingVertical: 18
    },
    emptyGroupTitle: {
        color: "#344054",
        fontSize: 13,
        fontWeight: "700"
    },
    emptyGroupText: {
        color: "#66758B",
        fontSize: 12,
        lineHeight: 18,
        marginTop: 4
    },
    facultyName: {
        color: "#66758B",
        fontSize: 12
    },
    majorName: {
        color: "#102A56",
        fontSize: 16,
        fontWeight: "800",
        marginTop: 3
    },
    countBadge: {
        alignItems: "center",
        backgroundColor: "#E8F1FF",
        borderRadius: 12,
        height: 28,
        justifyContent: "center",
        minWidth: 28,
        paddingHorizontal: 8
    },
    countText: {
        color: "#2563EB",
        fontSize: 12,
        fontWeight: "700"
    },
    examRow: {
        alignItems: "center",
        borderBottomColor: "#EEF1F5",
        borderBottomWidth: 1,
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingVertical: 15
    },
    examInfo: {
        flex: 1,
        paddingRight: 10
    },
    examTitle: {
        color: "#1F2F46",
        fontSize: 14,
        fontWeight: "700"
    },
    examMeta: {
        color: "#66758B",
        fontSize: 12,
        marginTop: 5
    },
    examCode: {
        color: "#8A96A8",
        fontSize: 11,
        marginTop: 4
    },
    assignButton: {
        alignItems: "center",
        backgroundColor: "#2563EB",
        borderRadius: 10,
        justifyContent: "center",
        minHeight: 38,
        minWidth: 78,
        paddingHorizontal: 10
    },
    assignButtonText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700"
    },
    assignedButton: {
        backgroundColor: "#E7F5EC"
    },
    assignedButtonText: {
        color: "#21804A"
    },
    disabledButton: {
        backgroundColor: "#A8B4C4"
    }
});
