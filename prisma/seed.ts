import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.followUp.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  const salespeople = await Promise.all([
    prisma.user.create({
      data: {
        id: "sales_zhangmin",
        name: "张敏",
        email: "zhangmin@example.com",
        role: "SALES"
      }
    }),
    prisma.user.create({
      data: {
        id: "sales_wangzhe",
        name: "王哲",
        email: "wangzhe@example.com",
        role: "SALES"
      }
    }),
    prisma.user.create({
      data: {
        id: "manager_lin",
        name: "林可欣",
        email: "linkexin@example.com",
        role: "MANAGER"
      }
    })
  ]);

  await prisma.customer.createMany({
    data: [
      {
        id: "customer_huaten",
        name: "华腾制造集团",
        industry: "智能制造",
        contactName: "李建国",
        contactPhone: "13800001001",
        contactEmail: "lijg@huaten.com",
        address: "上海市浦东新区张江高科路 188 号",
        ownerId: salespeople[0].id,
        stage: "方案评估"
      },
      {
        id: "customer_xingyun",
        name: "星云科技有限公司",
        industry: "企业软件",
        contactName: "陈雨桐",
        contactPhone: "13800001002",
        contactEmail: "cyt@xingyun.com",
        address: "北京市朝阳区望京街道 88 号",
        ownerId: salespeople[1].id,
        stage: "商务谈判"
      },
      {
        id: "customer_qihang",
        name: "启航连锁零售",
        industry: "新零售",
        contactName: "刘晓晴",
        contactPhone: "13800001003",
        contactEmail: "liuxq@qihang.com",
        address: "杭州市西湖区文三路 66 号",
        ownerId: salespeople[0].id,
        stage: "初步接触"
      },
      {
        id: "customer_yunhai",
        name: "云海医疗设备",
        industry: "医疗器械",
        contactName: "唐浩然",
        contactPhone: "13800001004",
        contactEmail: "tanghr@yunhai.com",
        address: "苏州市工业园区星湖街 58 号",
        ownerId: salespeople[1].id,
        stage: "POC 测试"
      }
    ]
  });

  await prisma.followUp.createMany({
    data: [
      {
        id: "fu_001",
        customerId: "customer_huaten",
        salespersonId: salespeople[0].id,
        type: "CALL",
        status: "IN_PROGRESS",
        stageImpact: "STABLE",
        followUpTime: new Date("2026-03-24T10:00:00+08:00"),
        content: "与采购负责人确认一期需求范围，优先聚焦线索分配与客户池管理。",
        resultSummary: "客户认可需求方向，希望补充报价说明。",
        nextFollowUpTime: new Date("2026-03-29T15:00:00+08:00")
      },
      {
        id: "fu_002",
        customerId: "customer_huaten",
        salespersonId: salespeople[0].id,
        type: "MEETING",
        status: "COMPLETED",
        stageImpact: "ADVANCED",
        followUpTime: new Date("2026-03-27T14:30:00+08:00"),
        content: "面向客户管理层完成产品演示，展示客户时间线、跟进日志和销售 KPI 板块。",
        resultSummary: "客户同意安排下周上门复盘，阶段进入方案评估。",
        nextFollowUpTime: new Date("2026-04-02T10:00:00+08:00")
      },
      {
        id: "fu_003",
        customerId: "customer_xingyun",
        salespersonId: salespeople[1].id,
        type: "VISIT",
        status: "WAITING",
        stageImpact: "STABLE",
        followUpTime: new Date("2026-03-23T09:30:00+08:00"),
        content: "拜访 CFO 和销售总监，讨论预算审批和 ERP 集成可行性。",
        resultSummary: "等待客户财务团队确认预算。",
        nextFollowUpTime: new Date("2026-03-30T11:00:00+08:00")
      },
      {
        id: "fu_004",
        customerId: "customer_xingyun",
        salespersonId: salespeople[1].id,
        type: "EMAIL",
        status: "IN_PROGRESS",
        stageImpact: "ADVANCED",
        followUpTime: new Date("2026-03-28T16:20:00+08:00"),
        content: "补发技术方案、报价单和实施计划邮件。",
        resultSummary: "客户已收到方案，计划内部评审。",
        nextFollowUpTime: new Date("2026-04-01T09:30:00+08:00")
      },
      {
        id: "fu_005",
        customerId: "customer_qihang",
        salespersonId: salespeople[0].id,
        type: "CALL",
        status: "COMPLETED",
        stageImpact: "ADVANCED",
        followUpTime: new Date("2026-03-22T11:15:00+08:00"),
        content: "首次电话沟通，确认零售门店巡店与会员运营场景。",
        resultSummary: "客户愿意安排业务负责人参加需求梳理会。",
        nextFollowUpTime: new Date("2026-03-26T14:00:00+08:00")
      },
      {
        id: "fu_006",
        customerId: "customer_qihang",
        salespersonId: salespeople[0].id,
        type: "WECHAT",
        status: "COMPLETED",
        stageImpact: "STABLE",
        followUpTime: new Date("2026-03-26T15:00:00+08:00"),
        content: "微信补充门店管理痛点问卷，并与客户约定下轮沟通重点。",
        resultSummary: "客户回复问卷，等待产品顾问整理建议。",
        nextFollowUpTime: new Date("2026-03-31T10:00:00+08:00")
      },
      {
        id: "fu_007",
        customerId: "customer_yunhai",
        salespersonId: salespeople[1].id,
        type: "MEETING",
        status: "IN_PROGRESS",
        stageImpact: "AT_RISK",
        followUpTime: new Date("2026-03-25T13:30:00+08:00"),
        content: "POC 周会，客户对设备序列号同步性能提出风险。",
        resultSummary: "需要技术团队本周给出优化方案。",
        nextFollowUpTime: new Date("2026-03-29T17:30:00+08:00")
      },
      {
        id: "fu_008",
        customerId: "customer_yunhai",
        salespersonId: salespeople[1].id,
        type: "CALL",
        status: "IN_PROGRESS",
        stageImpact: "ADVANCED",
        followUpTime: new Date("2026-03-28T10:00:00+08:00"),
        content: "电话同步性能优化计划，客户接受延后一周验收。",
        resultSummary: "项目恢复推进，等待新版脚本验证结果。",
        nextFollowUpTime: new Date("2026-04-03T16:00:00+08:00")
      }
    ]
  });
}

main()
  .catch(async (error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

