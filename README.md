# MAE KOT ADVENTURE
เกมต้นแบบ 3D เพื่อการเรียนรู้มาตราตัวสะกดแม่กด เปิดเล่นผ่าน Google Chrome บน Windows

## เปิดเล่นในเครื่อง
ต้องมี Node.js 18+ และอินเทอร์เน็ตสำหรับโหลด Three.js จาก CDN

```bash
npx vite --host 0.0.0.0
```
จากนั้นเปิด URL ที่ Vite แสดง (โดยทั่วไป http://localhost:5173)

## ควบคุม
- A / ← : เปลี่ยนเลนซ้าย
- D / → : เปลี่ยนเลนขวา
- Space : กระโดด
- Shift : วิ่งเร็ว
- Esc : หยุด/เล่นต่อ

## สถานะ
นี่คือ playable prototype ระยะแรก ใช้กราฟิก procedural ที่สร้างด้วย Three.js ยังไม่ใช่เกมเต็มรูปแบบหรือโมเดลตัวละคร/แอนิเมชันคุณภาพ production ระบบเว็บแคมและด่าน 2–5 ยังไม่รวม

## เผยแพร่
ตั้งค่า GitHub Pages ให้ deploy จาก GitHub Actions workflow ใน `.github/workflows/pages.yml` ได้
