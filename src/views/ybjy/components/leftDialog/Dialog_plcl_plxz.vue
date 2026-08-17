<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 13:33:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-09 15:27:40
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_plcl_plxz.vue
 * @Description: 批量新增申请单
-->
<template>
  <el-dialog v-model="visible" title="批量新增" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部：检验日期、样本号、加急 -->
    <div class="flex items-center gap-[12px] px-[12px] py-[8px] mb-[12px] border-b bg-[#f5f7fa]">
      <div class="flex items-center gap-2">
        <span class="text-gray-700">检验日期</span>
        <el-date-picker v-model="formData.inspectionDate" type="date" placeholder="请选择" format="YYYY-MM-DD" value-format="YYYY-MM-DD" class="w-[180px]" />
      </div>
      <div class="flex items-center gap-2">
        <span class="text-gray-700">样本号</span>
        <el-input v-model="formData.sampleNos" placeholder="输入样本号范围如1;3;5或1-10" clearable class="w-[280px]" />
      </div>
      <el-checkbox v-model="formData.urgentFlag" :true-value="1" :false-value="0">加急</el-checkbox>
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
                <el-input v-model="formData.age" placeholder="请输入" maxlength="3" />
                <el-select v-model="formData.ageUnit" placeholder="请选择" @change="formRef?.validateField('age')">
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
          <ShowTable :columns="columns" :data="tableData" :pagination-is-show="false" :index-type="true" :is-show-selection="true" :highlight-current-row="false" @handleSelectionChange="handleSelectionChange">
            <!-- 修改结果列 - 可编辑 -->
            <template #resultValue="{ row }">
              <el-input v-model="row.resultValue" placeholder="请输入" clearable />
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
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { ybjy_left_batchAddSample, ybjy_left_getPyAndRemake } from "@/api/server/ybjy/ybjy_left_yb.js";
import { useDicts } from "@/hooks/useDicts";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import dayjs from "dayjs";

const { dicts } = useDicts([
  "gender", //性别
  "age_unit", //年龄类别
  "dept", //科室
  "visitType", //就诊类型
  "nation", //民族
  "sample_type" //样本类型字典类型
]);

const props = defineProps({
  groupId: {
    type: String,
    default: ""
  }
});

const emits = defineEmits(["refresh", "success"]);

const visible = ref(false);
const loading = ref(false);
const formRef = ref();
const dialogAddItemsRef = ref();

// 选中的样本数据
const selectedSamples = ref([]);
// 表格选中的项目
const selectedItems = ref([]);
// 样本备注下拉框
const sampleRemarkContent = ref([]);

// 表单数据
const formData = reactive({
  inspectionDate: dayjs().format("YYYY-MM-DD"), // 检验日期
  sampleNos: "", // 样本号
  testGroupId: 0, // 检验组ID
  visitType: "", // 就诊类型
  sampleType: "", // 样本类型
  patientName: "", // 姓名
  patientSex: "", // 性别
  age: "", // 年龄
  ageUnit: "", // 年龄单位
  applyDeptCode: "", // 科室编码
  applyDeptName: "", // 科室名称
  applyUserCode: "", // 医生编码
  applyUserName: "", // 医生名称
  sampleTime: dayjs().format("YYYY-MM-DD HH:mm:ss"), // 采样时间
  diagName: "", // 临床诊断
  sampleRemark: "", // 样本备注
  urgentFlag: 0 // 加急标志
});

// 诊断下拉标签统一显示 名称 + 编码
const buildDiagnosisLabel = (item) => {
  return [item?.name, item?.code].filter((val) => val).join(" ");
};

// 远程诊断字典补充展示字段，供下拉显示
const getDiagnosisDictList = async (data) => {
  const res = await getDictList(data);
  res.data.records = (res.data.records || []).map((item) => ({
    ...item,
    displayLabel: buildDiagnosisLabel(item) || item.name
  }));
  return res;
};

// 编辑态下保留已有诊断内容回显
const diagnosisDefaults = computed(() => {
  if (!formData.diagName) {
    return [];
  }
  return [{ name: formData.diagName, displayLabel: formData.diagName }];
});

// 获取样本备注下拉选项
const getPyAndRemake = async () => {
  let res = await ybjy_left_getPyAndRemake({ groupId: props.groupId });
  sampleRemarkContent.value = res.data.sampleRemarkContent.map((item) => {
    return {
      label: item,
      value: item
    };
  });
};

/**
 * 年龄联动校验：填写年龄后，年龄单位必选
 */
const validateAgeUnit = (rule, value, callback) => {
  if (value && !formData.ageUnit) {
    callback(new Error("请输入年龄单位"));
    return;
  }
  callback();
};

// 表单配置
const formConfig = computed(() => [
  {
    labelPosition: "left",
    type: "select",
    label: "就诊类型",
    span: 24,
    prop: "visitType",
    options: dicts.value.visitType,
    attrs: { placeholder: "请选择", clearable: true, labelKey: "name", valueKey: "value" },
    rules: [{ required: true, message: "请选择就诊类型", trigger: "change" }]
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
    attrs: { placeholder: "请输入", clearable: true }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "性别",
    span: 24,
    prop: "patientSex",
    options: dicts.value.gender || [],
    attrs: { placeholder: "请选择", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "slot",
    label: "年龄",
    span: 24,
    prop: "age",
    rules: [
      { validator: validateAgeUnit, trigger: "blur" },
      { validator: validateAgeUnit, trigger: "change" }
    ],
    attrs: { placeholder: "请输入", clearable: true, type: "number" }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "科室",
    span: 24,
    prop: "applyDeptCode",
    options: dicts.value.dept,
    attrs: { placeholder: "请输入", clearable: true, labelKey: "name", valueKey: "value" }
  },
  {
    labelPosition: "left",
    type: "search-select-val",
    label: "医生",
    span: 24,
    prop: "applyUserCode",
    // 医生下拉配置：按编码保存，名称用于显示和回显
    attrs: (form) => ({
      placeholder: "请选择",
      clearable: true,
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      listName: "records",
      label: "name",
      value: "employeeCode",
      sendData: { status: 1 },
      httpFn: getUserPage,
      defaults: form.applyUserCode ? [{ name: form.applyUserName, employeeCode: form.applyUserCode }] : []
    }),
    events: {
      // 选中医生后同步保存医生名称和编码
      change: (val, data) => {
        formData.applyUserName = data ? data.name : "";
      }
    }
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
      format: "YYYY-MM-DD HH:mm:ss", // 修改日期格式 2026-03-19 09:27:00
      valueFormat: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    labelPosition: "left",
    type: "search-select-val",
    label: "临床诊断",
    span: 24,
    prop: "diagName",
    attrs: {
      placeholder: "请选择",
      clearable: true,
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      listName: "records",
      label: "displayLabel",
      // diagName 这里要保存诊断展示文本，不要保存编码值
      value: "name",
      sendData: { type: "icd" },
      httpFn: getDiagnosisDictList,
      defaults: diagnosisDefaults.value
    }
  },
  {
    labelPosition: "left",
    type: "select",
    label: "样本备注",
    span: 24,
    prop: "sampleRemark",
    options: sampleRemarkContent.value,
    attrs: {
      placeholder: "请选择或输入",
      clearable: true,
      filterable: true,
      allowCreate: true,
      defaultFirstOption: true,
      reserveKeyword: false
    }
  }
]);

// 表格数据
const tableData = ref([]);

// 表格列配置
const columns = computed(() => [
  { prop: "groupItemName", label: "组合项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "tname", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "简称", minWidth: 80, showOverflowTooltip: true },
  { prop: "defaultValue", label: "当前结果", minWidth: 80, showOverflowTooltip: true },
  { prop: "resultValue", label: "修改结果", minWidth: 120, slotName: "resultValue" }
]);

/**
 * 打开弹窗
 * @param {Array} data - 选中的样本数据
 */
const open = (data = []) => {
  visible.value = true;
  selectedSamples.value = data;
  resetForm();
  getPyAndRemake();
  console.log("批量新增申请单 - 选中的样本:", data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(formData, {
    inspectionDate: dayjs().format("YYYY-MM-DD"),
    sampleNos: "",
    testGroupId: props.groupId || 0,
    visitType: "",
    sampleType: "",
    patientName: "",
    patientSex: "",
    age: "",
    ageUnit: "",
    applyDeptCode: "",
    applyDeptName: "",
    applyUserCode: "",
    applyUserName: "",
    sampleTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    diagName: "",
    sampleRemark: "",
    urgentFlag: 0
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
  if (!props.groupId) {
    ElMessage.warning("检验组信息不完整");
    return;
  }
  dialogAddItemsRef.value?.open(props.groupId);
};

/**
 * 新增项目确认回调
 */
const handleItemsConfirm = (items) => {
  // 过滤掉已存在的项目
  const newItems = items.filter((item) => !tableData.value.some((existItem) => existItem.id === item.id));

  if (newItems.length === 0) {
    ElMessage.warning("所选项目已存在");
    return;
  }

  // 添加到表格
  tableData.value.push(
    ...newItems.map((item) => ({
      ...item,
      resultValue: ""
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

  if (!formData.sampleNos) {
    ElMessage.warning("请输入样本号");
    return;
  }

  // if (tableData.value.length === 0) {
  //   ElMessage.warning("请至少添加一个检验项目");
  //   return;
  // }

  loading.value = true;
  try {
    // 获取科室名称
    const deptItem = dicts.value.dept?.find((item) => item.value === formData.applyDeptCode);
    formData.applyDeptName = deptItem?.name || "";

    // 构建请求参数
    const params = {
      ...formData,
      items:
        tableData.value?.map((item) => ({
          itemId: item.id,
          resultValue: item.resultValue || "",
          groupItemCode: item.groupItemCode || "",
          groupItemId: item.groupItemId || "",
          groupItemName: item.groupItemName || ""
        })) || []
    };

    console.log("批量新增申请单参数:", params);

    const res = await ybjy_left_batchAddSample(params);

    if (res.code === 200) {
      ElMessage.success("批量新增成功");
      visible.value = false;
      emits("refresh");
      emits("success");
    } else {
      // ElMessage.error(res.message || "批量新增失败");
    }
  } catch (error) {
    console.error("批量新增失败:", error);
    // ElMessage.error(error?.message || "操作失败");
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
