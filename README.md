# Website bất động sản

Bốn website độc lập, mỗi thư mục có README riêng về cách chạy và thay dữ liệu.

| Thư mục | Là gì | Xem thử |
|---|---|---|
| [`veduta`](veduta) | Veduta: phòng kinh doanh căn hộ trực tuyến. Khách chọn căn trên toà nhà và xem nhà 360°, chuyên viên giữ chỗ, màn hình lớn, báo cáo tuần cho chủ đầu tư | [veduta-vn.pages.dev](https://veduta-vn.pages.dev) |
| [`web-can-ho`](web-can-ho) | Portfolio phối cảnh của Long team, kèm mô hình 3D Novelis Quy Nhơn và Nexus Tower Việt Trì | [long-team.pages.dev](https://long-team.pages.dev) |
| [`vat-nang`](vat-nang) | Căn hộ mẫu Vạt Nắng: kéo mặt trời xem nắng vào từng phòng | [vat-nang.pages.dev](https://vat-nang.pages.dev) |
| [`vat-nang-360`](vat-nang-360) | Tour 360° của Vạt Nắng | [vat-nang-360.pages.dev](https://vat-nang-360.pages.dev) |

## Chạy Veduta

```bash
cd veduta && KHOA_SALE=mot-chuoi-bi-mat node may-chu.js
```

Mở `http://localhost:8080`. Veduta dùng chung một số file của `vat-nang` và `vat-nang-360`, nên giữ các thư mục cạnh nhau; muốn tách riêng thì chạy `node dong-goi.js <thư mục ra>`. Ba website còn lại là web tĩnh, mở bằng máy chủ tĩnh bất kỳ trong thư mục `site/`.

## Đưa lên mạng

```bash
CLOUDFLARE_API_TOKEN=... python3 dua-len-mang.py veduta-vn long-team vat-nang vat-nang-360
```

Chỉ tải phần đã thay đổi. Thêm `--thu` để đưa lên địa chỉ thử trước.

## Quyền sử dụng

Ảnh trong `web-can-ho` là tài sản của Long team và các chủ đầu tư. Dự án Altana và Vạt Nắng là mẫu minh hoạ, không phải chào bán. Nguồn ảnh, nhạc, mô hình và bản đồ ghi trong README từng thư mục và cuối mỗi trang, phải giữ khi dùng lại.
