# Veduta

Phòng kinh doanh căn hộ trực tuyến. Một dữ liệu chung chạy bốn chỗ: toà nhà sáng đèn theo căn đang bán, web cho khách với bốn mẫu căn hộ 360°, bàn chuyên viên, màn hình lớn. Đang chạy trên dự án mẫu Altana, giá và trạng thái căn là ví dụ.

| Địa chỉ | Ai dùng |
|---|---|
| `/` | Trang giới thiệu Veduta |
| `/#trinhdien` | Ba máy trên một trang, để thuyết trình |
| `/#khach-nha0` tới `/#khach-nha3` | Vào thẳng một trong bốn mẫu căn |
| `/#khach` hoặc `/#khach-<mã>` | Khách, link riêng do sale tạo |
| `/#sale` | Sale và trưởng phòng: bảng hàng, khách đang xem gì, đội bán, điều khiển màn hình |
| `/#manhinh` | TV, tường LED, kiosk |
| `/#ghep` | Thả file 3D và bảng giá |
| `/#baocao` | Chủ đầu tư: báo cáo tuần. Dự án mẫu mở ra là số liệu ví dụ, có nút chuyển sang số liệu thật; dự án riêng luôn là số liệu thật |

## Chạy

```bash
KHOA_SALE=mot-chuoi-bi-mat CONG=8080 node may-chu.js
```

Chỉ cần Node 18 trở lên, không cài thêm gói. `KHOA_SALE` là mã của trưởng phòng. Bắt buộc đặt `KHOA_SALE` và chạy sau HTTPS khi đưa lên mạng. Thêm `KHOA_CDT=mot-ma-khac` để chủ đầu tư xem báo cáo tuần: mã này chỉ đọc số tổng hợp, có tên chuyên viên và kết quả từng người, không thấy tên, số điện thoại hay link riêng của khách. Báo cáo chỉ tính khách đã bấm Đồng ý. Dữ liệu nằm ở `kho.json` (đổi bằng `LUU`).

### Bản trên mạng

`veduta-vn.pages.dev` chạy trên Cloudflare, các máy nối với nhau theo **phòng**. Ai mở `/#sale` lần đầu là có một phòng riêng và là trưởng phòng; mã phòng nằm ở `?p=` nên link gửi khách, màn hình lớn, chuyên viên đều vào đúng phòng đó. Mã quản lý chỉ nằm trong trình duyệt đã mở phòng: muốn dùng trên máy khác thì vào Cài đặt, bấm "Chép link quản lý". Mất mã là mất phòng. Phòng bỏ trống 30 ngày thì tự xoá cả dữ liệu. File 3D gửi lên tối đa 25 MB.

Quyền đọc, ghi nằm ở `loi-kho.mjs`, dùng chung cho `may-chu.js` và `cloudflare/phong.js`. Đưa lên mạng: `python3 ../dua-len-mang.py veduta-vn` (thêm `--thu` để đưa lên địa chỉ thử), rồi `node kiem-tra-mang.js <địa chỉ>`.

Giao cho nơi khác: `node dong-goi.js ../veduta-ban-giao` rồi chép cả thư mục.

## Đội bán và giữ chỗ

- Trưởng phòng vào `/#sale`, mục Đội bán, tạo link đăng nhập riêng cho từng chuyên viên. Link chỉ hiện một lần; máy chủ cất mã ở dạng băm trong `kho-ma.json`. Bấm Ngừng là người đó ra khỏi hệ thống ngay.
- Mỗi lần giữ chỗ có thời hạn (30 phút, trưởng phòng đổi được). Hết giờ máy chủ tự mở bán lại. Người vừa giữ phải chờ thêm đúng khoảng đó mới giữ lại được căn ấy.
- Chuyên viên chỉ chốt hoặc bỏ giữ căn mình đang giữ. Giữ thêm phải xin, trưởng phòng duyệt. Chỉ trưởng phòng mở bán lại căn đã có chủ, đổi bảng giá và quy định.
- Nhật ký do máy chủ tự ghi, không máy nào sửa được, giữ 5.000 việc gần nhất. Luật nằm ở `site/js/luat-giu.js`, máy chủ và trình duyệt dùng chung.
- Không có máy chủ riêng (mở trên claude.ai hoặc một máy), mục Đội bán cho chọn vai để xem thử; lúc đó chưa có phân quyền thật.

## Team 3D xuất file thế nào

- Mỗi căn là **một vật thể** (hoặc một nhóm) tên `CAN_1801`: tầng 18, căn 01. Cũng nhận `UNIT 18.01`, `Apt_1801`.
- Tiện ích: `TIEN_hoboi`, `TIEN_gym`, `TIEN_bongro`, `TIEN_treem`, `TIEN_chay`.
- Xuất GLB, đơn vị mét, trục Y hướng lên, tâm toà nhà ở gốc toạ độ. File nhẹ thì mượt: file mẫu 157 KB, nên giữ dưới 20 MB.
- 3ds Max: File, Export, glTF (từ bản 2023), hoặc Babylon.js Exporter. Blender: File, Export, glTF 2.0. Unreal: plugin glTF Exporter.
- Thử với file mẫu: `site/tep/toa-nha.glb`. Đổi file mẫu thì chạy lại `node dung/nen.js`.

## Bảng giá

CSV lưu từ Excel, dòng đầu là tên cột: `Mã căn; Giá; Trạng thái; Hướng; Diện tích`. Giá nhận `5250000000`, `5,25 tỷ` hoặc `5250` (triệu). Trang ghép báo ngay căn nào có giá mà thiếu 3D và ngược lại.

## Nối Unreal Engine 5

`site/js/unreal.js` có sẵn đầu nối Pixel Streaming: điền địa chỉ vào `STREAM`, màn hình lớn hiện hình của Unreal và gửi sang lệnh `{che, ma, gio}` mỗi khi sale bấm. **Phần này chưa chạy thử với một dự án Unreal thật**, cần file của team 3D và một máy có card đồ hoạ.

## Kiểm tra

```bash
node kiem-tra.js noi
```

Các phần khác: `doi`, `ghep`, `khung-1`, `khung-2`, `khung-3`. Kiểm tra bản đóng gói: thêm `GOC=<thư mục>`.

## Nguồn

Toà nhà và bên trong bốn căn là phối cảnh dựng bằng Blender Cycles, ghép với ảnh chụp thật của Sài Gòn trên Pexels: 6877732, 38675170, 7999857, 34145391, 12741813, 6613027, 38823009. Vài thời điểm trong ngày được chỉnh màu hoặc dựng lại bằng AI từ chính ảnh đó. Ảnh tiện ích trên Pexels: 24805054, 7031706, 9739470, 40990232, 6416140. Nội thất, cây, vật liệu Poly Haven (CC0). Bản đồ © OpenStreetMap contributors (ODbL), Overture Maps (Google Open Buildings CC BY 4.0, Microsoft ODbL), địa hình Mapzen. Mẫu Sketchfab CC BY 4.0: danh sách tác giả ở cuối trang, phải giữ. Tất cả là minh hoạ, không phải dự án đang bán.

## Thay hình của dự án thật

| File trong `site/` | Là gì |
|---|---|
| `anh/toa-<a hoặc b>-<ngay, hoang, dem>.webp` | Toà nhà nhìn từ hai phía. `-n` là bản nhỏ, `-gan` là bản nét phần toà nhà lúc tắt đèn, `-den` là lúc mọi căn sáng đèn, `-m` là mặt nạ trời và nước |
| `tep/toa-o.json` | Khung từng căn trên ảnh, toạ độ từ 0 tới 1 |
| `anh/can<1-4>-<khach, bep, ngu, hien>-<giờ>.webp` | Ảnh 360° trong nhà, ngoài kính để đen, khai báo ở `js/tour.js`. `-m` là mặt nạ: đỏ là ô kính, lục là tán lá |
| `anh/nhin-<1-4>-<giờ>.webp` | Khung cảnh ngoài cửa sổ của từng căn, giữ riêng cho nét. `-m` là mặt nạ: đỏ là trời, lục là nước |
| `tep/mo-ngang.mp4`, `tep/mo-doc.mp4` | Phim mở đầu 16 giây, một cú bay liền: qua toà tháp, vào phòng khách, ra giữa trời Sài Gòn. `anh/mo-ngang`, `anh/mo-doc` là khung đầu, hiện trước khi phim tải xong |
| `tep/lang.mp4` | Cảnh phòng khách chạng vạng ở trang chủ |
| `anh/mb-<1-4>.webp`, bản nét `-l` | Mặt bằng từng mẫu căn, dựng bằng `dung/mat-bang.py`. Số đo và tên nội thất ở `js/ban-ve.js`, lấy từ toạ độ trong `dung/noi-that.py` |
| `tep/nhac.mp3` | Nhạc nền lặp: Gymnopedie No. 1 (Satie), Kevin MacLeod (incompetech.com), CC BY 4.0. Đổi bài thì sửa luôn dòng ghi công ở chân trang |
| `anh/buoi-<giờ>.webp` | Cùng một chỗ đứng ở ba buổi, cho mục một ngày trong căn nhà |

Thứ tự dựng lại trong `dung/`: `canh-net.py`, `tach-troi.py`, `canh-doi-buoi.py`, `trong-ngay.py`, `hoang-mot.py` (mặt A lúc vừa tắt nắng) cho khung cảnh; `noi-that.py`, `chup-can.py`, `ghep-can.py`, `mat-bang.py` cho bốn căn; `toa-that.py`, `ghep-toa.py` cho toà nhà; `phim-mo/` cho phim mở đầu (`lop.py` tách lớp phòng khách, `phong.py` máy quay, `phim.py` dựng khung; cảnh gốc là video Pexels 32905183, 36244321 và ảnh 38675170); `anh-trang.py` cho ảnh phẳng. Mây trôi, nước lay, đèn nhấp nháy vẽ bằng `js/song.js`, máy yếu thì tự tắt.

Dự án đã thả file GLB riêng thì trang tự chuyển sang dựng 3D trực tiếp từ file đó.

## Bán hàng

- `#pitch`: bộ bán hàng cho người đi giới thiệu Veduta (danh thiếp, kịch bản buổi gặp, lời đáp, tin nhắn). Trang chủ không dẫn tới đây. Tên và số lưu ở đây hiện lên mục liên hệ của trang chủ.
- `js/loi-ban.js`: lời nhắn và lời đáp cho chuyên viên, soạn từ bảng hàng thật. Không viết số khan hiếm bằng tay.
- `#khach-c<mã>`: link mở thẳng một căn, dùng cho nút Gửi cho người nhà.
