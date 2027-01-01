# Căn hộ mẫu Vạt Nắng

Khách kéo mặt trời để xem nắng vào từng phòng, chọn căn trên toà nhà 3D, đi qua từng phòng, nhìn từ hiên ở đúng tầng, xuống sân ghé hồ bơi, gym, sân bóng rổ, so sánh căn, tính trả góp rồi soạn tin hẹn xem nhà.

Tên dự án, vị trí, tiện ích, giá và tình trạng căn đều là **ví dụ**. Khu phố chung quanh là **thật**: dựng từ bản đồ TP.HCM quanh toạ độ giả định 10,7850 / 106,7237 (bờ sông Thủ Thiêm).

## Mở thử

```bash
cd vat-nang/site && python3 -m http.server 8123
```

Vào `http://localhost:8123`. Đây là web tĩnh, đưa cả thư mục `site/` lên máy chủ nào cũng chạy.

## Thay dữ liệu của khách

| Cần thay | Ở đâu |
|---|---|
| Tên, toạ độ, số tầng, hotline, Zalo | `DU_AN` trong `site/js/du-an.js` |
| Hướng và tầm nhìn từng căn | `HUONG` |
| Bảng hàng: giá, đã bán | `CAN` (trả về mảng cùng dạng) |
| Phòng và diện tích | `PHONG` |
| Địa danh quanh nhà | `DIA` trong `site/js/canh.js` |
| Tên, số đo, góc nhìn từng tiện ích | `TIEN` trong `site/js/tien-ich.js` |
| Tên hiện trên trang | `site/index.html` |

Nút "Soạn tin hẹn" chỉ tạo sẵn tin nhắn để khách chép. Nó chưa gửi đi đâu cho tới khi điền Zalo/hotline hoặc nối máy chủ nhận đơn.

## Mặt bằng khác

`dung-3d/` là mã dựng căn hộ bằng Blender (`bpy`): `dl.py`, `dlt.py` tải mẫu CC0 từ Poly Haven, `apt.py` dựng nhà, `bake.py` nướng 4 lớp ánh sáng (`sky`, `lamp`, `front`, `side`, mỗi lớp cho `shell` và `prop`), `export.py` xuất ra `site/tep/`. Chạy trong một thư mục làm việc có `site/` bên cạnh.

Toà nhà là 4 căn giống nhau xoay quanh lõi. Dự án có nhiều mặt bằng khác nhau thì phải dựng thêm từng mặt bằng.

## Đổi vị trí, đổi tiện ích

`dung-3d/khu-pho/` làm khu phố, `dung-3d/tien-ich/` làm khu tiện ích.

- Khu phố: tải dữ liệu OpenStreetMap (Overpass) và Overture Buildings quanh dự án, chạy `dl.py VĨ_ĐỘ KINH_ĐỘ` rồi `xuat.py`. `cat.py` cắt ảnh mặt tiền, `caybien.py` dựng ảnh cây từ mẫu quét. `tuyen.py VĨ_ĐỘ KINH_ĐỘ THƯ_MỤC_TEP/` nối đường OSM thành tuyến xe chạy (`xe.json`): đúng chiều, đi bên phải, lên cầu. Cầu Ba Son có trụ tháp dựng tay trong `site/js/thanh-pho.js`, đổi vị trí thì phải bỏ.
- Tiện ích: `dung.py` dựng cảnh, `nuong.py` nướng sáng, `xuat.py` xuất ra `site/tep/`. Nướng mất khoảng 10 phút trên máy 4 nhân.

## Kiểm tra

Mở web ở cổng 8123 rồi chạy `node kiem-tra.js` và `node kiem-tra-tien-ich.js may` (hoặc `dien-thoai`), `node kiem-tra-xe.js`.

## Cơ sở

- Đường mặt trời tính theo công thức thiên văn tại TP.HCM, ngày 21 mỗi tháng, trời quang, không tính nhà bên cạnh che.
- Khu phố: © OpenStreetMap contributors (ODbL), Overture Maps gồm Google Open Buildings (CC BY 4.0) và Microsoft (ODbL). Chiều cao nhà thấp tầng phần lớn là ước tính.
- Mặt tiền: ảnh nhà phố Việt Nam trên Pexels, đã làm mờ bảng hiệu. Ảnh được ghép ngẫu nhiên, không phải mặt tiền thật của từng căn.
- Dụng cụ gym, trụ bóng rổ, cầu tuột, bàn bida...: mẫu Sketchfab giấy phép CC BY 4.0, **phải giữ phần ghi tên tác giả** ở cuối trang (`site/tep/nguon.json`).
- Nội thất, cây, vật liệu: Poly Haven (CC0). Thư viện: three.js (MIT).

Trang này tách riêng khỏi portfolio Long team (`web-can-ho`) từ 28/12/2026. Khi có dữ liệu một dự án thật thì thay theo bảng trên. `bia.jpg`, `bia-doc.jpg` là ảnh chụp từ chính cảnh 3D, đổi toà nhà thì chụp lại.
