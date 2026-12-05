# Gia phả bốn họ

Web app xem gia phả trên điện thoại, cho 4 họ: nội và ngoại bên chồng, nội và ngoại bên vợ.

- Người xem: bấm link là xem được, không cần đăng nhập.
- Chủ gia phả: đăng nhập bằng GitHub token để thêm, sửa, xóa người và ảnh.
- Không cần máy chủ hay cơ sở dữ liệu. Toàn bộ code, dữ liệu và ảnh đều nằm trong một kho GitHub. Mỗi lần lưu là một commit, nên luôn xem lại hoặc khôi phục được bản cũ.

Yêu cầu đầy đủ của app nằm ở [docs/DAC-TA-YEU-CAU.md](docs/DAC-TA-YEU-CAU.md). Nếu muốn nhờ người hay AI khác sửa app, đưa họ file đó trước.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
| --- | --- |
| `index.html` | Khung trang |
| `css/style.css` | Giao diện |
| `js/config.js` | Tên tài khoản và tên kho GitHub |
| `js/lunar.js` | Đổi âm lịch và dương lịch |
| `js/app.js` | Toàn bộ logic: cây, tìm kiếm, ngày giỗ, form sửa, lưu lên GitHub |
| `data/giapha.json` | Dữ liệu gia phả |
| `photos/` | Ảnh của từng người, đã nén JPEG |
| `docs/DAC-TA-YEU-CAU.md` | Đặc tả yêu cầu |
| `sw.js` | Lưu sẵn app, dữ liệu và ảnh để xem khi mất mạng |
| `manifest.webmanifest`, `icons/` | Tên và biểu tượng khi cài ra màn hình chính |

Code chỉ dùng HTML, CSS, JavaScript thuần, không cần cài thư viện hay build.

## Cài đặt lần đầu (khoảng 15 phút)

### 1. Đưa code lên GitHub

Cách dễ nhất là dùng GitHub Desktop:

1. File → Add local repository → chọn thư mục này → bấm "create a repository".
2. Đặt tên kho là `gia-pha`, rồi bấm Publish repository.
3. Muốn dùng GitHub Pages miễn phí thì bỏ chọn "Keep this code private" (xem phần Quyền riêng tư bên dưới).

Nếu dùng dòng lệnh:

```
git init -b main
git add .
git commit -m "Khởi tạo app gia phả"
git remote add origin https://github.com/<tài-khoản>/gia-pha.git
git push -u origin main
```

### 2. Bật trang web

Vào kho trên GitHub → Settings → Pages → Source: "Deploy from a branch" → chọn `main` và `/ (root)` → Save. Khoảng 1–2 phút sau, app chạy ở:

`https://<tài-khoản>.github.io/gia-pha/`

Đây là link gửi cho họ hàng.

### 3. Tạo token để sửa

1. GitHub → ảnh đại diện → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Repository access: "Only select repositories" → chọn `gia-pha`.
3. Repository permissions → Contents: "Read and write".
4. Chọn thời hạn (ví dụ 1 năm) → Generate token → chép token.

Token này chỉ ghi được vào đúng kho `gia-pha`, không đụng tới kho khác hay tài khoản của bạn.

### 4. Đăng nhập trên iPhone

Mở link app → nút cài đặt (góc trên bên phải) → dán token → "Đăng nhập để sửa". Nên thêm app vào màn hình chính: trong Safari bấm Chia sẻ → "Thêm vào MH chính".

Safari có thể xóa token nếu bạn không mở app trong khoảng 7 ngày. Khi đó chỉ cần dán lại token.

App mở từ màn hình chính có bộ nhớ riêng, tách khỏi Safari, nên phải dán token thêm một lần trong app đó.

## Cách lưu hoạt động

- Mỗi lần bạn bấm Lưu, app ghi lại `data/giapha.json` vào kho, tạo một commit như "Thêm Nguyễn Văn A".
- Ảnh được nén còn cạnh dài 1400 px, rồi lưu vào `photos/`.
- Bạn thấy thay đổi ngay. Người xem thấy sau khoảng 1 phút, khi GitHub Pages cập nhật xong.
- Chỉ người có token mới ghi được. Quyền này do GitHub kiểm soát, không phải do giao diện app.

## Xem khi mất mạng

Sau lần mở đầu tiên có mạng, app lưu sẵn code, dữ liệu và những ảnh đã xem. Khi mất mạng vẫn xem được bản đã lưu gần nhất. Thêm hay sửa thì luôn cần mạng.

Mỗi lần sửa code, tăng số phiên bản ở hai chỗ để máy người xem lấy bản mới: dòng `const CACHE = 'gia-pha-vN'` trong `sw.js`, và đuôi `?v=N` của các file css/js trong `index.html`.

## Quyền riêng tư

GitHub Pages miễn phí yêu cầu kho để công khai. Khi đó ai biết địa chỉ kho cũng đọc được `data/giapha.json`, gồm cả số điện thoại và địa chỉ. Trang web cũng công khai với ai có link.

Nếu muốn kho riêng tư mà vẫn miễn phí: để kho ở chế độ Private, rồi đưa trang lên Cloudflare Pages hoặc Netlify (kết nối với kho GitHub, không cần build, thư mục xuất là gốc). Khi đó điền `owner` trong `js/config.js`.

## Chạy thử trên máy tính

Mở cửa sổ lệnh trong thư mục này, chạy:

```
python -m http.server 8000
```

Rồi mở `http://localhost:8000`. Muốn sửa khi chạy ở máy, điền `owner` trong `js/config.js`.

## Sửa code

Sửa file trong thư mục này, rồi commit và push lên GitHub. Trang web tự cập nhật sau khoảng 1 phút. Trước khi push nên kéo bản mới về (Fetch/Pull), vì dữ liệu do app ghi trực tiếp lên GitHub.
