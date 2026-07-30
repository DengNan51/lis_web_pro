<template>
  <el-dialog v-model="visible" title="拒收退回" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <div class="flex items-center gap-3 mb-4">
      <el-input v-model="searchKeyword" placeholder="请输入样本条码" clearable class="w-[300px]" :loading="loading" @keyup.enter="handleSearch" />
      <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
    </div>

    <div class="h-[300px] mb-4">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="tableData" :index-type="true" />
    </div>

    <div class="mb-4">
      <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" />
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClear">清屏</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirmReject">确认拒收</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { ybws_reject, ybws_rejectList } from "@/api/server/ybws/ybws";

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const formRef = ref();
const searchKeyword = ref("");
const tableData = ref([]);
const formData = reactive({
  rejectType: "",
  returnReason: "",
  returnOpinion: ""
});
const emits = defineEmits(["saved"]);
const { dicts } = useDicts(["reject_type"]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "检验项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 80 },
  { prop: "externalOrgName", label: "所属机构", minWidth: 140 },
  { prop: "applyDeptName", label: "所属科室", minWidth: 120 }
];
const formConfig = computed(() => [
  {
    type: "select",
    label: "拒收类型",
    span: 8,
    prop: "rejectType",
    rules: [{ required: true, message: "请选择拒收类型", trigger: "change" }],
    options: dicts.value.reject_type,
    attrs: { placeholder: "取拒收原因配置项", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    type: "input",
    label: "拒收原因",
    span: 8,
    prop: "returnReason",
    attrs: { placeholder: "请输入拒收原因", clearable: true }
  },
  {
    type: "input",
    label: "处理意见",
    span: 8,
    prop: "returnOpinion",
    attrs: { placeholder: "请输入处理意见", clearable: true }
  }
]);

// 生成拒收提交参数，优先按包裹号提交，缺少包裹号时按外送单ID提交
const rejectParams = computed(() => {
  const targetMap = new Map();
  tableData.value.forEach((item) => {
    if (item.packageNo) {
      targetMap.set(`packageNo-${item.packageNo}`, {
        packageNo: item.packageNo,
        rejectType: formData.rejectType,
        returnReason: formData.returnReason,
        returnOpinion: formData.returnOpinion
      });
      return;
    }
    if (item.deliveryId) {
      targetMap.set(`deliveryId-${item.deliveryId}`, {
        deliveryId: item.deliveryId,
        rejectType: formData.rejectType,
        returnReason: formData.returnReason,
        returnOpinion: formData.returnOpinion
      });
    }
  });
  return Array.from(targetMap.values());
});

// 重置弹窗数据
const resetData = (clearTable = false) => {
  searchKeyword.value = "";
  if (clearTable) {
    tableData.value = [];
  }
  Object.assign(formData, {
    rejectType: "",
    returnReason: "",
    returnOpinion: ""
  });
  formRef.value?.resetFields();
};

// 打开拒收弹窗并带入当前勾选样本
const open = (rows) => {
  visible.value = true;
  tableData.value = (rows || []).map((item) => {
    return {
      ...item,
      deliveryId: item.deliveryId,
      packageNo: item.packageNo
    };
  });
  resetData(false);
};

// 按条码查询可拒收样本并追加到列表
const handleSearch = async () => {
  if (!searchKeyword.value?.trim()) {
    ElMessage.warning("请输入样本条码");
    return;
  }
  const barCode = searchKeyword.value.trim();
  if (tableData.value.some((item) => item.barCode == barCode)) {
    ElMessage.warning("该条码已存在列表中");
    searchKeyword.value = "";
    return;
  }
  loading.value = true;
  try {
    const res = await ybws_rejectList({ barCode: barCode });
    const rows = Array.isArray(res?.data) ? res.data : [];
    if (!rows.length) {
      return;
    }
    rows.forEach((item) => {
      if (!tableData.value.some((row) => row.barCode == item.barCode)) {
        tableData.value.push({
          ...item,
          deliveryId: item.deliveryId,
          packageNo: item.packageNo
        });
      }
    });
    searchKeyword.value = "";
    ElMessage.success("添加成功");
  } finally {
    loading.value = false;
  }
};

// 清屏
const handleClear = () => {
  resetData(true);
  ElMessage.success("已清空");
};

// 确认拒收
const handleConfirmReject = async () => {
  if (!tableData.value.length) {
    ElMessage.warning("请添加样本");
    return;
  }
  if (!rejectParams.value.length) {
    ElMessage.warning("所选样本缺少可拒收标识");
    return;
  }
  await formRef.value.validate();
  loading.value = true;
  try {
    await Promise.all(
      rejectParams.value.map((item) => {
        return ybws_reject(item);
      })
    );
    ElMessage.success("拒收成功");
    emits("saved");
    handleClose();
  } finally {
    loading.value = false;
  }
};

// 关闭弹窗
const handleClose = () => {
  resetData(true);
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
</style>
