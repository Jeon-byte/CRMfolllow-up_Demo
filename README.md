# CRM Follow-up Demo

一个面向 CRM 场景的客户跟进行为日志系统 Demo。

这个项目围绕“客户维度的持续跟进”来设计，支持：

- 客户列表与客户详情工作台
- 新增客户
- 追加跟进事件
- 历史事件追溯
- 销售人员 KPI 可视化
- 为后续绩效考核沉淀结构化行为数据

## Demo Preview

![CRM Follow-up Demo](./show/demo-preview.gif)

[▶️ 下载查看演示视频](./show/demo.mp4)
MP4文件下载观看

## Core Features

### 1. Customer Workspace

- 左侧固定客户列表栏
- 切换客户后，右侧展示对应客户详情
- 支持在客户栏内直接新增客户

### 2. Follow-up Activity Log

- 跟进事件采用 append-only 模式
- 支持电话沟通、线上会议、上门拜访、微信沟通、邮件往来等事件类型
- 每条记录都会沉淀为可追溯历史

### 3. Customer Detail Panel

- 左侧录入当前客户的新事件
- 右侧查看历史事件列表
- 历史记录区域支持局部滚动

### 4. KPI Dashboard

- 跟进次数
- 客户覆盖率
- 计划履约率
- 阶段推进次数
- 逾期待跟进数量
- 销售排行榜

## Tech Stack

### Frontend

- Next.js App Router
- TypeScript
- TailwindCSS
- shadcn 风格组件组织方式

### Backend

- Node.js
- Express
- TypeScript

### Database

- PostgreSQL
- Prisma ORM

## Project Structure

```text
.
├── frontend/                 # Next.js 前端工作台
├── backend/                  # Express API
├── prisma/                   # Prisma schema / migration / seed
├── docs/                     # 需求分析与面试设计文档
├── prototype/                # 早期静态原型
├── prototype_origin/         # 原始静态版本备份
├── show/                     # 演示录屏与 GIF
├── docker-compose.yml
├── req.md
└── README.md
```

## Main Pages

### Home Workspace

- 左侧客户列表
- 左侧底部新增客户按钮
- 左侧 KPI 可视化入口
- 右侧客户详情 / KPI 面板切换

### Customer Detail

- 客户基础信息
- 添加新事件表单
- 历史事件列表

## API Overview

### Customers

- `GET /api/customers`
- `POST /api/customers`
- `GET /api/customers/:id`

### Follow-up Activities

- `GET /api/customers/:id/followups`
- `POST /api/customers/:id/followups`

### Analytics

- `GET /api/analytics/overview`

## Data Model

核心模型定义在 [schema.prisma](/d:/proj/CRM_proj/prisma/schema.prisma)：

- `User`
- `Customer`
- `FollowUp`

其中 `FollowUp` 是整个系统的核心行为日志表，包含：

- `customerId`
- `salespersonId`
- `type`
- `status`
- `stageImpact`
- `followUpTime`
- `content`
- `resultSummary`
- `nextFollowUpTime`

这些字段为后续 KPI 统计和销售行为分析提供基础。

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

复制环境变量模板：

```bash
copy .env.example .env
```

### 3. Start PostgreSQL

如果本机 Docker 可用：

```bash
docker compose up -d
```

如果 Docker 不可用，也可以改用本机安装的 PostgreSQL，并将 `.env` 中的连接串指向本地数据库。

### 4. Prisma Setup

```bash
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed
```

### 5. Start the App

```bash
npm run dev
```

启动后访问：

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- Health Check: `http://localhost:4000/api/health`

## Notes

- 当前仓库中保留了 `prototype/` 作为早期纯静态版本
- 正式实现主要在 `frontend/`、`backend/`、`prisma/`
- 如果前端出现 `fetch failed` 或 `ECONNREFUSED`，通常是后端或数据库没有正常启动
- 如果新增客户出现 `NetworkError when attempting to fetch resource`，优先检查后端接口和数据库连接

## Interview Highlights

- 不是只做录入表单，而是构建客户维度的行为日志系统
- 采用 append-only 事件模型，天然支持历史追溯
- 页面结构贴近真实 CRM 中后台
- KPI 设计从一开始就与事件数据模型打通

## Related Files

- 需求说明：[req.md](/d:/proj/CRM_proj/req.md)
- 方案分析：[interview-solution.md](/d:/proj/CRM_proj/docs/interview-solution.md)
- 前端首页工作台：[page.tsx](/d:/proj/CRM_proj/frontend/app/page.tsx)
- 添加客户表单：[add-customer-form.tsx](/d:/proj/CRM_proj/frontend/components/customers/add-customer-form.tsx)
- 历史事件列表：[follow-up-timeline.tsx](/d:/proj/CRM_proj/frontend/components/customers/follow-up-timeline.tsx)
- KPI 看板：[sales-kpi-board.tsx](/d:/proj/CRM_proj/frontend/components/dashboard/sales-kpi-board.tsx)
