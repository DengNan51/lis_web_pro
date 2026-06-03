<template>
  <el-dialog v-model="visible" title="稀释样本结果" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- 样本信息 -->
      <div class="sample-info bg-gray-50 p-3 mb-4 rounded">
        <span class="mr-4">{{ sampleData?.patientName }}</span>
        <span class="mr-4">{{ sampleData?.genderName }}/{{ sampleData?.age }}{{ sampleData?.ageUnitName }}</span>
        <span class="mr-4">样本号:{{ sampleData?.sampleNo }}</span>
        <span class="mr-4">条码号:{{ sampleData?.barCode }}</span>
        <span>样本类型:{{ sampleData?.sampleTypeName }}</span>
      </div>

      <!-- 选择检验项目和稀释倍数 -->
      <div class="flex items-center gap-3 mb-4">
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">检验项目</span>
          <el-select v-model="selectedItemId" placeholder="请选择" clearable class="w-[300px]" @change="handleItemChange">
            <el-option v-for="item in itemList" :key="item.id" :label="item.itemName" :value="item.id" />
          </el-select>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">稀释倍数</span>
          <el-input-number v-model="dilutionTimes" placeholder="请输入" clearable class="w-[150px]" :min="0" :disabled="isConfirmed" />
        </div>
        <el-button type="primary" @click="handleCalculate" :disabled="isConfirmed">计算</el-button>
      </div>

      <!-- 结果表格 -->
      <div class="h-[300px]">
        <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :index-type="true" :highlight-current-row="false" />
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm" :disabled="isConfirmed">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybjy_left_ybcl_ybxs_list, ybjy_left_ybcl_ybxs_save } from "@/api/server/ybjy/ybjy_left_yb.js";
import { useDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "age_unit" //年龄类别
]); //数据字典
const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const sampleData = ref(null);
const itemList = ref([]); // 检验项目列表
const selectedItemId = ref(null); // 选中的检验项目ID
const selectedItem = ref(null); // 选中的检验项目完整数据
const dilutionTimes = ref(null); // 稀释倍数
const tableData = ref([]); // 表格数据

const isConfirmed = computed(() => {
  // status: 0取消核收 1检验中 2检验确认 3初审 4审核
  return sampleData.value && sampleData.value.status >= 2;
});

/**
 * 获取检验项目列表
 */
const getItemList = async () => {
  if (!sampleData.value?.id) return;

  try {
    const res = await ybjy_left_ybcl_ybxs_list({ sampleId: sampleData.value.id });
    if (res?.code === 0 || res?.code === 200) {
      itemList.value = res.data || [];
    }
  } catch (error) {
    console.error("获取检验项目列表失败:", error);
    ElMessage.error("获取检验项目列表失败");
  }
};

/**
 * 检验项目改变
 */
const handleItemChange = (itemId) => {
  if (!itemId) {
    selectedItem.value = null;
    tableData.value = [];
    return;
  }

  // 找到选中的项目
  selectedItem.value = itemList.value.find((item) => item.id === itemId);

  // 更新表格数据（只显示一条）
  if (selectedItem.value) {
    tableData.value = [
      {
        itemName: selectedItem.value.itemName,
        itemShortName: selectedItem.value.itemShortName,
        dilutionResult: selectedItem.value.dilutionValue || "",
        originalValue: selectedItem.value.originalValue,
        referenceRange: ""
      }
    ];
    dilutionTimes.value = selectedItem.value.dilutionTimes || null;
  }
};

/**
 * 打开弹窗
 */
const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  resetForm();
  getItemList();
  console.log("稀释样本结果 - 选中的样本:", data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  itemList.value = [];
  selectedItemId.value = null;
  selectedItem.value = null;
  dilutionTimes.value = null;
  tableData.value = [];
};

/**
 * 计算稀释结果
 */
const handleCalculate = () => {
  if (!selectedItem.value) {
    ElMessage.warning("请选择检验项目");
    return;
  }

  if (!dilutionTimes.value || dilutionTimes.value <= 0) {
    ElMessage.warning("请输入有效的稀释倍数");
    return;
  }

  // 计算时校验原始值不可为空
  if (!selectedItem.value.originalValue) {
    ElMessage.warning("原始值不能为空");
    return;
  }

  // 计算稀释结果 = 原始值 × 稀释倍数
  const originalValue = parseFloat(selectedItem.value.originalValue);
  const dilutionResult = isNaN(originalValue) ? "" : originalValue * dilutionTimes.value;

  // 更新表格数据
  tableData.value = [
    {
      itemName: selectedItem.value.itemName,
      itemShortName: selectedItem.value.itemShortName,
      dilutionResult: dilutionResult,
      originalValue: selectedItem.value.originalValue,
      referenceRange: ""
    }
  ];

  ElMessage.success("计算成功");
};

/**
 * 确认保存
 */
const handleConfirm = async () => {
  if (!sampleData.value) {
    ElMessage.warning("样本数据异常");
    return;
  }

  if (!selectedItem.value) {
    ElMessage.warning("请选择检验项目");
    return;
  }

  if (!dilutionTimes.value || dilutionTimes.value <= 0) {
    ElMessage.warning("请输入稀释倍数");
    return;
  }

  if (tableData.value.length === 0) {
    ElMessage.warning("请先选检验项目");
    return;
  }

  // 原始值不能为空
  if (!selectedItem.value.originalValue) {
    ElMessage.warning("原始值不能为空");
    return;
  }

  loading.value = true;
  try {
    const params = {
      sampleId: sampleData.value.id,
      id: selectedItem.value.id,
      dilutionTimes: dilutionTimes.value
    };

    const res = await ybjy_left_ybcl_ybxs_save(params);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("稀释样本结果保存成功");
      visible.value = false;
      emits("refresh");
    }
  } catch (error) {
    console.error("保存失败:", error);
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
  sampleData.value = null;
};

// 表格列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "itemShortName", label: "简称", minWidth: 80 },
  { prop: "dilutionResult", label: "稀释结果", minWidth: 100 },
  { prop: "originalValue", label: "原始值", minWidth: 100 },
  { prop: "referenceRange", label: "参考范围", minWidth: 120 }
];

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 400px;
}

.sample-info {
  font-size: 14px;
  color: #333;
}
</style>
