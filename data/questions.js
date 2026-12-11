/**
 * ==========================================================
 * questions.js
 *
 * Danh sách đề thi và câu hỏi
 *
 * Giáo viên có thể:
 * - Thêm đề
 * - Xóa đề
 * - Sửa đề
 * - Thêm câu hỏi
 * - Chọn đáp án đúng
 * - Đặt thời gian làm bài
 *
 * Sinh viên chỉ đọc dữ liệu này để làm bài.
 * ==========================================================
 */

const questions = [

    {
        examId: 1,

        subjectId: 1,

        title: "Đánh giá năng lực Java",

        teacherId: 2,

        duration: 30, // phút

        totalQuestion: 5,

        startTime: "2026-07-20 08:00",

        endTime: "2026-07-20 08:30",

        questions: [

            {
                id: 1,

                question: "Java được phát triển bởi công ty nào?",

                options: [

                    "Microsoft",

                    "Sun Microsystems",

                    "Google",

                    "Apple"

                ],

                answer: 1
            },

            {
                id: 2,

                question: "Java là ngôn ngữ?",

                options: [

                    "Hướng đối tượng",

                    "Thủ tục",

                    "Máy tính",

                    "Khai báo"

                ],

                answer: 0
            },

            {
                id: 3,

                question: "Từ khóa tạo đối tượng?",

                options: [

                    "make",

                    "create",

                    "new",

                    "class"

                ],

                answer: 2
            },

            {
                id: 4,

                question: "JDK viết tắt của?",

                options: [

                    "Java Development Kit",

                    "Java Design Kit",

                    "Java Driver Kit",

                    "Java Data Kit"

                ],

                answer: 0
            },

            {
                id: 5,

                question: "File Java có đuôi?",

                options: [

                    ".java",

                    ".exe",

                    ".html",

                    ".txt"

                ],

                answer: 0
            }

        ]

    },

    {
        examId: 2,

        subjectId: 2,

        title: "Đánh giá năng lực Web",

        teacherId: 2,

        duration: 20,

        totalQuestion: 3,

        startTime: "2026-07-20 09:00",

        endTime: "2026-07-20 09:20",

        questions: [

            {

                id:1,

                question:"HTML dùng để?",

                options:[

                    "Thiết kế giao diện",

                    "Lưu dữ liệu",

                    "Viết hệ điều hành",

                    "Vẽ 3D"

                ],

                answer:0

            },

            {

                id:2,

                question:"CSS dùng để?",

                options:[

                    "Trang trí giao diện",

                    "Tạo Database",

                    "Tạo Server",

                    "Tính toán"

                ],

                answer:0

            },

            {

                id:3,

                question:"React là?",

                options:[

                    "Framework",

                    "Library",

                    "Database",

                    "IDE"

                ],

                answer:1

            }

        ]

    }

];

export default questions;   