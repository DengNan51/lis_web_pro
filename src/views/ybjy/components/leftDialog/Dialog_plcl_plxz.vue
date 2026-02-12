<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 13:33:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-12 16:08:17
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_plcl_plxz.vue
 * @Description: 批量新增申请单
-->
<template>
  <el-dialog v-model="visible" title="批量新增" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部：检验日期、样本号、加急 -->
    <div class="flex items-center gap-[12px] px-[12px] py-[8px] mb-[12px] border-b bg-[#f5f7fa]">
      <div class="flex items-center gap-2">
        <span class="text-gray-700">检验日期</span>
        <el-date-picker v-model="formData.testDate" type="date" placeholder="请选择" format="YYYY/MM/DD" value-format="YYYY/MM/DD" class="w-[180px]" />
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-700">样本号</span>
        <el-input v-model="formData.sampleNo" placeholder="输入样本号范围如1;3;5或1-10" clearable class="w-[280px]" />
      </div>
      <el-checkbox v-model="formData.isUrgent" :true-value="1" :false-value="0">加急</el-checkbox>
    </div>

    <!-- 内容区域：左右分栏 -->
    <div class="flex gap-[12px] h-[590px]">
      <!-- 左侧表单 -->
      <div class="flex-shrink-0 w-[280px] border-r overflow-hidden">
        <el-scrollbar>
          <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" labelWidth="78px">
            <!-- 年龄 -->
            <template #age>
              <div class="flex align-center gap-[2px]">
                <el-input v-model="formData.age" placeholder="请输入" maxlength="3" :readonly="!isEditable" />
                <el-select v-model="formData.ageUnit" placeholder="请选择" :readonly="!isEditable">
                  <el-option v-for="item in dicts?.age_unit || []" :key="item.value" :label="item.name" :value="item.value" />
                </el-select>
              </div>
            </template>
          </CustomForm>
        </el-scrollbar>
      </div>

      <!-- 右侧表格 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- 表格操作按钮 -->
        <div class="flex items-center gap-2 mb-2">
          <el-button type="primary" @click="handleAddItems">新增项目</el-button>
          <el-button type="danger" :disabled="selectedItems.length === 0" @click="handleDeleteItems">删除</el-button>
        </div>

        <!-- 项目表格 -->
        <div class="flex-1 overflow-hidden">
          <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :index-type="true" :is-show-selection="true" :highlight-current-row="false" @handleSelectionChange="handleSelectionChange">
            <!-- 当前结果列 - 可编辑 -->
            <!-- <template #currentResult="{ row }">
              <el-input v-model="row.currentResult" placeholder="请输入" clearable />
            </template> -->
            <!-- 修改结果列 - 可编辑 -->
            <template #modifiedResult="{ row }">
              <el-input v-model="row.modifiedResult" placeholder="请输入" clearable />
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>

    <!-- 新增项目子弹框 -->
    <DialogAddItems ref="dialogAddItemsRef" @confirm="handleItemsConfirm" />
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import DialogAddItems from "./Dialog_plcl_plxz_addItems.vue";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts([
  "gender", //性别
  "age_unit", //年龄类别
  "dept", //科室
  "visitType", //就诊类型
  "nation", //民族
  "sample_type" //样本类型字典类型
]);

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();
const tableRef = ref();
const dialogAddItemsRef = ref();

// 选中的样本数据
const selectedSamples = ref([]);
// 表格选中的项目
const selectedItems = ref([]);

// 表单数据
const formData = reactive({
  testDate: new Date().toISOString().split("T")[0].replace(/-/g, "/"), // 默认今天
  sampleNo: "",
  isUrgent: 0,
  diagnosisType: "",
  sampleType: "",
  patientName: "",
  gender: "",
  age: "",
  ageUnit: "岁",
  department: "",
  doctor: "",
  sampleTime: new Date().toISOString().slice(0, 16).replace("T", " "),
  clinicalDiagnosis: "",
  sampleNote: ""
});

// 表单配置
const formConfig = computed(() => [
  {
    labelPosition: "left",
    type: "select",
    label: "就诊类型",
    span: 24,
    prop: "diagnosisType",
    options: dicts.value.visitType,
    attrs: { placeholder: "请选择", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "样本类型",
    span: 24,
    prop: "sampleType",
    rules: [{ required: true, message: "请选择样本类型", trigger: "change" }],
    options: dicts.value.sample_type,
    attrs: { placeholder: "请选择", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "input",
    label: "姓名",
    span: 24,
    prop: "patientName",
    rules: [{ required: true, message: "请输入姓名", trigger: "blur" }],
    attrs: { placeholder: "请输入", clearable: true }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "性别",
    span: 24,
    prop: "gender",
    options: dicts.value.gender || [],
    attrs: { placeholder: "请选择", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "slot",
    label: "年龄",
    span: 24,
    prop: "age",
    attrs: { placeholder: "请输入", clearable: true, type: "number" }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "科室",
    span: 24,
    prop: "department",
    options: dicts.value.dept,
    attrs: { placeholder: "请输入", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "input",
    label: "医生",
    span: 24,
    prop: "doctor",
    attrs: { placeholder: "请输入", clearable: true }
  },
  {
    labelPosition: "left",
    type: "date",
    label: "采样时间",
    span: 24,
    prop: "sampleTime",
    attrs: {
      type: "datetime",
      placeholder: "请选择",
      format: "YYYY/MM/DD HH:mm",
      valueFormat: "YYYY/MM/DD HH:mm"
    }
  },
  {
    labelPosition: "left",
    type: "input",
    label: "临床诊断",
    span: 24,
    prop: "clinicalDiagnosis",
    attrs: { type: "textarea", placeholder: "填入诊断", rows: 2 }
  },
  {
    labelPosition: "left",
    type: "input",
    label: "样本备注",
    span: 24,
    prop: "sampleNote",
    attrs: { type: "textarea", placeholder: "请输入", rows: 2 }
  }
]);

// 表格数据
const tableData = ref([]);

// 表格列配置
const columns = computed(() => [
  { prop: "combinationItem", label: "组合项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "testItem", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "shortName", label: "简称", minWidth: 80, showOverflowTooltip: true },
  { prop: "currentResult", label: "当前结果", minWidth: 120 },
  { prop: "modifiedResult", label: "修改结果", minWidth: 120 }
]);

/**
 * 打开弹窗
 * @param {Array} data - 选中的样本数据
 */
const open = (data = []) => {
  visible.value = true;
  selectedSamples.value = data;
  resetForm();
  console.log("批量新增申请单 - 选中的样本:", data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(formData, {
    testDate: new Date().toISOString().split("T")[0].replace(/-/g, "/"),
    sampleNo: "",
    isUrgent: 0,
    diagnosisType: "",
    sampleType: "",
    patientName: "",
    gender: "",
    age: "",
    ageUnit: "岁",
    department: "",
    doctor: "",
    sampleTime: new Date().toISOString().slice(0, 16).replace("T", " "),
    clinicalDiagnosis: "",
    sampleNote: ""
  });
  tableData.value = [];
  selectedItems.value = [];
  formRef.value?.clearValidate();
};

/**
 * 表格多选回调
 */
const handleSelectionChange = (rows) => {
  selectedItems.value = rows;
};

/**
 * 打开新增项目弹框
 */
const handleAddItems = () => {
  dialogAddItemsRef.value?.open();
};

/**
 * 新增项目确认回调
 */
const handleItemsConfirm = (items) => {
  // 过滤掉已存在的项目
  const newItems = items.filter((item) => !tableData.value.some((existItem) => existItem.itemCode === item.itemCode));

  if (newItems.length === 0) {
    ElMessage.warning("所选项目已存在");
    return;
  }

  // 添加到表格
  tableData.value.push(
    ...newItems.map((item) => ({
      ...item,
      currentResult: "",
      modifiedResult: ""
    }))
  );

  ElMessage.success(`成功添加 ${newItems.length} 个项目`);
};

/**
 * 删除选中项目
 */
const handleDeleteItems = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning("请先选择要删除的项目");
    return;
  }

  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 个项目吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // 删除选中的项目
    tableData.value = tableData.value.filter((item) => !selectedItems.value.includes(item));
    selectedItems.value = [];

    ElMessage.success("删除成功");
  } catch (error) {
    // 用户取消
  }
};

/**
 * 确认操作
 */
const handleConfirm = async () => {
  // 验证表单
  try {
    await formRef.value?.validate();
  } catch (error) {
    ElMessage.warning("请完善表单信息");
    return;
  }

  if (tableData.value.length === 0) {
    ElMessage.warning("请至少添加一个检验项目");
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用批量新增申请单接口
    const params = {
      ...formData,
      items: tableData.value.map((item) => ({
        itemCode: item.itemCode,
        itemName: item.testItem,
        currentResult: item.currentResult,
        modifiedResult: item.modifiedResult
      }))
    };

    console.log("批量新增申请单参数:", params);

    // 模拟接口调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success("批量新增成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("批量新增失败:", error);
    ElMessage.error(error?.message || "操作失败");
  } finally {
    loading.value = false;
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
