import {
    getFaculties
} from "./facultyService";

import {
    getExams,
    saveExams
} from "./examService";

const question = (
    text,
    options,
    correctAnswer,
    explanation
) => ({
    question: text,
    options,
    correctAnswer,
    explanation
});

const QUESTION_SETS = {
    "CNTT:CNPM": [
        question(
            "Trong quy trình phát triển phần mềm, việc nào nên thực hiện trước khi bắt đầu lập trình?",
            ["Phân tích yêu cầu", "Triển khai máy chủ", "Viết tài liệu bàn giao", "Xóa dữ liệu cũ"],
            0,
            "Phân tích yêu cầu giúp xác định đúng vấn đề và chức năng cần xây dựng trước khi thiết kế, lập trình."
        ),
        question(
            "Mục đích chính của kiểm thử đơn vị là gì?",
            ["Kiểm tra từng đơn vị nhỏ của chương trình", "Đo tốc độ mạng", "Kiểm tra giao diện trên mọi thiết bị", "Sao lưu mã nguồn"],
            0,
            "Kiểm thử đơn vị tập trung xác minh một hàm hoặc thành phần nhỏ hoạt động đúng."
        ),
        question(
            "Nhánh trong Git thường được dùng để làm gì?",
            ["Phát triển tính năng độc lập với nhánh chính", "Mã hóa cơ sở dữ liệu", "Tăng tốc CPU", "Thay thế kiểm thử"],
            0,
            "Nhánh cho phép phát triển và thử nghiệm thay đổi riêng trước khi hợp nhất vào nhánh chính."
        ),
        question(
            "Một yêu cầu HTTP GET thường được dùng để làm gì?",
            ["Lấy tài nguyên", "Xóa toàn bộ cơ sở dữ liệu", "Đăng nhập bằng mật khẩu mặc định", "Cài đặt hệ điều hành"],
            0,
            "GET được thiết kế để truy xuất tài nguyên; thao tác này thường không làm thay đổi trạng thái dữ liệu."
        ),
        question(
            "Lợi ích quan trọng của việc rà soát mã nguồn là gì?",
            ["Phát hiện lỗi và cải thiện khả năng bảo trì", "Loại bỏ hoàn toàn nhu cầu kiểm thử", "Tự động tăng dung lượng bộ nhớ", "Thay thế yêu cầu người dùng"],
            0,
            "Rà soát mã giúp nhóm phát hiện vấn đề sớm, thống nhất quy ước và làm mã dễ bảo trì hơn."
        )
    ],
    "CNTT:HTTT": [
        question(
            "Khóa chính trong bảng cơ sở dữ liệu có tác dụng gì?",
            ["Định danh duy nhất mỗi bản ghi", "Sắp xếp mọi cột theo ngày", "Mã hóa nội dung bảng", "Tạo bản sao lưu tự động"],
            0,
            "Khóa chính phân biệt từng bản ghi và không được trùng lặp."
        ),
        question(
            "Chuẩn hóa dữ liệu trong cơ sở dữ liệu chủ yếu giúp gì?",
            ["Giảm dư thừa và bất thường khi cập nhật", "Tăng số bản ghi trùng", "Xóa mọi quan hệ giữa bảng", "Thay thế phân quyền"],
            0,
            "Chuẩn hóa tổ chức dữ liệu hợp lý để hạn chế lặp và lỗi khi thêm, sửa hoặc xóa."
        ),
        question(
            "Hệ thống ERP thường hỗ trợ mục tiêu nào?",
            ["Tích hợp các quy trình nghiệp vụ của tổ chức", "Chỉ chỉnh sửa ảnh", "Chỉ tăng tốc kết nối Internet", "Thay thế mọi quyết định quản lý"],
            0,
            "ERP kết nối các quy trình như tài chính, nhân sự, kho và mua hàng trên một hệ thống."
        ),
        question(
            "Bảng điều khiển dữ liệu tốt nên ưu tiên điều gì?",
            ["Chỉ số liên quan đến quyết định cần đưa ra", "Càng nhiều màu và hiệu ứng càng tốt", "Ẩn nguồn gốc dữ liệu", "Hiển thị mọi cột thô cùng lúc"],
            0,
            "Bảng điều khiển cần làm nổi bật các chỉ số phù hợp với mục tiêu sử dụng."
        ),
        question(
            "Khi thiết kế quyền truy cập hệ thống, nguyên tắc nào nên áp dụng?",
            ["Chỉ cấp quyền cần thiết cho công việc", "Mọi người dùng đều là quản trị viên", "Dùng chung một tài khoản", "Không ghi nhận thay đổi"],
            0,
            "Nguyên tắc đặc quyền tối thiểu giảm nguy cơ truy cập hoặc thay đổi dữ liệu không phù hợp."
        )
    ],
    "CNTT:KHMT": [
        question(
            "Tìm kiếm nhị phân yêu cầu dữ liệu đầu vào có đặc điểm nào?",
            ["Được sắp xếp", "Luôn là văn bản", "Không có phần tử nào", "Có mọi giá trị giống nhau"],
            0,
            "Tìm kiếm nhị phân dựa trên thứ tự để loại bỏ một nửa phạm vi sau mỗi bước."
        ),
        question(
            "Cấu trúc hàng đợi thông thường tuân theo nguyên tắc nào?",
            ["Vào trước, ra trước", "Vào sau, ra trước", "Truy cập ngẫu nhiên", "Chỉ thêm ở giữa"],
            0,
            "Queue thường hoạt động theo FIFO: phần tử vào trước được lấy ra trước."
        ),
        question(
            "Độ phức tạp O(n log n) thường có ý nghĩa gì khi n tăng?",
            ["Tăng chậm hơn O(n²) trong các bài toán lớn", "Luôn tốn thời gian hằng số", "Không phụ thuộc dữ liệu", "Luôn chậm hơn O(n²)"],
            0,
            "Với n đủ lớn, n log n thường tăng chậm hơn n bình phương."
        ),
        question(
            "Thuật toán Dijkstra phù hợp nhất với đồ thị có trọng số cạnh nào?",
            ["Không âm", "Luôn âm", "Chỉ bằng không", "Không có cạnh"],
            0,
            "Dijkstra giả định trọng số không âm; cạnh âm có thể làm kết quả không còn đúng."
        ),
        question(
            "Điều gì giúp một hàm đệ quy kết thúc?",
            ["Trường hợp cơ sở", "Gọi hàm vô hạn", "Xóa tham số", "Tăng kích thước đầu vào"],
            0,
            "Trường hợp cơ sở dừng các lời gọi đệ quy khi bài toán đã đạt điều kiện kết thúc."
        )
    ],
    "CNTT:ATTT": [
        question(
            "Cách phù hợp để lưu mật khẩu người dùng là gì?",
            ["Băm bằng thuật toán chuyên dụng kèm salt", "Lưu nguyên văn trong tệp công khai", "Mã hóa bằng phép cộng đơn giản", "Gửi mật khẩu vào nhật ký"],
            0,
            "Mật khẩu nên được băm bằng thuật toán như Argon2id hoặc bcrypt với salt riêng."
        ),
        question(
            "Dấu hiệu thường gặp của email lừa đảo là gì?",
            ["Yêu cầu gấp cung cấp mật khẩu qua liên kết lạ", "Địa chỉ gửi được xác minh", "Thông báo nội bộ đã xác nhận", "Không yêu cầu thao tác hay dữ liệu"],
            0,
            "Email gây áp lực và dẫn tới trang đăng nhập lạ thường là dấu hiệu phishing."
        ),
        question(
            "Nguyên tắc đặc quyền tối thiểu có nghĩa là gì?",
            ["Chỉ cấp quyền cần thiết cho nhiệm vụ", "Cấp quyền quản trị cho mọi tài khoản", "Dùng chung tài khoản", "Không thu hồi quyền cũ"],
            0,
            "Giới hạn quyền làm giảm tác động khi tài khoản bị lộ hoặc sử dụng sai."
        ),
        question(
            "TLS chủ yếu bảo vệ điều gì khi dữ liệu truyền qua mạng?",
            ["Tính bí mật và toàn vẹn của kết nối", "Dung lượng ổ đĩa", "Tốc độ xử lý CPU", "Tính đúng của nội dung người dùng nhập"],
            0,
            "TLS mã hóa kết nối và giúp phát hiện việc sửa đổi dữ liệu trên đường truyền."
        ),
        question(
            "Vì sao cần cài đặt bản vá bảo mật?",
            ["Khắc phục lỗ hổng đã được phát hiện", "Tắt mọi chức năng hệ thống", "Thay thế việc sao lưu", "Đảm bảo không bao giờ có sự cố"],
            0,
            "Bản vá cập nhật phần mềm để sửa lỗi, trong đó có các lỗ hổng bảo mật."
        )
    ],
    "KT:QTKD": [
        question(
            "Phân tích SWOT xem xét những yếu tố nào?",
            ["Điểm mạnh, điểm yếu, cơ hội, thách thức", "Doanh thu, thuế, lương, tồn kho", "Sản phẩm, giá, kênh, xúc tiến", "Tuyển dụng, nghỉ việc, đào tạo, lương"],
            0,
            "SWOT tổng hợp yếu tố nội bộ (mạnh/yếu) và bên ngoài (cơ hội/thách thức)."
        ),
        question(
            "Điểm hòa vốn là mức sản lượng tại đó:",
            ["Tổng doanh thu bằng tổng chi phí", "Lợi nhuận đạt mức tối đa", "Doanh thu bằng chi phí biến đổi", "Không còn chi phí cố định"],
            0,
            "Tại điểm hòa vốn, doanh nghiệp chưa lãi cũng chưa lỗ."
        ),
        question(
            "Một KPI hiệu quả nên có đặc điểm nào?",
            ["Gắn với mục tiêu và đo lường được", "Không có thời hạn", "Không liên quan kết quả", "Thay đổi tùy ý mỗi ngày"],
            0,
            "KPI cần phản ánh mục tiêu rõ ràng để theo dõi tiến độ và kết quả."
        ),
        question(
            "Nghiên cứu thị trường giúp doanh nghiệp:",
            ["Hiểu nhu cầu và đặc điểm khách hàng", "Bảo đảm mọi sản phẩm đều thành công", "Loại bỏ cạnh tranh", "Không cần kiểm tra giả định"],
            0,
            "Dữ liệu thị trường hỗ trợ đánh giá khách hàng, nhu cầu và đối thủ."
        ),
        question(
            "Ủy quyền hiệu quả cần đi kèm điều gì?",
            ["Mục tiêu, trách nhiệm và quyền hạn rõ ràng", "Giao việc nhưng không cung cấp thông tin", "Không theo dõi kết quả", "Chuyển mọi trách nhiệm mà không trao quyền"],
            0,
            "Người nhận việc cần biết kết quả mong đợi, trách nhiệm và phạm vi quyết định."
        )
    ],
    "KT:KT": [
        question(
            "Phương trình kế toán cơ bản là gì?",
            ["Tài sản = Nợ phải trả + Vốn chủ sở hữu", "Doanh thu = Tài sản + Chi phí", "Tiền mặt = Lợi nhuận + Thuế", "Chi phí = Nợ phải trả - Doanh thu"],
            0,
            "Phương trình kế toán thể hiện nguồn hình thành tài sản của đơn vị."
        ),
        question(
            "Nguyên tắc ghi sổ kép yêu cầu một nghiệp vụ:",
            ["Có tổng phát sinh Nợ bằng tổng phát sinh Có", "Chỉ ghi vào một tài khoản", "Không cần chứng từ", "Luôn làm tăng tiền mặt"],
            0,
            "Ghi sổ kép giữ cân đối giữa bên Nợ và bên Có của nghiệp vụ."
        ),
        question(
            "Khấu hao tài sản cố định phản ánh điều gì?",
            ["Phân bổ nguyên giá vào chi phí qua thời gian sử dụng", "Tăng tiền mặt ngay lập tức", "Xóa toàn bộ tài sản khi mua", "Ghi nhận doanh thu bán hàng"],
            0,
            "Khấu hao phân bổ giá trị tài sản theo thời gian hoặc mức độ sử dụng."
        ),
        question(
            "Kế toán dồn tích ghi nhận doanh thu khi nào?",
            ["Khi doanh thu được tạo ra theo điều kiện ghi nhận", "Chỉ khi tiền mặt đã rút khỏi ngân hàng", "Khi lập kế hoạch bán hàng", "Khi kết thúc năm tài chính"],
            0,
            "Cơ sở dồn tích ghi nhận doanh thu khi phát sinh đủ điều kiện, không chỉ dựa vào lúc thu tiền."
        ),
        question(
            "Đối chiếu sao kê ngân hàng nhằm mục đích gì?",
            ["Tìm và giải thích chênh lệch giữa sổ kế toán và ngân hàng", "Thay thế báo cáo tài chính", "Tính lương nhân viên", "Xác định giá bán sản phẩm"],
            0,
            "Đối chiếu giúp phát hiện giao dịch chưa ghi sổ hoặc sai lệch cần xử lý."
        )
    ],
    "KT:TCNH": [
        question(
            "Lãi kép khác lãi đơn ở điểm nào?",
            ["Lãi được tính trên cả vốn gốc và lãi tích lũy", "Chỉ tính trên khoản vay", "Không phụ thuộc thời gian", "Luôn có lãi suất bằng không"],
            0,
            "Lãi kép cộng phần lãi vào vốn để tính lãi cho các kỳ tiếp theo."
        ),
        question(
            "Thanh khoản của một tài sản thể hiện điều gì?",
            ["Khả năng chuyển thành tiền nhanh với tổn thất thấp", "Khả năng sinh lời cao nhất", "Mức độ biến động giá hằng ngày", "Thời gian cần để khấu hao"],
            0,
            "Tài sản thanh khoản cao có thể đổi thành tiền nhanh mà ít mất giá."
        ),
        question(
            "Đa dạng hóa danh mục đầu tư chủ yếu nhằm:",
            ["Giảm rủi ro tập trung", "Bảo đảm chắc chắn có lợi nhuận", "Loại bỏ mọi biến động thị trường", "Tăng phí giao dịch"],
            0,
            "Phân bổ vào nhiều tài sản có thể giảm ảnh hưởng của một khoản đầu tư riêng lẻ."
        ),
        question(
            "Giá trị hiện tại ròng (NPV) dương thường cho biết:",
            ["Dự án tạo giá trị theo mức chiết khấu đã chọn", "Dự án không có dòng tiền", "Thời gian hoàn vốn bằng không", "Mọi rủi ro đã biến mất"],
            0,
            "NPV dương nghĩa là giá trị hiện tại dòng tiền vào lớn hơn vốn đầu tư ban đầu."
        ),
        question(
            "Khi lãi suất thị trường tăng, giá trái phiếu lãi suất cố định thường:",
            ["Giảm", "Tăng cùng mức", "Không bao giờ thay đổi", "Bằng mệnh giá trong mọi trường hợp"],
            0,
            "Trái phiếu cũ có coupon thấp hơn trở nên kém hấp dẫn nên giá thường giảm."
        )
    ],
    "KT:MKT": [
        question(
            "Phân khúc thị trường là hoạt động nào?",
            ["Chia thị trường thành nhóm khách hàng có đặc điểm tương đồng", "Tăng giá mọi sản phẩm", "Gộp tất cả khách hàng thành một nhóm", "Thay thế dịch vụ chăm sóc khách hàng"],
            0,
            "Phân khúc giúp thiết kế sản phẩm và thông điệp phù hợp từng nhóm."
        ),
        question(
            "Mô hình 4P trong marketing gồm:",
            ["Sản phẩm, giá, phân phối, xúc tiến", "Con người, quy trình, lợi nhuận, kế hoạch", "Kế toán, tài chính, nhân sự, vận hành", "Nghiên cứu, sản xuất, kiểm toán, giao hàng"],
            0,
            "4P là Product, Price, Place và Promotion."
        ),
        question(
            "Tỷ lệ chuyển đổi thường đo:",
            ["Tỷ lệ người thực hiện hành động mục tiêu", "Tổng số lượt hiển thị", "Tổng chi phí cố định", "Số lượng nhân viên bán hàng"],
            0,
            "Tỷ lệ chuyển đổi so sánh số người hoàn thành mục tiêu với tổng số người được đo."
        ),
        question(
            "Thử nghiệm A/B phù hợp để làm gì?",
            ["So sánh hai phiên bản dựa trên hành vi người dùng", "Thay thế mọi nghiên cứu định tính", "Bảo đảm kết quả luôn có ý nghĩa", "Kiểm tra độ bền phần cứng"],
            0,
            "A/B test phân bổ người dùng vào hai phiên bản để so sánh chỉ số đã xác định."
        ),
        question(
            "Chỉ số giữ chân khách hàng phản ánh:",
            ["Khả năng khách hàng tiếp tục sử dụng hoặc mua lại", "Số khách hàng truy cập lần đầu בלבד", "Chi phí sản xuất mỗi đơn vị", "Số lượng quảng cáo đã đăng"],
            0,
            "Retention đo tỷ lệ khách hàng tiếp tục gắn bó trong một khoảng thời gian."
        )
    ],
    "NN:NNA": [
        question(
            "Choose the correct word: “She has lived here ___ 2020.”",
            ["since", "for", "during", "by"],
            0,
            "Use “since” with a starting point in time; “2020” is the starting point."
        ),
        question(
            "Which sentence is in the passive voice?",
            ["The report was prepared by Lan.", "Lan prepares the report.", "Lan is preparing the report.", "Lan will prepare the report."],
            0,
            "The passive form uses a form of “be” plus a past participle; here, “was prepared”."
        ),
        question(
            "Choose the correct conditional: “If water reaches 100°C, it ___.”",
            ["boils", "boiled", "would boil", "will boiled"],
            0,
            "The zero conditional uses the present simple in both clauses for general facts."
        ),
        question(
            "Which word is closest in meaning to “reliable”?",
            ["dependable", "temporary", "uncertain", "ordinary"],
            0,
            "“Reliable” means able to be trusted, which is close to “dependable”."
        ),
        question(
            "Choose the correct article: “She is ___ engineer.”",
            ["an", "a", "the", "no article"],
            0,
            "Use “an” before a vowel sound; “engineer” begins with a vowel sound."
        )
    ],
    "NN:NNT": [
        question(
            "Trong tiếng Phổ thông, thanh điệu có vai trò gì?",
            ["Có thể làm thay đổi nghĩa của âm tiết", "Chỉ dùng để đánh dấu câu hỏi", "Không ảnh hưởng phát âm", "Chỉ xuất hiện trong chữ viết"],
            0,
            "Tiếng Phổ thông dùng thanh điệu để phân biệt nghĩa của các âm tiết."
        ),
        question(
            "Cụm “你好” thường được dùng với nghĩa nào?",
            ["Xin chào", "Tạm biệt", "Cảm ơn", "Xin lỗi"],
            0,
            "“你好” (nǐ hǎo) là lời chào phổ biến trong tiếng Trung."
        ),
        question(
            "Trong câu “我喝一杯水”, từ “水” có nghĩa là gì?",
            ["Nước", "Trà", "Cơm", "Sách"],
            0,
            "“水” (shuǐ) nghĩa là nước."
        ),
        question(
            "Từ “个” trong “一个学生” thường đóng vai trò gì?",
            ["Lượng từ", "Động từ", "Đại từ nhân xưng", "Trợ từ chỉ quá khứ"],
            0,
            "“个” là lượng từ phổ biến, dùng trong cụm “một học sinh” ở ví dụ này."
        ),
        question(
            "Trong câu “我是学生”, từ “是” thường có nghĩa gần nhất là gì?",
            ["Là", "Đang", "Đã", "Ở"],
            0,
            "“是” thường nối chủ ngữ với danh từ hoặc cụm danh từ để diễn đạt “là”."
        )
    ],
    "NN:NNN": [
        question(
            "Trong câu “私は学生です”, trợ từ “は” đánh dấu điều gì?",
            ["Chủ đề của câu", "Đối tượng trực tiếp", "Nơi chốn", "Thời điểm kết thúc"],
            0,
            "“は” (đọc là wa trong vai trò trợ từ) thường đánh dấu chủ đề của câu."
        ),
        question(
            "Trợ từ “を” thường đánh dấu thành phần nào?",
            ["Đối tượng trực tiếp của hành động", "Chủ đề câu", "Người nhận thư", "Thời điểm"],
            0,
            "“を” thường đứng sau đối tượng trực tiếp, ví dụ “本を読む”."
        ),
        question(
            "Hiragana chủ yếu được dùng để làm gì?",
            ["Ghi các âm tiết tiếng Nhật và thành tố ngữ pháp", "Ghi số La Mã", "Viết riêng tên khoa học", "Thay thế mọi chữ Hán"],
            0,
            "Hiragana là một hệ chữ âm tiết quan trọng, thường dùng cho từ thuần Nhật và đuôi ngữ pháp."
        ),
        question(
            "Câu kết thúc bằng “です” thường mang sắc thái nào?",
            ["Lịch sự", "Mệnh lệnh gay gắt", "Thân mật suồng sã", "Phủ định tuyệt đối"],
            0,
            "“です” là dạng lịch sự thường dùng trong câu danh từ hoặc tính từ."
        ),
        question(
            "Thứ tự câu cơ bản phổ biến trong tiếng Nhật là gì?",
            ["Chủ ngữ – tân ngữ – động từ", "Động từ – chủ ngữ – tân ngữ", "Tân ngữ – động từ – chủ ngữ", "Chỉ có động từ"],
            0,
            "Tiếng Nhật thường đặt động từ ở cuối câu; trợ từ thể hiện quan hệ ngữ pháp."
        )
    ],
    "NN:NNH": [
        question(
            "Hangul là gì?",
            ["Hệ chữ viết của tiếng Hàn", "Một trợ từ chỉ chủ đề", "Một kính ngữ", "Tên một thì quá khứ"],
            0,
            "Hangul là hệ chữ viết dùng để ghi tiếng Hàn."
        ),
        question(
            "Trong tiếng Hàn, “은/는” thường đánh dấu điều gì?",
            ["Chủ đề", "Tân ngữ trực tiếp", "Nơi xuất phát", "Thời lượng"],
            0,
            "“은/는” được gắn sau danh từ để nêu chủ đề hoặc tạo đối chiếu."
        ),
        question(
            "Câu “물을 주세요” thường có nghĩa là gì?",
            ["Xin hãy cho tôi nước", "Tôi đã uống nước", "Nước ở trên bàn", "Tôi không thích nước"],
            0,
            "“주세요” là cách lịch sự để yêu cầu hoặc xin nhận một thứ gì đó."
        ),
        question(
            "Tiếng Hàn thường đặt động từ ở vị trí nào trong câu cơ bản?",
            ["Cuối câu", "Đầu câu", "Ngay sau chủ ngữ trong mọi trường hợp", "Không có vị trí cố định"],
            0,
            "Trật tự cơ bản tiếng Hàn thường là chủ ngữ – tân ngữ – động từ."
        ),
        question(
            "Đuôi “-습니다” thường biểu thị sắc thái nào?",
            ["Trang trọng, lịch sự", "Thân mật với bạn bè", "Mệnh lệnh bất lịch sự", "Danh từ số nhiều"],
            0,
            "“-습니다” là đuôi câu trang trọng, thường dùng trong giao tiếp lịch sự."
        )
    ],
    "DĐT:KTĐ": [
        question(
            "Định luật Ohm cho đoạn mạch được viết như thế nào?",
            ["V = I × R", "V = I + R", "I = V × R", "R = V × I"],
            0,
            "Điện áp V bằng dòng điện I nhân với điện trở R."
        ),
        question(
            "Trong mạch nối tiếp lý tưởng, đại lượng nào có cùng giá trị qua các phần tử?",
            ["Dòng điện", "Điện áp", "Điện trở", "Công suất"],
            0,
            "Mạch nối tiếp chỉ có một đường đi nên dòng điện qua các phần tử như nhau."
        ),
        question(
            "Thiết bị đóng cắt bảo vệ thường ngắt mạch khi:",
            ["Dòng điện vượt ngưỡng an toàn", "Điện áp bằng không trong một khoảnh khắc", "Đèn được bật", "Tần số âm thanh thay đổi"],
            0,
            "Aptomat hoặc cầu dao bảo vệ ngắt mạch khi quá tải hoặc ngắn mạch."
        ),
        question(
            "Đo điện áp giữa hai đầu linh kiện thường mắc vôn kế như thế nào?",
            ["Song song với linh kiện", "Nối tiếp với linh kiện", "Thay linh kiện bằng vôn kế", "Nối trực tiếp hai cực nguồn"],
            0,
            "Vôn kế đo hiệu điện thế giữa hai điểm nên được mắc song song."
        ),
        question(
            "Nối đất bảo vệ có tác dụng chính nào?",
            ["Tạo đường dẫn an toàn cho dòng rò khi có sự cố", "Tăng điện áp nguồn", "Thay thế cầu chì", "Làm thiết bị tiêu thụ nhiều điện hơn"],
            0,
            "Nối đất bảo vệ giúp dòng sự cố đi theo đường dẫn phù hợp để thiết bị bảo vệ ngắt mạch."
        )
    ],
    "DĐT:ĐTVT": [
        question(
            "Điều chế trong truyền thông dùng để làm gì?",
            ["Gắn thông tin lên sóng mang để truyền đi", "Nén mọi tệp thành ảnh", "Đo nhiệt độ linh kiện", "Tăng dung lượng pin"],
            0,
            "Điều chế thay đổi một đặc tính của sóng mang theo tín hiệu thông tin."
        ),
        question(
            "Cáp quang truyền dữ liệu chủ yếu bằng cách nào?",
            ["Ánh sáng trong sợi quang", "Dòng điện một chiều trong lõi đồng", "Âm thanh trong không khí", "Từ trường của loa"],
            0,
            "Cáp quang dẫn các xung ánh sáng để biểu diễn và truyền dữ liệu."
        ),
        question(
            "Bộ ADC thực hiện chuyển đổi nào?",
            ["Tín hiệu tương tự sang số", "Tín hiệu số sang tương tự", "Điện áp thành cơ năng", "Âm thanh thành ánh sáng"],
            0,
            "ADC là bộ chuyển đổi analog-to-digital."
        ),
        question(
            "Ăng-ten trong hệ thống vô tuyến thường có chức năng gì?",
            ["Phát hoặc thu sóng điện từ", "Lưu trữ cơ sở dữ liệu", "Mã hóa tệp văn bản", "Ổn định nhiệt độ phòng"],
            0,
            "Ăng-ten chuyển đổi giữa tín hiệu điện và sóng điện từ khi phát hoặc thu."
        ),
        question(
            "Tỷ số tín hiệu trên nhiễu cao thường cho biết điều gì?",
            ["Tín hiệu hữu ích nổi bật hơn nhiễu", "Nhiễu lớn hơn tín hiệu", "Băng thông bằng không", "Không có dữ liệu được truyền"],
            0,
            "SNR cao thường giúp tín hiệu dễ phân biệt hơn so với nhiễu nền."
        )
    ],
    "DĐT:TDH": [
        question(
            "PLC thường được dùng để làm gì?",
            ["Điều khiển trình tự trong công nghiệp", "Thiết kế bản vẽ kiến trúc", "Lưu trữ ảnh cá nhân", "Đo huyết áp"],
            0,
            "PLC là bộ điều khiển lập trình được dùng phổ biến trong tự động hóa công nghiệp."
        ),
        question(
            "Trong hệ điều khiển vòng kín, tín hiệu phản hồi dùng để:",
            ["So sánh đầu ra với giá trị đặt", "Tắt mọi cảm biến", "Thay thế cơ cấu chấp hành", "Tăng nhiễu đo"],
            0,
            "Phản hồi giúp bộ điều khiển điều chỉnh sai lệch giữa đầu ra và giá trị mong muốn."
        ),
        question(
            "Bộ điều khiển PID gồm những thành phần nào?",
            ["Tỷ lệ, tích phân, vi phân", "Nguồn, tải, đất", "Mã hóa, giải mã, nén", "Vào, ra, lưu trữ"],
            0,
            "PID là viết tắt của Proportional, Integral và Derivative."
        ),
        question(
            "Cảm biến trong hệ thống tự động hóa có nhiệm vụ gì?",
            ["Đo trạng thái vật lý và tạo tín hiệu đầu vào", "Tạo mọi quyết định thay bộ điều khiển", "Lưu trữ chương trình", "Thay thế nguồn điện"],
            0,
            "Cảm biến đo đại lượng như nhiệt độ, vị trí hoặc áp suất để hệ thống xử lý."
        ),
        question(
            "Cơ cấu chấp hành thường thực hiện việc nào?",
            ["Biến tín hiệu điều khiển thành tác động vật lý", "Phân tích báo cáo tài chính", "Lưu nhật ký người dùng", "Đo tín hiệu đầu vào thay cảm biến"],
            0,
            "Cơ cấu chấp hành như động cơ hoặc van thực hiện tác động lên hệ thống."
        )
    ],
    "CK:CK": [
        question(
            "Mô-men lực quanh một trục phụ thuộc chủ yếu vào:",
            ["Lực và cánh tay đòn", "Khối lượng riêng của không khí", "Màu sắc vật liệu", "Nhiệt độ phòng בלבד"],
            0,
            "Mô-men lực bằng lực nhân với khoảng cách vuông góc từ trục đến giá của lực."
        ),
        question(
            "Máy CNC nổi bật ở khả năng nào?",
            ["Gia công theo chương trình điều khiển số", "Chỉ vận hành bằng tay", "Không cần dụng cụ cắt", "Chỉ dùng để đo nhiệt độ"],
            0,
            "CNC điều khiển chuyển động máy bằng chương trình số để gia công chính xác và lặp lại."
        ),
        question(
            "Ứng suất cơ học được hiểu là:",
            ["Lực tác dụng trên một đơn vị diện tích", "Khối lượng nhân với thời gian", "Nhiệt lượng trên một đơn vị thể tích", "Tốc độ thay đổi màu sắc"],
            0,
            "Ứng suất mô tả cường độ nội lực trên diện tích mặt cắt."
        ),
        question(
            "Bôi trơn trong máy móc giúp:",
            ["Giảm ma sát và mài mòn", "Tăng ma sát ở mọi vị trí", "Thay thế mọi ổ trục", "Loại bỏ nhu cầu bảo trì"],
            0,
            "Chất bôi trơn tạo màng giữa các bề mặt chuyển động, giúp giảm ma sát và mài mòn."
        ),
        question(
            "Dung sai trong chế tạo cơ khí quy định điều gì?",
            ["Giới hạn sai lệch kích thước cho phép", "Màu sơn bắt buộc", "Thời gian nghỉ của máy", "Khối lượng bao bì"],
            0,
            "Dung sai xác định khoảng biến thiên kích thước mà chi tiết vẫn đạt yêu cầu lắp ghép."
        )
    ],
    "CK:CDT": [
        question(
            "Cơ điện tử kết hợp chủ yếu những lĩnh vực nào?",
            ["Cơ khí, điện tử, điều khiển và tin học", "Kế toán, luật và marketing", "Hóa học và địa lý", "Âm nhạc và hội họa"],
            0,
            "Cơ điện tử tích hợp cơ khí với điện tử, điều khiển và phần mềm."
        ),
        question(
            "Trong hệ thống servo, cảm biến phản hồi thường giúp:",
            ["Đo vị trí hoặc tốc độ để điều chỉnh chuyển động", "Làm mất tín hiệu điều khiển", "Thay thế nguồn điện", "Tăng ma sát cơ cấu"],
            0,
            "Phản hồi giúp bộ điều khiển biết trạng thái thực để điều chỉnh sai lệch."
        ),
        question(
            "Động cơ servo thường được chọn khi cần:",
            ["Điều khiển vị trí hoặc tốc độ chính xác", "Chỉ tạo nhiệt", "Không cần điều khiển", "Phát sóng vô tuyến"],
            0,
            "Servo phù hợp với ứng dụng cần điều khiển chính xác và phản hồi trạng thái."
        ),
        question(
            "CAD/CAM hỗ trợ công việc nào?",
            ["Thiết kế và hỗ trợ chế tạo bằng máy tính", "Quản lý bảng lương", "Mã hóa đường truyền", "Đo độ ẩm không khí"],
            0,
            "CAD hỗ trợ thiết kế; CAM hỗ trợ lập kế hoạch hoặc điều khiển chế tạo."
        ),
        question(
            "Vai trò của PLC trong một dây chuyền cơ điện tử thường là gì?",
            ["Thực hiện logic điều khiển thiết bị", "Lưu trữ bản vẽ giấy", "Thay thế mọi cảm biến", "Tạo lực cơ học trực tiếp"],
            0,
            "PLC xử lý tín hiệu vào và điều khiển đầu ra theo chương trình."
        )
    ],
    "CK:OTO": [
        question(
            "Hệ thống ABS trên ô tô chủ yếu giúp:",
            ["Hạn chế bánh xe bị bó cứng khi phanh", "Tăng nhiệt độ động cơ", "Thay thế túi khí", "Tự động thay lốp"],
            0,
            "ABS điều chỉnh lực phanh để giảm nguy cơ bánh xe khóa cứng."
        ),
        question(
            "Hệ thống làm mát động cơ có nhiệm vụ:",
            ["Giữ động cơ trong khoảng nhiệt độ làm việc phù hợp", "Làm nhiên liệu đông đặc", "Tăng áp suất lốp", "Điều khiển hệ thống âm thanh"],
            0,
            "Làm mát đưa nhiệt dư ra khỏi động cơ để hạn chế quá nhiệt."
        ),
        question(
            "Cổng OBD trên xe thường được dùng để:",
            ["Đọc dữ liệu chẩn đoán và mã lỗi", "Nạp nhiên liệu", "Đo độ sâu gai lốp", "Điều chỉnh ghế bằng tay"],
            0,
            "OBD cung cấp giao diện truy cập thông tin chẩn đoán của xe."
        ),
        question(
            "Áp suất lốp không phù hợp có thể ảnh hưởng đến:",
            ["Độ an toàn, độ mòn và mức tiêu thụ nhiên liệu", "Màu sơn thân xe", "Dung tích bình nước rửa kính", "Tần số radio"],
            0,
            "Lốp non hoặc quá căng làm thay đổi khả năng bám đường, mòn lốp và hiệu suất."
        ),
        question(
            "Động cơ đốt trong biến đổi năng lượng chủ yếu như thế nào?",
            ["Năng lượng hóa học của nhiên liệu thành cơ năng", "Cơ năng thành ánh sáng", "Âm thanh thành nhiên liệu", "Nhiệt độ môi trường thành dữ liệu"],
            0,
            "Quá trình cháy giải phóng năng lượng để tạo chuyển động cơ học."
        )
    ],
    "XD:XD": [
        question(
            "Bê tông thông thường được tạo từ những thành phần chính nào?",
            ["Xi măng, nước, cốt liệu mịn và cốt liệu thô", "Thép, gỗ và sơn", "Nhựa, giấy và kính", "Đất sét và dầu máy"],
            0,
            "Bê tông thường gồm chất kết dính xi măng, nước và các loại cốt liệu."
        ),
        question(
            "Cốt thép trong bê tông cốt thép chủ yếu chịu:",
            ["Lực kéo", "Chỉ lực nén", "Ánh sáng", "Độ ẩm không khí"],
            0,
            "Bê tông chịu nén tốt; cốt thép được bố trí để tăng khả năng chịu kéo."
        ),
        question(
            "Bảo dưỡng bê tông sau khi đổ nhằm:",
            ["Duy trì điều kiện để bê tông phát triển cường độ", "Làm bê tông khô tức thì", "Thay thế thiết kế kết cấu", "Tăng lượng cốt liệu"],
            0,
            "Giữ ẩm và nhiệt độ phù hợp hỗ trợ quá trình thủy hóa xi măng."
        ),
        question(
            "Trong kết cấu, đường truyền tải trọng giúp xác định:",
            ["Tải trọng đi từ bộ phận này qua bộ phận khác xuống nền móng", "Màu sắc bề mặt công trình", "Thời gian vận chuyển vật liệu", "Giá bán công trình"],
            0,
            "Hiểu đường truyền tải trọng giúp kiểm tra các cấu kiện và nền móng chịu lực."
        ),
        question(
            "Biện pháp nào giúp giảm nguy cơ tai nạn khi làm việc trên cao?",
            ["Dùng lan can, dây an toàn và quy trình kiểm tra phù hợp", "Đứng trên vật kê không ổn định", "Bỏ qua thiết bị bảo hộ", "Làm việc khi giàn giáo chưa kiểm tra"],
            0,
            "Thiết bị chống ngã và kiểm tra điều kiện làm việc là các biện pháp an toàn cơ bản."
        )
    ],
    "XD:KT": [
        question(
            "Tổ chức giao thông trong mặt bằng công trình cần ưu tiên:",
            ["Luồng di chuyển rõ ràng và thuận tiện", "Tạo nhiều điểm giao cắt không cần thiết", "Che kín mọi lối tiếp cận", "Bỏ qua công năng sử dụng"],
            0,
            "Luồng giao thông rõ ràng giúp công trình dễ sử dụng và giảm xung đột không gian."
        ),
        question(
            "Ánh sáng tự nhiên trong thiết kế cần được cân nhắc cùng:",
            ["Hướng nắng, chói lóa và thông gió", "Màu của thiết bị thi công", "Số lượng xe trên đường", "Tốc độ Internet"],
            0,
            "Thiết kế ánh sáng cần cân bằng độ sáng, nhiệt, chói và thông gió."
        ),
        question(
            "Tỷ lệ trên bản vẽ kiến trúc thể hiện:",
            ["Quan hệ giữa kích thước trên bản vẽ và kích thước thực", "Độ bền vật liệu", "Chi phí nhân công", "Thời gian hoàn thiện"],
            0,
            "Tỷ lệ cho biết bản vẽ được thu nhỏ hoặc phóng to so với kích thước thật."
        ),
        question(
            "Thiết kế tiếp cận phổ quát hướng đến:",
            ["Khả năng sử dụng công trình cho nhiều nhóm người", "Chỉ phục vụ một nhóm người dùng", "Tăng bậc cấp ở mọi lối đi", "Loại bỏ biển chỉ dẫn"],
            0,
            "Thiết kế phổ quát giảm rào cản để nhiều người, kể cả người khuyết tật, có thể sử dụng."
        ),
        question(
            "Thông gió tự nhiên thường dựa vào:",
            ["Chênh lệch áp suất và bố trí cửa lấy, thoát gió", "Màu sắc của tường", "Độ dày lớp sơn", "Vị trí ổ cắm điện"],
            0,
            "Gió lưu thông nhờ chênh lệch áp suất và đường vào/ra phù hợp."
        )
    ],
    "XD:QLXD": [
        question(
            "Đường găng trong tiến độ dự án là:",
            ["Chuỗi công việc quyết định thời gian hoàn thành tối thiểu", "Danh sách công việc đã hủy", "Các hạng mục không có quan hệ", "Lịch nghỉ của nhân viên"],
            0,
            "Chậm một công việc trên đường găng thường làm chậm ngày hoàn thành dự án."
        ),
        question(
            "Dự toán chi phí xây dựng cần dựa trên:",
            ["Phạm vi, khối lượng, đơn giá và giả định rõ ràng", "Một con số không có căn cứ", "Chỉ giá vật liệu của một ngày", "Số lượng nhân viên văn phòng"],
            0,
            "Dự toán có cơ sở giúp kiểm soát ngân sách và đánh giá thay đổi."
        ),
        question(
            "Khi phạm vi dự án thay đổi, người quản lý nên:",
            ["Đánh giá tác động và phê duyệt thay đổi theo quy trình", "Tự ý thay đổi mọi hạng mục", "Bỏ qua ảnh hưởng tới tiến độ", "Xóa kế hoạch ban đầu"],
            0,
            "Quản lý thay đổi cần phân tích ảnh hưởng đến phạm vi, chi phí, tiến độ và chất lượng."
        ),
        question(
            "Theo dõi tiến độ thường xuyên giúp:",
            ["Phát hiện sai lệch sớm để có biện pháp xử lý", "Bảo đảm không bao giờ phát sinh vấn đề", "Thay thế nghiệm thu", "Xóa trách nhiệm các bên"],
            0,
            "So sánh thực tế với kế hoạch giúp nhận diện chậm trễ và hành động kịp thời."
        ),
        question(
            "Biện pháp kiểm soát an toàn hiệu quả nên bắt đầu từ:",
            ["Nhận diện mối nguy và đánh giá rủi ro", "Chờ sự cố xảy ra", "Giảm số lần kiểm tra", "Không ghi nhận near-miss"],
            0,
            "Nhận diện mối nguy trước giúp chọn biện pháp kiểm soát phù hợp."
        )
    ]
};

const GENERAL_QUESTIONS = [
    question(
        "Khi bắt đầu giải quyết một vấn đề chuyên môn, bước nào hữu ích nhất?",
        ["Xác định mục tiêu và dữ kiện liên quan", "Chọn kết luận trước", "Bỏ qua yêu cầu", "Thay đổi dữ liệu chưa kiểm tra"],
        0,
        "Xác định mục tiêu và dữ kiện giúp chọn phương pháp phù hợp."
    ),
    question(
        "Vì sao cần kiểm tra nguồn của dữ liệu?",
        ["Đánh giá độ tin cậy và bối cảnh sử dụng", "Để bỏ qua dữ liệu trái ý", "Để thay thế việc phân tích", "Để đảm bảo dữ liệu luôn đúng"],
        0,
        "Nguồn và bối cảnh giúp đánh giá chất lượng dữ liệu trước khi kết luận."
    ),
    question(
        "Khi kết quả tính toán không hợp lý, nên làm gì trước?",
        ["Kiểm tra giả định, đơn vị và các bước tính", "Bỏ kết quả vào báo cáo ngay", "Tự đổi số liệu đầu vào", "Xóa toàn bộ phép tính"],
        0,
        "Rà soát giả định, đơn vị và phép tính thường giúp tìm ra nguyên nhân sai lệch."
    ),
    question(
        "Một giải pháp chuyên môn tốt nên được đánh giá theo:",
        ["Mục tiêu, bằng chứng, rủi ro và tính khả thi", "Mức độ phức tạp בלבד", "Ý kiến của một người בלבד", "Hình thức trình bày בלבד"],
        0,
        "Đánh giá đa chiều giúp cân nhắc hiệu quả và khả năng triển khai."
    ),
    question(
        "Khi phát hiện sai sót trong báo cáo, cách xử lý phù hợp là:",
        ["Xác minh và sửa minh bạch trước khi sử dụng", "Che giấu sai sót", "Đổ lỗi khi chưa kiểm tra", "Giữ nguyên vì đã gửi"],
        0,
        "Sửa sai có căn cứ và minh bạch giúp bảo vệ tính chính xác của báo cáo."
    )
];

const makeSlug = value =>
    String(value || "")
        .trim()
        .toLowerCase()
        .replace(/đ/g, "d")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .toUpperCase();

export const seedSampleExams = async () => {
    try {
        const [faculties, existingExams] = await Promise.all([
            getFaculties(),
            getExams()
        ]);

        const existingIds = new Set(
            existingExams.map(exam => String(exam.id))
        );
        const existingCodes = new Set(
            existingExams.map(exam =>
                String(exam.examCode || exam.code || "")
                    .trim()
                    .toUpperCase()
            )
        );
        const newExams = [];

        (Array.isArray(faculties) ? faculties : []).forEach(faculty => {
            (Array.isArray(faculty.majors) ? faculty.majors : [])
                .forEach((major, majorIndex) => {
                    const facultySlug = makeSlug(faculty.id);
                    const majorSlug = makeSlug(major.id);
                    const examId =
                        `SAMPLE_${facultySlug}_${majorSlug}`;
                    const examCode =
                        `SMP-${facultySlug}-${majorSlug}`;

                    if (
                        existingIds.has(examId) ||
                        existingCodes.has(examCode)
                    ) {
                        return;
                    }

                    const questions =
                        QUESTION_SETS[
                            `${faculty.id}:${major.id}`
                        ] ||
                        QUESTION_SETS_BY_FACULTY[faculty.id] ||
                        GENERAL_QUESTIONS;
                    const examQuestions = questions.map(
                        (item, questionIndex) => ({
                            ...item,
                            id: `${examId}_Q${questionIndex + 1}`
                        })
                    );

                    newExams.push({
                        id: examId,
                        examCode,
                        code: examCode,
                        title: `Đề mẫu - ${major.name || major.majorName}`,
                        name: `Đề mẫu - ${major.name || major.majorName}`,
                        description:
                            `Đề luyện tập cơ bản cho ngành ${
                                major.name || major.majorName
                            }. Có đáp án và lời giải sau khi nộp bài.`,
                        facultyId: faculty.id,
                        facultyName:
                            faculty.name || faculty.facultyName || "",
                        majorId: major.id,
                        majorName: major.name || major.majorName || "",
                        subjectId: `SAMPLE_SUBJECT_${facultySlug}_${majorSlug}`,
                        subjectName:
                            `Kiến thức cơ bản - ${
                                major.name || major.majorName
                            }`,
                        classId: null,
                        className: "",
                        teacherId: "SYSTEM",
                        teacherName: "Ngân hàng đề mẫu",
                        duration: 30,
                        questionCount: examQuestions.length,
                        totalQuestion: examQuestions.length,
                        difficulty: "medium",
                        difficultyText: "Trung bình",
                        status: "published",
                        published: true,
                        isShared: true,
                        questions: examQuestions,
                        questionIds: examQuestions.map(item => item.id),
                        createdAt: new Date().toISOString(),
                        sampleOrder: majorIndex
                    });
                });
        });

        if (newExams.length === 0) {
            return {
                success: true,
                created: 0
            };
        }

        const saved = await saveExams([
            ...existingExams,
            ...newExams
        ]);

        if (!saved) {
            return {
                success: false,
                created: 0,
                message: "Không thể lưu các đề mẫu."
            };
        }

        return {
            success: true,
            created: newExams.length
        };
    } catch (error) {
        console.error("SEED SAMPLE EXAMS ERROR:", error);
        return {
            success: false,
            created: 0,
            message: "Không thể tạo đề mẫu cho các ngành."
        };
    }
};

const QUESTION_SETS_BY_FACULTY = {
    CNTT: QUESTION_SETS["CNTT:CNPM"],
    KT: QUESTION_SETS["KT:QTKD"],
    NN: QUESTION_SETS["NN:NNA"],
    "DĐT": QUESTION_SETS["DĐT:KTĐ"],
    CK: QUESTION_SETS["CK:CK"],
    XD: QUESTION_SETS["XD:XD"]
};
