<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 质控对比主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-[12px] p-[12px]">
      <!-- 左侧：筛选和表格 -->
      <div class="w-[316px] h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <!-- 筛选条件 -->
        <div class="mb-[12px]">
          <div class="text-[14px] font-semibold mb-[8px]">仪器-项目</div>
          <div class="mb-[8px]">
            <searchSelectVal
              v-model="query.instrumentId"
              placeholder="请选择仪器"
              clearable
              class="!w-[240px]"
              :httpFn="yqsz_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleInstrumentChange"
            />
          </div>
          <div class="mb-[8px]">
            <searchSelectVal
              v-model="query.qcMaterialId"
              placeholder="请选择质控物"
              clearable
              class="!w-[240px]"
              :httpFn="getQcMaterialList"
              :sendData="{ instrumentId: query.instrumentId }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleQcMaterialChange"
            />
          </div>
          <div class="mb-[8px]">
            <searchSelectVal
              v-model="query.itemId"
              placeholder="请选择项目"
              clearable
              class="!w-[240px]"
              :httpFn="xmsz_getTableList"
              :sendData="{ qcMaterialId: query.qcMaterialId }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="handleItemChange"
            />
          </div>
        </div>
        <!-- 左侧表格 -->
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftRef" class="h-full" :columns="leftColumns" :highlight-current-row="true" :get-list-api="getLeftList" :pagination-is-show="false" @handleCurrentChange="handleRowClick" />
        </div>
      </div>

      <!-- 右侧：标签页 -->
      <div class="flex-1 h-full border border-[#e5e6eb] border-solid rounded-md p-[12px] flex flex-col min-h-0 overflow-hidden">
        <el-tabs v-model="activeName" class="">
          <el-tab-pane label="质控信息" name="Tab_zkxx" class="h-full" />
          <el-tab-pane label="统计" name="Tab_tj" class="h-full" />
        </el-tabs>
        <div class="flex-1 min-h-0 overflow-hidden">
          <component v-if="selectedRow" :is="currentComponent" :selected-row="selectedRow" :selected-id="selectedRow.id" />
          <el-empty v-else description="请选择左侧数据" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, defineAsyncComponent } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { yqsz_getTableList, xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";

const query = reactive({
  instrumentId: "",
  qcMaterialId: "",
  itemId: ""
});

const leftRef = ref();
const selectedRow = ref(null);
const activeName = ref("Tab_zkxx");

// 左侧表格列配置
const leftColumns = [
  { prop: "sequence", label: "序号", width: 60 },
  { prop: "instrument", label: "仪器", minWidth: 80 },
  { prop: "qcMaterial", label: "质控物", minWidth: 80 },
  { prop: "item", label: "项目", minWidth: 80 },
  { prop: "batchNo", label: "批号", minWidth: 80 }
];

/**
 * 获取左侧统计表格数据（Mock）
 */
const getLeftList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          sequence: 1,
          instrument: "AU5800",
          qcMaterial: "BIO-RAD",
          item: "ALT",
          batchNo: "20231001"
        },
        {
          id: 2,
          sequence: 2,
          instrument: "AU5800",
          qcMaterial: "BIO-RAD",
          item: "AST",
          batchNo: "20231001"
        },
        {
          id: 3,
          sequence: 3,
          instrument: "AU5800",
          qcMaterial: "BIO-RAD",
          item: "TP",
          batchNo: "20231001"
        },
        {
          id: 4,
          sequence: 4,
          instrument: "AU5800",
          qcMaterial: "BIO-RAD",
          item: "ALB",
          batchNo: "20231001"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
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
        { id: "1", tname: "BIO-RAD L1", code: "BR-L1" },
        { id: "2", tname: "BIO-RAD L2", code: "BR-L2" },
        { id: "3", tname: "RANDOX L1", code: "RD-L1" }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 仪器变化
 */
const handleInstrumentChange = () => {
  query.qcMaterialId = "";
  query.itemId = "";
  refreshLeft();
};

/**
 * 质控物变化
 */
const handleQcMaterialChange = () => {
  query.itemId = "";
  refreshLeft();
};

/**
 * 项目变化
 */
const handleItemChange = () => {
  refreshLeft();
};
const refreshLeft = async () => {
  await leftRef.value?.getList({}, true);
  //默认选中第一行
  if (leftRef.value?.tableData?.length > 0) {
    leftRef.value?.elTableRef?.setCurrentRow(leftRef.value?.tableData?.[0]);
    selectedRow.value = leftRef.value?.tableData?.[0];
  }
};
/**
 * 点击左侧表格行
 */
const handleRowClick = (row) => {
  selectedRow.value = row;
};

// 动态组件映射
const componentMap = {
  Tab_zkxx: defineAsyncComponent(() => import("./components/Tab_zkxx.vue")),
  Tab_tj: defineAsyncComponent(() => import("./components/Tab_tj.vue"))
};

const currentComponent = computed(() => componentMap[activeName.value]);

onMounted(() => {
  refreshLeft();
});
</script>

<style scoped lang="scss"></style>
