<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-26 09:44:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-26 15:59:34
 * @FilePath: \lis_web\src\views\ybcl\components\RightComp\components\ljz\Tab_xgyzbg.vue
 * @Description: 相关医嘱报告
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <!-- 左侧：医嘱列表 -->
    <div class="flex-1 h-full overflow-hidden flex flex-col min-h-0 p-[12px]">
      <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :get-list-api="getListApi" :highlight-current-row="true" :pagination-is-show="true" @handleCurrentChange="onLeftRowClick">
        <template #status="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
        </template>
        <!-- 加急 -->
        <template #urgentFlag="{ row }">
          <el-tag type="danger" size="small" effect="dark" v-if="row.urgentFlag === 1">急</el-tag>
          <span v-else></span>
        </template>
        <!-- 分管类型 -->
        <template #sampleTubeName="{ row }">
          <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
      </ShowTable>
    </div>

    <!-- 右侧：报告详情 -->
    <div v-if="!isCollapsed" class="h-full flex flex-col min-h-0 transition-all duration-300 p-[12px]" :class="isCollapsed ? 'w-0' : 'w-[45%]'" style="border-left: 1px solid #e5e6eb">
      <!-- 标题栏 -->
      <div class="flex items-center justify-between py-[12px] border-b border-[#e5e6eb]">
        <div class="text-sm font-semibold text-gray-700">
          {{ (selectedRow?.labApplyItem || "") + " 报告结果" || "报告详情" }}
        </div>
        <el-icon class="cursor-pointer text-gray-600 hover:text-primary transition-colors" :size="18" @click="toggleCollapse">
          <Expand v-if="!isCollapsed" />
          <Fold v-else />
        </el-icon>
      </div>

      <!-- 报告内容 -->
      <div class="flex-1 min-h-0 overflow-auto">
        <div v-if="dataLoading" class="flex items-center justify-center h-full text-gray-400">加载中...</div>
        <div v-else-if="!selectedRow" class="flex items-center justify-center h-full text-gray-400">请选择左侧医嘱</div>
        <div v-else class="h-full flex flex-col gap-4">
          <!-- 涂片结果表格 (smear) -->
          <div v-if="showSmear" class="flex-1 min-h-0 flex flex-col">
            <!-- <div class="text-sm font-semibold mb-2">涂片结果</div> -->
            <div class="flex-1 min-h-0 overflow-auto">
              <ShowTable :columns="smearColumns" :data="smearData" :pagination-is-show="false">
                <template #empty>
                  <div class="py-6 text-center text-gray-400">暂无数据</div>
                </template>
              </ShowTable>
            </div>
          </div>

          <!-- 培养结果表格 (microbe) -->
          <div v-if="showMicrobe" class="flex-1 min-h-0 flex flex-col">
            <!-- <div class="text-sm font-semibold mb-2">培养结果</div> -->
            <div class="flex-1 min-h-0 overflow-auto">
              <ShowTable ref="microbeTableRef" :columns="microbeColumns" :data="microbeData" :pagination-is-show="false" :highlight-current-row="true" @handleCurrentChange="onMicrobeRowClick">
                <template #empty>
                  <div class="py-6 text-center text-gray-400">暂无数据</div>
                </template>
              </ShowTable>
            </div>
          </div>

          <!-- 药敏结果表格 (sensitivity) -->
          <div v-if="showSensitivity" class="flex-1 min-h-0 flex flex-col">
            <!-- <div class="text-sm font-semibold mb-2">抗生素名称</div> -->
            <div class="flex-1 min-h-0 overflow-auto">
              <ShowTable :columns="sensitivityColumns" :data="sensitivityData" :pagination-is-show="false">
                <template #empty>
                  <div class="py-6 text-center text-gray-400">暂无数据</div>
                </template>
              </ShowTable>
            </div>
          </div>

          <!-- 常规项目结果表格 (general) -->
          <div v-if="showGeneral" class="flex-1 min-h-0 flex flex-col">
            <div class="flex-1 min-h-0 overflow-auto">
              <ShowTable :columns="generalColumns" :data="generalData" :pagination-is-show="false">
                <template #empty>
                  <div class="py-6 text-center text-gray-400">暂无数据</div>
                </template>
                <!-- 项目名称 -->
                <template #itemShortName="{ row }">
                  <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.itemShortName }}</span>
                </template>
                <!-- 项目名称 -->
                <template #itemName="{ row }">
                  <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.itemName }}</span>
                </template>
                <!-- 结果 -->
                <template #resultValue="{ row }">
                  <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.resultValue }}</span>
                </template>
                <!-- 结果状态 -->
                <template #resultStatus="{ row }">
                  <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.resultStatus }}</span>
                </template>
              </ShowTable>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 收起状态的展开按钮 -->
    <div v-else class="flex items-center justify-center w-10 border border-[#e5e6eb] rounded-md cursor-pointer hover:bg-gray-50 transition-colors" @click="toggleCollapse">
      <el-icon class="text-gray-600" :size="18">
        <Fold />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick, computed } from "vue";
import { Fold, Expand } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  ybjy_ty_xgyz_reportList, //左边列表
  ybjy_ty_xgyz_reportDetail, //右边详情
  ybjy_ty_xgyz_reportDetail_ym //根据培养结果（microbe）点击某一行查询 详情sensitivity
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: { type: Object, default: null }
});

const leftTableRef = ref(null);
const microbeTableRef = ref(null);
const dataLoading = ref(false); // 数据加载状态
const selectedRow = ref(null);
const isCollapsed = ref(false);

// 右侧表格数据
const smearData = ref([]);
const microbeData = ref([]);
const sensitivityData = ref([]);
const generalData = ref([]);

// 根据 resultListType 控制显示哪些表格
const showSmear = computed(() => {
  const type = selectedRow.value?.resultListType;
  return type === "1" || type === "3";
});

const showMicrobe = computed(() => {
  const type = selectedRow.value?.resultListType;
  return type === "1" || type === "4" || type === "5";
});

const showSensitivity = computed(() => {
  const type = selectedRow.value?.resultListType;
  return type === "1" || type === "5";
});

const showGeneral = computed(() => {
  const type = selectedRow.value?.resultListType;
  return type === "6";
});

// 是否有任何数据
const hasAnyData = computed(() => {
  return (showSmear.value && smearData.value.length > 0) || (showMicrobe.value && microbeData.value.length > 0) || (showSensitivity.value && sensitivityData.value.length > 0) || (showGeneral.value && generalData.value.length > 0);
});

// 涂片结果表格列配置
const smearColumns = [
  { prop: "stainingMethod", label: "染色方法", minWidth: 100 },
  { prop: "stainingJudgment", label: "涂片结果", minWidth: 100 },
  { prop: "smearResult", label: "真菌涂片", minWidth: 100 },
  { prop: "tbFungalSmear", label: "结核杆菌涂片", minWidth: 120 }
];

// 培养结果表格列配置
const microbeColumns = [{ prop: "result", label: "培养结果", minWidth: 150 }];

// 药敏结果表格列配置
const sensitivityColumns = [
  { prop: "antibioticName", label: "抗生素名称", minWidth: 150 },
  { prop: "experimentalTypeName", label: "实验类型", minWidth: 100 },
  { prop: "reportValue", label: "报告值", minWidth: 100 },
  { prop: "sensitivityStatus", label: "药敏状态", minWidth: 100 },
  { prop: "referenceRange", label: "参考范围", minWidth: 100 }
];

// 常规项目结果表格列配置
const generalColumns = [
  { prop: "itemShortName", label: "缩写", width: 80 },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "resultValue", label: "结果", minWidth: 100 },
  { prop: "resultStatus", label: "结果状态", minWidth: 100 },
  { prop: "referenceRange", label: "参考范围", minWidth: 100 },
  { prop: "resultUnit", label: "单位", minWidth: 100 },
  { prop: "criticalRange", label: "危急值范围", minWidth: 100 },
  { prop: "historyResult", label: "历史结果", minWidth: 100 },
  { prop: "instrumentName", label: "检验仪器名称", minWidth: 100 }
];

// 左侧表格列配置（只修改prop映射，保留原有label）
const leftColumns = [
  { prop: "urgentFlag", label: "急", minWidth: 180 },
  { prop: "labApplyItem", label: "申请项目", minWidth: 180 },
  { prop: "testGroupName", label: "检验组", minWidth: 180 },
  { prop: "simpleNo", label: "样本号", minWidth: 120 },
  { prop: "patientName", label: "病人姓名", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 180 },
  { prop: "status", label: "检验状态", minWidth: 120, showOverflowTooltip: true },
  { prop: "finalReviewTime", label: "审核时间", minWidth: 100 },
  { prop: "finalReviewUserName", label: "审核者", minWidth: 120 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 120 },
  // { prop: "amount", label: "金额", minWidth: 180 },
  { prop: "sampleTime", label: "采样时间", minWidth: 180 },
  { prop: "inspectTime", label: "送检时间", minWidth: 180 },
  { prop: "orderTime", label: "医嘱时间", minWidth: 180 },
  { prop: "applyDeptName", label: "下嘱科室", minWidth: 180 },
  { prop: "applyUserName", label: "下嘱医师", minWidth: 180 },
  { prop: "applyCode", label: "申请单号", minWidth: 180 },
  { prop: "visitNo", label: "登记号", minWidth: 180 },
  { prop: "wardName", label: "病区", minWidth: 180 },
  { prop: "bedNo", label: "床号", minWidth: 180 },
  { prop: "age", label: "年龄", minWidth: 180 },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 180 },
  { prop: "phone", label: "联系电话", minWidth: 180 },
  { prop: "diags", label: "诊断", minWidth: 180 }
];

// 状态转换函数（status: 0取消核收 1检验中 2检验确认 3初审 4审核）
const getStatusText = (status) => {
  // 状态： 0取消核收 1检验中 2检验确认 3初审 4 审核
  const statusMap = {
    0: "取消核收",
    1: "检验中",
    2: "检验确认",
    3: "初审",
    4: "审核"
  };
  return statusMap[status] || "未知";
};

const getStatusType = (status) => {
  const typeMap = {
    0: "info",
    1: "warning",
    2: "",
    3: "success",
    4: "success"
  };
  return typeMap[status] || null;
};

// 切换展开/收起
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  if (!row) return;
  selectedRow.value = row;
  // 清空 sensitivity 数据
  sensitivityData.value = [];
  loadRightTableData(row);
};

// 清空数据
const clearAllData = () => {
  smearData.value = [];
  microbeData.value = [];
  sensitivityData.value = [];
  generalData.value = [];
  dataLoading.value = false;
  selectedRow.value = null;
};

// 默认选中第一行
const selectFirstRow = async () => {
  const leftData = leftTableRef.value?.tableData || [];
  if (leftData.length === 0) {
    clearAllData();
    return;
  }

  await nextTick();
  const firstRow = leftData[0];
  leftTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  selectedRow.value = firstRow;
  await loadRightTableData(firstRow);
};

// 左侧列表查询接口：供 ShowTable 通过 getListApi 调用
const getListApi = (params) => {
  return ybjy_ty_xgyz_reportList({
    sampleId: props.sampleData.id,
    itemId: 0,
    resultNo: 0,
    startTime: "",
    endTime: "",
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20
  });
};

// 加载左侧表格数据
const loadLeftTableData = async () => {
  if (!props.sampleData) {
    clearAllData();
    return;
  }

  try {
    // 通过 ShowTable 的 getListApi 拉取左侧列表数据
    await leftTableRef.value?.getList({}, true);
    await selectFirstRow();
  } catch (error) {
    console.error("加载医嘱列表失败:", error);
    ElMessage.error("加载医嘱列表失败，请重试");
    clearAllData();
  }
};

// 加载右侧表格数据
const loadRightTableData = async (row) => {
  if (!row) {
    smearData.value = [];
    microbeData.value = [];
    sensitivityData.value = [];
    generalData.value = [];
    dataLoading.value = false;
    return;
  }

  dataLoading.value = true;
  try {
    const res = await ybjy_ty_xgyz_reportDetail({
      sampleId: row?.id,
      resultListType: row.resultListType
    });

    if (res?.code === 0 || res?.code === 200) {
      const data = res.data || {};

      // 根据 resultListType 分配数据
      smearData.value = data.smear || [];
      microbeData.value = data.microbe || [];
      generalData.value = data.general || [];

      // 注意：sensitivity 数据需要点击 microbe 行才会加载
      // 这里不清空，因为可能是切换左侧行
      if (row.resultListType === "1" || row.resultListType === "5") {
        // 如果包含 sensitivity，但没有选中 microbe 行，则清空
        sensitivityData.value = [];
      }

      // 如果 microbe 有数据，自动选中第一行
      if (microbeData.value.length > 0 && (row.resultListType === "1" || row.resultListType === "5")) {
        await nextTick();
        // 添加延迟确保表格完全渲染
        setTimeout(async () => {
          const firstMicrobe = microbeData.value[0];
          if (microbeTableRef.value?.elTableRef) {
            microbeTableRef.value.elTableRef.setCurrentRow(firstMicrobe);
            await loadSensitivityData(firstMicrobe.id);
          }
        }, 100);
      }
    } else {
      ElMessage.error(res?.message || "加载报告详情失败");
      smearData.value = [];
      microbeData.value = [];
      sensitivityData.value = [];
      generalData.value = [];
    }
  } catch (error) {
    console.error("加载报告详情失败:", error);
    ElMessage.error("加载报告详情失败，请重试");
    smearData.value = [];
    microbeData.value = [];
    sensitivityData.value = [];
    generalData.value = [];
  } finally {
    dataLoading.value = false;
  }
};

// 培养结果行点击事件
const onMicrobeRowClick = async (row) => {
  if (!row || !row.id) return;
  await loadSensitivityData(row.id);
};

// 加载药敏结果数据
const loadSensitivityData = async (itemId) => {
  if (!itemId) {
    sensitivityData.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_xgyz_reportDetail_ym({
      itemId: itemId
    });

    if (res?.code === 0 || res?.code === 200) {
      sensitivityData.value = res.data || [];
    } else {
      sensitivityData.value = [];
    }
  } catch (error) {
    console.error("加载药敏结果失败:", error);
    sensitivityData.value = [];
  }
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadLeftTableData();
  } else {
    clearAllData();
  }
};

// 监听 sampleData 变化
watch(
  () => props.sampleData,
  () => initData(),
  { deep: true }
);

onMounted(() => {
  // 初始化数据
  initData();
});

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.id) {
    loadLeftTableData();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss"></style>
