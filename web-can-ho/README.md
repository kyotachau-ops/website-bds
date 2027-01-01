# Web portfolio Long team

- `site/index.html`: trang chủ, portfolio lấy từ PDF quý 2/2026. Kéo mặt trời qua một ngày để đi qua các công trình, mở từng dự án, nội thất, video, thương hiệu.
- Căn hộ mẫu Vạt Nắng là sản phẩm riêng, ở `vat-nang`. Hai trang không liên kết với nhau. Các tệp `hau-ky`, `nang`, `tep`, `thanh-pho`, `troi`, `xe` là hai bản tách rời, sửa bên này không ảnh hưởng bên kia.

## Trang portfolio

| Cần thay | Ở đâu |
|---|---|
| Điện thoại, Zalo, email (điền vào là nút hiện) | `LIEN_HE` trong `site/js/anh.js` |
| Tên dự án, mô tả, tên ảnh, giờ của ảnh | `NHOM` |
| Ảnh chạy ở màn đầu | `NGAY` |
| Link video | `VIDEO`, bật mục này bằng `MO_VIDEO` khi người có link xem được tệp trên Drive |
| Ảnh tạm ẩn chờ xác nhận quyền | `TAM_AN` |

Thêm ảnh: `dung-3d/portfolio/chieu-sau.py` tính chiều sâu (Depth Anything V2 small, Apache 2.0), `anh.py` xuất ba tệp mỗi ảnh vào `site/anh/`, vùng nước chuyển động khai trong `NUOC`. `site/sach/` là 27 trang thương hiệu xuất nguyên từ PDF, ảnh nhỏ dồn chung trong `nho.webp`. Bản web riêng tư chỉ chứa tối đa 512 tệp. `site/vua/` là ảnh cỡ vừa cho lưới ở trang chủ, tên `<số ảnh>.webp`, trang thương hiệu thêm chữ `s` đằng trước: đổi ảnh bìa hoặc video thì thêm tệp ở đây (rộng 1100 px). Thử: `node kiem-tra-trang.js may` (hoặc `dien-thoai`).

Ảnh là tài sản của Long team và chủ đầu tư. 10 ảnh có dấu "MI.IN VISUAL" và "COP" đang ẩn bằng `TAM_AN`, không có trong repo này và không đưa lên link công khai; xác nhận được quyền dùng thì bỏ số khỏi đó và đưa lại tệp `anh/<số>*.webp` lên.

## Giao diện chung

Ảnh tự chuyển động, chuột không kéo khung hình: chủ dự án đã yêu cầu bỏ, đừng thêm lại. Ảnh bìa trong lưới tự đổi lần lượt, bấm thì lớn dần ra đầy màn. Máy bật giảm chuyển động thì tất cả đứng yên.

Hai trang dùng chung: mực `#0f1f24`, giấy `#f4f6f5`, vàng `#f2b632` chỉ cho nút chính, chữ Mona Sans 400 đến 600. Trang 3D mở trong khung của trang chủ nhận ra nhờ `window.name === 'trong'` và chừa chỗ cho nút Đóng.

`site/js/hau-ky.js` là hậu kỳ của cảnh 3D: bóng khuất, quầng sáng, chỉnh màu, bóng nắng hai lớp (gần nét, xa phủ cả phố). Máy yếu thì cảnh tự bỏ dần bóng khuất rồi hạ độ nét. `nv-3d.webp`, `nx-3d.webp` là ảnh chụp từ chính cảnh 3D, đổi cảnh thì chụp lại.

## Mô hình 3D Novelis Quy Nhơn

`site/novelis.html`: toà nhà xoay được, dựng từ phối cảnh trong portfolio. Bấm một ảnh thì máy quay bay tới đúng chỗ đặt máy của ảnh đó, kéo vạch để so ảnh với mô hình.

- `site/js/novelis.js` dựng toà nhà bằng tham số (mặt bằng, cao độ tầng, dải trắng, khối đế, vườn mái, hồ bơi).
- `site/js/canh-3d.js` (địa hình, nước, phố, giờ trong ngày, máy ảnh) và `site/js/trang-3d.js` (nút, vạch so, thanh giờ) dùng chung cho mọi dự án. `site/js/novelis-trang.js` là phần riêng: `ANH` là vị trí máy ảnh của từng phối cảnh, `CHO` là các chỗ đứng tự do.
- `dung-3d/quy-nhon/khop.py` giải vị trí máy ảnh từ các điểm đo trên ảnh; `tai.py` tải bản đồ; `xuat.py` xuất `site/tep/qn*.{json,webp}`. Ba tệp này cần ảnh gốc và dữ liệu tải về, không nằm trong repo.
- Đây là mô hình suy từ ảnh và mặt bằng tầng đã công bố, không phải bản vẽ. Mặt sau toà nhà và khối đế phía sau ít ảnh nên là phỏng đoán. Chiều cao phần lớn nhà xung quanh là ước lượng.
- Nguồn: OpenStreetMap (ODbL), Overture Maps, Microsoft và Google Open Buildings; địa hình Mapzen Terrain Tiles.
- Thử: `node kiem-tra-novelis.js may` và `node kiem-tra-novelis.js dien-thoai`.

## Mô hình 3D Nexus Tower Việt Trì

`site/nexus.html`, cùng cách dùng với Novelis. Thêm dự án mới thì theo đúng bộ tệp này rồi ghi id vào `CO_3D` trong `site/js/trang.js`.

- `site/js/nexus.js` dựng toà nhà từ mặt bằng tầng: `CANH` liệt kê từng cạnh và các gian (cửa sổ, ban công, trụ, mảng đồng), kèm khối đế, sảnh A, sân vườn, vườn mái, công viên hồ, biệt thự và pháo hoa.
- `site/js/nexus-trang.js` là góc máy, chỗ đứng và phần nền riêng.
- `dung-3d/viet-tri/`: `khop.py` giải máy ảnh, `ortho.py` nắn ảnh về mặt đất, `doc.py` và `ao.py` đọc hồ, lối đi, biệt thự từ phối cảnh, `tai.py` tải bản đồ, `xuat.py` xuất `site/tep/vt*`. Cần ảnh gốc ở `../pdf/im/` và dữ liệu tải về, không nằm trong repo.
- Hai phối cảnh gốc vẽ khác nhau ở khu đất bên kia phố Vũ Thê Lang; mô hình theo ảnh ban ngày (có hồ). Mặt trong cánh phải và mái phía sau là phỏng đoán.
- Thử: `node kiem-tra-nexus.js may` và `node kiem-tra-nexus.js dien-thoai`.
