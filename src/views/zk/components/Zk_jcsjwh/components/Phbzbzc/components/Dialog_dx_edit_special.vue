specialList
<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-31 11:40:00
 * @Description: 定性-特殊处理编辑弹框
-->
<template>
  <el-dialog v-model="visible" title="特殊处理编辑" width="900px" :before-close="handleClose" :close-on-click-modal="false">
    <div class="flex gap-4 h-[500px]">
      <!-- 左侧列表区域 -->
      <div class="flex-1 border rounded-md p-2 flex flex-col">
        <draggable v-model="specialList" item-key="result" class="flex-1 overflow-y-auto space-y-1 p-1">
          <template #item="{ element, index }">
            <div :class="['p-3 rounded cursor-pointer transition-all flex items-center gap-2', selectedIndex == index ? 'ring-2 ring-blue-500' : '', getItemClass(element.type)]" @click="handleSelectItem(index)">
              <span class="drag-handle select-none cursor-move opacity-80 hover:opacity-100">⋮⋮</span>
              <span class="flex-1">{{ element.label }}:{{ element.result }}</span>
            </div>
          </template>
          <template #footer>
            <el-empty v-if="specialList.length == 0" description="暂无数据" :image-size="80" />
          </template>
        </draggable>
      </div>

      <!-- 右侧操作区域 -->
      <div class="w-[400px] border rounded-md p-4 flex flex-col">
        <div class="mb-4">
          <div class="text-sm text-gray-600 mb-2">类型</div>
          <el-radio-group v-model="currentType" class="flex">
            <el-radio v-for="(item, index) in typeOptions" :key="index" :value="item.value">{{ item.label }}</el-radio>
          </el-radio-group>
        </div>

        <div class="mb-4">
          <div class="text-sm text-gray-600 mb-2">定性结果</div>
          <el-input v-model="currentResult" placeholder="请输入定性结果" />
          <div class="text-xs text-gray-400 mt-1">提示：多个结果可使用分号(;)间隔，范围使用(~)</div>
        </div>

        <div class="flex-1"></div>

        <el-button v-if="selectedIndex == null" type="primary" class="w-full" @click="handleSubmit">新增</el-button>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <template #footer>
      <div class="flex justify-between">
        <div class="flex gap-2">
          <el-button @click="handleMoveUp" :disabled="!canMoveUp">向上</el-button>
          <el-button @click="handleMoveDown" :disabled="!canMoveDown">向下</el-button>
          <el-button type="danger" @click="handleDelete" :disabled="selectedIndex == null">删除</el-button>
        </div>
        <div class="flex gap-2">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { cloneDeep } from "lodash";
import draggable from "vuedraggable";

const visible = ref(false);
const specialList = ref([]); // 左侧列表数据
const selectedIndex = ref(null); // 当前选中的索引
const currentType = ref(""); // 当前选择的类型（默认不选中）
const currentResult = ref(""); // 当前输入的定性结果
const rowIndex = ref(null); // 当前行在表格中的索引
const updateCallback = ref(null); // 更新specialInfo的回调函数

// 类型配置统一收口，避免颜色、文案、样式维护多份
const TYPE_CONFIG_MAP = {
  1: {
    label: "靶值",
    color: "#22c55e",
    className: "bg-green-500 text-white hover:bg-green-600"
  },
  2: {
    label: "失控",
    color: "#ef4444",
    className: "bg-red-500 text-white hover:bg-red-600"
  },
  3: {
    label: "警告",
    color: "#eab308",
    className: "bg-yellow-500 text-white hover:bg-yellow-600"
  },
  4: {
    label: "在控",
    color: "#6b7280",
    className: "bg-gray-500 text-white hover:bg-gray-600"
  }
};
const typeOptions = Object.keys(TYPE_CONFIG_MAP).map((value) => {
  return {
    value,
    label: TYPE_CONFIG_MAP[value].label
  };
});
// 从上到下展示顺序：失控、警告、在控、靶值（对应从下到上：靶值、在控、警告、失控）
const TYPE_ORDER = ["2", "3", "4", "1"];
// 失控类型允许重复，其他类型保持唯一
const MULTIPLE_TYPE = "2";

// 统一补齐动态面板项结构，确保颜色会被保存
const formatSpecialItem = (item) => {
  return {
    label: item.label,
    type: item.type,
    result: item.result,
    color: TYPE_CONFIG_MAP[item.type]?.color || ""
  };
};

const sortSpecialList = () => {
  specialList.value.sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type));
};

/**
 * 校验定性结果输入格式
 */
const validateResultInput = (resultText) => {
  // 统一禁止逗号等分隔符，多个结果必须使用分号
  if (/[，,、]/.test(resultText)) {
    return "输入多个定性结果时，请使用分号(;)间隔";
  }
  // 使用分号时，不允许出现空结果
  if (resultText.includes(";")) {
    const resultList = resultText.split(";").map((item) => item.trim());
    if (resultList.some((item) => !item)) {
      return "定性结果格式不正确，请检查分号间隔是否存在空项";
    }
  }
  return "";
};

/**
 * 拆分定性结果（分号分隔）
 */
const splitResultList = (resultText) => {
  return resultText
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item);
};

/**
 * 判断是否可以上移
 */
const canMoveUp = computed(() => {
  return selectedIndex.value != null && selectedIndex.value > 0;
});

/**
 * 判断是否可以下移
 */
const canMoveDown = computed(() => {
  return selectedIndex.value != null && selectedIndex.value < specialList.value.length - 1;
});

const resetCurrentForm = () => {
  selectedIndex.value = null;
  currentType.value = "";
  currentResult.value = "";
};

/**
 * 根据类型获取样式类
 */
const getItemClass = (type) => {
  return TYPE_CONFIG_MAP[type]?.className || "bg-white hover:bg-gray-50";
};

/**
 * 选中列表项
 */
const handleSelectItem = (index) => {
  if (selectedIndex.value == index) {
    resetCurrentForm();
    return;
  }

  selectedIndex.value = index;
  const item = specialList.value[index];
  // 回显到右侧
  currentType.value = item.type;
  currentResult.value = item.result;
};

/**
 * 新增
 */
const handleSubmit = () => {
  if (selectedIndex.value != null) {
    ElMessage.warning("当前为实时编辑状态，取消选中后可新增");
    return;
  }
  if (!currentType.value) {
    ElMessage.warning("请选择类型");
    return;
  }

  const trimmedResult = currentResult.value.trim();
  if (!trimmedResult) {
    ElMessage.warning("请输入定性结果");
    return;
  }
  const validateMessage = validateResultInput(trimmedResult);
  if (validateMessage) {
    ElMessage.warning(validateMessage);
    return;
  }
  const currentResultList = splitResultList(trimmedResult);

  // 失控可以多个，其他类型只能存在一个
  if (currentType.value != MULTIPLE_TYPE && specialList.value.some((item) => item.type == currentType.value)) {
    ElMessage.warning(`${TYPE_CONFIG_MAP[currentType.value]?.label || "该类型"}只能存在一个`);
    return;
  }

  // 分号拆分后的任一结果都不能重复（不限制类型）
  if (
    specialList.value.some((item, index) => {
      const existResultList = splitResultList(item.result);
      return currentResultList.some((result) => existResultList.includes(result));
    })
  ) {
    ElMessage.warning("该定性结果已存在，不能重复添加");
    return;
  }

  const currentItem = {
    label: TYPE_CONFIG_MAP[currentType.value]?.label || "",
    type: currentType.value,
    result: trimmedResult,
    color: TYPE_CONFIG_MAP[currentType.value]?.color || ""
  };

  specialList.value.push(currentItem);
  ElMessage.success("新增成功");

  sortSpecialList();
  // 保留当前类型，方便连续新增相同类型的定性结果
  selectedIndex.value = null;
  currentResult.value = "";
};

/**
 * 实时同步当前选中项，取消“保存编辑”步骤
 */
const syncCurrentItemRealtime = () => {
  if (selectedIndex.value == null) return;
  const item = specialList.value[selectedIndex.value];
  if (!item) return;
  if (!currentType.value) return;
  item.type = currentType.value;
  item.label = TYPE_CONFIG_MAP[currentType.value]?.label || "";
  item.color = TYPE_CONFIG_MAP[currentType.value]?.color || "";
  item.result = currentResult.value;
};

/**
 * 向上移动
 */
const handleMoveUp = () => {
  if (!canMoveUp.value) return;

  const index = selectedIndex.value;
  const temp = specialList.value[index];
  specialList.value[index] = specialList.value[index - 1];
  specialList.value[index - 1] = temp;
  selectedIndex.value = index - 1;
};

/**
 * 向下移动
 */
const handleMoveDown = () => {
  if (!canMoveDown.value) return;

  const index = selectedIndex.value;
  const temp = specialList.value[index];
  specialList.value[index] = specialList.value[index + 1];
  specialList.value[index + 1] = temp;
  selectedIndex.value = index + 1;
};

/**
 * 删除
 */
const handleDelete = () => {
  if (selectedIndex.value == null) return;

  ElMessageBox.confirm("确定要删除该项吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(() => {
      specialList.value.splice(selectedIndex.value, 1);
      resetCurrentForm();
      ElMessage.success("删除成功");
    })
    .catch(() => {});
};

/**
 * 保存 - 前端保存，更新specialInfo
 */
const handleSave = async () => {
  if (specialList.value.length == 0) {
    ElMessage.warning("请至少添加一项");
    return;
  }
  // 保存前校验列表中每一项，避免实时编辑后出现非法数据
  for (let i = 0; i < specialList.value.length; i++) {
    const item = specialList.value[i];
    if (!item.type) {
      ElMessage.warning(`第${i + 1}项类型不能为空`);
      return;
    }
    const resultText = item.result ? item.result.trim() : "";
    if (!resultText) {
      ElMessage.warning(`第${i + 1}项定性结果不能为空`);
      return;
    }
    const validateMessage = validateResultInput(resultText);
    if (validateMessage) {
      ElMessage.warning(`第${i + 1}项${validateMessage}`);
      return;
    }
  }
  // 保存前校验：失控可以多个，其他类型只能有一个
  const typeSet = new Set();
  for (let i = 0; i < specialList.value.length; i++) {
    const item = specialList.value[i];
    if (item.type != MULTIPLE_TYPE && typeSet.has(item.type)) {
      ElMessage.warning(`${TYPE_CONFIG_MAP[item.type]?.label || "该类型"}只能存在一个`);
      return;
    }
    if (item.type != MULTIPLE_TYPE) {
      typeSet.add(item.type);
    }
  }
  // 保存前校验：所有结果项不能重复（不限制类型）
  const resultSet = new Set();
  for (let i = 0; i < specialList.value.length; i++) {
    const item = specialList.value[i];
    const resultList = splitResultList(item.result);
    for (let j = 0; j < resultList.length; j++) {
      const result = resultList[j];
      if (resultSet.has(result)) {
        ElMessage.warning("该定性结果已存在，不能重复添加");
        return;
      }
      resultSet.add(result);
    }
  }

  try {
    // 前端保存：调用回调函数更新父组件的specialInfo
    // 传递行索引，准确定位表格数据
    if (updateCallback.value && rowIndex.value != null) {
      updateCallback.value(rowIndex.value, specialList.value);
    }

    ElMessage.success("保存成功");
    handleClose();
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
  }
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  visible.value = false;
  // 清空数据
  specialList.value = [];
  resetCurrentForm();
  rowIndex.value = null;
  updateCallback.value = null;
};

/**
 * 打开弹框
 * @param {Object} row - 行数据，包含specialInfo字段
 * @param {Number} index - 行在表格中的索引
 * @param {Function} callback - 更新specialInfo的回调函数
 */
const open = async (row, index, callback) => {
  visible.value = true;
  rowIndex.value = index;
  updateCallback.value = callback;

  // 从行数据的specialInfo字段中读取数据
  if (row && row.dynamicPanelJson) {
    // dynamicPanelJson 是json字符串 需要转成list
    specialList.value = cloneDeep(JSON.parse(row.dynamicPanelJson)).map(formatSpecialItem); // 深拷贝并补齐颜色
  } else {
    // 如果没有specialInfo，使用空数组
    specialList.value = [];
  }
};

// 监听弹框打开，重置选中状态
watch(visible, (newVal) => {
  if (newVal) {
    selectedIndex.value = null;
    currentType.value = "";
    currentResult.value = "";
  }
});

watch([currentType, currentResult], () => {
  syncCurrentItemRealtime();
});

defineExpose({ open });
</script>

<style scoped>
.sortable-ghost {
  opacity: 0.6;
}
</style>
