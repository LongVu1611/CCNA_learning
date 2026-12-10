# CCNA study (React + Vite)

Website học CCNA tiếng Việt, gồm tài liệu, bảng lệnh, lab, quiz, sơ đồ tư duy và lộ trình học theo 4 giai đoạn.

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

## Cập nhật nội dung lộ trình

`src/roadmap.json` chứa nội dung lộ trình. Để dựng lại từ 4 tài liệu DOCX, cài Pandoc và `beautifulsoup4`, rồi chạy:

```bash
python build_roadmap.py <thư_mục_chứa_4_file_docx>
```
