<!--
 * @Description: 退回标本弹窗
-->
<template>
  <el-dialog v-model="visible" title="拒收退回" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部搜索框 -->
    <div class="flex items-center gap-3 mb-4">
      <el-input v-model="searchKeyword" placeholder="请输入标本条码" clearable class="w-[300px]" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="h-[300px] mb-4">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="tableData" :index-type="true" />
    </div>

    <!-- 底部表单 -->
    <div class="mb-4">
      <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClear">清屏</el-button>
        <el-button type="primary" @click="handleConfirmReject">确认拒收</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { mockReturnSampleData, mockRejectReasons } from "../mockData";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const tableRef = ref();
const formRef = ref();
const searchKeyword = ref("");
const selectedIds = ref([]);

// 表格数据
const tableData = ref([]);

// 拒收原因配置
const rejectReasons = ref(mockRejectReasons);

// 表单数据
const formData = reactive({
  rejectType: "",
  rejectReason: "",
  handleOpinion: ""
});

// 表单配置
const formConfig = computed(() => [
  {
    type: "select",
    label: "拒收类型",
    span: 8,
    prop: "rejectType",
    rules: [{ required: true, message: "请选择拒收类型", trigger: "change" }],
    options: rejectReasons.value,
    attrs: { placeholder: "取拒收原因配置项", clearable: true }
  },
  {
    type: "input",
    label: "拒收原因",
    span: 8,
    prop: "rejectReason",
    attrs: { placeholder: "请输入拒收原因", clearable: true }
  },
  {
    type: "input",
    label: "处理意见",
    span: 8,
    prop: "handleOpinion",
    attrs: { placeholder: "请输入处理意见", clearable: true }
  }
]);

// 表格列定义
const columns = [
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "testItem", label: "检验项目", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 80 },
  { prop: "orgName", label: "所属机构", minWidth: 140 },
  { prop: "deptName", label: "所属科室", minWidth: 120 },
  { prop: "testNo", label: "检验号", minWidth: 120 }
];

// 打开弹窗
const open = (data = []) => {
  visible.value = true;
  tableData.value = data;
  handleClearForm();
};
//清空表单及表单验证
const handleClearForm = () => {
    formData.rejectType = "";
  formData.rejectReason = "";
  formData.handleOpinion = "";
  formRef.value?.clearValidate();
  formRef.value?.resetFields();

};

// 查询标本
const handleSearch = () => {
  if (!searchKeyword.value) {
    ElMessage.warning("请输入标本条码");
    return;
  }

  // 模拟查询并添加到表格
  const newSample = {
    id: Date.now(),
    sampleType: "血浆",
    testItem: "血常规",
    patientName: "新患者",
    gender: "男",
    age: "30岁",
    orgName: "黑玉维吉尔医院",
    deptName: "内科",
    testNo: searchKeyword.value
  };

  tableData.value.push(newSample);
  searchKeyword.value = "";
  ElMessage.success("查询成功");
};

// 清屏
const handleClear = () => {
  tableData.value = [];
  searchKeyword.value = "";
  formData.rejectType = "";
  formData.rejectReason = "";
  formData.handleOpinion = "";
  formRef.value?.clearValidate();
  formRef.value?.resetFields();
  ElMessage.success("已清空");
};

// 确认拒收
const handleConfirmReject = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning("请添加样本");
    return;
  }

  try {
    // 验证表单
    await formRef.value.validate();

    // 这里调用拒收接口
    // await rejectSampleApi({
    //   samples: tableData.value,
    //   ...formData
    // });

    ElMessage.success("拒收成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
  }
};

// 关闭弹窗
const handleClose = () => {
  searchKeyword.value = "";
  tableData.value = [];
  formData.rejectType = "";
  formData.rejectReason = "";
  formData.handleOpinion = "";
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped></style>
