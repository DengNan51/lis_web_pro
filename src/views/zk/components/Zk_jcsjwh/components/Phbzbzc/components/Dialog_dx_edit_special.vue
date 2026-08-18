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
          <div class="text-xs text-gray-400 mt-1">提示：多个结果使用分号(;)间隔，范围支持1~3、1+~3+或+1~+3</div>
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
// 原规则：失控类型允许重复，其他类型保持唯一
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
 * 解析并校验定性结果范围
 */
const parseResultRange = (resultText) => {
  if (!resultText.includes("~")) {
    return {
      isRange: false,
      valid: true
    };
  }

  const rangeList = resultText.split("~");
  if (rangeList.length != 2) {
    return {
      isRange: true,
      valid: false,
      message: "范围格式不正确，请使用1~3、1+~3+或+1~+3"
    };
  }

  const startText = rangeList[0].trim();
  const endText = rangeList[1].trim();
  const startNumberFirstMatch = startText.match(/^(\d+)([^\d\s]*)$/);
  const endNumberFirstMatch = endText.match(/^(\d+)([^\d\s]*)$/);
  const startNumberLastMatch = startText.match(/^([^\d\s]+)(\d+)$/);
  const endNumberLastMatch = endText.match(/^([^\d\s]+)(\d+)$/);
  if ((!startNumberFirstMatch && !startNumberLastMatch) || (!endNumberFirstMatch && !endNumberLastMatch)) {
    return {
      isRange: true,
      valid: false,
      message: "范围两端必须是数字、数字+后缀或后缀+数字，例如1~3、1+~3+或+1~+3"
    };
  }

  if ((startNumberFirstMatch && endNumberLastMatch) || (startNumberLastMatch && endNumberFirstMatch)) {
    return {
      isRange: true,
      valid: false,
      message: "范围两端的数字位置必须一致"
    };
  }

  let startValue;
  let endValue;
  let suffix;
  let position;
  if (startNumberFirstMatch && endNumberFirstMatch) {
    startValue = Number(startNumberFirstMatch[1]);
    endValue = Number(endNumberFirstMatch[1]);
    suffix = startNumberFirstMatch[2];
    position = "after";
    if (suffix != endNumberFirstMatch[2]) {
      return {
        isRange: true,
        valid: false,
        message: "范围两端的后缀必须相同"
      };
    }
  } else {
    startValue = Number(startNumberLastMatch[2]);
    endValue = Number(endNumberLastMatch[2]);
    suffix = startNumberLastMatch[1];
    position = "before";
    if (suffix != endNumberLastMatch[1]) {
      return {
        isRange: true,
        valid: false,
        message: "范围两端的前缀必须相同"
      };
    }
  }

  if (startValue > endValue) {
    return {
      isRange: true,
      valid: false,
      message: "范围起始值不能大于结束值"
    };
  }

  return {
    isRange: true,
    valid: true,
    startValue,
    endValue,
    suffix,
    position
  };
};

/**
 * 校验定性结果输入格式
 */
const validateResultInput = (resultText) => {
  // 统一禁止逗号等分隔符，多个结果必须使用分号
  if (/[，,、]/.test(resultText)) {
    return "输入多个定性结果时，请使用分号(;)间隔";
  }

  const resultList = resultText.split(";").map((item) => item.trim());
  // 使用分号时，不允许出现空结果
  if (resultText.includes(";") && resultList.some((item) => !item)) {
    return "定性结果格式不正确，请检查分号间隔是否存在空项";
  }

  for (let i = 0; i < resultList.length; i++) {
    const rangeInfo = parseResultRange(resultList[i]);
    if (!rangeInfo.valid) {
      return rangeInfo.message;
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
 * 将范围结果展开为实际定性结果值
 */
const expandResultList = (resultText) => {
  const resultList = splitResultList(resultText);
  const expandedList = [];
  resultList.forEach((result) => {
    const rangeInfo = parseResultRange(result);
    if (!rangeInfo.isRange) {
      expandedList.push(result);
      return;
    }

    for (let value = rangeInfo.startValue; value <= rangeInfo.endValue; value++) {
      expandedList.push(rangeInfo.position == "before" ? `${rangeInfo.suffix}${value}` : `${value}${rangeInfo.suffix}`);
    }
  });
  return expandedList;
};

/**
 * 解析数字结果，按实际数值校验，避免字符串包含关系误判
 */
const parseNumericResult = (resultText) => {
  const numberFirstMatch = resultText.match(/^(\d+)([^\d\s]*)$/);
  if (numberFirstMatch) {
    return {
      isNumeric: true,
      value: Number(numberFirstMatch[1]),
      mark: numberFirstMatch[2]
    };
  }

  const numberLastMatch = resultText.match(/^([^\d\s]+)(\d+)$/);
  if (numberLastMatch) {
    return {
      isNumeric: true,
      value: Number(numberLastMatch[2]),
      mark: numberLastMatch[1]
    };
  }

  return {
    isNumeric: false
  };
};

/**
 * 校验定性结果之间不能存在包含关系
 */
const hasResultContainment = (list) => {
  const resultList = [];
  list.forEach((item) => {
    expandResultList(item.result).forEach((result) => {
      resultList.push(result);
    });
  });

  for (let i = 0; i < resultList.length; i++) {
    for (let j = i + 1; j < resultList.length; j++) {
      const currentNumericResult = parseNumericResult(resultList[i]);
      const nextNumericResult = parseNumericResult(resultList[j]);
      if (currentNumericResult.isNumeric && nextNumericResult.isNumeric) {
        if (currentNumericResult.value == nextNumericResult.value && currentNumericResult.mark == nextNumericResult.mark) {
          return true;
        }
        continue;
      }
      if (resultList[i].includes(resultList[j]) || resultList[j].includes(resultList[i])) {
        return true;
      }
    }
  }
  return false;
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
  // 原规则：失控可以多个，其他类型只能存在一个
  // if (currentType.value != MULTIPLE_TYPE && specialList.value.some((item) => item.type == currentType.value)) {
  //   ElMessage.warning(`${TYPE_CONFIG_MAP[currentType.value]?.label || "该类型"}只能存在一个`);
  //   return;
  // }

  // 新增时校验定性结果之间不能存在包含关系
  if (hasResultContainment([...specialList.value, { result: trimmedResult }])) {
    ElMessage.warning("定性结果之间不能存在包含关系");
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
  // 原规则：失控可以多个，其他类型只能有一个
  // const typeSet = new Set();
  // for (let i = 0; i < specialList.value.length; i++) {
  //   const item = specialList.value[i];
  //   if (item.type != MULTIPLE_TYPE && typeSet.has(item.type)) {
  //     ElMessage.warning(`${TYPE_CONFIG_MAP[item.type]?.label || "该类型"}只能存在一个`);
  //     return;
  //   }
  //   if (item.type != MULTIPLE_TYPE) {
  //     typeSet.add(item.type);
  //   }
  // }

  // 保存时校验定性结果之间不能存在包含关系
  if (hasResultContainment(specialList.value)) {
    ElMessage.warning("定性结果之间不能存在包含关系");
    return;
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
