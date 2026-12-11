/**
 * ============================================================
 * exams.js
 * ------------------------------------------------------------
 * Dữ liệu đề thi mặc định của hệ thống.
 *
 * code: Mã đề thi - sinh viên dùng mã này để vào làm bài.
 * facultyId: Khoa
 * majorId: Ngành
 * classId: Lớp
 * teacherId: Giảng viên tạo đề
 * ============================================================
 */

const exams = [
    {
        id: "EX001",

        // =========================
        // THÔNG TIN ĐỀ THI
        // =========================
        code: "APP001",

        title: "Kiểm tra Phát triển ứng dụng",

        description:
            "Bài kiểm tra kiến thức cơ bản về phát triển ứng dụng.",

        subjectId: "SUB001",
        subjectName: "Phát triển ứng dụng",

        // =========================
        // ĐỐI TƯỢNG
        // =========================
        facultyId: "CNTT",
        majorId: "CNPM",
        classId: "L01",

        // =========================
        // GIẢNG VIÊN
        // =========================
        teacherId: "GV001",
        teacherName: "Nguyễn Văn A",

        // =========================
        // CÂU HỎI
        // =========================
        questionIds: [
            "Q001",
            "Q002",
            "Q003",
            "Q004",
            "Q005"
        ],

        questions: [],

        // =========================
        // THỜI GIAN
        // =========================
        duration: 30,

        startTime: null,
        endTime: null,

        // =========================
        // TRẠNG THÁI
        // =========================
        status: "published",

        published: true,

        // =========================
        // NGÀY TẠO
        // =========================
        createdAt: "2026-09-01T08:00:00.000Z",

        updatedAt: "2026-09-01T08:00:00.000Z"
    },

    {
        id: "EX002",

        code: "APP002",

        title: "Kiểm tra SDLC và Agile",

        description:
            "Bài kiểm tra kiến thức về SDLC, Agile và Scrum.",

        subjectId: "SUB001",
        subjectName: "Phát triển ứng dụng",

        facultyId: "CNTT",
        majorId: "CNPM",
        classId: "L01",

        teacherId: "GV001",
        teacherName: "Nguyễn Văn A",

        questionIds: [
            "Q006",
            "Q007",
            "Q008",
            "Q009",
            "Q010"
        ],

        questions: [],

        duration: 20,

        startTime: null,
        endTime: null,

        status: "published",

        published: true,

        createdAt: "2026-09-01T09:00:00.000Z",

        updatedAt: "2026-09-01T09:00:00.000Z"
    }
];

export default exams;