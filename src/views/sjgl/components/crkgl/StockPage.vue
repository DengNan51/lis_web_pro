<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  filters: { type: Array, default: () => [] },
  searchFields: { type: Array, required: true },
  dateField: { type: String, default: "createdAt" },
  dateRange: { type: Boolean, default: true },
  placeholder: { type: String, default: "请输入单号/商品名称/批号" }
});
const query = ref({ keyword: "", date: "" });
const appliedQuery = ref({ keyword: "", date: "" });
const page = ref(1);
const pageSize = ref(20);

// 列表共用明确的关键词、日期和下拉筛选，不处理业务状态流转。
const filteredRows = computed(() => {
  const text = appliedQuery.value.keyword.trim().toLowerCase();
  return props.rows.filter((row) => {
    if (
      text &&
      !props.searchFields
        .map((key) => row[key])
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(text)
    )
      return false;
    if (props.filters.some((item) => appliedQuery.value[item.prop] && row[item.prop] != appliedQuery.value[item.prop])) return false;
    const date = appliedQuery.value.date;
    if (!date) return true;
    if (!row[props.dateField]) return false;
    const rowDate = row[props.dateField].slice(0, 10);
    return props.dateRange ? rowDate >= date[0] && rowDate <= date[1] : rowDate == date;
  });
});

// 静态示例按筛选结果分页，不使用原型占位总条数。
const pageRows = computed(() => filteredRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));

// 点击查询后应用筛选条件并重置页码。
const search = () => {
  appliedQuery.value = { ...query.value };
  page.value = 1;
};

// 同步通用分页组件。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
};
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <!-- 标题栏与基础数据页保持相同的高度、间距和行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="min-w-0">
        <div class="text-[14px] font-bold text-[#303133]">{{ title }}</div>
        <!-- <div class="text-[12px] text-[#909399] mt-[4px]">{{ subtitle }}</div> -->
      </div>
      <div class="shrink-0"><slot name="actions" /></div>
    </div>
    <div v-if="$slots.summary" class="px-[16px]"><slot name="summary" /></div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" :placeholder="placeholder" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-for="item in filters" :key="item.prop" v-model="query[item.prop]" :placeholder="item.placeholder" clearable class="!w-[150px]">
        <el-option v-for="option in item.options" :key="option" :label="option" :value="option" />
      </el-select>
      <div>
        <el-date-picker
          v-model="query.date"
          :type="dateRange ? 'daterange' : 'date'"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-[260px]"
        />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div v-if="$slots.tabs" class="px-[16px]"><slot name="tabs" /></div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable :columns="columns" :data="pageRows" :index-type="false" :pagination-is-show="false" row-key="id">
        <template #operation="scope"><slot name="operation" v-bind="scope" /></template>
        <template #status="{ row }">
          <el-tag
            v-if="row.status"
            :type="
              ['不合格', '已驳回', '已取消'].includes(row.status)
                ? 'danger'
                : ['未验收', '待审批', '未完成'].includes(row.status)
                  ? 'warning'
                  : 'success'
            "
            size="small"
            effect="light"
          >
            {{ row.status }}
          </el-tag>
        </template>
      </ShowTable>
    </div>
    <Pagination :total="filteredRows.length" :page="page" :size="pageSize" @onChange="changePage" />
    <slot name="dialogs" />
  </div>
</template>
