/**
 * ==========================================================
 * examService.js
 * ----------------------------------------------------------
 * Quản lý bài kiểm tra
 *
 * - AsyncStorage
 * - Thêm / sửa / xóa đề
 * - Mã đề thi
 * - Tìm đề theo mã
 * - Tìm kiếm đề
 * - Lọc theo khoa
 * - Lọc theo ngành
 * - Lọc theo môn
 * - Lọc theo lớp
 * - Lọc theo giảng viên
 * - Quản lý câu hỏi
 * - Mở / đóng đề
 * - Thống kê
 * ==========================================================
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isApiConfigured } from "./apiClient";


// ==========================================================
// STORAGE KEY
// ==========================================================

const EXAMS_KEY = "@DOAN2_EXAMS";


// ==========================================================
// DỮ LIỆU MẪU
// ==========================================================

const DEFAULT_EXAMS = [];


// ==========================================================
// CHUẨN HÓA MÃ ĐỀ
// ==========================================================

const normalizeExamCode = (code) => {
    return String(code || "")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "");
};


// ==========================================================
// CHUẨN HÓA ĐỀ
// ==========================================================

const normalizeExam = (exam = {}) => {

    const finalCode = normalizeExamCode(
        exam.examCode || exam.code
    );

    const finalQuestionCount =
        Number(exam.questionCount) >= 0
            ? Number(exam.questionCount)
            : Number(exam.totalQuestion) >= 0
                ? Number(exam.totalQuestion)
                : Array.isArray(exam.questions)
                    ? exam.questions.length
                    : 0;

    return {

        // --------------------------------------------------
        // ID
        // --------------------------------------------------

        id:
            exam.id ||
            `EXAM_${Date.now()}_${Math.floor(Math.random() * 1000)}`,

        // --------------------------------------------------
        // MÃ ĐỀ
        // --------------------------------------------------

        examCode: finalCode,

        // Giữ code để tương thích dữ liệu cũ
        code: finalCode,

        // --------------------------------------------------
        // TÊN ĐỀ
        // --------------------------------------------------

        title:
            exam.title ||
            exam.name ||
            "Bài kiểm tra",

        name:
            exam.name ||
            exam.title ||
            "Bài kiểm tra",

        // --------------------------------------------------
        // KHOA
        // --------------------------------------------------

        facultyId:
            exam.facultyId ??
            null,

        facultyName:
            exam.facultyName ||
            "",

        facultyCode:
            exam.facultyCode ||
            "",

        // --------------------------------------------------
        // NGÀNH
        // --------------------------------------------------

        majorId:
            exam.majorId ??
            exam.nganhId ??
            null,

        majorName:
            exam.majorName ||
            exam.major ||
            exam.nganh ||
            "",

        // --------------------------------------------------
        // MÔN
        // --------------------------------------------------

        subjectId:
            exam.subjectId ??
            null,

        subjectName:
            exam.subjectName ||
            exam.subject ||
            "",

        subjectCode:
            exam.subjectCode ||
            "",

        // --------------------------------------------------
        // LỚP
        // --------------------------------------------------

        classId:
            exam.classId ??
            null,

        className:
            exam.className ||
            exam.class ||
            "",

        // --------------------------------------------------
        // GIẢNG VIÊN
        // --------------------------------------------------

        teacherId:
            exam.teacherId ??
            null,

        teacherUsername:
            exam.teacherUsername ||
            "",

        teacherName:
            exam.teacherName ||
            "",

        // --------------------------------------------------
        // MÔ TẢ
        // --------------------------------------------------

        description:
            exam.description ||
            "",

        // --------------------------------------------------
        // THỜI GIAN
        // --------------------------------------------------

        duration:
            Number(exam.duration) > 0
                ? Number(exam.duration)
                : 30,

        // Giữ time để tương thích
        time:
            Number(exam.time) > 0
                ? Number(exam.time)
                : Number(exam.duration) > 0
                    ? Number(exam.duration)
                    : 30,

        // --------------------------------------------------
        // SỐ CÂU
        // --------------------------------------------------

        questionCount:
            finalQuestionCount,

        totalQuestion:
            finalQuestionCount,

        // --------------------------------------------------
        // MỨC ĐỘ
        // --------------------------------------------------

        difficulty:
            exam.difficulty ||
            "medium",

        difficultyText:
            exam.difficultyText ||
            "Trung bình",

        // --------------------------------------------------
        // TRẠNG THÁI
        // --------------------------------------------------

        status:
            exam.status ||
            "draft",

        // --------------------------------------------------
        // CÂU HỎI
        // --------------------------------------------------

        questions:
            Array.isArray(exam.questions)
                ? exam.questions
                : [],

        // --------------------------------------------------
        // ID CÂU HỎI
        // --------------------------------------------------

        questionIds:
            Array.isArray(exam.questionIds)
                ? exam.questionIds
                : Array.isArray(exam.questions)
                    ? exam.questions.map(
                        question => question.id
                    )
                    : [],

        // --------------------------------------------------
        // THỜI GIAN TẠO
        // --------------------------------------------------

        createdAt:
            exam.createdAt ||
            new Date().toISOString(),

        updatedAt:
            exam.updatedAt ||
            null,

        // --------------------------------------------------
        // FIELD KHÁC
        // --------------------------------------------------

        ...exam,

        // Quan trọng:
        // ép examCode/code sau ...exam để không bị ghi đè
        examCode: finalCode,

        code: finalCode,

        questionCount: finalQuestionCount,

        totalQuestion: finalQuestionCount
    };
};


// ==========================================================
// LẤY TOÀN BỘ ĐỀ
// ==========================================================

export const getExams = async () => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/exams");
            const list = Array.isArray(res?.data) ? res.data : [];
            return list.map(exam => normalizeExam(exam));
        } catch (error) {
            console.log("API getExams error:", error);
            return [];
        }
    }

    try {

        const data =
            await AsyncStorage.getItem(
                EXAMS_KEY
            );

        if (!data) {

            await AsyncStorage.setItem(
                EXAMS_KEY,
                JSON.stringify(DEFAULT_EXAMS)
            );

            return DEFAULT_EXAMS;
        }

        const parsed =
            JSON.parse(data);

        if (!Array.isArray(parsed)) {

            return [];
        }

        return parsed.map(
            exam => normalizeExam(exam)
        );

    } catch (error) {

        console.log(
            "GET EXAMS ERROR:",
            error
        );

        return [];
    }
};


// ==========================================================
// LƯU TOÀN BỘ ĐỀ
// ==========================================================

export const saveExams = async (exams) => {

    try {

        if (!Array.isArray(exams)) {

            return false;
        }

        await AsyncStorage.setItem(
            EXAMS_KEY,
            JSON.stringify(exams)
        );

        return true;

    } catch (error) {

        console.log(
            "SAVE EXAMS ERROR:",
            error
        );

        return false;
    }
};


// ==========================================================
// LẤY ĐỀ THEO ID
// ==========================================================

export const getExamById = async (id) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/exams/${id}`);
            return res?.data ? normalizeExam(res.data) : null;
        } catch (error) {
            console.log("API getExamById error:", error);
            return null;
        }
    }

    const exams =
        await getExams();

    return (
        exams.find(
            exam =>
                String(exam.id) ===
                String(id)
        ) || null
    );
};


// ==========================================================
// LẤY ĐỀ THEO MÃ ĐỀ
// ==========================================================
//
// Sinh viên dùng hàm này để tìm đề.
//
// Ví dụ:
//
// JAVA001
//
// ==========================================================

export const getExamByCode = async (examCode) => {

    if (isApiConfigured()) {
        try {
            const code = normalizeExamCode(examCode);
            if (!code) return null;
            const res = await apiRequest(`/api/exams/code/${encodeURIComponent(code)}`);
            return res?.data ? normalizeExam(res.data) : null;
        } catch (error) {
            console.log("API getExamByCode error:", error);
            return null;
        }
    }

    try {

        const exams =
            await getExams();

        const code =
            normalizeExamCode(examCode);

        if (!code) {

            return null;
        }

        return (
            exams.find(
                exam =>
                    normalizeExamCode(
                        exam.examCode ||
                        exam.code
                    ) === code
            ) || null
        );

    } catch (error) {

        console.log(
            "GET EXAM BY CODE ERROR:",
            error
        );

        return null;
    }
};


// ==========================================================
// KIỂM TRA MÃ ĐỀ ĐÃ TỒN TẠI
// ==========================================================

export const isExamCodeExist = async (
    examCode,
    excludeId = null
) => {

    try {

        const exams =
            await getExams();

        const code =
            normalizeExamCode(examCode);

        if (!code) {

            return false;
        }

        return exams.some(
            exam =>
                normalizeExamCode(
                    exam.examCode ||
                    exam.code
                ) === code &&
                (
                    excludeId === null ||
                    String(exam.id) !==
                    String(excludeId)
                )
        );

    } catch (error) {

        console.log(
            "CHECK EXAM CODE ERROR:",
            error
        );

        return false;
    }
};


// ==========================================================
// THÊM ĐỀ
// ==========================================================

export const addExam = async (exam) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest("/api/exams", {
                method: "POST",
                body: exam
            });
            return {
                success: true,
                message: "Tạo đề kiểm tra thành công.",
                data: res?.data ? normalizeExam(res.data) : null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể tạo đề kiểm tra.",
                data: null
            };
        }
    }

    try {

        if (!exam) {

            return {
                success: false,
                message:
                    "Dữ liệu đề kiểm tra không hợp lệ.",
                data: null
            };
        }


        // --------------------------------------------------
        // KIỂM TRA MÃ ĐỀ
        // --------------------------------------------------

        const examCode =
            normalizeExamCode(
                exam.examCode ||
                exam.code
            );


        if (!examCode) {

            return {
                success: false,
                message:
                    "Vui lòng nhập mã đề thi.",
                data: null
            };
        }


        // --------------------------------------------------
        // KIỂM TRA TÊN ĐỀ
        // --------------------------------------------------

        const title =
            String(
                exam.title ||
                exam.name ||
                ""
            ).trim();


        if (!title) {

            return {
                success: false,
                message:
                    "Vui lòng nhập tên đề thi.",
                data: null
            };
        }


        const exams =
            await getExams();


        // --------------------------------------------------
        // KIỂM TRA MÃ ĐỀ TRÙNG
        // --------------------------------------------------

        const codeExists =
            exams.some(
                item =>
                    normalizeExamCode(
                        item.examCode ||
                        item.code
                    ) === examCode
            );


        if (codeExists) {

            return {
                success: false,
                message:
                    "Mã đề đã tồn tại. Vui lòng nhập mã khác.",
                data: null
            };
        }


        // --------------------------------------------------
        // TẠO ĐỀ
        // --------------------------------------------------

        const newExam =
            normalizeExam({

                ...exam,

                id:
                    exam.id ||
                    `EXAM_${Date.now()}`,

                examCode:
                    examCode,

                code:
                    examCode,

                title:
                    title,

                name:
                    title,

                createdAt:
                    exam.createdAt ||
                    new Date().toISOString(),

                updatedAt:
                    null

            });


        // --------------------------------------------------
        // THÊM
        // --------------------------------------------------

        exams.push(
            newExam
        );


        // --------------------------------------------------
        // LƯU
        // --------------------------------------------------

        const saved =
            await saveExams(exams);


        if (!saved) {

            return {
                success: false,
                message:
                    "Không thể lưu đề kiểm tra.",
                data: null
            };
        }


        return {

            success: true,

            message:
                "Tạo đề kiểm tra thành công.",

            data:
                newExam
        };

    } catch (error) {

        console.log(
            "ADD EXAM ERROR:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi xảy ra khi tạo đề.",

            data:
                null
        };
    }
};


// ==========================================================
// CẬP NHẬT ĐỀ
// ==========================================================

export const updateExam = async (
    id,
    data
) => {

    if (isApiConfigured()) {
        try {
            const res = await apiRequest(`/api/exams/${id}`, {
                method: "PUT",
                body: data
            });
            return {
                success: true,
                message: "Cập nhật đề thành công.",
                data: res?.data ? normalizeExam(res.data) : null
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể cập nhật đề.",
                data: null
            };
        }
    }

    try {

        const exams =
            await getExams();


        const index =
            exams.findIndex(
                exam =>
                    String(exam.id) ===
                    String(id)
            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề kiểm tra.",

                data:
                    null
            };
        }


        const currentExam =
            exams[index];


        // --------------------------------------------------
        // MÃ ĐỀ MỚI
        // --------------------------------------------------

        const finalCode =
            normalizeExamCode(
                data?.examCode ||
                data?.code ||
                currentExam.examCode ||
                currentExam.code
            );


        if (!finalCode) {

            return {

                success: false,

                message:
                    "Vui lòng nhập mã đề thi.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // TÊN ĐỀ
        // --------------------------------------------------

        const finalTitle =
            String(
                data?.title ||
                data?.name ||
                currentExam.title ||
                ""
            ).trim();


        if (!finalTitle) {

            return {

                success: false,

                message:
                    "Vui lòng nhập tên đề thi.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // KIỂM TRA MÃ TRÙNG
        // --------------------------------------------------

        const codeExists =
            exams.some(
                (exam, examIndex) =>

                    examIndex !== index &&

                    normalizeExamCode(
                        exam.examCode ||
                        exam.code
                    ) === finalCode
            );


        if (codeExists) {

            return {

                success: false,

                message:
                    "Mã đề đã tồn tại.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // CẬP NHẬT
        // --------------------------------------------------

        const updatedExam =
            normalizeExam({

                ...currentExam,

                ...data,

                id:
                    currentExam.id,

                examCode:
                    finalCode,

                code:
                    finalCode,

                title:
                    finalTitle,

                name:
                    finalTitle,

                updatedAt:
                    new Date().toISOString()

            });


        exams[index] =
            updatedExam;


        // --------------------------------------------------
        // LƯU
        // --------------------------------------------------

        const saved =
            await saveExams(exams);


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu thay đổi.",

                data:
                    null
            };
        }


        return {

            success: true,

            message:
                "Cập nhật đề thành công.",

            data:
                updatedExam
        };

    } catch (error) {

        console.log(
            "UPDATE EXAM ERROR:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi khi cập nhật đề.",

            data:
                null
        };
    }
};


// ==========================================================
// XÓA ĐỀ
// ==========================================================

export const deleteExam = async (
    id
) => {

    if (isApiConfigured()) {
        try {
            await apiRequest(`/api/exams/${id}`, { method: "DELETE" });
            return {
                success: true,
                message: "Xóa đề thành công."
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || "Không thể xóa đề."
            };
        }
    }

    try {

        const exams =
            await getExams();


        const newExams =
            exams.filter(
                exam =>
                    String(exam.id) !==
                    String(id)
            );


        if (
            newExams.length ===
            exams.length
        ) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề kiểm tra.",

                data:
                    null
            };
        }


        const saved =
            await saveExams(
                newExams
            );


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể xóa đề.",

                data:
                    null
            };
        }


        return {

            success: true,

            message:
                "Xóa đề thành công.",

            data:
                id
        };

    } catch (error) {

        console.log(
            "DELETE EXAM ERROR:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi khi xóa đề.",

            data:
                null
        };
    }
};


// ==========================================================
// TÌM KIẾM ĐỀ
// ==========================================================

export const searchExam = async (
    keyword
) => {

    const exams =
        await getExams();


    const search =
        String(
            keyword || ""
        )
            .trim()
            .toLowerCase();


    if (!search) {

        return exams;
    }


    return exams.filter(
        exam => {

            const title =
                String(
                    exam.title || ""
                )
                    .toLowerCase();

            const code =
                String(
                    exam.examCode ||
                    exam.code ||
                    ""
                )
                    .toLowerCase();

            const subject =
                String(
                    exam.subjectName || ""
                )
                    .toLowerCase();

            const className =
                String(
                    exam.className || ""
                )
                    .toLowerCase();

            const faculty =
                String(
                    exam.facultyName || ""
                )
                    .toLowerCase();

            const major =
                String(
                    exam.majorName || ""
                )
                    .toLowerCase();

            return (
                title.includes(search) ||
                code.includes(search) ||
                subject.includes(search) ||
                className.includes(search) ||
                faculty.includes(search) ||
                major.includes(search)
            );
        }
    );
};


// ==========================================================
// LỌC THEO KHOA
// ==========================================================

export const getExamsByFaculty = async (
    facultyId
) => {

    const exams =
        await getExams();


    return exams.filter(
        exam =>
            String(exam.facultyId) ===
            String(facultyId)
    );
};


// ==========================================================
// LỌC THEO NGÀNH
// ==========================================================

export const getExamsByMajor = async (
    majorId
) => {

    const exams =
        await getExams();


    return exams.filter(
        exam =>
            String(exam.majorId) ===
            String(majorId)
    );
};


// ==========================================================
// LỌC THEO MÔN
// ==========================================================

export const getExamBySubject = async (
    subjectId
) => {

    const exams =
        await getExams();


    return exams.filter(
        exam =>
            String(exam.subjectId) ===
            String(subjectId)
    );
};


// ==========================================================
// LỌC THEO LỚP
// ==========================================================

export const getExamsByClass = async (
    classId
) => {

    const exams =
        await getExams();


    return exams.filter(
        exam =>
            String(exam.classId) ===
            String(classId)
    );
};


// ==========================================================
// LỌC THEO KHOA + MÔN
// ==========================================================

export const getExamsByFacultyAndSubject =
    async (
        facultyId,
        subjectId
    ) => {

        const exams =
            await getExams();


        return exams.filter(
            exam =>
                String(exam.facultyId) ===
                    String(facultyId) &&

                String(exam.subjectId) ===
                    String(subjectId)
        );
    };


// ==========================================================
// LỌC THEO KHOA + MÔN + LỚP
// ==========================================================

export const getExamsByFacultySubjectClass =
    async (
        facultyId,
        subjectId,
        classId
    ) => {

        const exams =
            await getExams();


        return exams.filter(
            exam =>
                String(exam.facultyId) ===
                    String(facultyId) &&

                String(exam.subjectId) ===
                    String(subjectId) &&

                String(exam.classId) ===
                    String(classId)
        );
    };


// ==========================================================
// THEO GIẢNG VIÊN
// ==========================================================

export const getExamByTeacher = async (
    teacherId
) => {

    const exams =
        await getExams();


    return exams.filter(
        exam =>
            exam.isShared === true ||
            String(exam.teacherId) ===
            String(teacherId)
    );
};


// ==========================================================
// THEO GIẢNG VIÊN + TRẠNG THÁI
// ==========================================================

export const getExamsByTeacherAndStatus =
    async (
        teacherId,
        status
    ) => {

        const exams =
            await getExams();


        return exams.filter(
            exam =>

                String(exam.teacherId) ===
                    String(teacherId) &&

                exam.status === status
        );
    };


// ==========================================================
// THÊM CÂU HỎI VÀO ĐỀ
// ==========================================================

export const addQuestionToExam = async (
    examId,
    question
) => {

    try {

        const exams =
            await getExams();


        const index =
            exams.findIndex(
                exam =>
                    String(exam.id) ===
                    String(examId)
            );


        if (index === -1) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề.",

                data:
                    null
            };
        }


        if (!question) {

            return {

                success: false,

                message:
                    "Câu hỏi không hợp lệ.",

                data:
                    null
            };
        }


        const exam =
            exams[index];


        const questions =
            Array.isArray(
                exam.questions
            )
                ? [
                    ...exam.questions
                ]
                : [];


        const questionIds =
            Array.isArray(
                exam.questionIds
            )
                ? [
                    ...exam.questionIds
                ]
                : [];


        const questionId =
            question.id ||
            `QUESTION_${Date.now()}`;


        const newQuestion = {

            ...question,

            id:
                questionId
        };


        questions.push(
            newQuestion
        );


        if (
            !questionIds.some(
                id =>
                    String(id) ===
                    String(questionId)
            )
        ) {

            questionIds.push(
                questionId
            );
        }


        exams[index] = {

            ...exam,

            questions,

            questionIds,

            questionCount:
                questions.length,

            totalQuestion:
                questions.length,

            updatedAt:
                new Date().toISOString()

        };


        const saved =
            await saveExams(exams);


        if (!saved) {

            return {

                success: false,

                message:
                    "Không thể lưu câu hỏi.",

                data:
                    null
            };
        }


        return {

            success: true,

            message:
                "Thêm câu hỏi thành công.",

            data:
                newQuestion,

            exam:
                exams[index]

        };

    } catch (error) {

        console.log(
            "ADD QUESTION TO EXAM ERROR:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi khi thêm câu hỏi.",

            data:
                null
        };
    }
};


// ==========================================================
// XÓA CÂU HỎI KHỎI ĐỀ
// ==========================================================

export const removeQuestionFromExam =
    async (
        examId,
        questionId
    ) => {

        try {

            const exams =
                await getExams();


            const index =
                exams.findIndex(
                    exam =>
                        String(exam.id) ===
                        String(examId)
                );


            if (index === -1) {

                return {

                    success: false,

                    message:
                        "Không tìm thấy đề.",

                    data:
                        null
                };
            }


            const exam =
                exams[index];


            const questions =
                Array.isArray(
                    exam.questions
                )
                    ? exam.questions.filter(
                        question =>
                            String(question.id) !==
                            String(questionId)
                    )
                    : [];


            const questionIds =
                questions.map(
                    question =>
                        question.id
                );


            exams[index] = {

                ...exam,

                questions,

                questionIds,

                questionCount:
                    questions.length,

                totalQuestion:
                    questions.length,

                updatedAt:
                    new Date().toISOString()

            };


            const saved =
                await saveExams(exams);


            if (!saved) {

                return {

                    success: false,

                    message:
                        "Không thể xóa câu hỏi.",

                    data:
                        null
                };
            }


            return {

                success: true,

                message:
                    "Xóa câu hỏi thành công.",

                data:
                    questionId,

                exam:
                    exams[index]

            };

        } catch (error) {

            console.log(
                "REMOVE QUESTION ERROR:",
                error
            );

            return {

                success: false,

                message:
                    "Có lỗi khi xóa câu hỏi.",

                data:
                    null
            };
        }
    };


// ==========================================================
// CẬP NHẬT CÂU HỎI
// ==========================================================

export const updateQuestionInExam =
    async (
        examId,
        questionId,
        questionData
    ) => {

        try {

            const exams =
                await getExams();


            const examIndex =
                exams.findIndex(
                    exam =>
                        String(exam.id) ===
                        String(examId)
                );


            if (examIndex === -1) {

                return {

                    success: false,

                    message:
                        "Không tìm thấy đề.",

                    data:
                        null
                };
            }


            const exam =
                exams[examIndex];


            const questions =
                Array.isArray(
                    exam.questions
                )
                    ? [
                        ...exam.questions
                    ]
                    : [];


            const questionIndex =
                questions.findIndex(
                    question =>
                        String(question.id) ===
                        String(questionId)
                );


            if (questionIndex === -1) {

                return {

                    success: false,

                    message:
                        "Không tìm thấy câu hỏi.",

                    data:
                        null
                };
            }


            questions[questionIndex] = {

                ...questions[questionIndex],

                ...questionData,

                id:
                    questions[questionIndex].id

            };


            exams[examIndex] = {

                ...exam,

                questions,

                questionIds:
                    questions.map(
                        question =>
                            question.id
                    ),

                questionCount:
                    questions.length,

                totalQuestion:
                    questions.length,

                updatedAt:
                    new Date().toISOString()

            };


            const saved =
                await saveExams(exams);


            if (!saved) {

                return {

                    success: false,

                    message:
                        "Không thể cập nhật câu hỏi.",

                    data:
                        null
                };
            }


            return {

                success: true,

                message:
                    "Cập nhật câu hỏi thành công.",

                data:
                    questions[questionIndex],

                exam:
                    exams[examIndex]

            };

        } catch (error) {

            console.log(
                "UPDATE QUESTION ERROR:",
                error
            );

            return {

                success: false,

                message:
                    "Có lỗi khi cập nhật câu hỏi.",

                data:
                    null
            };
        }
    };


// ==========================================================
// LẤY CÂU HỎI CỦA ĐỀ
// ==========================================================

export const getQuestionsByExam = async (
    examId
) => {

    const exam =
        await getExamById(
            examId
        );


    if (!exam) {

        return [];
    }


    return Array.isArray(
        exam.questions
    )
        ? exam.questions
        : [];
};


// ==========================================================
// ĐẾM ĐỀ
// ==========================================================

export const countExam = async () => {

    const exams =
        await getExams();

    return exams.length;
};


// Alias
export const countExams = async () => {

    return await countExam();
};


// ==========================================================
// ĐẾM ĐỀ THEO KHOA
// ==========================================================

export const countExamsByFaculty = async (
    facultyId
) => {

    const exams =
        await getExamsByFaculty(
            facultyId
        );

    return exams.length;
};


// ==========================================================
// ĐẾM ĐỀ THEO NGÀNH
// ==========================================================

export const countExamsByMajor = async (
    majorId
) => {

    const exams =
        await getExamsByMajor(
            majorId
        );

    return exams.length;
};


// ==========================================================
// ĐẾM ĐỀ THEO MÔN
// ==========================================================

export const countExamsBySubject = async (
    subjectId
) => {

    const exams =
        await getExamBySubject(
            subjectId
        );

    return exams.length;
};


// ==========================================================
// ĐẾM ĐỀ THEO LỚP
// ==========================================================

export const countExamsByClass = async (
    classId
) => {

    const exams =
        await getExamsByClass(
            classId
        );

    return exams.length;
};


// ==========================================================
// ĐẾM ĐỀ CỦA GIẢNG VIÊN
// ==========================================================

export const countExamsByTeacher = async (
    teacherId
) => {

    const exams =
        await getExamByTeacher(
            teacherId
        );

    return exams.length;
};


// ==========================================================
// MỞ ĐỀ
// ==========================================================

export const openExam = async (
    id
) => {

    return await updateExam(
        id,
        {
            status: "active"
        }
    );
};


// ==========================================================
// ĐÓNG ĐỀ
// ==========================================================

export const closeExam = async (
    id
) => {

    return await updateExam(
        id,
        {
            status: "closed"
        }
    );
};


// ==========================================================
// PHÁT HÀNH ĐỀ
// ==========================================================

export const publishExam = async (
    id
) => {

    return await updateExam(
        id,
        {
            status: "published"
        }
    );
};


// ==========================================================
// ĐƯA ĐỀ VỀ NHÁP
// ==========================================================

export const draftExam = async (
    id
) => {

    return await updateExam(
        id,
        {
            status: "draft"
        }
    );
};


// ==========================================================
// KIỂM TRA ĐỀ ĐANG MỞ
// ==========================================================

export const isExamOpen = async (
    id
) => {

    const exam =
        await getExamById(
            id
        );


    if (!exam) {

        return false;
    }


    return (
        exam.status === "active" ||
        exam.status === "published"
    );
};


// ==========================================================
// TÌM ĐỀ CHO SINH VIÊN
// ==========================================================
//
// Kiểm tra:
//
// 1. Mã đề
// 2. Đề tồn tại
// 3. Đề đang mở
// 4. Khoa
// 5. Ngành
//
// ==========================================================

export const findExamForStudent = async (
    examCode,
    facultyId = null,
    majorId = null
) => {

    try {

        const exam =
            await getExamByCode(
                examCode
            );


        // --------------------------------------------------
        // Không tìm thấy mã
        // --------------------------------------------------

        if (!exam) {

            return {

                success: false,

                message:
                    "Không tìm thấy đề thi với mã này.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // Kiểm tra trạng thái
        // --------------------------------------------------

        if (
            exam.status &&
            exam.status !== "active" &&
            exam.status !== "published"
        ) {

            return {

                success: false,

                message:
                    "Đề thi hiện không mở cho sinh viên.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // Kiểm tra Khoa
        // --------------------------------------------------

        if (
            facultyId &&
            exam.facultyId &&
            String(exam.facultyId) !==
                String(facultyId)
        ) {

            return {

                success: false,

                message:
                    "Đề thi không thuộc Khoa bạn đã chọn.",

                data:
                    null
            };
        }


        // --------------------------------------------------
        // Kiểm tra Ngành
        // --------------------------------------------------

        if (
            majorId &&
            exam.majorId &&
            String(exam.majorId) !==
                String(majorId)
        ) {

            return {

                success: false,

                message:
                    "Đề thi không thuộc Ngành bạn đã chọn.",

                data:
                    null
            };
        }


        return {

            success: true,

            message:
                "Tìm thấy đề thi.",

            data:
                exam
        };

    } catch (error) {

        console.log(
            "FIND EXAM FOR STUDENT ERROR:",
            error
        );

        return {

            success: false,

            message:
                "Có lỗi xảy ra khi tìm đề.",

            data:
                null
        };
    }
};


// ==========================================================
// XÓA TOÀN BỘ
// ==========================================================

export const clearExams = async () => {

    try {

        await AsyncStorage.removeItem(
            EXAMS_KEY
        );

        return true;

    } catch (error) {

        console.log(
            "CLEAR EXAMS ERROR:",
            error
        );

        return false;
    }
};


// ==========================================================
// EXPORT KEY
// ==========================================================

export {
    EXAMS_KEY
};