require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("../src/lib/prisma");
const {
  gradeQuestions,
  createLearningPath,
  getNextDifficulty,
} = require("../src/services/adaptiveEngine");

const DEFAULT_PERMISSIONS = {
  superadmin: {
    managePermissions: true,
    viewPermissions: true,
  },
  teacher: {
    viewDashboard: true,
    viewStudents: true,
    manageStudents: true,
    manageStudentCode: true,
    manageStudentFaculty: true,
    manageStudentMajor: true,
    manageStudentClass: true,
    manageSubjects: true,
    viewQuestions: true,
    createQuestion: true,
    editQuestion: true,
    deleteQuestion: true,
    viewExams: true,
    createExam: true,
    editExam: true,
    deleteExam: true,
    assignExam: true,
    viewResults: true,
    viewStatistics: true,
    viewProgress: true,
  },
  student: {
    viewDashboard: true,
    viewSubjects: true,
    viewExams: true,
    enterExamCode: true,
    takeExam: true,
    viewScore: true,
    viewResult: true,
    viewLearningPath: true,
    viewProgress: true,
    viewProfile: true,
    viewStudentCode: true,
    viewStudentFaculty: true,
    viewStudentMajor: true,
  },
};

const FACULTIES = [
  {
    id: "CNTT",
    code: "CNTT",
    name: "Công nghệ thông tin",
    majors: [
      { id: "CNPM", code: "CNPM", name: "Công nghệ phần mềm" },
      { id: "HTTT", code: "HTTT", name: "Hệ thống thông tin" },
      { id: "KHMT", code: "KHMT", name: "Khoa học máy tính" },
      { id: "ATTT", code: "ATTT", name: "An toàn thông tin" },
    ],
  },
  {
    id: "KT",
    code: "KT",
    name: "Kinh tế",
    majors: [
      { id: "QTKD", code: "QTKD", name: "Quản trị kinh doanh" },
      { id: "KT", code: "KT", name: "Kế toán" },
      { id: "TCNH", code: "TCNH", name: "Tài chính - Ngân hàng" },
      { id: "MKT", code: "MKT", name: "Marketing" },
    ],
  },
];

const SUBJECTS = [
  {
    id: "SUBJ_JAVA",
    code: "JAVA101",
    name: "Lập trình Java",
    facultyId: "CNTT",
    majorId: "CNPM",
    image: "java.png",
  },
  {
    id: "SUBJ_WEB",
    code: "WEB101",
    name: "Phát triển Web",
    facultyId: "CNTT",
    majorId: "CNPM",
    image: "web.png",
  },
  {
    id: "SUBJ_AI",
    code: "AI101",
    name: "Trí tuệ nhân tạo",
    facultyId: "CNTT",
    majorId: "KHMT",
    image: "ai.png",
  },
  {
    id: "SUBJ_NET",
    code: "NET101",
    name: "Mạng máy tính",
    facultyId: "CNTT",
    majorId: "HTTT",
    image: "network.png",
  },
];

const SEED_QUESTIONS = [
  {
    id: "Q_JAVA_1",
    subjectId: "SUBJ_JAVA",
    chapter: "Chương 1: Giới thiệu Java",
    difficulty: "easy",
    questionText: "Java được phát triển bởi công ty nào?",
    options: ["Microsoft", "Sun Microsystems", "Google", "Apple"],
    correctAnswer: 1,
  },
  {
    id: "Q_JAVA_2",
    subjectId: "SUBJ_JAVA",
    chapter: "Chương 1: Giới thiệu Java",
    difficulty: "easy",
    questionText: "Java là ngôn ngữ?",
    options: ["Hướng đối tượng", "Thủ tục", "Máy tính", "Khai báo"],
    correctAnswer: 0,
  },
  {
    id: "Q_JAVA_3",
    subjectId: "SUBJ_JAVA",
    chapter: "Chương 2: OOP",
    difficulty: "medium",
    questionText: "Từ khóa tạo đối tượng?",
    options: ["make", "create", "new", "class"],
    correctAnswer: 2,
  },
  {
    id: "Q_JAVA_4",
    subjectId: "SUBJ_JAVA",
    chapter: "Chương 1: Giới thiệu Java",
    difficulty: "easy",
    questionText: "JDK viết tắt của?",
    options: [
      "Java Development Kit",
      "Java Design Kit",
      "Java Driver Kit",
      "Java Data Kit",
    ],
    correctAnswer: 0,
  },
  {
    id: "Q_JAVA_5",
    subjectId: "SUBJ_JAVA",
    chapter: "Chương 1: Giới thiệu Java",
    difficulty: "easy",
    questionText: "File Java có đuôi?",
    options: [".java", ".exe", ".html", ".txt"],
    correctAnswer: 0,
  },
  {
    id: "Q_WEB_1",
    subjectId: "SUBJ_WEB",
    chapter: "Chương 1: HTML & CSS",
    difficulty: "easy",
    questionText: "HTML dùng để?",
    options: [
      "Thiết kế giao diện",
      "Lưu dữ liệu",
      "Viết hệ điều hành",
      "Vẽ 3D",
    ],
    correctAnswer: 0,
  },
  {
    id: "Q_WEB_2",
    subjectId: "SUBJ_WEB",
    chapter: "Chương 1: HTML & CSS",
    difficulty: "easy",
    questionText: "CSS dùng để?",
    options: [
      "Trang trí giao diện",
      "Tạo Database",
      "Tạo Server",
      "Tính toán",
    ],
    correctAnswer: 0,
  },
  {
    id: "Q_WEB_3",
    subjectId: "SUBJ_WEB",
    chapter: "Chương 2: Frontend Framework",
    difficulty: "medium",
    questionText: "React là?",
    options: ["Framework", "Library", "Database", "IDE"],
    correctAnswer: 1,
  },
];

async function main() {
  const adminPasswordHash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: { username: "ADMIN001" },
    update: {
      code: "ADMIN001",
      role: "superadmin",
      status: "active",
      fullName: "Super Admin",
    },
    create: {
      id: "SA001",
      code: "ADMIN001",
      username: "ADMIN001",
      passwordHash: adminPasswordHash,
      fullName: "Super Admin",
      role: "superadmin",
      status: "active",
    },
  });

  for (const [role, permissions] of Object.entries(DEFAULT_PERMISSIONS)) {
    await prisma.rolePermission.upsert({
      where: { role },
      update: { permissions },
      create: { role, permissions },
    });
  }

  for (const faculty of FACULTIES) {
    await prisma.faculty.upsert({
      where: { id: faculty.id },
      update: { name: faculty.name, code: faculty.code },
      create: {
        id: faculty.id,
        code: faculty.code,
        name: faculty.name,
      },
    });

    for (const major of faculty.majors) {
      await prisma.major.upsert({
        where: { id: major.id },
        update: { name: major.name, code: major.code, facultyId: faculty.id },
        create: {
          id: major.id,
          code: major.code,
          name: major.name,
          facultyId: faculty.id,
        },
      });
    }
  }

  for (const subject of SUBJECTS) {
    await prisma.subject.upsert({
      where: { id: subject.id },
      update: {
        code: subject.code,
        name: subject.name,
        facultyId: subject.facultyId,
        majorId: subject.majorId,
        image: subject.image,
      },
      create: subject,
    });
  }

  for (const q of SEED_QUESTIONS) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: {
        subjectId: q.subjectId,
        chapter: q.chapter,
        difficulty: q.difficulty,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
      },
      create: q,
    });
  }

  await prisma.exam.upsert({
    where: { examCode: "JAVA01" },
    update: {
      title: "Đánh giá năng lực Java",
      subjectId: "SUBJ_JAVA",
      duration: 30,
      totalQuestion: 5,
    },
    create: {
      id: "EXAM_JAVA_1",
      examCode: "JAVA01",
      title: "Đánh giá năng lực Java",
      subjectId: "SUBJ_JAVA",
      facultyId: "CNTT",
      majorId: "CNPM",
      duration: 30,
      totalQuestion: 5,
      isOpen: true,
      status: "active",
    },
  });

  const javaQuestionIds = [
    "Q_JAVA_1",
    "Q_JAVA_2",
    "Q_JAVA_3",
    "Q_JAVA_4",
    "Q_JAVA_5",
  ];
  for (let i = 0; i < javaQuestionIds.length; i += 1) {
    const questionId = javaQuestionIds[i];
    await prisma.examQuestion.upsert({
      where: {
        examId_questionId: {
          examId: "EXAM_JAVA_1",
          questionId,
        },
      },
      update: { order: i + 1 },
      create: {
        examId: "EXAM_JAVA_1",
        questionId,
        order: i + 1,
      },
    });
  }

  await prisma.exam.upsert({
    where: { examCode: "WEB01" },
    update: {
      title: "Đánh giá năng lực Web",
      subjectId: "SUBJ_WEB",
      duration: 20,
      totalQuestion: 3,
    },
    create: {
      id: "EXAM_WEB_1",
      examCode: "WEB01",
      title: "Đánh giá năng lực Web",
      subjectId: "SUBJ_WEB",
      facultyId: "CNTT",
      majorId: "CNPM",
      duration: 20,
      totalQuestion: 3,
      isOpen: true,
      status: "active",
    },
  });

  const webQuestionIds = ["Q_WEB_1", "Q_WEB_2", "Q_WEB_3"];
  for (let i = 0; i < webQuestionIds.length; i += 1) {
    const questionId = webQuestionIds[i];
    await prisma.examQuestion.upsert({
      where: {
        examId_questionId: {
          examId: "EXAM_WEB_1",
          questionId,
        },
      },
      update: { order: i + 1 },
      create: {
        examId: "EXAM_WEB_1",
        questionId,
        order: i + 1,
      },
    });
  }

  // ==========================================================
  // DEMO TEACHERS, CLASSES, STUDENTS, QUESTIONS, ASSIGNMENTS,
  // ATTEMPTS, RESULTS, ADAPTIVE PROGRESS & NOTIFICATIONS
  // ==========================================================
  const demoPasswordHash = await bcrypt.hash("123456", 10);

  const demoTeachers = [
    {
      id: "T001",
      code: "GV001",
      username: "GV001",
      fullName: "Nguyễn Văn A",
      email: "gv001@lhu.edu.vn",
      role: "teacher",
      facultyId: "CNTT",
      majorId: "CNPM",
    },
    {
      id: "T002",
      code: "GV002",
      username: "GV002",
      fullName: "Trần Thị B",
      email: "gv002@lhu.edu.vn",
      role: "teacher",
      facultyId: "CNTT",
      majorId: "KHMT",
    },
  ];

  for (const t of demoTeachers) {
    await prisma.user.upsert({
      where: { username: t.username },
      update: {
        code: t.code,
        fullName: t.fullName,
        email: t.email,
        role: t.role,
        facultyId: t.facultyId,
        majorId: t.majorId,
        status: "active",
      },
      create: {
        ...t,
        passwordHash: demoPasswordHash,
        status: "active",
      },
    });
  }

  const demoClasses = [
    {
      id: "CLS_22SE111",
      classCode: "22SE111",
      className: "Kỹ thuật phần mềm 22SE111",
      facultyId: "CNTT",
      majorId: "CNPM",
      teacherId: "T001",
      description: "Lớp chuyên ngành Công nghệ phần mềm",
    },
    {
      id: "CLS_22CS111",
      classCode: "22CS111",
      className: "Khoa học máy tính 22CS111",
      facultyId: "CNTT",
      majorId: "KHMT",
      teacherId: "T002",
      description: "Lớp chuyên ngành Khoa học máy tính",
    },
  ];

  for (const c of demoClasses) {
    await prisma.class.upsert({
      where: { classCode: c.classCode },
      update: {
        className: c.className,
        facultyId: c.facultyId,
        majorId: c.majorId,
        teacherId: c.teacherId,
        description: c.description,
        status: "active",
      },
      create: { ...c, status: "active" },
    });
  }

  // Link subjects to teachers & classes
  const subjectTeacherLinks = [
    { id: "SUBJ_JAVA", teacherId: "T001", classId: "CLS_22SE111" },
    { id: "SUBJ_WEB", teacherId: "T001", classId: "CLS_22SE111" },
    { id: "SUBJ_AI", teacherId: "T002", classId: "CLS_22CS111" },
    { id: "SUBJ_NET", teacherId: "T002", classId: "CLS_22CS111" },
  ];

  for (const link of subjectTeacherLinks) {
    await prisma.subject.update({
      where: { id: link.id },
      data: { teacherId: link.teacherId },
    });
    await prisma.subjectAssignment.upsert({
      where: {
        subjectId_classId: {
          subjectId: link.id,
          classId: link.classId,
        },
      },
      update: { teacherId: link.teacherId },
      create: {
        subjectId: link.id,
        classId: link.classId,
        teacherId: link.teacherId,
      },
    });
  }

  const demoStudents = [
    {
      id: "S001",
      code: "SV001",
      username: "SV001",
      fullName: "Nguyễn Doãn Minh Như",
      email: "sv001@lhu.edu.vn",
      facultyId: "CNTT",
      majorId: "CNPM",
      classId: "CLS_22SE111",
    },
    {
      id: "S002",
      code: "SV002",
      username: "SV002",
      fullName: "Huỳnh Ngọc Nghị",
      email: "sv002@lhu.edu.vn",
      facultyId: "CNTT",
      majorId: "CNPM",
      classId: "CLS_22SE111",
    },
    {
      id: "S003",
      code: "SV003",
      username: "SV003",
      fullName: "Lê Hoàng Nam",
      email: "sv003@lhu.edu.vn",
      facultyId: "CNTT",
      majorId: "CNPM",
      classId: "CLS_22SE111",
    },
    {
      id: "S004",
      code: "SV004",
      username: "SV004",
      fullName: "Phạm Thu Hà",
      email: "sv004@lhu.edu.vn",
      facultyId: "CNTT",
      majorId: "KHMT",
      classId: "CLS_22CS111",
    },
  ];

  for (const s of demoStudents) {
    await prisma.user.upsert({
      where: { username: s.username },
      update: {
        code: s.code,
        fullName: s.fullName,
        email: s.email,
        role: "student",
        facultyId: s.facultyId,
        majorId: s.majorId,
        classId: s.classId,
        status: "active",
      },
      create: {
        ...s,
        passwordHash: demoPasswordHash,
        role: "student",
        status: "active",
      },
    });

    await prisma.classStudent.upsert({
      where: {
        classId_studentId: {
          classId: s.classId,
          studentId: s.id,
        },
      },
      update: {},
      create: {
        classId: s.classId,
        studentId: s.id,
      },
    });
  }

  // Extra medium & hard questions for adaptive practice
  const extraQuestions = [
    {
      id: "Q_JAVA_6",
      subjectId: "SUBJ_JAVA",
      teacherId: "T001",
      chapter: "Chương 2: OOP",
      difficulty: "medium",
      questionText: "Tính đa hình (Polymorphism) trong Java thể hiện qua?",
      options: [
        "Overloading và Overriding",
        "Chỉ vòng lặp for",
        "Biến static",
        "Package import",
      ],
      correctAnswer: 0,
    },
    {
      id: "Q_JAVA_7",
      subjectId: "SUBJ_JAVA",
      teacherId: "T001",
      chapter: "Chương 3: Collection & Exception",
      difficulty: "hard",
      questionText: "Khác biệt chính giữa HashMap và ConcurrentHashMap là?",
      options: [
        "HashMap không thread-safe, ConcurrentHashMap hỗ trợ đồng thời",
        "ConcurrentHashMap không cho lưu key String",
        "HashMap sắp xếp theo thứ tự tăng dần",
        "Không có khác biệt",
      ],
      correctAnswer: 0,
    },
    {
      id: "Q_WEB_4",
      subjectId: "SUBJ_WEB",
      teacherId: "T001",
      chapter: "Chương 2: Frontend Framework",
      difficulty: "medium",
      questionText: "Hook nào dùng để quản lý side-effect trong React?",
      options: ["useState", "useEffect", "useMemo", "useRef"],
      correctAnswer: 1,
    },
    {
      id: "Q_WEB_5",
      subjectId: "SUBJ_WEB",
      teacherId: "T001",
      chapter: "Chương 3: REST API",
      difficulty: "hard",
      questionText: "HTTP status code nào biểu thị tài nguyên mới được tạo thành công?",
      options: ["200", "201", "204", "401"],
      correctAnswer: 1,
    },
  ];

  for (const q of extraQuestions) {
    await prisma.question.upsert({
      where: { id: q.id },
      update: q,
      create: q,
    });
  }

  // Link teacherId to seed questions & exams
  await prisma.question.updateMany({
    where: { id: { in: SEED_QUESTIONS.map((q) => q.id) } },
    data: { teacherId: "T001" },
  });

  await prisma.exam.updateMany({
    where: { id: { in: ["EXAM_JAVA_1", "EXAM_WEB_1"] } },
    data: { teacherId: "T001", classId: "CLS_22SE111" },
  });

  // Active assignments for 22SE111
  const now = new Date();
  const startWindow = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const endWindow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const demoAssignments = [
    {
      id: "ASSIGN_JAVA_1",
      examId: "EXAM_JAVA_1",
      subjectId: "SUBJ_JAVA",
      classId: "CLS_22SE111",
      teacherId: "T001",
      title: "Kiểm tra đầu vào Java - 22SE111",
      startTime: startWindow,
      endTime: endWindow,
      duration: 30,
      status: "active",
    },
    {
      id: "ASSIGN_WEB_1",
      examId: "EXAM_WEB_1",
      subjectId: "SUBJ_WEB",
      classId: "CLS_22SE111",
      teacherId: "T001",
      title: "Kiểm tra Phát triển Web - 22SE111",
      startTime: startWindow,
      endTime: endWindow,
      duration: 20,
      status: "active",
    },
  ];

  for (const a of demoAssignments) {
    await prisma.assignment.upsert({
      where: { id: a.id },
      update: {
        title: a.title,
        startTime: a.startTime,
        endTime: a.endTime,
        duration: a.duration,
        status: "active",
      },
      create: a,
    });
  }

  // Sample graded attempts + results + adaptive progress
  const javaQuestions = await prisma.question.findMany({
    where: { id: { in: javaQuestionIds } },
  });
  const webQuestions = await prisma.question.findMany({
    where: { id: { in: webQuestionIds } },
  });

  const sampleSubmissions = [
    {
      attemptId: "ATT_S001_JAVA",
      resultId: "RES_S001_JAVA",
      assignmentId: "ASSIGN_JAVA_1",
      examId: "EXAM_JAVA_1",
      subjectId: "SUBJ_JAVA",
      studentId: "S001",
      duration: 30,
      timeSpentSec: 420,
      questions: javaQuestions,
      answers: {
        Q_JAVA_1: 1,
        Q_JAVA_2: 0,
        Q_JAVA_3: 2,
        Q_JAVA_4: 0,
        Q_JAVA_5: 0,
      },
    },
    {
      attemptId: "ATT_S001_WEB",
      resultId: "RES_S001_WEB",
      assignmentId: "ASSIGN_WEB_1",
      examId: "EXAM_WEB_1",
      subjectId: "SUBJ_WEB",
      studentId: "S001",
      duration: 20,
      timeSpentSec: 300,
      questions: webQuestions,
      answers: {
        Q_WEB_1: 0,
        Q_WEB_2: 0,
        Q_WEB_3: 1,
      },
    },
    {
      attemptId: "ATT_S002_JAVA",
      resultId: "RES_S002_JAVA",
      assignmentId: "ASSIGN_JAVA_1",
      examId: "EXAM_JAVA_1",
      subjectId: "SUBJ_JAVA",
      studentId: "S002",
      duration: 30,
      timeSpentSec: 680,
      questions: javaQuestions,
      answers: {
        Q_JAVA_1: 1,
        Q_JAVA_2: 0,
        Q_JAVA_3: 0, // wrong
        Q_JAVA_4: 0,
        Q_JAVA_5: 0,
      },
    },
    {
      attemptId: "ATT_S003_JAVA",
      resultId: "RES_S003_JAVA",
      assignmentId: "ASSIGN_JAVA_1",
      examId: "EXAM_JAVA_1",
      subjectId: "SUBJ_JAVA",
      studentId: "S003",
      duration: 30,
      timeSpentSec: 950,
      questions: javaQuestions,
      answers: {
        Q_JAVA_1: 1,
        Q_JAVA_2: 1, // wrong
        Q_JAVA_3: 1, // wrong
        Q_JAVA_4: 0,
        Q_JAVA_5: 2, // wrong
      },
    },
  ];

  for (const sub of sampleSubmissions) {
    const graded = gradeQuestions(sub.questions, sub.answers);
    const submittedAt = new Date();
    const startedAt = new Date(submittedAt.getTime() - sub.timeSpentSec * 1000);

    await prisma.examAttempt.upsert({
      where: { id: sub.attemptId },
      update: {
        answers: sub.answers,
        timeSpentSec: sub.timeSpentSec,
        status: "submitted",
      },
      create: {
        id: sub.attemptId,
        examId: sub.examId,
        assignmentId: sub.assignmentId,
        studentId: sub.studentId,
        startedAt,
        expiresAt: new Date(startedAt.getTime() + sub.duration * 60 * 1000),
        submittedAt,
        timeSpentSec: sub.timeSpentSec,
        answers: sub.answers,
        status: "submitted",
      },
    });

    await prisma.result.upsert({
      where: { attemptId: sub.attemptId },
      update: {
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestion: graded.totalQuestion,
        accuracy: graded.accuracy,
        abilityLevel: graded.abilityLevel,
        level: graded.level,
        difficultyBreakdown: graded.difficultyBreakdown,
        timeSpentSec: sub.timeSpentSec,
      },
      create: {
        id: sub.resultId,
        attemptId: sub.attemptId,
        examId: sub.examId,
        subjectId: sub.subjectId,
        studentId: sub.studentId,
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestion: graded.totalQuestion,
        accuracy: graded.accuracy,
        abilityLevel: graded.abilityLevel,
        level: graded.level,
        difficultyBreakdown: graded.difficultyBreakdown,
        timeSpentSec: sub.timeSpentSec,
        status: "submitted",
        submittedAt,
      },
    });

    const learningPath = createLearningPath({
      studentId: sub.studentId,
      subjectId: sub.subjectId,
      score: graded.score,
      correctCount: graded.correctCount,
      totalQuestion: graded.totalQuestion,
      difficultyStats: graded.difficultyBreakdown,
      timeSpentSec: sub.timeSpentSec,
      durationMinutes: sub.duration,
    });

    await prisma.studentProgress.upsert({
      where: {
        studentId_subjectId: {
          studentId: sub.studentId,
          subjectId: sub.subjectId,
        },
      },
      update: {
        averageScore: graded.score,
        bestScore: graded.score,
        totalAttempts: 1,
        accuracy: graded.accuracy,
        abilityLevel: graded.abilityLevel,
        recommendedDifficulty: getNextDifficulty(graded.score, graded.accuracy),
        learningPath,
        lastExamAt: submittedAt,
      },
      create: {
        studentId: sub.studentId,
        subjectId: sub.subjectId,
        averageScore: graded.score,
        bestScore: graded.score,
        totalAttempts: 1,
        accuracy: graded.accuracy,
        abilityLevel: graded.abilityLevel,
        recommendedDifficulty: getNextDifficulty(graded.score, graded.accuracy),
        learningPath,
        lastExamAt: submittedAt,
      },
    });
  }

  const demoNotifications = [
    {
      id: "NOTI_S001_1",
      title: "Bài kiểm tra mới: Lập trình Java",
      message: "Giảng viên Nguyễn Văn A đã giao đề JAVA01 cho lớp 22SE111.",
      receiver: "student",
      receiverId: "S001",
      type: "exam",
    },
    {
      id: "NOTI_S003_1",
      title: "Gợi ý lộ trình học tập",
      message: "Bạn đạt 4.0 điểm Java. Hệ thống đề xuất ôn tập kiến thức cơ bản (Easy).",
      receiver: "student",
      receiverId: "S003",
      type: "result",
    },
    {
      id: "NOTI_T001_1",
      title: "Cảnh báo sinh viên cần hỗ trợ",
      message: "Sinh viên SV003 (Lê Hoàng Nam) đạt 4.0/10 môn Lập trình Java.",
      receiver: "teacher",
      receiverId: "T001",
      type: "system",
    },
  ];

  for (const n of demoNotifications) {
    await prisma.notification.upsert({
      where: { id: n.id },
      update: { title: n.title, message: n.message },
      create: n,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
