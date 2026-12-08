# FC.OCEAN – web app quản lý đội bóng

App cho đội bóng phủi FC.OCEAN (logo rồng đen đỏ, thành lập 2021). Chủ đội là kiến trúc sư, dùng chủ yếu trên iPhone (cài lên màn hình chính, chạy toàn màn hình). Giao diện và mọi chữ trong app đều bằng tiếng Việt.

- Bản chạy thật: https://fc-ocean.vercel.app (Vercel tự deploy mỗi lần push lên nhánh `main`)
- Kho GitHub: https://github.com/buixuanthai996-oss/fc-ocean (công khai, nên KHÔNG đưa mã quản lý hay bí mật nào vào repo)
- Bản cũ trên claude.ai (đã ngừng phát triển): https://claude.ai/artifact/Uv6L2nTi1Ds1kx4yHXgoZs

## Kiến trúc

Trang tĩnh, không có bước build:

| Tệp | Vai trò |
|---|---|
| `index.html` | Toàn bộ app: HTML + CSS + JS trong một tệp, script bọc trong `{ }` |
| `config.js` | `window.FC_API` (link Apps Script) và `window.FC_DRIVE_KEY` (khoá Drive API) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` | PWA: cài lên màn hình chính với icon logo đội |
| `logo.png`, `thumb.png` | Logo tròn ở đầu trang, ảnh xem trước khi gửi link |
| `vercel.json` | Tắt cache cho index.html, config.js, sw.js |
| `apps-script/Code.gs` | Máy chủ Google Apps Script (bản trong repo để `NEW_PIN = 'DOI_MA_NAY'`) |

### Máy chủ Google Apps Script
- Dự án "FC.OCEAN - Máy chủ" trên script.google.com (tài khoản buixuanthai996@gmail.com), chạy V8, triển khai Ứng dụng web: thực thi bằng "Tôi", quyền "Bất kỳ ai".
- `doGet` trả toàn bộ dữ liệu. `doPost` nhận JSON (Content-Type `text/plain` để tránh preflight) với `action` và `pin`: `check`, `put`, `del`, `folder`, `startUpload`, `chunk`, `trash`.
- Dữ liệu nằm trong tệp `fcocean-data.json` ở thư mục Drive "FC.OCEAN - Video trận đấu" (`ROOT_FOLDER_ID = 1zgeUGu7tHwkrhpGgPuIxtOWLmM2NSgAn`). Dạng `{meta, players:{id:doc}, matches:{...}, fund:{...}, highlights:{...}}`. Ghi có `LockService`.
- Mã quản lý (PIN) chỉ nằm trong Script Properties, đặt bằng hàm `setup()`. Chủ đội biết mã; đừng ghi mã vào repo hay vào tệp này.
- Video tải lên kiểu resumable: client cắt tệp thành phần 8 MB, gửi base64 qua `chunk`, Apps Script PUT vào phiên upload của Drive API. Đã thử thật với Drive.
- **Sửa Code.gs xong phải triển khai lại**: trong Apps Script vào Triển khai > Quản lý các tùy chọn triển khai > sửa (bút chì) > Phiên bản mới > Triển khai. Làm vậy để giữ nguyên URL `/exec`; tạo triển khai mới sẽ ra URL khác và phải sửa `config.js`.

### Phát video
- Mặc định phát thẳng tệp gốc qua `https://www.googleapis.com/drive/v3/files/ID?alt=media&key=FC_DRIVE_KEY` nên xem được ngay, không chờ Drive xử lý. Lỗi hoặc quá 12 giây thì chuyển sang iframe `drive.google.com/file/d/ID/preview`.
- Khoá API thuộc dự án Google Cloud `fc-ocean`, chỉ bật Google Drive API, không khoá theo tên miền (iPhone có thể không gửi Referer khi phát video).
- Thư mục video để "ai có link đều xem được".
- Video iPhone thường là HEVC .mov: Safari phát được, Chrome trên Android hoặc máy tính có thể không, khi đó app quay về iframe.

## Mô hình dữ liệu
- **Cầu thủ**: `name, num, pos` (`GK` Thủ môn, `HV` Trung vệ, `TV` Tiền vệ, `CA` Cánh, `TD` Tiền đạo), `attrs` (6 chỉ số tổng `pac sho pas dri def phy`, tự tính), `det` (29 chỉ số con, xem `DET` trong index.html), `skill`, `lf`, `rf` (1–5), `face` (ảnh mặt dạng data URL JPEG 240×240, cắt vuông), `h` (chiều cao cm), `w` (cân nặng kg), `dob` (ngày sinh `YYYY-MM-DD`, app tự tính tuổi), `sample`.
- **Trận**: `date, opp, oppGoals, players[], goals[{s, a, fid, url, th, kind}], cost, paid[], folder{id,url}, ts`.
  - Tỉ số đội mình = số phần tử của `goals`.
  - `s` (người ghi bàn) có thể là id cầu thủ, `''` (không ghi tên), `'guest'` (ngoại binh) hoặc `'og'` (đối thủ phản lưới). `a` (người kiến tạo) có thể là id cầu thủ, `''` hoặc `'guest'`.
  - Tiền trận: `cost` chia đều cho `players`, làm tròn lên hàng nghìn. `paid` là danh sách người đã đóng.
- **Highlight**: `title, fid, url, th` (ảnh nhỏ dạng data URL 260px), `kind, mid, pid, date, ts`.
- **meta**: `name`.
- Collection `fund` là phần quỹ cũ, không còn dùng (đội đóng tiền theo từng trận).

## Tính năng hiện có
Thanh dưới có 5 tab: Bảng vàng, Trận đấu, Cầu thủ, Tiền trận, Highlight.
- **Bảng vàng**: phá lưới, kiến tạo, bàn + kiến tạo, ra sân; thành tích; video bàn thắng mới.
- **Trận**: nhập trận và tải video theo từng bàn. Lưu trận mới thì tự tạo thư mục Drive riêng cho trận.
- **Cầu thủ**: thẻ cầu thủ kiểu FC Online, gồm biểu đồ 6 cạnh, 29 chỉ số con có thang màu 6 mức, sao kỹ thuật, chân trái/phải. Có highlight riêng chia Bàn thắng / Kiến tạo / Pha khác.
- **Tiền trận**: ai còn nợ, ai đã đóng, xem theo từng trận.
- **Highlight**: lọc theo cầu thủ, và theo loại Tất cả / Bàn thắng / Kiến tạo / Pha highlight.
- **Quyền**: ai có link đều xem được. Nhập mã quản lý trong Cài đặt (bánh răng) mới sửa được; mã lưu ở `localStorage['fc-pin']`.

## Quy ước khi sửa
- Màu: nền đen sọc cỏ (`--pitch`), đỏ rồng (`--brand`, `--flood`), trắng. Chữ: Barlow Condensed cho số và tiêu đề, Be Vietnam Pro cho nội dung. Không dùng emoji làm icon.
- Mọi dữ liệu từ máy chủ đều phải qua `esc()` trước khi chèn vào HTML. Link chỉ nhận `https://`.
- Mỗi thay đổi đều phải chạy được trên iPhone ở cả Safari lẫn chế độ toàn màn hình (safe-area, `100dvh`).
- Kiểm tra trước khi push: tách script ra rồi chạy `node --check`. Thử giao diện bằng Playwright ở khung 390×844, chặn request tới `https://script.google.com/**` và trả dữ liệu giả.
- Commit bằng tiếng Việt, ngắn gọn. Push `main` là Vercel tự deploy trong khoảng 20 giây.
