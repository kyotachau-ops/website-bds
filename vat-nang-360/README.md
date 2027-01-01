# Vạt Nắng 360: tour 360° mẫu

Toàn cảnh từ trên cao, bấm vào toà nhà chọn tầng và căn, rồi bước qua 7 điểm trong căn 1801. Mỗi điểm có 4 thời điểm: sáng, trưa, chiều, tối.
Web tĩnh, không cần bước build: `site/` để lên máy chủ nào cũng chạy.

## Thay bằng ảnh render của khách (Unreal, 3ds Max, V-Ray, Corona…)

Cần từ bên render:

- Mỗi điểm đứng một ảnh 360° kiểu **equirectangular, tỉ lệ 2:1**, rộng từ 6144 điểm ảnh trở lên (8192 là đẹp), JPG hoặc PNG. Giữa ảnh nên là hướng bắc.
- Nhiều thời điểm thì render cùng một điểm đứng, không dời máy.
- Toạ độ điểm đứng (mét) và mặt bằng. Không có toạ độ vẫn làm được, khi đó đặt nút bằng góc.
- Nếu xuất được lớp chiều sâu (Z Depth) của từng điểm thì bước đi giữa các phòng sẽ liền mạch. Không có thì hai ảnh mờ chồng.
- Toàn cảnh: ảnh 360° từ trên cao, ngày và đêm.

Cách thay:

1. `python dung/doi-anh.py ẢNH.jpg khach sang` tạo đủ ba cỡ trong `site/anh/`.
2. Sửa `site/js/tour.js`: tên phòng, toạ độ `p`, hướng nhìn đầu tiên `nhin`, các nút sang phòng khác `toi`. Điểm không có chiều sâu thì thêm `phang: 1`.
3. Giá, tầng, hướng: `site/js/du-an.js`. Số điện thoại, Zalo: cuối `tour.js`.
4. Khối tô căn trên toà nhà trong `site/js/app.js` (phần "toà nhà") tính theo kích thước toà mẫu, đổi toà nhà thì sửa kích thước và vị trí.

Muốn xem nhanh một ảnh trước khi thay: bấm "Thử ảnh 360 của bạn" trên web, hoặc kéo ảnh thả vào trang. Ảnh chỉ mở trong máy người xem, không gửi đi đâu.

## Ảnh mẫu được làm thế nào

Chạy trong thư mục làm việc có `tex/` và cảnh từ `vat-nang/dung-3d`:

- `apt360.py` dựng căn hộ, `vatlieu.py` gắn vật liệu, `tranh.py` vẽ tranh.
- `render.py ĐIỂM RỘNG MẪU LUỒNG` render bằng Blender Cycles, mỗi nguồn sáng một lớp. Ảnh 6144 × 3072 mất khoảng 13 phút trên máy 4 nhân.
- `khu_nhieu.py` khử nhiễu, `mau.py` trộn các lớp thành bốn thời điểm.
- `chup.js` chụp thành phố và toàn cảnh từ web Vạt Nắng, `ghep.py` ghép ra ngoài cửa kính và xuất webp, `matbang.py` render mặt bằng.

## Kiểm tra

Mở `site/` ở cổng 8124 rồi chạy `node kiem-tra.js may THƯ_MỤC` và `node kiem-tra.js dien-thoai THƯ_MỤC`.

## Nguồn

Dự án mẫu, giá và tình trạng căn là ví dụ. Khu phố © OpenStreetMap contributors (ODbL), Overture Maps (Google Open Buildings CC BY 4.0, Microsoft ODbL), địa hình Mapzen, mặt tiền từ ảnh Pexels. Nội thất và vật liệu Poly Haven (CC0). Mẫu Sketchfab CC BY 4.0 trong khu tiện ích: `site/nguon.json`, **phải giữ phần ghi tên tác giả** trong hộp "Hẹn xem nhà", mục "Về bản mẫu này". Thư viện three.js (MIT).
