<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  filters: { type: Array, default: () => [] },
  searchFields: { type: Array, default: () => [] },
  dateField: { type: String, default: "createdAt" },
  dateRange: { type: Boolean, default: true },
  placeholder: { type: String, default: "请输入单号/商品名称/批号" },
  // 后端分页：查询和翻页时抛出 query 事件，由页面调接口后传入当前页 rows 和 total
  remote: { type: Boolean, default: false },
  total: { type: Number, default: 0 },
  loading: { type: Boolean, default: false }
});
const emit = defineEmits(["query"]);
const query = ref({ keyword: "", date: "" });
const appliedQuery = ref({ keyword: "", date: "" });
const page = ref(1);
const pageSize = ref(20);

// 下拉选项兼容纯文本和 { label, value } 两种写法。
const optionLabel = (option) => (typeof option == "object" ? option.label : option);
const optionValue = (option) => (typeof option == "object" ? option.value : option);

// 前端模式：列表共用明确的关键词、日期和下拉筛选，不处理业务状态流转。
const filteredRows = computed(() => {
  if (props.remote) return props.rows;
  const text = appliedQuery.value.keyword.trim().toLowerCase();
  return props.rows.filter((row) => {
    if (text && !props.searchFields.map((key) => row[key]).filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
    if (props.filters.some((item) => appliedQuery.value[item.prop] && row[item.prop] != appliedQuery.value[item.prop])) return false;
    const date = appliedQuery.value.date;
    if (!date) return true;
    if (!row[props.dateField]) return false;
    const rowDate = row[props.dateField].slice(0, 10);
    return props.dateRange ? rowDate >= date[0] && rowDate <= date[1] : rowDate == date;
  });
});

// 前端模式按筛选结果分页；后端模式直接展示传入的当前页数据。
const pageRows = computed(() => (props.remote ? props.rows : filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value)));
const totalCount = computed(() => (props.remote ? props.total : filteredRows.value.length));

// 后端模式：把已应用的条件和分页抛给页面。
const emitQuery = () => {
  if (props.remote) emit("query", { ...appliedQuery.value, page: page.value, size: pageSize.value });
};

// 点击查询后应用筛选条件并重置页码。
const search = () => {
  appliedQuery.value = { ...query.value };
  page.value = 1;
  emitQuery();
};

// 同步通用分页组件。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  emitQuery();
};

onMounted(emitQuery);

// 页面操作后可按当前条件刷新（refresh）或回到第一页（reload）。
defineExpose({
  refresh: emitQuery,
  reload: () => {
    page.value = 1;
    emitQuery();
  }
});
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="flex items-center justify-between gap-[16px] px-[16px] py-[8px] border-b border-[#e5e6eb]">
      <div class="min-w-0">
        <div class="text-[14px] font-bold text-[#303133]">{{ title }}</div>
        <div class="text-[12px] text-[#909399] mt-[4px]">{{ subtitle }}</div>
      </div>
      <div class="shrink-0"><slot name="actions" /></div>
    </div>
    <div v-if="$slots.summary" class="px-[16px]"><slot name="summary" /></div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" :placeholder="placeholder" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-for="item in filters" :key="item.prop" v-model="query[item.prop]" :placeholder="item.placeholder" clearable class="!w-[150px]">
        <el-option v-for="option in item.options" :key="optionValue(option)" :label="optionLabel(option)" :value="optionValue(option)" />
      </el-select>
      <el-date-picker v-model="query.date" :type="dateRange ? 'daterange' : 'date'" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div v-if="$slots.tabs" class="px-[16px]"><slot name="tabs" /></div>
    <div class="min-h-0 flex-1 px-[16px]" v-loading="loading">
      <ShowTable :columns="columns" :data="pageRows" :index-type="false" :pagination-is-show="false" row-key="id">
        <template #operation="scope"><slot name="operation" v-bind="scope" /></template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="['不合格', '已驳回', '已取消', '已撤销'].includes(row.status) ? 'danger' : ['未验收', '待审批', '未完成'].includes(row.status) ? 'warning' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <Pagination :total="totalCount" :page="page" :size="pageSize" @onChange="changePage" />
    <slot name="dialogs" />
  </div>
</template>
