# CCNA study (React + Vite)
npm install
npm run dev      # chạy local tại http://localhost:5173
npm run build    # ra dist/index.html (1 file, mở trực tiếp được)
Nội dung: src/data.json (chương, bài, bảng lệnh). Giao diện: src/App.jsx

## Cập nhật nội dung
python3 build_data.py "CCNA___Tài_liệu_học_tập.html"     # tài liệu + thuật ngữ (glossary.py)
python3 build_roadmap.py <thư_mục_chứa_4_file_docx>       # lộ trình 4 giai đoạn (cần pandoc + beautifulsoup4)

## Sơ đồ minh họa
diagrams.py vẽ 20 sơ đồ SVG và gắn vào đúng bài (bảng PLACE ở cuối file). Thêm/sửa sơ đồ rồi chạy lại build_roadmap.py.
