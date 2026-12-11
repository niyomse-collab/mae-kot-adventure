# MAE KOT ADVENTURE · Voxel World
เกมแนว 3D voxel sandbox สำหรับเล่นผ่าน Google Chrome บน Windows

## Prototype controls
- WASD / Arrow keys: เดิน
- Mouse: มองรอบตัว (คลิกเพื่อจับเมาส์)
- Space: กระโดด
- Shift: วิ่ง
- Left click: ขุดบล็อก
- Right click: วางบล็อกจากแถบเครื่องมือ
- 1–6: เลือกชนิดบล็อก
- Esc: ปลดเมาส์

## Features in this prototype
- โลก voxel สร้างด้วยบล็อก มีภูมิประเทศ เนิน ป่า ต้นไม้ และแหล่งน้ำ
- มุมมองบุคคลที่หนึ่งและระบบเดินสำรวจ
- ขุดและวางบล็อก พร้อม hotbar และ inventory
- แร่พิเศษสุ่มเกิดใต้ดินและเปิดคำถามมาตราแม่กด
- คะแนนและ HUD

## Status and limitations
This is an early playable voxel sandbox prototype, not a complete Minecraft-equivalent game. Terrain is generated locally in the browser; persistent worlds, crafting recipes, mobs, save/load, multiplayer, day/night cycle, and polished block textures are not implemented yet. Graphics use Three.js instanced voxel meshes and procedural materials; it does not use Minecraft assets or trademarks.

## Run locally
Node.js 18+:
```bash
npm install
npm run dev
```
