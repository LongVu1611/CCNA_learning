# CCNA study (React + Vite)

Website học CCNA tiếng Việt, gồm tài liệu, bảng lệnh và sơ đồ tư duy.

## Chạy trên máy

```bash
npm ci
npm run dev
```

Mở URL được Vite hiển thị (thường là http://localhost:5173).

## Build

```bash
npm run build
```

Kết quả nằm trong `dist/`; nội dung JavaScript và CSS được gộp vào một file HTML.

## Triển khai lên GitHub Pages

Trước lần deploy đầu tiên, vào **Settings → Pages** trong repository và chọn **GitHub Actions** tại **Build and deployment → Source**. Sau đó, workflow `.github/workflows/deploy.yml` sẽ tự build và deploy mỗi khi có push lên nhánh `main`.
Website sẽ có URL trong phần **Settings → Pages** sau khi workflow chạy thành công.
