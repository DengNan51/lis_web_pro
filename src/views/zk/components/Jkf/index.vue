<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-[12px] p-[12px]">
      <!-- 左侧：检索和表格 -->
      <div class="w-[316px] h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <!-- 筛选条件 -->
        <div class="mb-[4px]">
          <div class="text-[14px] font-semibold mb-[8px]">仪器-项目</div>
          <div class="mb-[8px] flex items-center justify-end">
            <span class="text-[14px] text-[#333] w-[80px] text-right mr-[8px]">选择仪器</span>
            <searchSelectVal
              v-model="query.instrumentId"
              placeholder="请选择仪器"
              clearable
              class="!w-[240px]"
              :httpFn="jkf_instrumentOptions"
              :sendData="{ status: 1, qcMaterialId: query.qcMaterialId, itemId: query.itemId }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleInstrumentChange"
            />
          </div>
          <div class="mb-[8px] flex items-center justify-end">
            <span class="text-[14px] text-[#333] w-[80px] text-right mr-[8px]">选择质控物</span>
            <searchSelectVal
              v-model="query.qcMaterialId"
              placeholder="请选择质控物"
              clearable
              class="!w-[240px]"
              :httpFn="jkf_qcMaterialOptions"
              :sendData="{ instrumentId: query.instrumentId, itemId: query.itemId }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleQcMaterialChange"
            />
          </div>
          <div class="mb-[8px] flex items-center justify-end">
            <span class="text-[14px] text-[#333] w-[80px] text-right mr-[8px]">选择项目</span>
            <searchSelectVal
              v-model="query.itemId"
              placeholder="请选择项目"
              clearable
              class="!w-[240px]"
              :httpFn="jkf_itemOptions"
              :sendData="{ qcMaterialId: query.qcMaterialId, instrumentId: query.instrumentId }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleItemChange"
            />
          </div>
          <div class="mb-[8px] flex items-center justify-end gap-[4px]">
            <span class="text-[14px] text-[#333] w-[65px] text-right mr-[4px]">日期</span>
            <el-date-picker v-model="dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="MM/DD" value-format="YYYY-MM-DD" @change="handleDateChange" />
            <!-- 快捷选项 选了月份 上面的日期范围就显示该月一号到该月最后一天 -->
            <el-date-picker v-model="month" type="month" format="YYYY-MM" value-format="YYYY-MM" placeholder="请选择月份" @change="handleMonthChange" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftRef" class="h-full" :columns="leftColumns" :highlight-current-row="true" :get-list-api="getLeftList" :pagination-is-show="false" @handleCurrentChange="handleRowClick">
            <template #targetValueStartDate="{ row }">
              {{ row.targetValueStartDate ? dayjs(row.targetValueStartDate).format("YYYY-MM-DD") : "" }}
            </template>
            <template #targetValueEndDate="{ row }">
              {{ row.targetValueEndDate ? dayjs(row.targetValueEndDate).format("YYYY-MM-DD") : "" }}
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：日期选择和标签页 -->
      <div class="flex-1 h-full border border-[#e5e6eb] border-solid rounded-md p-[12px] flex flex-col min-h-0 overflow-hidden">
        <!-- <div class="flex items-center gap-2 mb-[8px]">
          <span class="text-[14px] text-[#333]">日期</span>
          <div class="flex items-center gap-2">
            <el-date-picker v-model="dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" @change="handleDateChange" style="width: 240px" />
            <el-date-picker v-model="month" type="month" format="YYYY/MM" value-format="YYYY-MM" style="width: 240px" placeholder="请选择月份" @change="handleMonthChange" />
          </div>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <div class="flex-1"></div>
        </div> -->
        <el-tabs v-model="activeName" class="">
          <el-tab-pane label="图形" name="Tab_graph" class="h-full" />
          <el-tab-pane label="评语" name="Tab_comment" class="h-full" />
          <el-tab-pane label="审核" name="Tab_audit" class="h-full" />
        </el-tabs>
        <div class="flex-1 min-h-0 overflow-hidden">
          <template v-if="selectedRow && selectedRow.itemId">
            <component :is="compMap[activeName]" :selected-row="selectedRow" :date-range="dateRange" class="h-full" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, defineAsyncComponent, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import {
  yqsz_getTableList, //仪器-项目
  xmsz_getTableList //项目-项目
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import {
  zkw_getTableList //质控物
} from "@/api/server/zk/Zkjcsjwh.js";
import {
  jkf_yqxm_getTableList, //仪器-项目
  jkf_instrumentOptions, //查询质控仪器列表
  jkf_qcMaterialOptions, //查询质控物列表
  jkf_itemOptions //查询项目列表
} from "@/api/server/zk/Jkf.js";
const query = reactive({
  instrumentId: "",
  qcMaterialId: "",
  itemId: ""
});

// 默认近三个月
const dateRange = ref([dayjs().subtract(3, "month").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]);
const month = ref(dayjs().format("YYYY-MM"));
const handleMonthChange = (value) => {
  month.value = value;
  dateRange.value = [dayjs(value).startOf("month").format("YYYY-MM-DD"), dayjs(value).endOf("month").format("YYYY-MM-DD")];
};
const handleQuery = () => {
  // 右边请求数据
  // compMap[activeName.value].value?.handleQuery();
};
const leftColumns = [
  { prop: "instrumentName", label: "仪器", minWidth: 80, showOverflowTooltip: true },
  { prop: "itemName", label: "项目名称", minWidth: 80, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 80, showOverflowTooltip: true },
  { prop: "qcMaterialName", label: "仪器质控物", minWidth: 80, showOverflowTooltip: true },
  { prop: "batchNumber", label: "批号", minWidth: 80, showOverflowTooltip: true },
  { prop: "concentrationName", label: "浓度", minWidth: 80, showOverflowTooltip: true },
  { prop: "targetValueStartDate", label: "靶向开始日期", minWidth: 120, showOverflowTooltip: true },
  { prop: "targetValueEndDate", label: "靶向结束日期", minWidth: 120, showOverflowTooltip: true }
];

/**
 * 获取仪器列表（Mock）
 */
const getInstrumentList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, tname: "仪器1", code: "YQ001" },
        { id: 2, tname: "仪器2", code: "YQ002" }
      ];

      const keyword = params?.keyword?.toLowerCase() || "";
      const filteredData = keyword ? mockData.filter((item) => item.tname.toLowerCase().includes(keyword)) : mockData;

      const page = params?.pageNum || 1;
      const pageSize = params?.pageSize || 20;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: filteredData.slice(start, end),
          total: filteredData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取质控物列表（Mock）
 */
const getQcMaterialList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, tname: "质控物1", instrumentId: 1 },
        { id: 2, tname: "质控物2", instrumentId: 1 },
        { id: 3, tname: "质控物3", instrumentId: 2 }
      ];

      const instrumentId = params?.instrumentId;
      let filteredData = instrumentId ? mockData.filter((item) => item.instrumentId === instrumentId) : mockData;

      const keyword = params?.keyword?.toLowerCase() || "";
      if (keyword) {
        filteredData = filteredData.filter((item) => item.tname.toLowerCase().includes(keyword));
      }

      const page = params?.pageNum || 1;
      const pageSize = params?.pageSize || 20;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: filteredData.slice(start, end),
          total: filteredData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取项目列表（Mock）
 */
const getItemList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, tname: "项目1", qcMaterialId: 1 },
        { id: 2, tname: "项目2", qcMaterialId: 1 },
        { id: 3, tname: "项目3", qcMaterialId: 2 }
      ];

      const qcMaterialId = params?.qcMaterialId;
      let filteredData = qcMaterialId ? mockData.filter((item) => item.qcMaterialId === qcMaterialId) : mockData;

      const keyword = params?.keyword?.toLowerCase() || "";
      if (keyword) {
        filteredData = filteredData.filter((item) => item.tname.toLowerCase().includes(keyword));
      }

      const page = params?.pageNum || 1;
      const pageSize = params?.pageSize || 20;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: filteredData.slice(start, end),
          total: filteredData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取左侧列表
 */
const getLeftList = async (params) => {
  const queryParams = {
    instrumentId: query.instrumentId || null,
    qcMaterialId: query.qcMaterialId || null,
    itemId: query.itemId || null,
    startDate: dateRange.value?.[0] || "",
    endDate: dateRange.value?.[1] || ""
  };

  const res = await jkf_yqxm_getTableList(queryParams);
  return res;
};

const leftRef = ref();
const selectedRow = ref(null);
const activeName = ref("Tab_graph");

const handleInstrumentChange = () => {
  query.qcMaterialId = "";
  query.itemId = "";
  selectedRow.value = null;
  refreshLeft();
};

const handleQcMaterialChange = () => {
  query.itemId = "";
  selectedRow.value = null;
  refreshLeft();
};

const handleItemChange = () => {
  selectedRow.value = null;
  refreshLeft();
};

const handleDateChange = () => {
  month.value = "";
  selectedRow.value = null;
  refreshLeft();
};

const handleRowClick = (row) => {
  selectedRow.value = row;
};

const refreshLeft = async () => {
  await leftRef.value?.getList({}, true);
  // 默认高亮选中第一行
  if (leftRef.value?.tableData?.length > 0) {
    leftRef.value?.elTableRef?.setCurrentRow(leftRef.value?.tableData?.[0]);
    selectedRow.value = leftRef.value?.tableData?.[0];
  }
};

const compMap = {
  Tab_graph: defineAsyncComponent(() => import("./components/Tab_graph.vue")),
  Tab_comment: defineAsyncComponent(() => import("./components/Tab_comment.vue")),
  Tab_audit: defineAsyncComponent(() => import("./components/Tab_audit.vue"))
};

onMounted(async () => {
  await refreshLeft();
});
</script>

<style scoped lang="scss">
:deep(.el-tabs__content) {
  display: none;
}
</style>
