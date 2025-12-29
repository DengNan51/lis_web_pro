<!--
 * @Description: 失控处理 - 通用选择弹框（失控原因、纠正措施、预防措施、临床影响、失控备注）
-->
<template>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" :close-on-click-modal="false" @close="handleClose">
    <el-tabs v-model="activeTab">
      <!-- 选择标签页 -->
      <el-tab-pane label="选择" name="select">
        <div class="h-[600px] flex flex-col">
          <!-- 标题：全部失控原因 -->
          <div class="text-[14px] font-semibold mb-2">全部{{ typeLabel }}</div>

          <!-- 上部表格（可勾选） -->
          <div class="h-[250px] mb-4">
            <ShowTable ref="selectTableRef" :columns="selectColumns" :pagination-is-show="false" :data="selectTableData" :is-show-selection="true" @handleSelectionChange="handleSelectionChange" />
          </div>

          <!-- 已选列表 -->
          <div class="text-[14px] font-semibold mb-2">已选{{ typeLabel }}</div>
          <div class="flex-1 min-h-0 mb-[24px]">
            <ShowTable ref="selectedTableRef" :columns="selectedColumns" :pagination-is-show="false" :data="selectedList" :index-type="true" />
          </div>
          <div class="flex justify-end gap-2">
            <el-button type="primary" @click="handleConfirmSelect">确认</el-button>
            <el-button @click="handleClose">取消</el-button>
          </div>
        </div>
      </el-tab-pane>

      <!-- 设置标签页 -->
      <el-tab-pane label="设置" name="setting">
        <div class="h-[500px] flex flex-col gap-3">
          <!-- 上部表格 -->
          <div class="h-[200px]">
            <ShowTable ref="settingTableRef" :columns="settingColumns" :pagination-is-show="false" :data="settingTableData" :highlight-current-row="true" @handleCurrentChange="handleRowClick" />
          </div>

          <!-- 下部表单 -->
          <div class="flex-1 min-h-0 overflow-auto border border-[#e5e6eb] rounded p-3">
            <CustomForm ref="formRef" :form-config="formConfig" :form-data="formData" :form-rules="formRules" />
          </div>

          <!-- 操作按钮 -->
          <div class="flex justify-end gap-2">
            <el-button type="danger" @click="handleDelete">删除</el-button>
            <el-button type="primary" @click="handleAdd">新增</el-button>
            <el-button type="primary" @click="handleSave">保存</el-button>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emits = defineEmits(["confirm"]);

const dialogVisible = ref(false);
const activeTab = ref("select");
const selectTableRef = ref();
const selectedTableRef = ref();
const settingTableRef = ref();
const formRef = ref();

// 当前类型和标题
const currentType = ref("");
const currentTitle = ref("");
const currentTypeLabel = ref("");

// 当前编辑的行
const currentEditRow = ref(null);

// 已选列表
const selectedList = ref([]);
// 初始已选列表（用于编辑时回显）
const initialSelectedIds = ref([]);

// 类型标签映射
const typeLabels = {
  skyy: "失控原因",
  jzcs: "纠正措施",
  yfcs: "预防措施",
  lcyx: "临床影响",
  skbz: "失控备注"
};

const dialogTitle = computed(() => currentTitle.value);
const typeLabel = computed(() => currentTypeLabel.value);

// 选择标签页 - 表格列配置
const selectColumns = computed(() => [
  { prop: "name", label: currentTypeLabel.value, minWidth: 200 },
  { prop: "pinyin", label: "拼音字头", minWidth: 120 },
  { prop: "displayOrder", label: "显示顺序", minWidth: 100 }
]);

// 已选列表 - 表格列配置
const selectedColumns = computed(() => [{ prop: "name", label: currentTypeLabel.value, minWidth: 200 }]);

// 设置标签页 - 表格列配置
const settingColumns = computed(() => [
  { prop: "index", label: "行号", width: 80 },
  { prop: "name", label: currentTypeLabel.value, minWidth: 200 },
  { prop: "pinyin", label: "拼音字头", minWidth: 120 },
  { prop: "displayOrder", label: "显示顺序", minWidth: 100 }
]);

// Mock 数据 - 选择表格数据
const selectTableData = ref([
  { id: 1, name: "试剂问题", pinyin: "SJWT", displayOrder: 1 },
  { id: 2, name: "仪器故障", pinyin: "YQGZ", displayOrder: 2 },
  { id: 3, name: "操作失误", pinyin: "CZSW", displayOrder: 3 },
  { id: 4, name: "样本问题", pinyin: "YBWT", displayOrder: 4 },
  { id: 5, name: "环境因素", pinyin: "HJYS", displayOrder: 5 }
]);

// Mock 数据 - 设置表格数据
const settingTableData = ref([
  { id: 1, name: "试剂问题", pinyin: "SJWT", displayOrder: 1 },
  { id: 2, name: "仪器故障", pinyin: "YQGZ", displayOrder: 2 },
  { id: 3, name: "操作失误", pinyin: "CZSW", displayOrder: 3 }
]);

// 表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: currentTypeLabel.value,
    prop: "name",
    span: 24,
    attrs: { placeholder: `请输入${currentTypeLabel.value}` }
  },
  {
    type: "input",
    label: "拼音字头",
    prop: "pinyin",
    span: 12,
    attrs: { placeholder: "请输入拼音字头" }
  },
  {
    type: "input-number",
    label: "显示顺序",
    prop: "displayOrder",
    span: 12,
    attrs: { placeholder: "请输入显示顺序", min: 0 }
  }
]);

// 表单数据
const formData = reactive({
  name: "",
  pinyin: "",
  displayOrder: 0
});

// 表单验证规则
const formRules = computed(() => ({
  name: [{ required: true, message: `请输入${currentTypeLabel.value}`, trigger: "blur" }],
  displayOrder: [{ required: true, message: "请输入显示顺序", trigger: "blur" }]
}));

/**
 * 打开弹框
 * @param {String} type - 类型（skyy/jzcs/yfcs/lcyx/skbz）
 * @param {String} title - 弹框标题
 * @param {Array} initialSelected - 初始已选数据（编辑时传入）
 */
const open = (type, title, initialSelected = []) => {
  currentType.value = type;
  currentTitle.value = title;
  currentTypeLabel.value = typeLabels[type] || "";

  dialogVisible.value = true;
  activeTab.value = "select";

  // 设置初始已选列表
  selectedList.value = [...initialSelected];
  initialSelectedIds.value = initialSelected.map((item) => item.id);

  // 下一帧设置表格勾选状态
  nextTick(() => {
    if (selectTableRef.value && initialSelectedIds.value.length > 0) {
      initialSelectedIds.value.forEach((id) => {
        const row = selectTableData.value.find((item) => item.id === id);
        if (row) {
          selectTableRef.value.elTableRef.toggleRowSelection(row, true);
        }
      });
    }
  });
};

/**
 * 处理选择表格勾选变化
 */
const handleSelectionChange = (selection) => {
  selectedList.value = selection.map((item) => ({
    id: item.id,
    name: item.name
  }));
};

/**
 * 确认选择
 */
const handleConfirmSelect = () => {
  if (selectedList.value.length === 0) {
    ElMessage.warning(`请选择${typeLabel.value}`);
    return;
  }
  emits("confirm", selectedList.value);
  dialogVisible.value = false;
};

/**
 * 处理表格行点击
 */
const handleRowClick = (row) => {
  if (!row) return;
  currentEditRow.value = row;
  formData.name = row.name;
  formData.pinyin = row.pinyin;
  formData.displayOrder = row.displayOrder;
};

/**
 * 新增
 */
const handleAdd = () => {
  // 清空表单
  currentEditRow.value = null;
  formData.name = "";
  formData.pinyin = "";
  formData.displayOrder = settingTableData.value.length + 1;
  formRef.value?.clearValidate();
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    await formRef.value?.validate();

    if (currentEditRow.value) {
      // 编辑模式
      const index = settingTableData.value.findIndex((item) => item.id === currentEditRow.value.id);
      if (index !== -1) {
        settingTableData.value[index] = {
          ...currentEditRow.value,
          name: formData.name,
          pinyin: formData.pinyin,
          displayOrder: formData.displayOrder
        };
      }
      ElMessage.success("修改成功");
    } else {
      // 新增模式
      const newId = Math.max(...settingTableData.value.map((item) => item.id), 0) + 1;
      settingTableData.value.push({
        id: newId,
        name: formData.name,
        pinyin: formData.pinyin,
        displayOrder: formData.displayOrder
      });
      ElMessage.success("新增成功");
    }

    // TODO: 调用保存接口
    // await api.save({ type: currentType.value, data: formData });

    // 刷新选择列表数据
    selectTableData.value = [...settingTableData.value];

    // 清空表单
    handleAdd();
  } catch (error) {
    console.error("表单验证失败:", error);
  }
};

/**
 * 删除
 */
const handleDelete = async () => {
  if (!currentEditRow.value) {
    ElMessage.warning("请先选择要删除的数据");
    return;
  }

  try {
    await ElMessageBox.confirm(`确认删除当前${typeLabel.value}？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // await api.delete({ id: currentEditRow.value.id });

    const index = settingTableData.value.findIndex((item) => item.id === currentEditRow.value.id);
    if (index !== -1) {
      settingTableData.value.splice(index, 1);
    }

    ElMessage.success("删除成功");

    // 刷新选择列表数据
    selectTableData.value = [...settingTableData.value];

    // 清空表单
    handleAdd();
  } catch (e) {
    // 用户取消
  }
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  // 重置状态
  selectedList.value = [];
  initialSelectedIds.value = [];
  handleAdd();
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  padding: 12px 20px;
}
</style>
