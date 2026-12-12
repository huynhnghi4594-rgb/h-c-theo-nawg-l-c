import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const COMPLETED_LESSONS_KEY = "@adaptive_learning_completed_lessons";

const LESSON_DETAILS = {
    "foundation-1": {
        objectives: [
            "Hiểu khái niệm cơ bản về phần cứng, phần mềm và hệ điều hành.",
            "Nắm cách lưu trữ dữ liệu, hệ nhị phân và đơn vị đo thông tin.",
            "Làm quen với quy trình nhập - xử lý - xuất trong máy tính."
        ],
        keyPoints: [
            "CPU, RAM, bộ nhớ ngoài và vai trò của từng thành phần.",
            "Phân biệt phần mềm hệ thống và phần mềm ứng dụng.",
            "Cách tổ chức thư mục, tệp tin và quản lý dữ liệu khoa học."
        ],
        exercises: [
            "Liệt kê 5 thiết bị nhập và 5 thiết bị xuất thường gặp.",
            "Quy đổi các giá trị từ Bit, Byte sang KB, MB, GB.",
            "Vẽ sơ đồ khối quá trình xử lý thông tin của máy tính."
        ]
    },
    "foundation-2": {
        objectives: [
            "Rèn luyện tư duy phân tích bài toán thành các bước nhỏ.",
            "Biết cách biểu diễn thuật toán bằng mã giả và lưu đồ.",
            "Áp dụng suy luận logic vào các bài toán đơn giản."
        ],
        keyPoints: [
            "Xác định đầu vào (Input), đầu ra (Output) và điều kiện biên.",
            "Các cấu trúc điều khiển cơ bản: tuần tự, rẽ nhánh, lặp.",
            "Kiểm tra tính đúng đắn của thuật toán qua bộ test mẫu."
        ],
        exercises: [
            "Viết lưu đồ tìm số lớn nhất trong 3 số nguyên.",
            "Mô tả thuật toán tính tổng các số chẵn từ 1 đến N.",
            "Giải 5 bài toán đố tư duy logic cơ bản."
        ]
    },
    "foundation-3": {
        objectives: [
            "Hiểu khái niệm biến, hằng và các kiểu dữ liệu cơ bản.",
            "Sử dụng thành thạo câu lệnh điều kiện if/else và vòng lặp.",
            "Viết được chương trình nhỏ giải quyết bài toán tính toán."
        ],
        keyPoints: [
            "Khai báo biến đúng kiểu: số nguyên, số thực, chuỗi, boolean.",
            "Toán tử số học, toán tử so sánh và toán tử logic.",
            "Vòng lặp for, while và cách tránh vòng lặp vô hạn."
        ],
        exercises: [
            "Viết chương trình kiểm tra một số là chẵn hay lẻ.",
            "In bảng cửu chương từ 2 đến 9 bằng vòng lặp.",
            "Tính điểm trung bình và xếp loại học lực."
        ]
    },
    "foundation-4": {
        objectives: [
            "Củng cố kỹ năng viết code sạch và dễ đọc.",
            "Biết cách đọc thông báo lỗi và tự sửa lỗi cơ bản.",
            "Hoàn thành chuỗi bài tập tổng hợp nền tảng."
        ],
        keyPoints: [
            "Đặt tên biến có ý nghĩa và thụt lề code thống nhất.",
            "Phân biệt lỗi cú pháp (Syntax Error) và lỗi logic (Logic Error).",
            "Kỹ thuật chạy thử từng bước (trace) để tìm nguyên nhân sai."
        ],
        exercises: [
            "Tìm và sửa 5 lỗi cú pháp trong đoạn mã mẫu.",
            "Viết lại bài toán tính tổng có kiểm tra dữ liệu đầu vào.",
            "Hoàn thành bài kiểm tra trắc nghiệm củng cố."
        ]
    },
    "basic-1": {
        objectives: [
            "Hệ thống hóa kiến thức tin học đại cương và biểu diễn dữ liệu.",
            "Hiểu nguyên lý hoạt động của mạng máy tính và Internet cơ bản.",
            "Chuẩn bị nền tảng vững chắc trước khi học lập trình chuyên sâu."
        ],
        keyPoints: [
            "Kiến trúc máy tính Von Neumann và chu trình lệnh.",
            "Khái niệm địa chỉ IP, tên miền và giao thức HTTP/HTTPS.",
            "An toàn thông tin cơ bản khi sử dụng tài nguyên mạng."
        ],
        exercises: [
            "Phân tích đường đi của một yêu cầu HTTP từ trình duyệt đến server.",
            "So sánh bộ nhớ RAM và ổ cứng SSD về tốc độ và tính lưu trữ.",
            "Trả lời 10 câu hỏi ôn tập tin học cơ bản."
        ]
    },
    "basic-2": {
        objectives: [
            "Nâng cao khả năng phân rã bài toán và thiết kế thuật toán.",
            "Sử dụng linh hoạt vòng lặp lồng nhau và hàm con.",
            "Tối ưu các bước xử lý để giảm thao tác thừa."
        ],
        keyPoints: [
            "Tách bài toán lớn thành các hàm nhỏ có nhiệm vụ rõ ràng.",
            "Truyền tham số và nhận giá trị trả về từ hàm.",
            "Xử lý các trường hợp ngoại lệ (số âm, mảng rỗng, chia cho 0)."
        ],
        exercises: [
            "Viết hàm kiểm tra số nguyên tố và in các số nguyên tố nhỏ hơn N.",
            "Viết hàm tìm ước chung lớn nhất bằng thuật toán Euclid.",
            "Giải bài toán đếm số lần xuất hiện của phần tử trong mảng."
        ]
    },
    "basic-3": {
        objectives: [
            "Nắm vững cấu trúc chuẩn của tài liệu HTML5.",
            "Sử dụng CSS để định dạng bố cục, màu sắc và khoảng cách.",
            "Xây dựng trang web tĩnh đơn giản, hiển thị gọn gàng."
        ],
        keyPoints: [
            "Các thẻ ngữ nghĩa HTML: header, nav, main, section, footer.",
            "Box Model trong CSS: margin, border, padding, content.",
            "Bố cục Flexbox cơ bản để căn chỉnh các phần tử."
        ],
        exercises: [
            "Tạo trang hồ sơ cá nhân với ảnh đại diện và danh sách kỹ năng.",
            "Thiết kế thanh điều hướng ngang bằng Flexbox.",
            "Tạo biểu mẫu đăng ký có nhãn và nút bấm rõ ràng."
        ]
    },
    "basic-4": {
        objectives: [
            "Làm chủ biến, mảng, chuỗi và hàm trong lập trình cơ bản.",
            "Áp dụng cấu trúc điều khiển để xử lý danh sách dữ liệu.",
            "Sẵn sàng chuyển sang các chủ đề cấu trúc dữ liệu trung cấp."
        ],
        keyPoints: [
            "Thao tác thêm, sửa, xóa, duyệt phần tử trong mảng.",
            "Các phương thức xử lý chuỗi phổ biến: cắt, ghép, tìm kiếm.",
            "Tổ chức mã nguồn theo hàm để tái sử dụng."
        ],
        exercises: [
            "Viết chương trình quản lý danh sách điểm sinh viên bằng mảng.",
            "Đảo ngược chuỗi và kiểm tra chuỗi đối xứng.",
            "Tìm giá trị lớn nhất, nhỏ nhất và trung bình cộng của mảng."
        ]
    },
    "intermediate-1": {
        objectives: [
            "Củng cố lập trình hướng đối tượng (OOP) và thiết kế lớp.",
            "Áp dụng đóng gói, kế thừa và đa hình vào bài toán thực tế.",
            "Viết mã có cấu trúc rõ ràng, dễ bảo trì và mở rộng."
        ],
        keyPoints: [
            "Class, Object, Constructor và phạm vi truy cập (public/private).",
            "Kế thừa (Inheritance) và ghi đè phương thức (Overriding).",
            "Interface / Abstract Class và tính đa hình."
        ],
        exercises: [
            "Thiết kế lớp SinhVien với các thuộc tính và phương thức tính GPA.",
            "Xây dựng hệ thống lớp NhanVien và QuanLy kế thừa từ Nguoi.",
            "Viết chương trình quản lý danh sách đối tượng có tìm kiếm theo mã."
        ]
    },
    "intermediate-2": {
        objectives: [
            "Hiểu và cài đặt các cấu trúc dữ liệu cơ bản.",
            "Đánh giá độ phức tạp thời gian và bộ nhớ (Big-O).",
            "Chọn đúng cấu trúc dữ liệu cho từng loại bài toán."
        ],
        keyPoints: [
            "Array, Linked List, Stack (LIFO) và Queue (FIFO).",
            "Hash Table / Map và ứng dụng tra cứu nhanh O(1).",
            "Thuật toán tìm kiếm nhị phân và sắp xếp cơ bản."
        ],
        exercises: [
            "Cài đặt Stack bằng mảng và kiểm tra dấu ngoặc hợp lệ.",
            "Dùng Map để đếm tần suất từ trong một đoạn văn bản.",
            "So sánh thời gian chạy giữa tìm kiếm tuần tự và tìm kiếm nhị phân."
        ]
    },
    "intermediate-3": {
        objectives: [
            "Thiết kế cơ sở dữ liệu quan hệ đạt chuẩn và hạn chế dư thừa.",
            "Thành thạo các câu lệnh SQL truy vấn, lọc và gom nhóm dữ liệu.",
            "Hiểu khóa chính, khóa ngoại và các phép nối bảng (JOIN)."
        ],
        keyPoints: [
            "Mô hình ERD, quan hệ 1-1, 1-n và n-n.",
            "SELECT, WHERE, GROUP BY, HAVING và ORDER BY.",
            "INNER JOIN, LEFT JOIN và tối ưu truy vấn bằng Index."
        ],
        exercises: [
            "Thiết kế CSDL quản lý Sinh viên - Lớp học - Môn học - Điểm.",
            "Viết câu SQL lấy top 5 sinh viên có điểm trung bình cao nhất.",
            "Thống kê số lượng sinh viên đạt từng mức học lực theo môn."
        ]
    },
    "intermediate-4": {
        objectives: [
            "Kết nối giao diện người dùng với API và cơ sở dữ liệu.",
            "Xử lý trạng thái tải dữ liệu, lỗi mạng và xác thực người dùng.",
            "Hoàn thiện luồng chức năng CRUD đầu cuối."
        ],
        keyPoints: [
            "Kiến trúc Client - Server và chuẩn RESTful API.",
            "Gọi API bất đồng bộ với async/await và xử lý lỗi.",
            "Quản lý state và điều hướng giữa các màn hình."
        ],
        exercises: [
            "Xây dựng màn hình hiển thị danh sách từ API có thanh tìm kiếm.",
            "Thêm chức năng tạo mới và cập nhật bản ghi với form validation.",
            "Hiển thị thông báo trạng thái khi thao tác thành công hoặc thất bại."
        ]
    },
    "advanced-1": {
        objectives: [
            "Nắm vững lập trình bất đồng bộ, xử lý đồng thời và tối ưu hiệu năng.",
            "Áp dụng Design Patterns phổ biến vào kiến trúc ứng dụng.",
            "Viết code an toàn, dễ kiểm thử và mở rộng quy mô."
        ],
        keyPoints: [
            "Concurrency, Race Condition và cách đồng bộ tài nguyên.",
            "Clean Architecture, Dependency Injection và tách tầng nghiệp vụ.",
            "Profiling hiệu năng, giảm re-render và tối ưu bộ nhớ."
        ],
        exercises: [
            "Tái cấu trúc một module lớn thành Service + Repository tách biệt.",
            "Xử lý hàng đợi tác vụ song song có giới hạn số luồng.",
            "Viết unit test cho các hàm tính toán nghiệp vụ cốt lõi."
        ]
    },
    "advanced-2": {
        objectives: [
            "Tối ưu truy vấn phức tạp và thiết kế chỉ mục (Index) hiệu quả.",
            "Hiểu Transaction, Locking và đảm bảo toàn vẹn dữ liệu.",
            "Phân tích kế hoạch thực thi truy vấn (EXPLAIN ANALYZE)."
        ],
        keyPoints: [
            "Composite Index, Covering Index và những trường hợp index không có tác dụng.",
            "ACID, Transaction Isolation Levels và xử lý Deadlock.",
            "Phân trang hiệu quả bằng Cursor Pagination thay cho Offset."
        ],
        exercises: [
            "Phân tích và tối ưu một câu truy vấn JOIN nhiều bảng bị chậm.",
            "Viết Transaction chuyển dữ liệu đảm bảo rollback khi có lỗi.",
            "Thiết kế bảng tổng hợp thống kê tiến độ học tập theo thời gian."
        ]
    },
    "advanced-3": {
        objectives: [
            "Xây dựng ứng dụng di động đa nền tảng mượt mà với React Native / Expo.",
            "Quản lý điều hướng lồng nhau, lưu trữ offline và đồng bộ API.",
            "Tối ưu trải nghiệm người dùng trên nhiều kích thước màn hình."
        ],
        keyPoints: [
            "Tối ưu FlatList, memoization và animation mượt.",
            "Xác thực JWT, refresh session và bảo mật token trên thiết bị.",
            "Đồng bộ trạng thái cục bộ (AsyncStorage) và dữ liệu từ server."
        ],
        exercises: [
            "Xây dựng màn hình làm bài thi có đếm ngược và tự động lưu đáp án.",
            "Tạo biểu đồ hoặc thẻ thống kê tiến độ thích ứng theo năng lực.",
            "Kiểm thử luồng đăng nhập, làm bài và xem kết quả trên Expo."
        ]
    },
    "advanced-4": {
        objectives: [
            "Tổng hợp toàn bộ kiến thức để hoàn thành sản phẩm hoàn chỉnh.",
            "Thực hành quy trình phân tích, thiết kế, cài đặt và kiểm thử.",
            "Chuẩn bị tài liệu kỹ thuật và kịch bản demo bảo vệ đồ án."
        ],
        keyPoints: [
            "Xác định phạm vi tính năng cốt lõi và kiến trúc hệ thống.",
            "Kiểm thử tích hợp giữa Frontend, Backend và Database.",
            "Đóng gói, viết hướng dẫn cài đặt và kiểm tra hiệu năng tổng thể."
        ],
        exercises: [
            "Hoàn thiện bộ test case cho các vai trò Sinh viên, Giảng viên, Admin.",
            "Rà soát xử lý lỗi biên và thông báo phản hồi người dùng.",
            "Chuẩn bị kịch bản demo luồng học tập thích ứng từ đầu đến cuối."
        ]
    }
};

function getLessonContent(lesson) {
    const id = lesson?.id;
    if (id && LESSON_DETAILS[id]) {
        return LESSON_DETAILS[id];
    }

    const title = lesson?.title || "Nội dung học tập";
    return {
        objectives: [
            `Nắm vững các khái niệm trọng tâm của "${title}".`,
            "Vận dụng kiến thức vào bài tập thực hành và đề kiểm tra.",
            "Cải thiện độ chính xác và tốc độ xử lý câu hỏi."
        ],
        keyPoints: [
            lesson?.description || "Ôn tập lý thuyết cốt lõi theo lộ trình đề xuất.",
            "Ghi chú các lỗi sai thường gặp để tránh lặp lại khi làm bài.",
            "Liên hệ kiến thức với các bài học tiếp theo trong lộ trình."
        ],
        exercises: [
            "Đọc kỹ tóm tắt lý thuyết và tự diễn giải lại bằng ví dụ của bạn.",
            "Hoàn thành tối thiểu 5 câu hỏi luyện tập liên quan.",
            "Làm lại đề kiểm tra để đánh giá mức độ tiến bộ."
        ]
    };
}

export default function LearningScreen({ route, navigation }) {
    const lesson = route?.params?.lesson || {};
    const lessonId = lesson.id || lesson.title || "default-lesson";
    const title = lesson.title || "Bài học theo lộ trình";
    const description =
        lesson.description ||
        "Học tập theo nội dung được đề xuất dựa trên năng lực hiện tại của bạn.";
    const level = lesson.level || "Cơ bản";
    const duration = lesson.duration || "30 phút";

    const content = getLessonContent(lesson);

    const [loadingStatus, setLoadingStatus] = useState(true);
    const [completed, setCompleted] = useState(false);

    useEffect(() => {
        let mounted = true;

        const loadCompletionStatus = async () => {
            try {
                const raw = await AsyncStorage.getItem(COMPLETED_LESSONS_KEY);
                const parsed = raw ? JSON.parse(raw) : [];
                if (mounted && Array.isArray(parsed)) {
                    setCompleted(parsed.includes(lessonId));
                }
            } catch (error) {
                console.log("LOAD COMPLETED LESSON ERROR:", error);
            } finally {
                if (mounted) {
                    setLoadingStatus(false);
                }
            }
        };

        loadCompletionStatus();

        return () => {
            mounted = false;
        };
    }, [lessonId]);

    const handleToggleComplete = async () => {
        try {
            const raw = await AsyncStorage.getItem(COMPLETED_LESSONS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            const currentList = Array.isArray(parsed) ? parsed : [];

            const nextCompleted = !completed;
            const updatedList = nextCompleted
                ? Array.from(new Set([...currentList, lessonId]))
                : currentList.filter((item) => item !== lessonId);

            await AsyncStorage.setItem(
                COMPLETED_LESSONS_KEY,
                JSON.stringify(updatedList)
            );
            setCompleted(nextCompleted);
        } catch (error) {
            console.log("SAVE COMPLETED LESSON ERROR:", error);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.heroCard}>
                <View style={styles.badgeRow}>
                    <Text style={styles.levelBadge}>{level}</Text>
                    <Text style={styles.durationBadge}>⏱ {duration}</Text>
                </View>

                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>

                {loadingStatus ? (
                    <ActivityIndicator
                        size="small"
                        color="#FFFFFF"
                        style={styles.statusLoader}
                    />
                ) : (
                    <View
                        style={[
                            styles.statusPill,
                            completed && styles.statusPillDone
                        ]}
                    >
                        <Ionicons
                            name={
                                completed
                                    ? "checkmark-circle"
                                    : "time-outline"
                            }
                            size={16}
                            color="#FFFFFF"
                        />
                        <Text style={styles.statusPillText}>
                            {completed
                                ? "Đã hoàn thành bài học"
                                : "Chưa hoàn thành"}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>🎯 Mục tiêu bài học</Text>
                {content.objectives.map((item, idx) => (
                    <View key={`obj-${idx}`} style={styles.listItem}>
                        <Text style={styles.bullet}>•</Text>
                        <Text style={styles.listText}>{item}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>📘 Kiến thức trọng tâm</Text>
                {content.keyPoints.map((item, idx) => (
                    <View key={`kp-${idx}`} style={styles.listItem}>
                        <Text style={styles.numberBadge}>{idx + 1}</Text>
                        <Text style={styles.listText}>{item}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>✍️ Thực hành nhanh</Text>
                {content.exercises.map((item, idx) => (
                    <View key={`ex-${idx}`} style={styles.listItem}>
                        <Ionicons
                            name="checkbox-outline"
                            size={18}
                            color="#1976D2"
                            style={styles.checkIcon}
                        />
                        <Text style={styles.listText}>{item}</Text>
                    </View>
                ))}
            </View>

            <TouchableOpacity
                style={[
                    styles.completeButton,
                    completed && styles.completeButtonDone
                ]}
                onPress={handleToggleComplete}
                activeOpacity={0.85}
            >
                <Ionicons
                    name={
                        completed
                            ? "checkmark-done-circle"
                            : "checkmark-circle-outline"
                    }
                    size={20}
                    color="#FFFFFF"
                />
                <Text style={styles.completeButtonText}>
                    {completed
                        ? "Đã hoàn thành bài học ✓"
                        : "Đánh dấu đã hoàn thành"}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.practiceButton}
                onPress={() => navigation.navigate("ExamList")}
                activeOpacity={0.85}
            >
                <Text style={styles.practiceButtonText}>
                    Luyện tập với đề thi
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
            >
                <Text style={styles.backButtonText}>← Quay lại lộ trình</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F3F6FA"
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 32
    },
    heroCard: {
        backgroundColor: "#1976D2",
        borderRadius: 14,
        padding: 18,
        marginBottom: 14
    },
    badgeRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10
    },
    levelBadge: {
        backgroundColor: "rgba(255,255,255,0.22)",
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "700",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginRight: 8
    },
    durationBadge: {
        color: "#E3F2FD",
        fontSize: 13,
        fontWeight: "600"
    },
    title: {
        fontSize: 21,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 6
    },
    description: {
        fontSize: 14,
        lineHeight: 20,
        color: "#E3F2FD",
        marginBottom: 12
    },
    statusLoader: {
        alignSelf: "flex-start"
    },
    statusPill: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.18)",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20
    },
    statusPillDone: {
        backgroundColor: "#2E7D32"
    },
    statusPillText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "600",
        marginLeft: 6
    },
    sectionCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E3EAF2"
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#1B2A4A",
        marginBottom: 10
    },
    listItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 8
    },
    bullet: {
        fontSize: 16,
        lineHeight: 21,
        color: "#1976D2",
        fontWeight: "700",
        marginRight: 8
    },
    numberBadge: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#E3F2FD",
        color: "#1976D2",
        textAlign: "center",
        lineHeight: 22,
        fontSize: 12,
        fontWeight: "700",
        marginRight: 8,
        marginTop: 1
    },
    checkIcon: {
        marginRight: 8,
        marginTop: 2
    },
    listText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 21,
        color: "#334155"
    },
    completeButton: {
        backgroundColor: "#1976D2",
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 6,
        marginBottom: 10
    },
    completeButtonDone: {
        backgroundColor: "#2E7D32"
    },
    completeButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 8
    },
    practiceButton: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: "center",
        borderWidth: 1.5,
        borderColor: "#1976D2",
        marginBottom: 10
    },
    practiceButtonText: {
        color: "#1976D2",
        fontSize: 15,
        fontWeight: "700"
    },
    backButton: {
        paddingVertical: 10,
        alignItems: "center"
    },
    backButtonText: {
        color: "#546E7A",
        fontSize: 14,
        fontWeight: "600"
    }
});
