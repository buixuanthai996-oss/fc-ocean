# FC.OCEAN

Web app quản lý đội bóng FC.OCEAN: bảng vàng (vua phá lưới, kiến tạo), trận đấu, thẻ chỉ số cầu thủ, tiền trận chia đều, highlight video lưu trên Google Drive.

- Giao diện: trang tĩnh (`index.html`), chạy trên Vercel, cài được lên màn hình chính với icon logo đội.
- Dữ liệu và video: Google Apps Script chạy bằng tài khoản Google của chủ đội (`apps-script/Code.gs`). Dữ liệu nằm trong tệp `fcocean-data.json`, video nằm trong thư mục Drive "FC.OCEAN - Video trận đấu".

## Bước 1. Cài máy chủ Google Apps Script (khoảng 5 phút)

1. Mở https://script.google.com, bấm **Dự án mới**, đặt tên `FC.OCEAN`.
2. Xoá đoạn code mẫu, dán toàn bộ nội dung tệp `apps-script/Code.gs`.
3. Sửa dòng `const NEW_PIN = 'DOI_MA_NAY';` thành mã quản lý của bạn, ví dụ `'ocean2021'`. Bấm biểu tượng Lưu.
4. Ở thanh trên cùng chọn hàm **setup**, bấm **Chạy**. Google sẽ hỏi quyền: chọn tài khoản, bấm **Nâng cao**, **Đi tới FC.OCEAN**, **Cho phép**.
5. Bấm **Triển khai**, **Tùy chọn triển khai mới**, chọn loại **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   Bấm **Triển khai**, copy **URL ứng dụng web** (kết thúc bằng `/exec`).
6. Mở tệp `config.js`, dán URL vào: `window.FC_API = 'https://script.google.com/macros/s/.../exec';`

## Bước 2. Đưa lên Vercel

1. Vào https://vercel.com/new, chọn kho GitHub `fc-ocean`, bấm **Deploy** (không cần chỉnh gì).
2. App chạy ở địa chỉ dạng `fc-ocean.vercel.app`.

## Bước 3. Cài lên điện thoại

- iPhone: mở link bằng Safari, bấm Chia sẻ, **Thêm vào MH chính**.
- Android: mở bằng Chrome, bấm menu, **Cài đặt ứng dụng**.

## Quyền sử dụng

- Ai có link đều xem được bảng vàng, tiền trận và video.
- Người có mã quản lý (nhập trong Cài đặt của app) mới được nhập trận, đánh dấu đóng tiền, tải video.
- Đổi mã: sửa `NEW_PIN` trong Apps Script rồi chạy lại hàm `setup`.
