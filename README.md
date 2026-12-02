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

Workflow `.github/workflows/deploy.yml` tự cấu hình GitHub Pages, build và deploy khi có push lên nhánh `main`.
Sau lần chạy workflow thành công, website sẽ có URL trong phần **Settings → Pages** và trong workflow run.
