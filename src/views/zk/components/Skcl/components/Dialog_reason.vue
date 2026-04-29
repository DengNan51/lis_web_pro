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
            <ShowTable ref="settingTableRef" :columns="settingColumns" :pagination-is-show="false" :data="settingTableData" :index-type="false" :highlight-current-row="true" @handleCurrentChange="handleRowClick">
              <template #index="{ index }">
                {{ index + 1 }}
              </template>
            </ShowTable>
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
import {
  skcl_getDictList, //失控处理字典---查询失控处理字典
  skcl_getDictListByType, //失控处理字典---根据类型查询失控处理字典列表
  skcl_getDictById, //失控处理字典---根据ID查询失控处理字典
  skcl_saveOrUpdateDict, //失控处理字典---保存或更新失控处理字典
  skcl_deleteDict //失控处理字典---删除失控处理字典
} from "@/api/server/zk/Skcl";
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
  skbz: "失控备注",
  shyj: "审核意见"
};

// 类型到后端type的映射（1-失控原因，2-纠正措施，3-预防措施，4-临床影响，5-失控备注，6-审核意见）
const typeToBackendType = {
  skyy: 1,
  jzcs: 2,
  yfcs: 3,
  lcyx: 4,
  skbz: 5,
  shyj: 6
};

const dialogTitle = computed(() => currentTitle.value);
const typeLabel = computed(() => currentTypeLabel.value);

/**
 * 加载字典数据
 */
const loadDictData = async (type) => {
  try {
    const backendType = typeToBackendType[type];
    if (!backendType) return;

    const res = await skcl_getDictListByType({ type: backendType });
    if (res && res.data) {
      // 处理数据格式
      const processedData = res.data.map((item) => ({
        id: item.id,
        name: item.name,
        nameShort: item.nameShort || item.name, // 优先使用nameShort，如果没有则用name代替
        tsort: item.tsort
      }));
      selectTableData.value = processedData;
      settingTableData.value = [...processedData];
    }
  } catch (error) {
    console.error("加载字典数据失败:", error);
  }
};

// 选择标签页 - 表格列配置
const selectColumns = computed(() => [
  { prop: "name", label: currentTypeLabel.value, minWidth: 200 },
  { prop: "nameShort", label: "拼音字头", minWidth: 120 },
  { prop: "tsort", label: "显示顺序", minWidth: 100 }
]);

// 已选列表 - 表格列配置
const selectedColumns = computed(() => [{ prop: "name", label: currentTypeLabel.value, minWidth: 200 }]);

// 设置标签页 - 表格列配置
const settingColumns = computed(() => [
  // { prop: "tsort", label: "行号", width: 80 },
  { prop: "index", label: "行号", width: 80, type: "index" },
  { prop: "name", label: currentTypeLabel.value, minWidth: 200 },
  { prop: "nameShort", label: "拼音字头", minWidth: 120 },
  { prop: "tsort", label: "显示顺序", minWidth: 100 }
]);

// 选择表格数据
const selectTableData = ref([]);

// 设置表格数据
const settingTableData = ref([]);

// 表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: currentTypeLabel.value,
    prop: "name",
    span: 24,
    attrs: { placeholder: `请输入${currentTypeLabel.value}`, maxlength: 128 }
  },
  {
    type: "input",
    label: "拼音字头",
    prop: "nameShort",
    span: 12,
    attrs: { placeholder: "请输入拼音字头" }
  },
  {
    type: "input-number",
    label: "显示顺序",
    prop: "tsort",
    span: 12,
    attrs: { placeholder: "请输入显示顺序", min: 0 }
  }
]);

// 表单数据
const formData = reactive({
  name: "",
  nameShort: "",
  tsort: 0
});

// 表单验证规则
const formRules = computed(() => ({
  name: [{ required: true, message: `请输入${currentTypeLabel.value}`, trigger: "blur" }],
  tsort: [{ required: true, message: "请输入显示顺序", trigger: "blur" }]
}));

/**
 * 打开弹框
 * @param {String} type - 类型（skyy/jzcs/yfcs/lcyx/skbz/shyj）
 * @param {String} title - 弹框标题
 * @param {Array} initialSelected - 初始已选数据（编辑时传入）
 */
const open = async (type, title, initialSelected = []) => {
  currentType.value = type;
  currentTitle.value = title;
  currentTypeLabel.value = typeLabels[type] || "";

  dialogVisible.value = true;
  activeTab.value = "select";

  // 加载字典数据
  await loadDictData(type);

  // 设置初始已选列表
  selectedList.value = [...initialSelected];
  initialSelectedIds.value = initialSelected.map((item) => item.name);

  // 下一帧设置表格勾选状态
  nextTick(() => {
    if (selectTableRef.value && initialSelectedIds.value.length > 0) {
      initialSelectedIds.value.forEach((id) => {
        const row = selectTableData.value.find((item) => item.name === name);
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
  formData.nameShort = row.nameShort;
  formData.tsort = row.tsort;
};

/**
 * 新增
 */
const handleAdd = () => {
  // 清空表单
  currentEditRow.value = null;
  formData.name = "";
  formData.nameShort = "";
  formData.tsort = settingTableData.value.length + 1;
  formRef.value?.clearValidate();
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    await formRef.value?.validate();

    const backendType = typeToBackendType[currentType.value];
    const saveParams = {
      id: currentEditRow.value?.id || undefined,
      type: backendType,
      name: formData.name,
      nameShort: formData.nameShort,
      content: formData.name, // 字典内容暂时用name
      status: 1, // 启用
      tsort: formData.tsort
    };

    await skcl_saveOrUpdateDict(saveParams);

    if (currentEditRow.value) {
      ElMessage.success("修改成功");
    } else {
      ElMessage.success("新增成功");
    }

    // 重新加载字典数据
    await loadDictData(currentType.value);

    // 清空表单
    handleAdd();
  } catch (error) {
    console.error("保存失败:", error);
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

    await skcl_deleteDict({ id: currentEditRow.value.id });
    ElMessage.success("删除成功");

    // 重新加载字典数据
    await loadDictData(currentType.value);

    // 清空表单
    handleAdd();
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败:", e);
    }
  }
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  // 重置状态
  selectedList.value = [];
  initialSelectedIds.value = [];
  dialogVisible.value = false;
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
