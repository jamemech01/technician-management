# Technician Management API

Node.js, Express, PostgreSQL, Prisma

## Setup

ต้องมี Node.js และ Docker

1. `npm install`
2. `cp .env.example .env`
3. `docker compose up -d`
4. `npx prisma db init --db "postgresql://technician:technician_dev@localhost:5433/technician_management"`
5. `npm run seed`
6. `npm start` (http://localhost:3000)

รหัสผ่านนี้ใช้สำหรับพัฒนาบนเครื่องเท่านั้น

## API

| Method | Path | หน้าที่ |
|---|---|---|
| GET | /technicians | ดูรายการช่าง |
| GET | /repair-requests | ดูรายการแจ้งซ่อม |
| POST | /repair-requests | สร้างงานและจับคู่ช่าง |
| POST | /repair-requests/:id/assign | จับคู่งานที่ค้าง |
| PATCH | /repair-requests/:id/status | เปลี่ยนสถานะ |

ตัวอย่างสร้างงาน:

```bash
curl -X POST http://localhost:3000/repair-requests \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Somsak","description":"Not cooling","repairType":"Air Conditioning","serviceAreaId":1}'
```

## Technician Matching

เลือกช่างที่ `AVAILABLE` มี Skill ตรงกับ `repairType` และดูแลพื้นที่ของงาน
ถ้ามีหลายคน เลือกคนที่มีงาน `ASSIGNED` + `IN_PROGRESS` น้อยที่สุด ถ้าเท่ากันเลือก ID น้อยกว่า
ถ้าไม่มีช่าง งานเป็น `PENDING` และสั่งจับคู่ใหม่ได้

ข้อจำกัด: ไม่จับคู่งานค้างอัตโนมัติ และคำขอที่เข้ามาพร้อมกันอาจได้ช่างคนเดียวกัน

## Repair Request Status

| จาก | เปลี่ยนเป็นได้ |
|---|---|
| PENDING | CANCELLED |
| ASSIGNED | IN_PROGRESS, CANCELLED |
| IN_PROGRESS | COMPLETED, CANCELLED |
| COMPLETED, CANCELLED | เปลี่ยนไม่ได้ |

## ER Diagram
```mermaid
erDiagram
    Technician ||--o{ TechnicianSkill : has
    Skill ||--o{ TechnicianSkill : assigned_to
    Technician ||--o{ TechnicianServiceArea : covers
    ServiceArea ||--o{ TechnicianServiceArea : covered_by
    ServiceArea ||--o{ RepairRequest : location_of
    Technician |o--o{ RepairRequest : handles

    Technician {
        int id PK
        string name
        enum availability
        datetime createdAt
        datetime updatedAt
    }
    Skill {
        int id PK
        string name UK
    }
    TechnicianSkill {
        int technicianId PK, FK
        int skillId PK, FK
    }
    ServiceArea {
        int id PK
        string name UK
    }
    TechnicianServiceArea {
        int technicianId PK, FK
        int serviceAreaId PK, FK
    }
    RepairRequest {
        int id PK
        string customerName
        string description
        string repairType
        int serviceAreaId FK
        enum status
        int technicianId FK "nullable"
        datetime reportedAt
        datetime createdAt
        datetime updatedAt
    }
```

## Sample Data

`npm run seed` เพิ่มทักษะ 4 รายการ พื้นที่ 3 แห่ง ช่าง 3 คน (Prasit, Kanya, Niran)
และงานตัวอย่าง 2 งาน บน Database ว่างจะได้ ASSIGNED 1 งาน และ PENDING 1 งาน

## API เพิ่มเติม

| Method | Path | Body |
|---|---|---|
| GET | /skills | - |
| GET | /service-areas | - |
| GET | /technicians/:id | - |
| POST | /technicians | name, skillIds, serviceAreaIds |
| PATCH | /technicians/:id | name, skillIds, serviceAreaIds, availability |

PATCH /repair-requests/:id/status ส่ง Body เป็น status:
IN_PROGRESS, COMPLETED หรือ CANCELLED

Error: 400 ข้อมูลไม่ถูกต้อง, 404 ไม่พบข้อมูล, 409 ทำรายการไม่ได้, 500 ระบบผิดพลาด