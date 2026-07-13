<!--
 * @Description: 批量初审/批量审核
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="1300px" :close-on-click-modal="false" @close="handleClose">
    <!-- 搜索条件区域 -->
    <div class="search-area p-[12px] bg-[#f5f7fa] mb-[6px]">
      <div class="flex items-center gap-[12px]">
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">检验日期</span>
          <el-date-picker v-model="searchForm.inspectionDate" type="date" placeholder="请选择" format="YYYY-MM-DD" value-format="YYYY-MM-DD" class="!w-[160px]" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">就诊类型</span>
          <el-select v-model="searchForm.visitType" placeholder="请选择" clearable class="w-[120px]">
            <el-option v-for="(item, index) in dicts.visitType" :label="item.name" :value="item.value" />
          </el-select>
        </div>
        <el-input v-model="searchForm.sampleNos" placeholder="输入样本号范围如1;3;或1-10" clearable class="w-[300px]" @keyup.enter="handleSearch" />

        <el-checkbox class="mr-[4px]" v-model="searchForm.isIntelligentSuccess" true-value="1" false-value="0">智能审核成功</el-checkbox>
        <el-checkbox v-if="props.groupType != '2'" class="mr-[4px]" v-model="searchForm.isNoPositive" true-value="1" false-value="0">无阳</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.isNoAbnormal" true-value="1" false-value="0">无异常</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.isWarning" true-value="1" false-value="0">无警告</el-checkbox>
        <el-checkbox class="mr-[4px]" v-model="searchForm.isCrisis" true-value="1" false-value="0">无危急</el-checkbox>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset" class="!ml-0">重置</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex gap-3" style="height: 800px">
      <!-- 左侧：申请单表格 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <div class="flex-1 overflow-hidden">
          <ShowTable ref="leftTableRef" :columns="leftColumns" :data="leftTableData" :pagination-is-show="false" :index-type="false" :is-show-selection="true" :highlight-current-row="true" @handleCurrentChange="handleLeftRowClick" @handleSelectionChange="handleLeftSelectionChange" />
        </div>
      </div>

      <!-- 右侧：项目表格 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- 空状态：未选中左侧行 -->
        <div v-if="!currentLeftRow" class="flex-1 flex items-center justify-center">
          <el-empty description="请选中左侧数据" />
        </div>

        <!-- 常规：固定表格 -->
        <div v-else-if="groupType == 1" class="flex-1 overflow-hidden">
          <ShowTable ref="rightTableRef" :columns="rightColumns" :data="rightTableData" :pagination-is-show="false" :index-type="true" :highlight-current-row="false">
            <!-- 检测项目 -->
            <template #itemName="{ row }">
              <div :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }" class="flex items-center">
                {{ row.itemName }}
                <!-- 是否已发送危急值状态 -->
                <img src="@/assets/image/ybcl_view/icons/发送成功.svg" alt="" class="w-[20px] h-[20px] ml-[4px]" v-if="row.isCriticalSent === 1" />
                <img v-if="row.alertLevel === 1 || row.alertLevel === 2" :src="jgIcon" class="w-4 h-4" alt="" />
                <img v-else-if="row.alertLevel === 3 || row.alertLevel === 4" :src="wjIcon" class="w-4 h-4" alt="" />
                <img v-else-if="row.alertLevel === 5 || row.alertLevel === 6" :src="yzjgIcon" class="w-4 h-4" alt="" />
                <span v-if="row.isDilution === 1" :style="{ color: '#C5A12C' }" class="ml-[2px]">[稀]</span>
              </div>
            </template>

            <!-- 结果 -->
            <template #result="{ row }">
              <div :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : '' }">
                {{ row.result }}
              </div>
            </template>
            <!-- 结果状态列自定义 -->
            <template #status="{ row }">
              <div :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : '' }">{{ [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? row.status : "" }}</div>
            </template>
          </ShowTable>
        </div>

        <!-- 微生物：动态表格 -->
        <div v-else-if="groupType == 2" class="flex-1 overflow-auto">
          <div class="h-full flex flex-col gap-4">
            <!-- 涂片结果表格 (smear) -->
            <div v-if="showSmear" class="flex-1 min-h-0 flex flex-col">
              <!-- <div class="text-sm font-semibold mb-2">涂片结果</div> -->
              <div class="flex-1 min-h-0 overflow-auto">
                <ShowTable :columns="smearColumns" :data="smearData" :pagination-is-show="false" />
              </div>
            </div>

            <!-- 培养结果表格 (microbe) -->
            <div v-if="showMicrobe" class="flex-1 min-h-0 flex flex-col">
              <!-- <div class="text-sm font-semibold mb-2">培养结果</div> -->
              <div class="flex-1 min-h-0 overflow-auto">
                <ShowTable ref="microbeTableRef" :columns="microbeColumns" :data="microbeData" :pagination-is-show="false" :highlight-current-row="true" @handleCurrentChange="onMicrobeRowClick" />
              </div>
            </div>

            <!-- 药敏结果表格 (sensitivity) -->
            <div v-if="showSensitivity" class="flex-1 min-h-0 flex flex-col">
              <!-- <div class="text-sm font-semibold mb-2">抗生素名称</div> -->
              <div class="flex-1 min-h-0 overflow-auto">
                <ShowTable :columns="sensitivityColumns" :data="sensitivityData" :pagination-is-show="false" />
              </div>
            </div>

            <!-- 常规项目结果表格 (general) -->
            <div v-if="showGeneral" class="flex-1 min-h-0 flex flex-col">
              <div class="flex-1 min-h-0 overflow-auto">
                <ShowTable :columns="generalColumns" :data="generalData" :pagination-is-show="false">
                  <template #itemShortName="{ row }">
                    <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.itemShortName }}</span>
                  </template>
                  <template #itemName="{ row }">
                    <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.itemName }}</span>
                  </template>
                  <template #resultValue="{ row }">
                    <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.resultValue }}</span>
                  </template>
                  <template #resultStatus="{ row }">
                    <span :style="{ color: [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? '#D54941' : '' }">{{ row.resultStatus }}</span>
                  </template>
                </ShowTable>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>

    <!-- 审核确认子弹框 -->
    <DialogConfirm ref="dialogConfirmRef" :groupId="props.groupId" @confirm="handleConfirmSuccess" />

    <!-- 专家审核规则弹框（临检/通用） -->
    <DialogZjshLjz ref="zjshLjzDialogRef" />

    <!-- 专家审核规则弹框（微生物） -->
    <DialogZjshWsw ref="zjshWswDialogRef" />

    <!-- 危急值处理弹框 -->
    <Dialog_ybjg_wjzcl ref="wjzclDialogRef" />

    <!-- TemplatePrint 组件 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogConfirm from "./Dialog_plcl_plcs_confirm.vue";
import DialogZjshLjz from "./Dialog_zjsh_ljz.vue";
import DialogZjshWsw from "./Dialog_zjsh_wsw.vue";
import Dialog_ybjg_wjzcl from "../RightComp/components/ljz/Dialog_ybjg_wjzcl.vue";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import { getLabReportSimpleList, reportPassInHIS } from "@/api/server/print";
import { getFirstUploadReportUrl } from "@/components/templatePrint/composables/reportUploadResult.js";
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import {
  ybjy_left_batchFirstCheckQuery, //批量初审查询
  ybjy_left_batchFirstCheck, //批量初审
  ybjy_left_batchMicroCheckQuery,
  ybjy_left_auditProfessorRule, //审核专家审核规则
  ybjy_left_auditProfessorRule_wsw, //审核专家审核规则_微生物
  ybjy_left_checkWjzStatus //校验是否有危急值
} from "@/api/server/ybjy/ybjy_left_yb.js";
import {
  ybjy_ty_xgyz_reportDetail, //微生物报告详情
  ybjy_ty_xgyz_reportDetail_ym //微生物药敏详情
} from "@/api/server/ybjy/ybjy_right_ljz.js";
import dayjs from "dayjs";
import { useDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "visitType" //就诊类型
]);

// 初始化 TemplatePrint hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();
const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupType: {
    type: [String, Number],
    default: ""
  },
  groupId: {
    type: [String, Number],
    default: ""
  },
  makeSureOrAuditObj: {
    type: Object,
    default: () => ({})
  }
});

// 审核类型：1=初审，2=复审（从 open 方法传入）
const checkType = ref(1);

// 弹框标题
const dialogTitle = computed(() => {
  return checkType.value == 1 ? "批量初审" : "批量审核";
});

// 微生物：根据 resultListType 控制显示哪些表格
const showSmear = computed(() => {
  if (props.groupType != "2") return false;
  const type = currentLeftRow.value?.resultListType;
  return type === "1" || type === "3";
});

const showMicrobe = computed(() => {
  if (props.groupType != "2") return false;
  const type = currentLeftRow.value?.resultListType;
  return type === "1" || type === "4" || type === "5";
});

const showSensitivity = computed(() => {
  if (props.groupType != "2") return false;
  const type = currentLeftRow.value?.resultListType;
  return type === "1" || type === "5";
});

const showGeneral = computed(() => {
  if (props.groupType != "2") return false;
  const type = currentLeftRow.value?.resultListType;
  return type === "6";
});
const visible = ref(false);
const loading = ref(false);
const leftTableRef = ref();
const rightTableRef = ref();
const microbeTableRef = ref(); // 微生物培养结果表格引用
const dialogConfirmRef = ref();
const zjshLjzDialogRef = ref(); // 专家审核规则弹框（临检/通用）
const zjshWswDialogRef = ref(); // 专家审核规则弹框（微生物）
const wjzclDialogRef = ref(); // 危急值处理弹框

// 选中的样本数据
const selectedSamples = ref([]);
// 左侧表格选中的行
const selectedLeftRows = ref([]);

// 搜索表单
const searchForm = reactive({
  inspectionDate: new Date().toISOString().split("T")[0],
  visitType: "",
  sampleNos: "",
  isIntelligentSuccess: "0",
  isNoPositive: "0",
  isNoAbnormal: "0",
  isWarning: "0",
  isCrisis: "0"
});

// 左侧表格数据
const leftTableData = ref([]);

// 右侧表格数据
const rightTableData = ref([]);

// 微生物相关数据（仅当 groupType == 2 时使用）
const smearData = ref([]); // 涂片结果
const microbeData = ref([]); // 培养结果
const sensitivityData = ref([]); // 药敏结果
const generalData = ref([]); // 常规项目结果
const currentLeftRow = ref(null); // 当前选中的左侧行（用于判断 resultListType）

// 左侧表格列配置
const leftColumns = computed(() => [
  { prop: "checkDate", label: "检验日期", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleNo", label: "样本号", minWidth: 100, showOverflowTooltip: true },
  { prop: "barCode", label: "条码号", minWidth: 120, showOverflowTooltip: true },
  {
    prop: "status",
    label: "状态",
    minWidth: 80,
    showOverflowTooltip: true,
    format: (row) => {
      const statusMap = { 1: "检验中", 2: "检验确认", 3: "初审", 4: "审核" };
      return statusMap[row.status] || "";
    }
  },
  { prop: "smartReason", label: "智能审核不通过原因", minWidth: 150, showOverflowTooltip: true }
]);

// 右侧表格列配置
const rightColumns = computed(() => {
  if (props.groupType == 1) {
    // 常规：固定列
    return [
      { prop: "groupltemName", label: "组合项目", minWidth: 120, showOverflowTooltip: true },
      { prop: "itemName", label: "检验项目", minWidth: 120, showOverflowTooltip: true },
      { prop: "result", label: "报告值", minWidth: 100, showOverflowTooltip: true },
      { prop: "status", label: "结果状态", minWidth: 80, showOverflowTooltip: true }
    ];
  } else {
    // 微生物：不需要固定列，使用动态表格
    return [];
  }
});

// 微生物：涂片结果表格列配置
const smearColumns = [
  { prop: "stainingMethod", label: "染色方法", minWidth: 100 },
  { prop: "stainingJudgment", label: "涂片结果", minWidth: 100 },
  { prop: "smearResult", label: "真菌涂片", minWidth: 100 },
  { prop: "tbFungalSmear", label: "结核杆菌涂片", minWidth: 120 }
];

// 微生物：培养结果表格列配置
const microbeColumns = [{ prop: "result", label: "培养结果", minWidth: 150 }];

// 微生物：药敏结果表格列配置
const sensitivityColumns = [
  { prop: "antibioticName", label: "抗生素名称", minWidth: 150 },
  { prop: "experimentalTypeName", label: "实验类型", minWidth: 100 },
  { prop: "reportValue", label: "报告值", minWidth: 100 },
  { prop: "sensitivityStatus", label: "药敏状态", minWidth: 100 },
  { prop: "referenceRange", label: "参考范围", minWidth: 100 }
];

// 微生物：常规项目结果表格列配置
const generalColumns = [
  { prop: "itemShortName", label: "缩写", width: 80 },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "resultValue", label: "结果", minWidth: 100 },
  { prop: "resultStatus", label: "结果状态", minWidth: 100 },
  { prop: "referenceRange", label: "参考范围", minWidth: 100 },
  { prop: "resultUnit", label: "单位", minWidth: 100 }
];

/**
 * 打开弹窗
 * @param {Object|Array} data - 选中的样本数据，可以是数组或包含 samples 和 checkType 的对象
 */
const open = async (data, objPorps) => {
  visible.value = true;
  selectedSamples.value = data;
  checkType.value = objPorps.checkType;

  resetForm();

  console.log(`${dialogTitle.value} - 选中的样本:`, selectedSamples.value);

  // 加载申请单列表
  await loadApplicationList();
};

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(searchForm, {
    inspectionDate: dayjs().format("YYYY-MM-DD"),
    visitType: "",
    sampleNos: "",
    isIntelligentSuccess: "0",
    isNoPositive: "0",
    isNoAbnormal: "0",
    isWarning: "0",
    isCrisis: "0"
  });
  leftTableData.value = [];
  rightTableData.value = [];
  selectedLeftRows.value = [];
  currentLeftRow.value = null;
  // 清空微生物数据
  smearData.value = [];
  microbeData.value = [];
  sensitivityData.value = [];
  generalData.value = [];
};

/**
 * 加载申请单列表
 */
const loadApplicationList = async () => {
  try {
    loading.value = true;

    const requestData = {
      ...searchForm,
      groupId: props.groupId,
      checkType: checkType.value //integer 1、初审 2、复审
    };

    let res;
    // 根据 groupType 调用不同接口
    if (props.groupType == 2) {
      requestData.isNoPositive = ''
      // 微生物批量审核查询
      res = await ybjy_left_batchMicroCheckQuery(requestData);
    } else {
      // 常规批量初审查询
      res = await ybjy_left_batchFirstCheckQuery(requestData);
    }

    if (res?.code === 0 || res?.code === 200) {
      leftTableData.value = res.data || [];

      // 默认选中第一行并加载项目（通过 setCurrentRow 触发 current-change 事件自动加载）
      if (leftTableData.value.length > 0) {
        await nextTick();
        setTimeout(() => {
          // 高亮左侧表格第一行（会触发 handleLeftRowClick）
          if (leftTableRef.value?.elTableRef) {
            leftTableRef.value.elTableRef.setCurrentRow(leftTableData.value[0]);
          }
        }, 100);
      } else {
        rightTableData.value = [];
        smearData.value = [];
        microbeData.value = [];
        sensitivityData.value = [];
        generalData.value = [];
        currentLeftRow.value = null;
      }
    } else {
      leftTableData.value = [];
      rightTableData.value = [];
    }
  } catch (error) {
    leftTableData.value = [];
    rightTableData.value = [];
  } finally {
    loading.value = false;
  }
};

/**
 * 加载项目列表
 */
const loadItemList = async (row) => {
  if (!row) {
    rightTableData.value = [];
    smearData.value = [];
    microbeData.value = [];
    sensitivityData.value = [];
    generalData.value = [];
    currentLeftRow.value = null;
    return;
  }

  currentLeftRow.value = row;

  // 常规：直接从行数据的 itemList 中获取
  if (props.groupType == "1") {
    rightTableData.value = row.itemList?.map((item) => ({ ...item, alertLevel: Number(item.alertLevel) })) || [];
    // 如果有数据，自动高亮第一行
    if (rightTableData.value.length > 0) {
      await nextTick();
      setTimeout(() => {
        if (rightTableRef.value?.elTableRef) {
          rightTableRef.value.elTableRef.setCurrentRow(rightTableData.value[0]);
        }
      }, 100);
    }
  }
  // 微生物：调用接口获取动态数据
  else if (props.groupType == "2") {
    await loadMicrobeDetail(row);
  }
};

/**
 * 加载微生物详情数据
 */
const loadMicrobeDetail = async (row) => {
  try {
    const res = await ybjy_ty_xgyz_reportDetail({
      sampleId: row.id,
      resultListType: row.resultListType
    });

    if (res?.code === 0 || res?.code === 200) {
      const data = res.data || {};

      // 根据 resultListType 分配数据
      smearData.value = data.smear || [];
      microbeData.value = data.microbe || [];
      generalData.value = data.general || [];

      // 等待 DOM 更新
      await nextTick();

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
      smearData.value = [];
      microbeData.value = [];
      sensitivityData.value = [];
      generalData.value = [];
    }
  } catch (error) {
    console.error("加载微生物详情失败:", error);
    smearData.value = [];
    microbeData.value = [];
    sensitivityData.value = [];
    generalData.value = [];
  }
};

/**
 * 加载药敏结果数据
 */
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

/**
 * 微生物：培养结果行点击事件
 */
const onMicrobeRowClick = async (row) => {
  if (!row || !row.id) return;
  await loadSensitivityData(row.id);
};

/**
 * 查询
 */
const handleSearch = () => {
  loadApplicationList();
};

/**
 * 重置查询条件
 */
const handleReset = () => {
  Object.assign(searchForm, {
    inspectionDate: dayjs().format("YYYY-MM-DD"),
    visitType: "",
    sampleNos: "",
    isIntelligentSuccess: "0",
    isNoPositive: "0",
    isNoAbnormal: "0",
    isWarning: "0",
    isCrisis: "0"
  });
  // 重置后重新查询
  loadApplicationList();
};

/**
 * 左侧表格行点击
 */
const handleLeftRowClick = (row) => {
  if (!row) return;
  console.log("row", row);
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
 * 批量检查专家审核规则
 * @returns {Promise<boolean>} - true: 继续执行，false: 用户取消
 */
const checkBatchProfessorRule = async () => {
  try {
    const groupType = props.groupType;
    const sampleIds = selectedLeftRows.value.map((row) => row.id);

    if (sampleIds.length === 0) {
      return true;
    }

    if (groupType === "1" || groupType === 1) {
      // 临检/通用：调用 ybjy_left_auditProfessorRule
      const res = await ybjy_left_auditProfessorRule(sampleIds);

      if (res?.code === 0 || res?.code === 200) {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          // 检查是第0个中 status 是否为 1
          const hasTriggeredRules = res.data[0].status === 1;
          if (hasTriggeredRules) {
            // 检查是否有 status = 1 的项
            const userConfirmed = await zjshLjzDialogRef.value.open(res.data[0].ruleResults);
            return userConfirmed; // 返回用户是否点击了审核
          }
        }
        // status = 0 或没有数据：继续执行
        return true;
      }
    } else if (groupType === "2" || groupType === 2) {
      // 微生物：调用 ybjy_left_auditProfessorRule_wsw
      const res = await ybjy_left_auditProfessorRule_wsw({ ids: sampleIds, groupId: props.groupId });

      if (res?.code === 0 || res?.code === 200) {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          // data 长度 > 0：打开微生物弹框
          const userConfirmed = await zjshWswDialogRef.value.open(res.data);
          return userConfirmed; // 返回用户是否点击了审核
        }
        // data 长度 = 0：继续执行
        return true;
      } else {
        // 接口返回非 200，中断执行
        console.error("批量专家审核规则接口返回失败：", res);
        return false;
      }
    }

    // 默认继续执行
    return true;
  } catch (error) {
    console.error("批量专家审核规则检查失败：", error);
    // 接口异常时中断执行
    return false;
  }
};

const isSuccessResponse = (response) => {
  const code = Number(response?.code);
  return code === 0 || code === 200;
};

const getRowsFromSampleSearchResult = (data) => {
  if (Array.isArray(data?.records)) {
    return data.records;
  }

  if (Array.isArray(data)) {
    return data;
  }

  return data ? [data] : [];
};

const hasPrintTemplate = (sample) => {
  const template = sample?.printTemplate;
  return template !== undefined && template !== null && String(template).trim() !== "";
};

const canPushBatchAuditReport = (sample) => {
  return String(sample?.canGenerateReport) === "1" && String(sample?.status) === "4" && hasPrintTemplate(sample);
};

const getReportId = (sample) => {
  const id = sample?.id;
  return id === undefined || id === null || id === "" ? "" : String(id);
};

const uniqueReportIds = (ids) => [...new Set(ids.map((id) => String(id)).filter((id) => id !== ""))];

const getLatestBatchAuditRows = async (samples) => {
  const reportIds = [...new Set(samples.map((sample) => Number(sample?.id)).filter((id) => Number.isFinite(id)))];
  if (reportIds.length === 0) {
    return [];
  }

  try {
    const res = await getLabReportSimpleList(reportIds);

    if (!isSuccessResponse(res)) {
      return [];
    }

    return getRowsFromSampleSearchResult(res.data);
  } catch (error) {
    console.error("批量审核后查询报告简要信息失败:", error);
    return [];
  }
};

const mergeLatestBatchAuditSamples = (samples, latestRows) => {
  const latestRowMap = new Map(latestRows.map((row) => [`${row?.id}`, row]));

  return samples.map((sample) => {
    const id = getReportId(sample);
    if (!latestRowMap.has(id)) {
      return sample;
    }

    const latestRow = latestRowMap.get(id);
    return {
      ...sample,
      ...latestRow,
      canGenerateReport: latestRow?.canGenerateReport ?? sample?.canGenerateReport
    };
  });
};

const groupSamplesByTemplate = (samples) => {
  return samples.reduce((groups, sample) => {
    const template = String(sample?.printTemplate || "");
    if (!groups.has(template)) {
      groups.set(template, []);
    }
    groups.get(template).push(sample);
    return groups;
  }, new Map());
};

const uploadBatchAuditReports = async (samples) => {
  const uploadedIds = [];
  let failCount = 0;
  const templateGroups = groupSamplesByTemplate(samples);

  for (const rows of templateGroups.values()) {
    try {
      const uploadRes = await openTemplatePrint({
        rowData: rows,
        silent: true,
        silentAction: "upload",
        uploadPushHis: false,
        showLoading: false,
        idField: "id"
      });

      if (!isSuccessResponse(uploadRes)) {
        throw new Error(uploadRes?.message || "报告生成或上传失败");
      }

      for (const row of rows) {
        const id = getReportId(row);
        const reportUrl = getFirstUploadReportUrl(uploadRes, id);
        if (reportUrl) {
          uploadedIds.push(id);
        } else {
          failCount += 1;
          console.error("批量审核后报告生成失败，未获取到 PDF 地址:", row);
        }
      }
    } catch (error) {
      console.error("批量审核后报告生成或上传失败:", error);
      failCount += rows.length;
    }
  }

  return {
    uploadedIds: uniqueReportIds(uploadedIds),
    failCount
  };
};

const pushReportIdsToHis = async (ids) => {
  const reportIds = uniqueReportIds(ids);
  if (reportIds.length === 0) {
    return {
      successCount: 0,
      failCount: 0
    };
  }

  try {
    const pushRes = await reportPassInHIS(reportIds);
    if (!isSuccessResponse(pushRes)) {
      throw new Error(pushRes?.message || "报告回传HIS失败");
    }

    return {
      successCount: reportIds.length,
      failCount: 0
    };
  } catch (error) {
    console.error("批量审核后报告回传HIS失败:", error);
    return {
      successCount: 0,
      failCount: reportIds.length
    };
  }
};

const pushBatchAuditReports = async (samples) => {
  const latestRows = await getLatestBatchAuditRows(samples);
  const latestSamples = mergeLatestBatchAuditSamples(samples, latestRows);
  const pushableSamples = latestSamples.filter(canPushBatchAuditReport);
  const existingReportIds = pushableSamples.filter((sample) => sample.reportUrl).map(getReportId);
  const uploadSamples = pushableSamples.filter((sample) => !sample.reportUrl);
  const uploadSummary = await uploadBatchAuditReports(uploadSamples);
  const hisSummary = await pushReportIdsToHis([...existingReportIds, ...uploadSummary.uploadedIds]);

  return {
    successCount: hisSummary.successCount,
    failCount: uploadSummary.failCount + hisSummary.failCount
  };
};

/**
 * 执行审核
 */
const handleConfirm = async () => {
  if (selectedLeftRows.value.length === 0) {
    ElMessage.warning(`请先勾选要${dialogTitle.value}的申请单`);
    return;
  }

  // 步骤1：危急值校验（根据系统参数判断是否需要校验）
  try {
    // 获取系统参数：判断在哪个环节校验危急值
    const groupType = props.groupType;
    let paramCode = groupType === "1" || groupType === 1 ? "cgjy_012" : "wswjy_012";
    const paramValue = props.makeSureOrAuditObj?.[paramCode]?.paramValue;

    // paramValue = "1" 在审核前校验（初审/复审）
    // 批量初审和批量审核都属于审核环节
    const shouldCheck = paramValue === "1";

    if (shouldCheck) {
      const targetRows = selectedLeftRows.value.filter(row => {
        const isNewly = row.newlyData === 1;
        const isUncollected = row.status == 0 || row.status === null || row.status === undefined;
        return !isNewly && !isUncollected;
      });

      if (targetRows.length > 0) {
        const sampleIds = targetRows.map((row) => row.id);
        const res = await ybjy_left_checkWjzStatus({ ids: sampleIds, groupId: props.groupId });

        if (res?.data === true) {
          // 有危急值，打开危急值处理弹框
          wjzclDialogRef.value?.open(props.groupId, props.groupType, targetRows);
          return; // 阻止后续操作
        }
      }
    }
  } catch (error) {
    console.error("危急值校验失败:", error);
  }

  // 步骤2：检查专家审核规则
  const canProceed = await checkBatchProfessorRule();
  if (!canProceed) {
    return; // 用户取消
  }

  // 步骤3：打开审核确认弹框
  dialogConfirmRef.value?.open(selectedLeftRows.value, checkType.value);
};

/**
 * 审核确认成功回调
 */
const handleConfirmSuccess = async (params) => {
  try {
    const requestData = {
      ids: params.ids,
      username: params.username,
      password: params.password,
      checkType: checkType.value,
      groupId: props.groupId
    };

    const res = await ybjy_left_batchFirstCheck(requestData);

    if (res?.code === 0 || res?.code === 200) {
      const reportSummary = await pushBatchAuditReports(selectedLeftRows.value);

      ElMessage.success(`${dialogTitle.value}成功，已回传 ${reportSummary.successCount} 条报告，失败 ${reportSummary.failCount} 条`);

      // 关闭确认弹框
      dialogConfirmRef.value?.close();

      // 关闭主弹框并刷新
      visible.value = false;
      emits("refresh");
    } else {
      ElMessage.error(res?.message || `批量${dialogTitle.value}失败`);
    }
  } catch (error) {
    console.error(`批量${dialogTitle.value}失败:`, error);
    ElMessage.error(error?.message || `批量${dialogTitle.value}失败`);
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
