# 🎌 N1 Tango Master - Luyện thi 3000 Từ vựng JLPT N1

Ứng dụng web ôn tập từ vựng N1 chuyên sâu, được xây dựng dựa trên giáo trình **はじめての日本語能力試験 N1 単語 3000** (cào dữ liệu trực tiếp từ [JTest.net](https://jtest.net/tu-vung-n1)).

Ứng dụng hoạt động **100% Client-Side**, **hoàn toàn không cần backend**, tốc độ phản hồi 0ms, lưu trữ tiến độ trên trình duyệt (`LocalStorage`).

---

## ✨ Tính năng chính

### 1. 🗂️ Phân cấp Chapter & Section + Chọn Phạm Vi Linh Hoạt
- Toàn bộ **14 Chapter** và **70 Section** (tổng cộng 1852 từ vựng chuẩn).
- Modal **"Đổi phạm vi"**: Cho phép chọn ôn tập theo từng Chapter, từng Section cụ thể, hoặc chọn toàn bộ.

### 2. 🎯 Chế độ Ôn tập Trắc nghiệm (Quiz Mode)
- **Câu hỏi:** Nghĩa tiếng Việt rõ ràng, kèm gợi ý từ đồng nghĩa/trái nghĩa.
- **4 Phương án trả lời:** Chữ **Kanji** cỡ lớn kèm **Furigana đặt ngay phía trên** (sử dụng thẻ semantic `<ruby><rt>`).
- **Phát âm Audio ngay lập tức:** Khi bấm chọn đáp án, hệ thống tự động phát file âm thanh giọng bản xứ (kèm dự phòng Web Speech API).
- **Phản hồi tức thì:** Đổi màu Xanh (Đúng) / Đỏ (Sai), mở rộng card xem câu ví dụ ngữ cảnh có Furigana.
- **Ôn tập lại từ sai:** Khi kết thúc bài thi, có nút bấm để kích hoạt ngay vòng trắc nghiệm chỉ gồm các từ vừa làm sai.

### 3. ✍️ Chế độ Ôn tập Tự luận & Flashcard (Written Mode)
- **Thẻ 3D Flashcard:** Mặt trước hiển thị nghĩa tiếng Việt; lật thẻ xem từ vựng, Furigana, phát âm thanh và câu ví dụ.
- **Gõ từ tự luận (Active Recall):** Ô nhập liệu gõ Hiragana / Kanji để kiểm tra trí nhớ chủ động.
- Nút đánh giá: **"Chưa nhớ"** (tự động ghi vào sổ từ sai) và **"Đã nhớ"**.

### 4. 📖 Thư viện Toàn bộ Từ vựng (Vocabulary Library)
- Tra cứu tức thời 1852 từ vựng theo Kanji, Hiragana hoặc Tiếng Việt.
- Bộ lọc theo từng Chapter, theo từ đánh dấu sao ⭐ hoặc từ hay làm sai ⚠️.
- Nút nghe phát âm và accordion xem toàn bộ các câu ví dụ minh họa kèm dịch nghĩa.

### 5. ⚠️ Sổ tay Từ sai (Mistake Notebook)
- Tự động thống kê số lần làm sai của từng từ.
- Nút bấm **"Luyện trắc nghiệm các từ sai"** để học lại đến khi thuộc hoàn toàn.
- Đánh dấu **"✓ Đã nhớ rồi"** để xóa từ khỏi sổ sai.

### 6. 🎨 Thiết kế Hiện đại & Hỗ trợ Dark Mode
- Phong cách thẩm mỹ Nhật Bản tinh tế (Japanese Editorial & Glassmorphism).
- Font chữ chuẩn `Noto Sans JP` cho Furigana sắc nét, không bị lệch dòng.
- Nút bật/tắt tự động phát âm và chuyển đổi Dark/Light mode.

---

## 🚀 Hướng dẫn Chạy Ứng dụng

### 1. Khởi động môi trường phát triển
Mở terminal trong thư mục dự án và chạy:
```bash
npm run dev
```
Truy cập trên trình duyệt: **`http://localhost:5173/`**

### 2. Cào lại dữ liệu từ vựng (nếu cần cập nhật thêm)
```bash
npm run crawl
```
Script sẽ tự động cào 70 sections và lưu kết quả vào thư mục `public/data/`.

### 3. Đóng gói triển khai (Build)
```bash
npm run build
```
Thư mục `dist/` có thể deploy miễn phí lên GitHub Pages, Vercel, Netlify hoặc Cloudflare Pages.
