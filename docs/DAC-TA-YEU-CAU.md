# Đặc tả yêu cầu: App Gia phả bốn họ

Cập nhật: 05/12/2026 · Chủ app: Nguyễn Bá Hoàng

Đây là "đề bài của khách hàng". Một AI hoặc lập trình viên khác đọc file này phải dựng lại được app đúng mong đợi. Mọi yêu cầu mới đều được ghi thêm vào đây, kể cả vào Nhật ký yêu cầu ở cuối file.

## 1. Mục đích và người dùng

App web xem gia phả trên điện thoại, giúp chủ app nhớ họ hàng đông người của cả bốn họ.

- Phạm vi: 4 họ, gồm nội và ngoại bên chồng (Hoàng), nội và ngoại bên vợ (Châu Anh).
- Chủ app: người duy nhất được thêm, sửa, xóa dữ liệu.
- Người xem: họ hàng được gửi link, chỉ xem.
- Thiết bị chính: iPhone. Mở bằng trình duyệt là đủ, không bắt buộc cài app.
- Vấn đề cần giải: gia phả đông người nên phải trình bày gọn, không rối.

## 2. Yêu cầu chức năng

Cột "Nguồn": KH = khách yêu cầu trực tiếp; ĐX = AI đề xuất, khách đã nhận bản có tính năng này.

| Mã | Yêu cầu | Nguồn |
| --- | --- | --- |
| F01 | Thể hiện gia phả 4 họ: nội chồng, ngoại chồng, nội vợ, ngoại vợ; nút lọc từng nhánh và "Tất cả" | KH |
| F02 | Mỗi người có thông tin cơ bản; ảnh không bắt buộc | KH |
| F03 | Chèn ảnh cho từng người; nhiều ảnh, chọn một ảnh chính làm đại diện, xem ảnh phóng to | KH |
| F04 | Trình bày gọn: cây thụt lề theo đời, gập/mở từng nhà, nút Mở hết / Thu gọn; mặc định mở 3 đời đầu và đường đi tới "tôi" | KH |
| F04a | Mỗi dòng trên cây chỉ có ảnh/chữ cái và tên hiển thị; vợ/chồng nằm cùng dòng, ví dụ "Bác Quyền - Bác Tâm". Không có dòng phụ (họ tên đầy đủ, năm sinh, "Đã mất", số con) trên cây; các thông tin đó xem trong hồ sơ | KH |
| F04b | Kiểu xem "Sơ đồ" (phả đồ) bên cạnh kiểu "Danh sách", chuyển bằng nút trong tab Cây, nhớ lựa chọn trên máy. Sơ đồ vẽ từ trên xuống: mỗi người một thẻ (ảnh, tên hiển thị trên một hàng, năm sinh–mất), vợ chồng đứng cạnh nhau, đường nối từ giữa cặp vợ chồng xuống các con, cột trái đánh số đời. Kéo để xem; chụm hai ngón, Ctrl+lăn chuột hoặc nút − / Vừa / + để phóng to thu nhỏ; bấm thẻ mở hồ sơ. Theo mẫu phả đồ khách gửi (dạng "Phả đồ họ Trần") | KH |
| F04c | Hàng nút "Hiện đời: 1 2 3…" ở tab Cây, dùng chung cho Sơ đồ và Danh sách: bấm để ẩn/hiện từng đời (đánh số từ người gốc của nhánh). Ẩn một đời thì các đời dưới nối thẳng lên đời gần nhất còn hiện; số đời trên sơ đồ giữ đúng số thật; luôn còn ít nhất một đời hiện; nhớ lựa chọn trên máy | KH |
| F05 | Tìm người theo tên, tên thường gọi, cách xưng hô, quê, nghề, ghi chú; gõ không dấu vẫn ra | ĐX |
| F06 | Tên hiển thị khắp app (cây, danh sách, hồ sơ, ngày giỗ) là cách gọi + tên, ví dụ "O Lý", "Bác Quyền", "Chị Thuỷ"; họ tên đầy đủ ở dòng nhỏ bên dưới. Bố mẹ cũng ghép tên: "Bố Sự", "Mẹ Nga" (bố mẹ của người làm góc nhìn tự hiện như vậy kể cả khi chưa điền cách gọi). Chỉ các cách gọi Ông nội, Bà nội, Ông ngoại, Bà ngoại, Cụ, Vợ, Chồng là đứng một mình. Chưa có cách gọi thì hiện tên thường gọi, không có thì họ tên đầy đủ | KH |
| F07 | Tự tính quan hệ với người làm góc nhìn, ví dụ "Với Hoàng: em trai của bố"; tự gọi tên các quan hệ chuẩn toàn quốc (ông nội, bà ngoại, bố vợ, con dâu, cháu nội…) | ĐX |
| F08 | Người xem chọn được góc nhìn của chính mình (lưu trên máy họ) | ĐX |
| F09 | Tab Ngày giỗ: sinh nhật (dương lịch) và ngày giỗ (âm lịch) sắp tới, đếm ngược số ngày; hiện ngày âm hôm nay và năm can chi | ĐX |
| F10 | Ngày giỗ để trống thì tự tính từ ngày mất dương lịch; giỗ ngày 30 rơi vào tháng thiếu thì lùi về 29 | ĐX |
| F11 | Thêm nhanh từ hồ sơ: Thêm bố / mẹ / vợ-chồng / con / anh chị em; tự nối quan hệ hai chiều và tự gán nhánh (bố của tôi → nội chồng, mẹ của vợ → ngoại vợ…) | ĐX |
| F12 | Hồ sơ có sơ đồ gia đình nhỏ: bố mẹ, vợ chồng, con, anh chị em; bấm để chuyển hồ sơ, có nút quay lại | ĐX |
| F13 | Xóa người: hỏi xác nhận, gỡ mọi liên kết tới người đó, xóa ảnh của họ | ĐX |
| F14 | Sao lưu toàn bộ dữ liệu ra JSON và khôi phục từ JSON | ĐX |
| F15 | Cài đặt: đổi tên gia phả, chọn "Tôi là", đổi tên 4 nhánh | ĐX |
| F16 | Người xem bấm link là xem được ngay, không phải đăng nhập | KH |
| F17 | Xem được khi mất mạng: lưu sẵn code, dữ liệu, ảnh đã xem (service worker); sửa thì cần mạng | ĐX |
| F18 | Cài ra màn hình chính iPhone như app (manifest, biểu tượng) | ĐX |
| F19 | Nút "Chép link" trong hồ sơ: link dạng `#nguoi-<mã>` mở thẳng hồ sơ người đó | ĐX |

## 3. Phân quyền và chia sẻ

- Chỉ chủ app được sửa. Quyền ghi phải được chặn ở phía lưu trữ, không chỉ ẩn nút trên giao diện. Hiện tại: chỉ người có GitHub token ghi được vào kho.
- Chủ app có nút bật/tắt chế độ sửa để xem giao diện giống người xem.
- Chia sẻ bằng một đường link; người nhận chỉ xem, không cần đăng nhập.
- Quyền riêng tư: link và kho công khai thì ai có link xem được số điện thoại, địa chỉ. Chưa chốt có ẩn các trường này với người xem hay không.

## 4. Hạ tầng (KH, 05/12/2026)

- Không phụ thuộc Claude hay bất kỳ AI nào. Không lưu trên server của Claude.
- Lưu theo cách web app thông thường. Khách chọn: lưu tất cả trên GitHub của khách.
- Toàn bộ mã nguồn lưu trên máy chủ app tại `D:\OneDrive\CK\1. Personal\APP\Gia pha` và đẩy lên GitHub.
- Mỗi lần sửa app, người sửa (kể cả AI) phải commit và push lên GitHub của khách.

Kiến trúc đã chọn:

- Trang tĩnh HTML/CSS/JS thuần, không build, không thư viện ngoài (trừ font Google Be Vietnam Pro).
- Dữ liệu: một file `data/giapha.json`. Ảnh: file JPEG trong `photos/`.
- Người xem đọc file tĩnh từ trang (GitHub Pages hoặc host tĩnh khác).
- Chủ app ghi qua GitHub REST API (Contents API) bằng fine-grained token có quyền Contents: Read and write cho đúng một kho. Token lưu trong localStorage của máy chủ app.
- Mỗi lần lưu là một commit; lưu được gom lại sau 0,7 giây và xếp hàng tuần tự để không xung đột.
- Kho tên mặc định `gia-pha`, nhánh `main`. Trên `*.github.io` app tự nhận owner/repo, chỗ khác đọc từ `js/config.js`.

## 5. Mô hình dữ liệu

File `data/giapha.json`:

```
{ "app": "gia-pha", "version": 1, "updated": "<ISO time>",
  "settings": { "title": "...", "meId": "<mã người>", "branches": { "nc": "...", "ngc": "...", "nv": "...", "ngv": "..." } },
  "people": [ { ...một người... } ] }
```

| Trường | Kiểu | Ghi chú |
| --- | --- | --- |
| id | chữ, bắt buộc | Mã người, ví dụ "p-hoang" hoặc "p" + thời gian base36 |
| name | chữ, bắt buộc | Họ và tên |
| nick | chữ | Tên thường gọi |
| call | chữ | Mình gọi là (xưng hô) |
| gender | "m" / "f" / "" | Nam, Nữ |
| branch | "nha" / "nc" / "ngc" / "nv" / "ngv" | Gia đình mình, Nội chồng, Ngoại chồng, Nội vợ, Ngoại vợ |
| birth | chữ | "12/03/1965" hoặc chỉ "1965" |
| order | số | Con thứ mấy, dùng xếp anh chị em |
| dead | đúng/sai | Đã mất |
| deathDate | chữ | Ngày hoặc năm mất (dương lịch) |
| gio | chữ | Ngày giỗ âm lịch "dd/mm" |
| place, phone, job, note | chữ | Quê quán/nơi ở, điện thoại, nghề, ghi chú |
| father, mother | mã người | Có thể trống |
| spouses | danh sách mã | Đồng bộ hai chiều |
| photos | danh sách tên file | Nằm trong `photos/`; phần tử đầu là ảnh chính |
| created, updated | số (ms) | Thời điểm tạo, sửa |

Quy tắc:

- Con và anh chị em được suy ra, không lưu. Anh chị em là người chung ít nhất bố hoặc mẹ; lớn/nhỏ xét theo "con thứ" rồi tới ngày sinh.
- Gốc của cây một nhánh: người thuộc nhánh đó không có bố mẹ trong dữ liệu. Nếu cả hai vợ chồng đều không có bố mẹ thì lấy người chồng làm gốc.
- Người đã hiện ở chỗ khác chỉ hiện một dòng tham chiếu, không lặp lại cả nhánh.
- Cây theo dòng máu: con của con gái vẫn hiện.

## 6. Giao diện và trải nghiệm

- Tối ưu cho iPhone màn hình dọc, tiếng Việt đầy đủ dấu, một cột rộng tối đa khoảng 760 px.
- Thanh tab dưới đáy: Cây gia phả · Tìm người · Ngày giỗ.
- Hồ sơ trượt lên toàn màn hình; form thêm/sửa cũng vậy, nút Lưu luôn nằm dưới cùng.
- Mỗi họ một màu riêng (viền ảnh đại diện, chấm màu trên nút lọc); "Gia đình mình" màu vàng đồng.
- Người chưa có ảnh hiện chữ cái đầu của tên; người đã mất hiện ảnh xám và năm sinh–mất.
- Phong cách như cuốn sổ gia phả: nền trắng, đỏ sơn mài làm màu chính, vàng đồng điểm xuyết; có giao diện tối.
- Văn phong ngắn gọn, tự nhiên, không emoji.
- Không hiện con trỏ nhập chữ hay bôi đen chữ trên nút, thẻ, cây, sơ đồ (những chỗ chỉ để bấm, không sửa trực tiếp).

## 7. Ràng buộc và quyết định đã chốt

- Chạy được trong Safari trên iPhone, không cần cài đặt.
- Ảnh tải lên được nén về cạnh dài tối đa 1400 px, JPEG chất lượng 0,85.
- Đổi âm/dương lịch theo thuật toán Hồ Ngọc Đức, múi giờ +7.
- Không tự sinh từ xưng hô theo vùng (bác/chú/cô/dì khác nhau giữa các miền, Nghệ An có "O"). Chỉ hiện chuỗi quan hệ thực tế, kèm ô "Mình gọi là" để người dùng tự điền.
- Hoàng và Châu Anh thuộc nhánh "Gia đình mình".
- Cách gọi trong nhà (khách xác nhận): chị em gái của bố gọi là "O"; chồng của O gọi là "Dượng". Khi thêm chồng cho người có cách gọi "O", app tự điền sẵn "Dượng".
- Không dùng thẻ form submit (một số khung nhúng chặn); nút Lưu xử lý bằng sự kiện click.

## 8. Việc còn mở

- [ ] Kho GitHub để công khai (Pages miễn phí) hay riêng tư (Cloudflare Pages/Netlify).
- [ ] Bản cho người xem có ẩn số điện thoại và địa chỉ không.
- [ ] Kiểm tra tải ảnh lên trên iPhone thật.
- [ ] Bổ sung họ đầy đủ của Châu Anh.

## 9. Nhật ký yêu cầu

Mỗi yêu cầu mới của khách thêm một dòng lên đầu bảng, đồng thời cập nhật các phần liên quan ở trên.

| Ngày | Yêu cầu của khách | Xử lý |
| --- | --- | --- |
| 05/12/2026 | Nút để ẩn/hiện từng hàng đời 1, 2, 3 khi cần, ở cả sơ đồ và danh sách | Thêm F04c |
| 05/12/2026 | Bỏ con trỏ chữ hiện trên thẻ, vì ở đó không sửa được | Tắt con trỏ và bôi đen chữ trên nút, thẻ, cây, sơ đồ |
| 05/12/2026 | Bố hiện là "Bố Sự", mẹ là "Mẹ Nga" | Sửa F06: bố mẹ cũng ghép tên |
| 05/12/2026 | Tên trên thẻ sơ đồ hiển thị trên 1 hàng | Thẻ rộng 124 px, tên không xuống dòng |
| 05/12/2026 | Thêm kiểu hiển thị dạng phả đồ như ảnh mẫu (thẻ có ảnh, nối các đời từ trên xuống) | Thêm F04b: kiểu xem Sơ đồ |
| 05/12/2026 | Chồng của O thì gọi là Dượng | Đặt Dượng Thắng; app tự gợi ý "Dượng" khi thêm chồng cho O |
| 05/12/2026 | Bỏ hết dòng chữ nhỏ dưới tên trên cây; đưa tên vợ/chồng lên cùng dòng, ví dụ "Bác Quyền - Bác Tâm" | Thêm F04a |
| 05/12/2026 | Không hiện họ tên đầy đủ trên cây; hiện theo cách gọi, ví dụ Nguyễn Thị Lý hiện là "O Lý" | Sửa F06: tên hiển thị = cách gọi + tên, họ tên đầy đủ ở dòng phụ |
| 05/12/2026 | Đưa app lên web | Bật GitHub Pages: https://hoangnguyenba2205.github.io/gia-pha/ |
| 05/12/2026 | Nhập dữ liệu bên nội: bố mẹ, 7 anh chị em của bố, gia đình bác Quyền, o Lý, em gái Mai; vợ tên đầy đủ Nguyễn Châu Anh | Nhập 22 người vào data/giapha.json; thêm Ông nội, Bà nội chờ bổ sung tên |
| 05/12/2026 | Tự xem xét và làm app tốt lên | Thêm F17 xem khi mất mạng, F18 cài ra màn hình chính, F19 chép link hồ sơ |
| 05/12/2026 | Lưu trên GitHub của khách; mỗi lần sửa app thì commit và push lên GitHub luôn | Viết lại app dùng GitHub làm nơi lưu (mục 4) |
| 05/12/2026 | Không lưu trên server Claude, lưu như web app thông thường; toàn bộ code lưu ở D:\OneDrive\CK\1. Personal\APP\Gia pha | Ghi vào mục 4 |
| 05/12/2026 | Tạo file riêng lưu mọi yêu cầu, để AI khác đọc vào làm ra app đúng mong đợi | Tạo file này |
| 05/12/2026 | Người xem bấm link là xem được ngay, không phải đăng nhập | F16, đáp ứng bằng trang tĩnh |
| 05/12/2026 | Hỏi dữ liệu lưu ở đâu | Bản đầu lưu trên Claude; sau đó chuyển sang GitHub |
| 05/12/2026 | App gia phả xem trên iPhone (web cũng được), 4 họ, chèn ảnh, thông tin cơ bản, không rối, chỉ mình sửa, người khác chỉ xem, thêm chức năng cần thiết | F01–F15, phân quyền |
