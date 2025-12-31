<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:13
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-30 11:30:19
 * @FilePath: \lis_web\src\views\zk\components\Skcl\index.vue
 * @Description: 失控处理页面
-->
<template>
  <div class="h-full flex overflow-hidden">
    <!-- 左侧：树形结构 -->
    <div class="flex flex-col overflow-hidden w-[180px] left_border">
      <div class="text-[14px] text-[#1A1A1A] font-semibold p-3">专业-仪器</div>
      <LeftTree @check="handleTreeCheck" />
    </div>

    <!-- 右侧：内容区域 -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- 顶部查询区域 -->
      <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
        <div class="flex items-center gap-2">
          <span class="text-[14px] text-[#646464]">日期</span>
          <div class="flex items-center gap-2">
            <el-date-picker v-model="queryForm.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" @change="handleSearch" style="width: 240px" />
            <!-- 快捷选项 选了月份 上面的日期范围就显示该月一号到该月最后一天 -->
            <el-date-picker v-model="queryForm.month" type="month" format="YYYY/MM" value-format="YYYY-MM" style="width: 240px" placeholder="请选择月份" @change="handleMonthChange" />
          </div>
          <span class="text-[14px] text-[#646464]">审核状态</span>
          <el-select v-model="queryForm.auditStatus" placeholder="请选择审核状态" style="width: 240px" @change="handleSearch">
            <el-option v-for="item in auditStatusOptions" :key="item.value" :label="item.label" :value="item.value" :empty-values="[null,undefined]" :value-on-clear="null"/>
          </el-select>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button @click="handlePrint">打印</el-button>
        </div>
      </div>

      <!-- 主体内容 -->
      <div class="content flex flex-1 flex-col overflow-hidden p-3 gap-3">
        <!-- 上部：表格 -->
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="h-full" :columns="columns" :pagination-is-show="true" :get-list-api="getTableListApi" :highlight-current-row="true" @handleCurrentChange="handleRowClick">
            <template #outOfControlStatus="{ row }">
              <el-tag :type="row.outOfControlStatus === '失控' ? 'danger' : row.outOfControlStatus === '警告' ? 'warning' : 'success'" size="small">
                {{ row.outOfControlStatus }}
              </el-tag>
            </template>
          </ShowTable>
        </div>

        <!-- 下部：表单详情 -->
        <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded p-0 overflow-hidden">
          <div class="flex items-center gap-2 mb-3">
            <el-button type="primary" @click="handleSaveDetail">失控登记</el-button>
            <el-button type="primary" @click="handleReadonlyControl">无需处理</el-button>
            <el-button @click="handleClearStatus">取消状态设置</el-button>
            <el-button @click="handleInvalidQC">废止此质控</el-button>
          </div>
          <CustomForm ref="formRef" :form-config="formConfig" :form-data="formData" :form-rules="formRules" label-position="top">
            <template #reasonIds>
              <div class="flex items-center gap-2">
                <el-input v-model="reasonDisplay" placeholder="请选择失控原因" readonly />
                <el-button @click="openReasonDialog('skyy')">选择</el-button>
              </div>
            </template>
            <template #correctionIds>
              <div class="flex items-center gap-2">
                <el-input v-model="correctionDisplay" placeholder="请选择纠正措施" readonly />
                <el-button @click="openReasonDialog('jzcs')">选择</el-button>
              </div>
            </template>
            <template #preventionIds>
              <div class="flex items-center gap-2">
                <el-input v-model="preventionDisplay" placeholder="请选择预防措施" readonly />
                <el-button @click="openReasonDialog('yfcs')">选择</el-button>
              </div>
            </template>
            <template #clinicalImpactIds>
              <div class="flex items-center gap-2">
                <el-input v-model="clinicalImpactDisplay" placeholder="请选择临床影响" readonly />
                <el-button @click="openReasonDialog('lcyx')">选择</el-button>
              </div>
            </template>
            <template #remarkIds>
              <div class="flex items-center gap-2">
                <el-input v-model="remarkDisplay" placeholder="请选择失控备注" readonly />
                <el-button @click="openReasonDialog('skbz')">选择</el-button>
              </div>
            </template>
            <template #clinical>
              <!-- 单选 -->
              <el-radio-group v-model="formData.clinical">
                <el-radio value="1">
                  <template #default>
                    <span>失控处理后值</span>
                    <el-input v-model="formData.clinicalValue" placeholder="请输入" class="w-[100px] ml-[6px]" />
                  </template>
                </el-radio>
                <el-radio value="2">采用现有值</el-radio>
              </el-radio-group>
            </template>
          </CustomForm>
        </div>
      </div>
    </div>

    <!-- 通用弹框 -->
    <Dialog_reason ref="dialogReasonRef" @confirm="handleReasonConfirm" />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import LeftTree from "./components/LeftTree.vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import Dialog_reason from "./components/Dialog_reason.vue";

// 查询表单
const queryForm = reactive({
  interval: "date",
  dateRange: [dayjs().subtract(14, "day").format("YYYY/MM/DD"), dayjs().format("YYYY/MM/DD")],
  auditStatus: "",//审核状态
  selectedInstruments: [] // 左侧树选中的仪器
});
const auditStatusOptions =ref( [
  { value: "", label: "全部" },
  { value: "0", label: "未审核" },
  { value: "1", label: "已审核" }
]);
const tableRef = ref();
const formRef = ref();
const dialogReasonRef = ref();
const currentDialogType = ref("");

// 当前选中的行
const currentRow = ref(null);

// 失控原因、纠正措施等显示文本
const reasonDisplay = computed(() => formData.reasonIds?.map((item) => item.name).join("、") || "");
const correctionDisplay = computed(() => formData.correctionIds?.map((item) => item.name).join("、") || "");
const preventionDisplay = computed(() => formData.preventionIds?.map((item) => item.name).join("、") || "");
const clinicalImpactDisplay = computed(() => formData.clinicalImpactIds?.map((item) => item.name).join("、") || "");
const remarkDisplay = computed(() => formData.remarkIds?.map((item) => item.name).join("、") || "");

// 表格列配置
const columns = [
  { prop: "instrumentName", label: "仪器", minWidth: 120 },
  { prop: "qcMaterialCode", label: "质控物编号", minWidth: 120 },
  { prop: "itemName", label: "项目", minWidth: 100 },
  { prop: "reportDate", label: "接收日期", minWidth: 110 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "reportValue", label: "报告值", minWidth: 100 },
  { prop: "qcValue", label: "质控值", minWidth: 100 },
  { prop: "originalValue", label: "原始值", minWidth: 100 },
  { prop: "outOfControlStatus", label: "失控状态", minWidth: 100 },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  { prop: "auditStatus", label: "审核状态", minWidth: 100 },
  { prop: "reasonNames", label: "失控原因", minWidth: 140, showOverflowTooltip: true },
  { prop: "correctionNames", label: "纠正措施", minWidth: 140, showOverflowTooltip: true },
  { prop: "preventionNames", label: "预防措施", minWidth: 140, showOverflowTooltip: true },
  { prop: "clinicalImpactNames", label: "临床影响", minWidth: 140, showOverflowTooltip: true },
  { prop: "remarkNames", label: "失控备注", minWidth: 140, showOverflowTooltip: true },
  { prop: "handler", label: "处理人", minWidth: 100, showOverflowTooltip: true },
  { prop: "handlerTime", label: "处理时间", minWidth: 100, showOverflowTooltip: true },
  { prop: "auditHandler", label: "审核人", minWidth: 100, showOverflowTooltip: true },
  { prop: "auditTime", label: "审核时间", minWidth: 100, showOverflowTooltip: true },
];

// 表单配置
const formConfig = [
  {
    type: "input",
    label: "质控物-浓度",
    prop: "qcMaterial",
    span: 6,
    attrs: { placeholder: "质控物-浓度", disabled: true }
  },
  {
    type: "input",
    label: "质控物批号",
    prop: "qcMaterialCode",
    span: 6,
    attrs: { placeholder: "质控物批号", disabled: true }
  },
  {
    type: "input",
    label: "仪器",
    prop: "instrumentName",
    span: 6,
    attrs: { placeholder: "仪器", disabled: true }
  },
  {
    type: "input",
    label: "项目",
    prop: "itemName",
    span: 6,
    attrs: { placeholder: "项目", disabled: true }
  },

  {
    type: "date",
    label: "接受日期",
    prop: "acceptDate",
    span: 6,
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "接受日期", disabled: true }
  },
  {
    type: "input",
    label: "失控状态",
    prop: "outOfControlStatus",
    span: 6,
    attrs: { placeholder: "失控状态", disabled: true }
  },
  {
    type: "input",
    label: "失控规则",
    prop: "outOfControlRule",
    span: 6,
    attrs: { placeholder: "失控规则", disabled: true }
  },
  {
    type: "input",
    label: "处理人",
    prop: "handler",
    span: 6,
    attrs: { placeholder: "请输入处理人",disabled: true }
  },
  {
    type: "date",
    label: "处理时间",
    prop: "handlerTime",
    span: 6,
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择处理时间",disabled: true }
  },
  {
    type: "input",
    label: "审核人",
    prop: "auditor",
    span: 6,
    attrs: { placeholder: "请输入审核人",disabled: true }
  },
  {
    type: "date",
    label: "审核时间",
    prop: "auditTime",
    span: 6,
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择审核时间",disabled: true }
  },
  {
    type: "slot",
    label: "失控原因",
    prop: "reasonIds",
    span: 6
  },
  {
    type: "slot",
    label: "纠正措施",
    prop: "correctionIds",
    span: 6
  },
  {
    type: "slot",
    label: "预防措施",
    prop: "preventionIds",
    span: 6
  },
  {
    type: "slot",
    label: "临床影响",
    prop: "clinicalImpactIds",
    span: 6
  },
  {
    type: "slot",
    label: "失控备注",
    prop: "remarkIds",
    span: 6
  },
  {
    type: "slot",
    label: "",
    prop: "clinical",
    span: 12
  },
  {
    type: "input",
    label: "审核意见",
    prop: "auditOpinion",
    span: 24,
    attrs: { type: "textarea", rows: 3, placeholder: "请输入临床上报内容" }
  }
];

// 表单数据
const formData = reactive({
  qcMaterial: "",
  qcMaterialCode: "",
  instrumentName: "",
  itemName: "",
  acceptDate: "", // 接受日期
  outOfControlStatus: "", // 失控状态
  outOfControlRule: "", // 失控规则
  handler: "",
  handlerTime: "", // 处理时间
  auditor: "", // 审核人
  auditTime: "", // 审核时间
  reasonIds: [],
  correctionIds: [],
  preventionIds: [],
  clinicalImpactIds: [],
  remarkIds: [],
  auditOpinion: "", // 审核意见
  clinical: "1", // 临床选项：1-失控处理后值，2-采用现有值
  clinicalValue: "" // 失控处理后值
});

// 表单验证规则
const formRules = {};

/**
 * 处理树节点勾选
 */
const handleTreeCheck = (checkedNodes) => {
  queryForm.selectedInstruments = checkedNodes;
  console.log("选中仪器:", checkedNodes);
  // 刷新表格
  tableRef.value?.getList();
};

/**
 * 查询
 */
const handleSearch = () => {
  tableRef.value?.getList();
};

/**
 * 重置
 */
const handleReset = () => {
  queryForm.interval = "date";
  queryForm.dateRange = [dayjs().subtract(14, "day").format("YYYY/MM/DD"), dayjs().format("YYYY/MM/DD")];
  tableRef.value?.getList();
};

/**
 * 打印
 */
const handlePrint = () => {
  ElMessage.info("打印功能开发中");
};

/**
 * 获取表格数据（Mock）
 */
const getTableListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时删除此区域 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          sequence: 1,
          instrumentName: "仪器1",
          qcMaterialCode: "20250811",
          itemName: "ALT",
          reportDate: "2022/10/24",
          receiveTime: "08:30:15",
          reportValue: "36.5",
          qcValue: "35.0",
          outOfControlStatus: "失控",
          reasonNames: "试剂问题",
          clinicalImpactNames: "无影响",
          correctionNames: "更换试剂",
          preventionNames: "加强检查",
          remarkNames: "已处理",
          clinical: "HIV",
          monitor: "Anrity"
        },
        {
          id: 2,
          sequence: 2,
          instrumentName: "仪器2",
          qcMaterialCode: "20250812",
          itemName: "AST",
          reportDate: "2022/10/25",
          receiveTime: "09:15:20",
          reportValue: "42.3",
          qcValue: "40.0",
          outOfControlStatus: "警告",
          reasonNames: "仪器故障",
          clinicalImpactNames: "轻微影响",
          correctionNames: "维修仪器",
          preventionNames: "定期维护",
          remarkNames: "待处理",
          clinical: "HBV",
          monitor: "Mediry"
        },
        {
          id: 3,
          sequence: 3,
          instrumentName: "仪器1",
          qcMaterialCode: "20250813",
          itemName: "TP",
          reportDate: "2022/10/26",
          receiveTime: "10:20:30",
          reportValue: "68.5",
          qcValue: "70.0",
          outOfControlStatus: "在控",
          reasonNames: "",
          clinicalImpactNames: "",
          correctionNames: "",
          preventionNames: "",
          remarkNames: "",
          clinical: "",
          monitor: ""
        }
      ];

      const page = params?.pageNum || params?.pageIndex || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page,
          pages: Math.ceil(mockData.length / pageSize)
        }
      });
    }, 300);
  });
  // ========== 📌 MOCK 数据结束 ==========

  // 🔥 真实接口调用（联调时取消注释）
  // return await api.getOutOfControlList({ ...params, ...queryForm });
};

/**
 * 处理表格行点击
 */
const handleRowClick = (row) => {
  if (!row) return;
  currentRow.value = row;

  // 填充表单数据
  formData.qcMaterial = row.qcMaterialCode || "";
  formData.qcMaterialCode = row.qcMaterialCode || "";
  formData.instrumentName = row.instrumentName || "";
  formData.itemName = row.itemName || "";
  formData.acceptDate = row.reportDate ? `${row.reportDate} ${row.receiveTime}` : "";
  formData.outOfControlStatus = row.outOfControlStatus || "";
  formData.outOfControlRule = row.outOfControlRule || "1-2S/1-3S";
  formData.handler = row.handler || "";
  formData.handlerTime = row.handlerTime || "";
  formData.auditor = row.auditor || "";
  formData.auditTime = row.auditTime || "";

  // Mock 已选失控原因等
  formData.reasonIds = row.reasonNames ? [{ id: 1, name: row.reasonNames }] : [];
  formData.correctionIds = row.correctionNames ? [{ id: 1, name: row.correctionNames }] : [];
  formData.preventionIds = row.preventionNames ? [{ id: 1, name: row.preventionNames }] : [];
  formData.clinicalImpactIds = row.clinicalImpactNames ? [{ id: 1, name: row.clinicalImpactNames }] : [];
  formData.remarkIds = row.remarkNames ? [{ id: 1, name: row.remarkNames }] : [];
  formData.auditOpinion = row.auditOpinion || "";
  formData.clinical = row.clinical || "1";
  formData.clinicalValue = row.clinicalValue || "";
};

const handleMonthChange = (value) => {
  queryForm.month = value;
  queryForm.dateRange = [dayjs(value).startOf("month").format("YYYY-MM-DD"), dayjs(value).endOf("month").format("YYYY-MM-DD")];
};
/**
 * 打开弹框
 */
const openReasonDialog = (type) => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }
  currentDialogType.value = type;

  // 类型和标题映射
  const typeConfig = {
    skyy: { title: "质控-失控原因", data: formData.reasonIds },
    jzcs: { title: "质控-纠正措施", data: formData.correctionIds },
    yfcs: { title: "质控-预防措施", data: formData.preventionIds },
    lcyx: { title: "质控-临床影响", data: formData.clinicalImpactIds },
    skbz: { title: "质控-失控备注", data: formData.remarkIds }
  };

  const config = typeConfig[type];
  if (!config) {
    ElMessage.error("未知类型");
    return;
  }

  // 调用弹框 open 方法，传入 type、title 和已选数据
  dialogReasonRef.value?.open(type, config.title, config.data || []);
};

/**
 * 弹框确认回调
 */
const handleReasonConfirm = (selectedList) => {
  const typeMap = {
    skyy: "reasonIds",
    jzcs: "correctionIds",
    yfcs: "preventionIds",
    lcyx: "clinicalImpactIds",
    skbz: "remarkIds"
  };

  const prop = typeMap[currentDialogType.value];
  if (prop) {
    formData[prop] = selectedList;
  }
};

/**
 * 失控登记
 */
const handleSaveDetail = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  // TODO: 调用保存接口
  // await api.saveOutOfControl({ ...formData, id: currentRow.value.id });

  ElMessage.success("失控登记成功");
  tableRef.value?.getList();
};

/**
 * 无需处理
 */
const handleReadonlyControl = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  // TODO: 调用接口
  ElMessage.success("已设置为无需处理");
  tableRef.value?.getList();
};

/**
 * 取消状态设置
 */
const handleClearStatus = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认取消状态设置？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用接口
    ElMessage.success("已取消状态设置");
    tableRef.value?.getList();
  } catch (e) {
    // 用户取消
  }
};

/**
 * 废止此质控
 */
const handleInvalidQC = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认废止此质控数据？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用接口
    ElMessage.success("已废止此质控");
    tableRef.value?.getList();
  } catch (e) {
    // 用户取消
  }
};
</script>

<style scoped lang="scss">
.left_border {
  border-right: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
