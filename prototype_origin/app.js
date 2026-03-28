const STORAGE_KEY = "crm-follow-up-demo-v1";

const seedData = {
  customers: [
    {
      id: "c1",
      name: "华腾制造集团",
      industry: "智能制造",
      contactName: "李建国",
      contactPhone: "138-0000-1001",
      owner: "张敏",
      stage: "方案评估"
    },
    {
      id: "c2",
      name: "星云科技有限公司",
      industry: "企业软件",
      contactName: "陈雨桐",
      contactPhone: "138-0000-1002",
      owner: "王哲",
      stage: "商务谈判"
    },
    {
      id: "c3",
      name: "启航连锁零售",
      industry: "新零售",
      contactName: "刘晓晴",
      contactPhone: "138-0000-1003",
      owner: "张敏",
      stage: "初步接触"
    }
  ],
  followUps: [
    {
      id: "f1",
      customerId: "c1",
      type: "电话沟通",
      time: "2026-03-26T10:00",
      status: "进行中",
      salesperson: "张敏",
      content: "与采购负责人确认一期需求范围，客户希望先聚焦销售线索分配与客户池管理。",
      result: "客户认可方向，要求补充报价说明。",
      nextTime: "2026-03-31T15:00",
      createdAt: "2026-03-26T10:10"
    },
    {
      id: "f2",
      customerId: "c1",
      type: "线上会议",
      time: "2026-03-28T14:30",
      status: "已完成",
      salesperson: "张敏",
      content: "与客户管理层召开线上演示会，重点演示跟进记录、商机阶段流转与移动端录入。",
      result: "客户希望安排 4 月上门交流。",
      nextTime: "2026-04-03T10:00",
      createdAt: "2026-03-28T15:20"
    },
    {
      id: "f3",
      customerId: "c2",
      type: "上门拜访",
      time: "2026-03-24T09:30",
      status: "待回复",
      salesperson: "王哲",
      content: "拜访客户 CFO 和销售总监，讨论预算审批流程以及集成 ERP 的可行性。",
      result: "等待客户内部确认预算。",
      nextTime: "2026-03-30T11:00",
      createdAt: "2026-03-24T17:40"
    }
  ]
};

let state = loadState();
let selectedCustomerId = state.customers[0]?.id ?? null;

const customerListEl = document.querySelector("#customerList");
const customerCountEl = document.querySelector("#customerCount");
const customerNameEl = document.querySelector("#customerName");
const customerMetaEl = document.querySelector("#customerMeta");
const latestFollowUpEl = document.querySelector("#latestFollowUp");
const monthlyCountEl = document.querySelector("#monthlyCount");
const nextFollowUpEl = document.querySelector("#nextFollowUp");
const timelineEl = document.querySelector("#timeline");
const timelineHintEl = document.querySelector("#timelineHint");
const kpiBoardEl = document.querySelector("#kpiBoard");
const formEl = document.querySelector("#followUpForm");

render();
prefillForm();

customerListEl.addEventListener("click", (event) => {
  const item = event.target.closest("[data-customer-id]");
  if (!item) {
    return;
  }

  selectedCustomerId = item.dataset.customerId;
  render();
  prefillForm();
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedCustomerId) {
    return;
  }

  const formData = new FormData(formEl);
  const entry = {
    id: `f${Date.now()}`,
    customerId: selectedCustomerId,
    type: String(formData.get("type") || ""),
    time: String(formData.get("time") || ""),
    status: String(formData.get("status") || ""),
    salesperson: String(formData.get("salesperson") || ""),
    content: String(formData.get("content") || ""),
    result: String(formData.get("result") || ""),
    nextTime: String(formData.get("nextTime") || ""),
    createdAt: new Date().toISOString().slice(0, 16)
  };

  state.followUps.push(entry);
  persistState();
  render();
  prefillForm();
});

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : cloneSeedData();
  } catch {
    return cloneSeedData();
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSelectedCustomer() {
  return state.customers.find((customer) => customer.id === selectedCustomerId) ?? null;
}

function getFollowUpsByCustomer(customerId) {
  return state.followUps
    .filter((item) => item.customerId === customerId)
    .sort((left, right) => right.time.localeCompare(left.time));
}

function render() {
  renderCustomerList();
  renderCustomerDetail();
  renderKpis();
}

function renderCustomerList() {
  customerCountEl.textContent = `${state.customers.length}`;
  customerListEl.innerHTML = state.customers
    .map((customer) => {
      const followUps = getFollowUpsByCustomer(customer.id);
      const latest = followUps[0];
      const activeClass = customer.id === selectedCustomerId ? "active" : "";

      return `
        <article class="customer-item ${activeClass}" data-customer-id="${customer.id}">
          <strong>${customer.name}</strong>
          <small>${customer.industry} · 负责人 ${customer.owner}</small>
          <p>${customer.stage}</p>
          <small>最近跟进：${latest ? formatDateTime(latest.time) : "暂无记录"}</small>
        </article>
      `;
    })
    .join("");
}

function renderCustomerDetail() {
  const customer = getSelectedCustomer();

  if (!customer) {
    customerNameEl.textContent = "未选择客户";
    customerMetaEl.textContent = "";
    timelineHintEl.textContent = "";
    timelineEl.innerHTML = '<div class="empty-state">请选择一个客户查看详情。</div>';
    latestFollowUpEl.textContent = "暂无";
    monthlyCountEl.textContent = "0";
    nextFollowUpEl.textContent = "未安排";
    return;
  }

  const followUps = getFollowUpsByCustomer(customer.id);
  const latest = followUps[0];
  const upcoming = followUps
    .filter((item) => item.nextTime)
    .sort((left, right) => left.nextTime.localeCompare(right.nextTime))[0];

  customerNameEl.textContent = customer.name;
  customerMetaEl.textContent =
    `${customer.industry} · 联系人 ${customer.contactName} · ${customer.contactPhone} · 当前阶段 ${customer.stage}`;
  latestFollowUpEl.textContent = latest ? formatDateTime(latest.time) : "暂无";
  monthlyCountEl.textContent = `${countMonthlyFollowUps(followUps)}`;
  nextFollowUpEl.textContent = upcoming ? formatDateTime(upcoming.nextTime) : "未安排";
  timelineHintEl.textContent = `共 ${followUps.length} 条记录，按时间倒序展示`;

  if (!followUps.length) {
    timelineEl.innerHTML = '<div class="empty-state">这个客户还没有跟进记录，可以先录入第一条。</div>';
    return;
  }

  timelineEl.innerHTML = followUps
    .map(
      (item) => `
        <article class="timeline-item">
          <strong>${item.type} · ${item.status}</strong>
          <small>${formatDateTime(item.time)} · 跟进人 ${item.salesperson}</small>
          <p>${item.content}</p>
          <p>结果：${item.result || "未填写"}</p>
          <small>下次跟进：${item.nextTime ? formatDateTime(item.nextTime) : "未安排"} · 录入时间 ${formatDateTime(item.createdAt)}</small>
        </article>
      `
    )
    .join("");
}

function renderKpis() {
  const monthLabel = getReferenceMonth();
  const monthFollowUps = state.followUps.filter((item) => item.time.startsWith(monthLabel));
  const uniqueCustomers = new Set(monthFollowUps.map((item) => item.customerId));
  const onTimeCount = monthFollowUps.filter((item) => item.nextTime).length;
  const ownerStats = aggregateBySalesperson(monthFollowUps);

  kpiBoardEl.innerHTML = `
    <article class="kpi-card">
      <strong>${monthFollowUps.length}</strong>
      <p>${monthLabel} 总跟进次数，可作为销售活跃度基础指标。</p>
    </article>
    <article class="kpi-card">
      <strong>${uniqueCustomers.size}/${state.customers.length}</strong>
      <p>${monthLabel} 客户覆盖率，反映销售是否只盯少数客户。</p>
    </article>
    <article class="kpi-card">
      <strong>${onTimeCount}</strong>
      <p>${monthLabel} 已设置下次跟进的记录数，可用于考察跟进计划性。</p>
    </article>
    <article class="kpi-card">
      <strong>${ownerStats || "暂无数据"}</strong>
      <p>按销售人员聚合的 ${monthLabel} 跟进次数预览。</p>
    </article>
  `;
}

function aggregateBySalesperson(list) {
  const counter = list.reduce((accumulator, item) => {
    accumulator[item.salesperson] = (accumulator[item.salesperson] || 0) + 1;
    return accumulator;
  }, {});

  return Object.entries(counter)
    .map(([name, count]) => `${name} ${count}`)
    .join(" / ");
}

function countMonthlyFollowUps(followUps) {
  const monthLabel = getReferenceMonth();
  return followUps.filter((item) => item.time.startsWith(monthLabel)).length;
}

function prefillForm() {
  const customer = getSelectedCustomer();
  if (!customer) {
    return;
  }

  formEl.elements.salesperson.value = customer.owner;
  formEl.elements.time.value = toDateTimeLocal(new Date());
  formEl.elements.nextTime.value = "";
  formEl.elements.content.value = "";
  formEl.elements.result.value = "";
  formEl.elements.status.value = "进行中";
  formEl.elements.type.value = "电话沟通";
}

function formatDateTime(value) {
  if (!value) {
    return "暂无";
  }

  const normalized = value.length === 16 ? `${value}:00` : value;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function toDateTimeLocal(date) {
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
}

function getReferenceMonth() {
  const latest = [...state.followUps].sort((left, right) => right.time.localeCompare(left.time))[0];
  return latest ? latest.time.slice(0, 7) : new Date().toISOString().slice(0, 7);
}

function cloneSeedData() {
  return JSON.parse(JSON.stringify(seedData));
}
