# Văn phòng 3D AI Agent

Văn phòng ảo 3D (Three.js r187, ES module thuần, không cần build) hiển thị phòng ban, nhân sự, AI agent và việc đang chạy của một công ty. Một engine dùng chung, mỗi công ty là một thư mục dữ liệu.

- Bản đang chạy: https://hotrovanhanh247.github.io/green-envitech-office/
- Deploy: GitHub Pages từ nhánh `main` (thư mục gốc). Push là khoảng 1 phút sau web cập nhật.

## Cấu trúc

```
engine/office.js     Engine: dựng cảnh, nội thất, nhân vật, nhãn, panel, camera, ticker
engine/office.css    HUD (KPI, lời chào, cảnh báo, ticker, panel chi tiết)
vendor/three/        Three.js r187 (bản local, không dùng CDN)
green-envitech/      Trang của Green EnviTech: index.html + data.js + assets/
index.html           Chuyển hướng sang green-envitech/
```

`greenmax/` (bản GreenMax) bị `.gitignore` vì số liệu mật — chỉ có trên máy chủ dự án.

## Chạy trên máy

ES module không chạy qua `file://`, cần một web server tĩnh bất kỳ:

```bash
python3 -m http.server 8770
# mở http://localhost:8770/green-envitech/
```

## Sửa nội dung

Chỉ sửa `green-envitech/data.js`, không cần đụng engine:

- `brand` — tên, logo, màu (`primary`, `accent`, `navy`)
- `kpis`, `alerts`, `ticker` — thanh trên, cảnh báo, chip dưới (chip có `list: 'walkers' | 'urgent'` hoặc `zone` thì bấm được)
- `zones` — lưới `layout.cols × rows`; mỗi khu có `cell [cột, hàng]`, `type` (`dept` | `meeting` | `hub` | `lobby`), `staff`, `extra` (chỉ hiện trong panel), `tasks` (`state`: done | doing | todo | late), `props` (`shelves`, `cabinets`, `lab`, `sacks`, `server`, `map`, `printer`), `style: 'tea'` cho phòng trà
- `walkers` — người đi giữa hai khu (`from`, `to`, `what`, `icon`)
- `avatars` — `{ 'Họ tên': './assets/anh.jpg' }`, hiện ảnh tròn trên đầu nhân vật và trong panel
- `greetName` — tên trong câu chào theo giờ

Đổi `?v=N` trong `green-envitech/index.html` mỗi lần sửa engine để trình duyệt không dùng bản cache.

## Thêm công ty mới

Copy `green-envitech/` thành thư mục mới, sửa `data.js` và logo trong `assets/`.

## Lưu ý dữ liệu

Trang này công khai. Không đưa số điện thoại, MST, tài khoản ngân hàng, tỷ lệ cổ phần, thù lao, tên khách hàng hay số liệu tài chính chi tiết vào `data.js`. Ảnh chân dung chỉ dùng khi người trong ảnh đồng ý.
