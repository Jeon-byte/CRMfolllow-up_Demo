# CRM 客户跟进模块面试方案

## 1. 需求理解

题目核心是给 CRM 增加一个“事件跟进”能力，挂载在客户详情页中，满足销售人员对客户持续录入跟进事项，并且能够追溯历史记录。未来还要基于这些跟进记录做销售 KPI 考核。

这意味着需求并不只是“加一个表单”，而是要设计一套围绕客户跟进行为的业务闭环：

- 销售可以在客户详情页新增跟进记录
- 同一个客户可以持续追加多条记录
- 每条记录需要按时间沉淀为可追溯历史
- 记录类型要支持电话沟通、线上会议、上门拜访等
- 后续需要按销售人员、时间范围、客户范围统计跟进行为，服务 KPI

## 2. 业务目标

### 当前目标

1. 帮助销售完整记录客户跟进过程
2. 提升客户关系管理的可追踪性
3. 让管理者能够回看客户被如何跟进

### 未来目标

1. 统计销售的跟进活跃度
2. 评估销售跟进质量和频率
3. 为 KPI 考核、漏斗分析、团队管理提供数据基础

## 3. 核心用户与使用场景

### 用户角色

- 销售人员：录入和查看自己负责客户的跟进记录
- 销售主管：查看团队客户跟进情况，为 KPI 打分
- 管理员：维护客户、销售和权限配置

### 高频场景

1. 销售在客户详情页新增一次电话沟通记录
2. 销售在一次线上会议后补录会议纪要和下次行动计划
3. 销售多次拜访同一客户，客户详情页形成时间线
4. 主管按月查看每个销售的跟进次数、客户覆盖率和及时性

## 4. 功能拆解

## 4.1 MVP 必做

- 客户列表页
- 客户详情页
- 跟进记录列表
- 新增跟进记录
- 查看历史记录
- 跟进记录按时间倒序展示

## 4.2 建议一起设计但可分期实现

- 跟进类型筛选
- 关键字搜索
- 下次跟进时间提醒
- 上传附件
- @相关同事
- 跟进记录编辑
- KPI 统计报表

## 5. 页面设计

## 5.1 客户列表页

页面职责：

- 展示客户基础信息
- 支持点击进入客户详情页
- 可以看到该客户最近一次跟进时间和跟进状态

建议字段：

- 客户名称
- 所属行业
- 当前负责人
- 最近跟进时间
- 最近跟进方式
- 下次跟进时间
- 当前商机阶段

## 5.2 客户详情页

页面分为两块：

### 基础信息区

- 客户名称
- 联系人
- 电话
- 邮箱
- 地址
- 负责人
- 商机阶段

### 跟进记录区

建议采用“时间线 + 表单”的布局：

- 左侧或上方是新增跟进表单
- 右侧或下方是历史时间线

表单字段建议：

- 跟进类型：电话沟通、线上会议、上门拜访、微信沟通、邮件往来、其他
- 跟进时间
- 跟进结果
- 沟通内容摘要
- 下次跟进时间
- 跟进状态：进行中、已完成、待回复、已搁置
- 跟进人

历史记录展示建议：

- 时间
- 跟进方式
- 跟进人
- 本次沟通摘要
- 结果
- 下次跟进时间

## 6. 数据模型设计

至少需要三张核心表。

## 6.1 客户表 `customers`

```sql
CREATE TABLE customers (
  id BIGINT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  industry VARCHAR(50),
  contact_name VARCHAR(50),
  contact_phone VARCHAR(30),
  contact_email VARCHAR(100),
  address VARCHAR(255),
  owner_id BIGINT NOT NULL,
  stage VARCHAR(30),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);
```

## 6.2 用户表 `users`

```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  role VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);
```

## 6.3 跟进记录表 `follow_up_records`

```sql
CREATE TABLE follow_up_records (
  id BIGINT PRIMARY KEY,
  customer_id BIGINT NOT NULL,
  follow_up_type VARCHAR(30) NOT NULL,
  follow_up_time DATETIME NOT NULL,
  content TEXT NOT NULL,
  result_summary VARCHAR(255),
  next_follow_up_time DATETIME,
  status VARCHAR(20) NOT NULL,
  salesperson_id BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);
```

索引建议：

```sql
CREATE INDEX idx_follow_up_customer_time
ON follow_up_records(customer_id, follow_up_time DESC);

CREATE INDEX idx_follow_up_salesperson_time
ON follow_up_records(salesperson_id, follow_up_time DESC);
```

## 7. 接口设计

如果按前后端分离设计，MVP 接口可以这样定义。

## 7.1 客户列表

```http
GET /api/customers
```

返回字段建议带上：

- 客户基础信息
- 最近一次跟进信息

## 7.2 客户详情

```http
GET /api/customers/{customerId}
```

## 7.3 获取客户跟进记录

```http
GET /api/customers/{customerId}/follow-ups
```

支持参数：

- `page`
- `pageSize`
- `type`
- `startTime`
- `endTime`

## 7.4 新增跟进记录

```http
POST /api/customers/{customerId}/follow-ups
Content-Type: application/json
```

请求体示例：

```json
{
  "followUpType": "PHONE",
  "followUpTime": "2026-03-28T10:00:00",
  "content": "与客户采购负责人电话沟通，确认预算审批流程。",
  "resultSummary": "客户倾向下周继续推进",
  "nextFollowUpTime": "2026-04-02T15:00:00",
  "status": "IN_PROGRESS",
  "salespersonId": 1001
}
```

## 8. KPI 设计思路

题目里有一句非常关键的话：“后续我需要根据这个跟进记录，形成对销售人员的 KPI 考核。”

这意味着跟进记录要天然支持统计，而不是只给页面展示。

### 建议的 KPI 指标

1. 跟进次数
   定义：销售在某时间范围内录入的跟进总数

2. 客户覆盖率
   定义：销售名下客户中，至少被跟进过一次的客户占比

3. 跟进及时率
   定义：按计划应该跟进的客户中，按时完成跟进的比例

4. 高频跟进客户数
   定义：某时间范围内被跟进超过 N 次的客户数

5. 商机推进效率
   定义：跟进后客户阶段发生前进的转化情况

### 为 KPI 预留的数据点

跟进记录中至少要保留：

- 跟进时间
- 跟进人
- 客户 ID
- 跟进类型
- 跟进结果
- 下次跟进时间
- 创建时间

如果以后要做更完整的考核，建议继续扩展：

- 跟进时长
- 是否有效跟进
- 是否推动商机阶段变化
- 客户反馈级别

## 9. 实现方案建议

## 9.1 如果是正式项目

推荐技术路线：

- 前端：React + Ant Design
- 后端：Java Spring Boot 或 Node.js NestJS
- 数据库：MySQL
- 图表统计：ECharts

原因：

- CRM 是典型中后台业务系统
- 表单、表格、详情页、筛选和权限控制多
- React + Ant Design 非常适合快速搭建中后台

## 9.2 如果是面试现场快速交付

推荐分三层回答：

1. 先讲业务目标和用户场景
2. 再讲页面结构、表结构和接口
3. 最后讲如何为 KPI 做扩展设计

如果面试官要求你现场写：

- 优先做客户列表页
- 点进去做客户详情页
- 在详情页写新增跟进记录表单
- 下方做历史时间线
- 先用本地假数据或浏览器本地存储模拟后端

这样最容易在有限时间里做出完整闭环。

## 10. 面试时的亮点表达

你可以主动说这几句：

1. 我会把这个需求拆成“记录行为”和“数据可统计”两层，而不是只做一个录入页面。
2. 跟进记录我会设计成按客户维度沉淀时间线，因为销售过程本质上是连续事件流。
3. 为了支持后续 KPI，我会在录入模型里保留销售人员、跟进时间、类型、结果和下次跟进时间等关键字段。
4. 如果时间有限，我会先做 MVP，保证新增记录和历史追溯闭环跑通，再扩展提醒、筛选和统计报表。

## 11. 风险点与注意事项

1. 跟进记录不能只存一段文本，否则后续 KPI 很难统计
2. 跟进时间和创建时间要分开
3. 历史记录默认不能物理覆盖，最好保留审计痕迹
4. 如果多人协作，要考虑权限和数据归属
5. KPI 不能只看数量，后续最好结合客户阶段推进和有效性

## 12. 最小可演示原型建议

如果要快速出一个 demo，至少包含：

- 左侧客户列表
- 右侧客户详情
- 跟进记录录入表单
- 下方历史时间线
- 本地存储保存数据

这样即使没有后端，也能证明你已经把需求理解成一个完整功能，而不是一张静态页面。
