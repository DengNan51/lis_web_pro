<!--
 * @Description: 批量初审
-->
<template>
  <el-dialog v-model="visible" title="批量初审" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 搜索条件区域 -->
    <div class="search-area mb-[12px]">
      <div class="flex items-center gap-[12px] mb-[12px]">
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">检验日期</span>
          <el-date-picker
            v-model="searchForm.testDate"
            type="date"
            placeholder="请选择"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            class="!w-[160px]"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">就诊类型</span>
          <el-select v-model="searchForm.visitType" placeholder="请选择" clearable class="w-[120px]">
            <el-option label="门诊" value="1" />
            <el-option label="住院" value="2" />
            <el-option label="体检" value="3" />
          </el-select>
        </div>
        <el-checkbox class="mr-[4px]" v-model="searchForm.intelligentReview" :true-value="1" :false-value="0">智能审核成功样本</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.completedSample" :true-value="1" :false-value="0">检验完成样本</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.noAbnormal" :true-value="1" :false-value="0">无异常</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.noYang" :true-value="1" :false-value="0">无阳</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.noHighLow" :true-value="1" :false-value="0">无HH/LL</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.noHighHighLowLow" :true-value="1" :false-value="0">无HHH/LLL</el-checkbox>
        <el-button type="primary" @click="handleSearch">查询</el-button>
      </div>
      <div class="flex items-center gap-[12px]">
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">审核样本号</span>
          <el-input
            v-model="searchForm.sampleNos"
            placeholder="1,10"
            clearable
            class="w-[300px]"
          />
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex gap-3" style="height: 500px;">
      <!-- 左侧：申请单表格 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <div class="text-base font-medium mb-2">申请单</div>
        <div class="flex-1 overflow-hidden">
          <ShowTable
            ref="leftTableRef"
            :columns="leftColumns"
            :data="leftTableData"
            :pagination-is-show="false"
            :index-type="false"
            :is-show-selection="true"
            :highlight-current-row="true"
            @handleCurrentChange="handleLeftRowClick"
            @handleSelectionChange="handleLeftSelectionChange"
          />
        </div>
      </div>

      <!-- 右侧：项目表格 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <div class="text-base font-medium mb-2">项目</div>
        <div class="flex-1 overflow-hidden">
          <ShowTable
            ref="rightTableRef"
            :columns="rightColumns"
            :data="rightTableData"
            :pagination-is-show="false"
            :index-type="true"
            :highlight-current-row="false"
          />
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handlePreviewSettings">预览权设置</el-button>
        <el-button type="primary" @click="handleConfirm">执行初审</el-button>
      </div>
    </template>

    <!-- 初审确认子弹框 -->
    <DialogConfirm ref="dialogConfirmRef" review-type="first_review" @confirm="handleConfirmSuccess" />
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogConfirm from "./Dialog_plcl_plcs_confirm.vue";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const leftTableRef = ref();
const rightTableRef = ref();
const dialogConfirmRef = ref();

// 选中的样本数据
const selectedSamples = ref([]);
// 左侧表格选中的行
const selectedLeftRows = ref([]);
// 当前点击的左侧行
const currentLeftRow = ref(null);

// 搜索表单
const searchForm = reactive({
  testDate: new Date().toISOString().split('T')[0],
  visitType: "",
  intelligentReview: 0,
  completedSample: 0,
  noAbnormal: 0,
  noYang: 0,
  noHighLow: 0,
  sampleNos: "",
  noHighHighLowLow: 0
});

// 左侧表格数据
const leftTableData = ref([]);

// 右侧表格数据
const rightTableData = ref([]);

// 左侧表格列配置
const leftColumns = computed(() => [
  { prop: "testDate", label: "检验日期", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleNo", label: "样本号", minWidth: 100, showOverflowTooltip: true },
  { prop: "barCode", label: "条码号", minWidth: 120, showOverflowTooltip: true },
  { prop: "status", label: "状态", minWidth: 80, showOverflowTooltip: true },
  { prop: "intelligentReviewReason", label: "智能审核不通过原因", minWidth: 150, showOverflowTooltip: true }
]);

// 右侧表格列配置
const rightColumns = computed(() => [
  { prop: "itemName", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "result", label: "结果", minWidth: 100, align: "right" },
  { prop: "status", label: "状态", minWidth: 80, showOverflowTooltip: true }
]);

/**
 * 打开弹窗
 * @param {Array} data - 选中的样本数据
 */
const open = async (data = []) => {
  visible.value = true;
  selectedSamples.value = data;
  resetForm();
  
  console.log("批量初审 - 选中的样本:", data);
  
  // 加载申请单列表
  await loadApplicationList();
};

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(searchForm, {
    testDate: new Date().toISOString().split('T')[0],
    visitType: "",
    intelligentReview: 0,
    completedSample: 0,
    noAbnormal: 0,
    noYang: 0,
    noHighLow: 0,
    sampleNos: "",
    noHighHighLowLow: 0
  });
  leftTableData.value = [];
  rightTableData.value = [];
  selectedLeftRows.value = [];
  currentLeftRow.value = null;
};

/**
 * 加载申请单列表
 */
const loadApplicationList = async () => {
  try {
    // TODO: 调用接口获取申请单列表
    // const res = await getApplicationList({
    //   ...searchForm,
    //   sampleIds: selectedSamples.value.map(item => item.id)
    // });

    // 模拟数据
    leftTableData.value = [
      {
        id: 1,
        testDate: "2025-10-10",
        sampleNo: "001",
        barCode: "2025101000001",
        status: "已检验",
        intelligentReviewReason: ""
      },
      {
        id: 2,
        testDate: "2025-10-10",
        sampleNo: "002",
        barCode: "2025101000002",
        status: "已检验",
        intelligentReviewReason: "结果异常"
      },
      {
        id: 3,
        testDate: "2025-10-10",
        sampleNo: "003",
        barCode: "2025101000003",
        status: "已检验",
        intelligentReviewReason: ""
      }
    ];

    // 默认选中第一行并加载项目
    if (leftTableData.value.length > 0) {
      currentLeftRow.value = leftTableData.value[0];
      await loadItemList(leftTableData.value[0]);
    }
  } catch (error) {
    console.error("加载申请单列表失败:", error);
    ElMessage.error(error?.message || "加载失败");
  }
};

/**
 * 加载项目列表
 */
const loadItemList = async (row) => {
  if (!row) return;

  try {
    // TODO: 调用接口获取项目列表
    // const res = await getItemList({ applicationId: row.id });

    // 模拟数据
    rightTableData.value = [
      {
        id: 1,
        itemName: "白细胞",
        result: "5.6",
        status: "正常",
        unit: "10^9/L",
        referenceRange: "3.5-9.5"
      },
      {
        id: 2,
        itemName: "红细胞",
        result: "4.8",
        status: "正常",
        unit: "10^12/L",
        referenceRange: "4.3-5.8"
      },
      {
        id: 3,
        itemName: "血红蛋白",
        result: "150",
        status: "偏高",
        unit: "g/L",
        referenceRange: "130-175"
      },
      {
        id: 4,
        itemName: "血小板",
        result: "200",
        status: "正常",
        unit: "10^9/L",
        referenceRange: "125-350"
      }
    ];
  } catch (error) {
    console.error("加载项目列表失败:", error);
    ElMessage.error(error?.message || "加载失败");
  }
};

/**
 * 查询
 */
const handleSearch = () => {
  loadApplicationList();
};

/**
 * 左侧表格行点击
 */
const handleLeftRowClick = (row) => {
  if (!row) return;
  currentLeftRow.value = row;
  loadItemList(row);
};

/**
 * 左侧表格多选
 */
const handleLeftSelectionChange = (rows) => {
  selectedLeftRows.value = rows;
};

/**
 * 预览权设置
 */
const handlePreviewSettings = () => {
  ElMessage.info("预览权设置功能开发中...");
};

/**
 * 执行初审
 */
const handleConfirm = () => {
  if (selectedLeftRows.value.length === 0) {
    ElMessage.warning("请先勾选要初审的申请单");
    return;
  }

  // 打开初审确认弹框
  dialogConfirmRef.value?.open(selectedLeftRows.value);
};

/**
 * 初审确认成功回调
 */
const handleConfirmSuccess = async (params) => {
  try {
    // TODO: 调用批量初审接口
    // await batchFirstReview(params);

    console.log("批量初审参数:", params);

    // 模拟接口调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success("批量初审成功");
    
    // 关闭确认弹框
    dialogConfirmRef.value?.close();
    
    // 关闭主弹框并刷新
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("批量初审失败:", error);
    ElMessage.error(error?.message || "批量初审失败");
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  resetForm();
  selectedSamples.value = [];
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
