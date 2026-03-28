🧠 1. Project Overview

Build a mini CRM system with a focus on a Customer Follow-up Activity Module.

The system should allow sales users to:

Manage customers
Log follow-up activities (call, meeting, visit)

View a timeline of all activities per customer
Support future KPI analytics
⚙️ 2. Tech Stack (MANDATORY)

Use a modern full-stack architecture:

Frontend
Next.js (App Router)
TypeScript
TailwindCSS
shadcn/ui (for UI components)
Backend
Node.js + Express (or Next.js API routes)
TypeScript
Database
PostgreSQL
Prisma ORM
Dev Tools
REST API
Docker (optional)
ESLint + Prettier

👉 This stack is commonly used for modern CRM systems due to scalability and strong data modeling capability

🏗️ 3. System Architecture

Use a monorepo structure:

crm-system/
├── frontend/        # Next.js app
├── backend/         # Express API
├── prisma/          # schema.prisma
├── docker-compose.yml
└── README.md
🧱 4. Database Schema (Prisma)

Design relational schema:

model Customer {
  id        String   @id @default(uuid())
  name      String
  contact   String
  createdAt DateTime @default(now())

  followUps FollowUp[]
}

model FollowUp {
  id          String   @id @default(uuid())
  customerId  String
  type        String   // call | meeting | visit
  content     String
  salesId     String
  createdAt   DateTime @default(now())

  customer Customer @relation(fields: [customerId], references: [id])
}
🔌 5. API Design
Create Follow-up
POST /api/customers/:id/followups

Body:

{
  "type": "call",
  "content": "Discussed pricing",
  "salesId": "user_1"
}
Get Follow-ups (Timeline)
GET /api/customers/:id/followups

Features:

Sort by createdAt DESC
Pagination support
Customer APIs
GET /api/customers
POST /api/customers
GET /api/customers/:id
🖥️ 6. Frontend Pages
1. Customer List Page
Table of customers
Click to detail page
2. Customer Detail Page (CORE)
Follow-up Input Form
Select type (dropdown)
Input content (textarea)
Submit button
Timeline View

Display:

[CALL] 2026-03-28
Discussed pricing

[MEETING] 2026-03-25
Product demo
🧠 7. Key Design Constraints
✅ Append-only model
FollowUp records cannot be overwritten
Only insert new records
✅ Timeline-based UX
Must show chronological history
✅ Scalable design

Prepare for:

KPI analytics
Activity aggregation
Sales performance tracking
Codex should generate:

Full working project
Clean folder structure
Prisma migrations
API routes implemented
Frontend pages working
README with setup steps:
npm install
npx prisma migrate dev
npm run dev