/**
 * ============================================================
 * StudentSubjectScreen.js
 * ------------------------------------------------------------
 * Màn hình chọn môn học dành cho sinh viên.
 *
 * Luồng:
 * StudentHome
 *      ↓
 * StudentSubject
 *      ↓
 * ExamList
 *
 * Chức năng:
 * - Hiển thị danh sách môn học
 * - Chọn môn
 * - Chuyển sang ExamList
 * ============================================================
 */

import React, { useCallback, useState } from "react";

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { getSubjects } from "../../services/subjectService";
import {
    getCurrentStoredUser
} from "../../services/storageService";
import {
    getSubjectAssignmentsForStudent
} from "../../services/subjectAssignmentService";


export default function StudentSubjectScreen({
    navigation,
    user
}) {

    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(true);


    // ========================================================
    // LOAD MÔN HỌC
    // ========================================================

    useFocusEffect(
        useCallback(() => {
            let isActive = true;

            const loadSubjects = async () => {
                try {
                    setLoading(true);

                    const currentUser =
                        user || await getCurrentStoredUser();
                    const [
                        data,
                        assignments
                    ] = await Promise.all([
                        getSubjects(),
                        getSubjectAssignmentsForStudent(currentUser)
                    ]);
                    const assignedSubjectIds = new Set(
                        assignments.map(
                            assignment =>
                                String(assignment.subjectId)
                        )
                    );

                    if (isActive) {
                        setSubjects(
                            (Array.isArray(data) ? data : [])
                                .filter(subject =>
                                    subject.status !== "inactive" &&
                                    assignedSubjectIds.has(
                                        String(subject.id)
                                    )
                                )
                        );
                    }
                } catch (error) {
                    console.log(
                        "Lỗi tải môn học:",
                        error
                    );

                    if (isActive) {
                        Alert.alert(
                            "Lỗi",
                            "Không thể tải danh sách môn học."
                        );
                        setSubjects([]);
                    }
                } finally {
                    if (isActive) {
                        setLoading(false);
                    }
                }
            };

            loadSubjects();

            return () => {
                isActive = false;
            };
        }, [
            user?.classId,
            user?.classCode,
            user?.className,
            user?.id
        ])
    );


    // ========================================================
    // CHỌN MÔN
    // ========================================================

    const handleSelectSubject = (subject) => {

        navigation.navigate(
            "ExamList",
            {
                subjectId: subject.id,
                subjectName:
                    subject.subjectName ||
                    subject.name ||
                    "",
                subjectCode:
                    subject.subjectCode ||
                    subject.code ||
                    ""
            }
        );

    };


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <View style={styles.center}>

                <ActivityIndicator
                    size="large"
                    color="#2196F3"
                />

                <Text style={styles.loadingText}>
                    Đang tải môn học...
                </Text>

            </View>

        );

    }


    // ========================================================
    // GIAO DIỆN
    // ========================================================

    return (

        <View style={styles.container}>

            {/* HEADER */}

            <View style={styles.header}>

                <TouchableOpacity
                    onPress={() =>
                        navigation.goBack()
                    }
                >

                    <Text style={styles.back}>
                        ‹
                    </Text>

                </TouchableOpacity>

                <Text style={styles.headerTitle}>
                    MÔN HỌC
                </Text>

                <View style={{ width: 35 }} />

            </View>


            <ScrollView
                contentContainerStyle={
                    styles.content
                }
            >

                <Text style={styles.title}>
                    Chọn môn học
                </Text>

                <Text style={styles.description}>
                    Chọn môn học để xem các bài kiểm tra
                    và đề được giảng viên giao.
                </Text>


                {/* ==================================================
                    KHÔNG CÓ MÔN
                ================================================== */}

                {subjects.length === 0 ? (

                    <View style={styles.emptyCard}>

                        <Text style={styles.emptyIcon}>
                            📚
                        </Text>

                        <Text style={styles.emptyTitle}>
                            Chưa có môn học
                        </Text>

                        <Text style={styles.emptyText}>
                            Giảng viên chưa phân công môn học
                            cho lớp của bạn.
                        </Text>

                    </View>

                ) : (

                    /* ==================================================
                       DANH SÁCH MÔN
                    ================================================== */

                    subjects.map((subject, index) => (

                        <TouchableOpacity
                            key={
                                String(
                                    subject.id ??
                                    index
                                )
                            }
                            style={styles.subjectCard}
                            activeOpacity={0.8}
                            onPress={() =>
                                handleSelectSubject(
                                    subject
                                )
                            }
                        >

                            {/* ICON */}

                            <View style={styles.iconBox}>

                                <Text style={styles.icon}>
                                    📚
                                </Text>

                            </View>


                            {/* THÔNG TIN */}

                            <View style={styles.subjectInfo}>

                                <Text
                                    style={
                                        styles.subjectName
                                    }
                                >
                                    {subject.subjectName ||
                                        subject.name ||
                                        "Chưa đặt tên"}
                                </Text>


                                {(subject.subjectCode ||
                                    subject.code) ? (

                                    <Text
                                        style={
                                            styles.subjectCode
                                        }
                                    >
                                        Mã môn:{" "}
                                        {subject.subjectCode ||
                                            subject.code}
                                    </Text>

                                ) : null}


                                {subject.description ? (

                                    <Text
                                        style={
                                            styles.subjectDescription
                                        }
                                        numberOfLines={2}
                                    >
                                        {
                                            subject.description
                                        }
                                    </Text>

                                ) : null}

                            </View>


                            {/* MŨI TÊN */}

                            <Text style={styles.arrow}>
                                ›
                            </Text>

                        </TouchableOpacity>

                    ))

                )}

            </ScrollView>

        </View>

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


    center: {

        flex: 1,

        justifyContent: "center",

        alignItems: "center",

        backgroundColor: "#F5F7FA"

    },


    loadingText: {

        marginTop: 10,

        color: "#666",

        fontSize: 16

    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {

        height: 65,

        backgroundColor: "#2196F3",

        flexDirection: "row",

        alignItems: "center",

        justifyContent: "space-between",

        paddingHorizontal: 15,

        elevation: 4

    },


    back: {

        color: "#FFFFFF",

        fontSize: 40,

        lineHeight: 40,

        width: 35

    },


    headerTitle: {

        color: "#FFFFFF",

        fontSize: 20,

        fontWeight: "bold"

    },


    // ========================================================
    // CONTENT
    // ========================================================

    content: {

        padding: 20,

        paddingBottom: 40

    },


    title: {

        fontSize: 28,

        fontWeight: "bold",

        color: "#005BAC",

        marginBottom: 8

    },


    description: {

        color: "#666",

        fontSize: 15,

        lineHeight: 22,

        marginBottom: 25

    },


    // ========================================================
    // SUBJECT CARD
    // ========================================================

    subjectCard: {

        backgroundColor: "#FFFFFF",

        borderRadius: 14,

        padding: 16,

        marginBottom: 15,

        flexDirection: "row",

        alignItems: "center",

        elevation: 3,

        shadowColor: "#000",

        shadowOffset: {

            width: 0,

            height: 2

        },

        shadowOpacity: 0.08,

        shadowRadius: 4

    },


    iconBox: {

        width: 55,

        height: 55,

        borderRadius: 12,

        backgroundColor: "#E3F2FD",

        justifyContent: "center",

        alignItems: "center",

        marginRight: 15

    },


    icon: {

        fontSize: 28

    },


    subjectInfo: {

        flex: 1

    },


    subjectName: {

        fontSize: 18,

        fontWeight: "bold",

        color: "#222",

        marginBottom: 5

    },


    subjectCode: {

        fontSize: 14,

        color: "#2196F3",

        marginBottom: 4

    },


    subjectDescription: {

        fontSize: 13,

        color: "#777",

        lineHeight: 18

    },


    arrow: {

        fontSize: 35,

        color: "#2196F3",

        marginLeft: 8

    },


    // ========================================================
    // EMPTY
    // ========================================================

    emptyCard: {

        backgroundColor: "#FFFFFF",

        padding: 30,

        borderRadius: 15,

        alignItems: "center",

        elevation: 2,

        marginTop: 10

    },


    emptyIcon: {

        fontSize: 50,

        marginBottom: 15

    },


    emptyTitle: {

        fontSize: 20,

        fontWeight: "bold",

        color: "#333",

        marginBottom: 8

    },


    emptyText: {

        fontSize: 15,

        color: "#777",

        textAlign: "center",

        lineHeight: 22

    }

});