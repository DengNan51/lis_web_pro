<template>
  <div class="h-full flex overflow-hidden p-[12px] pt-[8px]">
    <!-- 左侧：主内容区域 -->
    <div class="flex-1 flex flex-col overflow-hidden gap-[8px]">
      <div>
        <ButtonsComp :btn-config="btnConfig"></ButtonsComp>
      </div>

      <!-- 中间：大输入框 -->
      <div class="flex-1 overflow-hidden pb-0">
        <div v-if="generalResultInfo.itemName" class="h-full flex flex-col overflow-hidden">
          <div class="font-semibold mb-[8px]">{{ generalResultInfo.itemName }}</div>
          <el-input ref="inputRef" v-model="inputValue" type="textarea" :autosize="false" resize="none" placeholder="请输入报告值" class="flex-1 ybjg-large-input" />
        </div>
        <el-empty v-else description="请新增项目" />
      </div>
    </div>
    <!-- 模板引用弹框 -->
    <DialogYbjgTemplateQuote ref="dialogTemplateQuoteRef" @select="handleTemplateQuoteSelect" />
    <!-- 模板维护弹框 -->
    <DialogYbjgTemplateManage ref="dialogTemplateManageRef" />
    <!-- 新增项目弹框 -->
    <DialogAddItemV2 ref="dialogAddItemRef" @success="handleAddItemSuccess" />

    <!--<Teleport to="#wsw-tabs-right-slot">-->
    <!--  <div class="teleport-buttons-wrap">-->
    <!--    <ButtonsComp :btn-config="btnConfig"></ButtonsComp>-->
    <!--  </div>-->
    <!--</Teleport>-->
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
// 移除Vue3DraggableResizable依赖，使用原生JavaScript拖拽
import ButtonsComp from "../../../ButtonsComp/ButtonsComp.vue";
import DialogYbjgTemplateQuote from "./Dialog_ybjg_template_quote.vue";
import DialogYbjgTemplateManage from "./Dialog_ybjg_template_manage.vue";
import DialogAddItemV2 from "./Dialog_ybjg_addItem_v2.vue";
import {
  ybjg_generalResult, //一般结果文本查询
  ybjg_generalResult_save, //一般结果文本保存
  ybjg_delete //一般结果项目删除
} from "@/api/server/ybjy/ybjy_right_wsw";
import { emitter } from "@/utils/eventEmitter.js";
// 组件选项
defineOptions({
  name: "Tab_ybjg"
});

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  showGraphInfo: {
    type: Boolean,
    default: false
  },
  groupId: {
    type: [String, Number],
    default: null
  }
});
const dialogTemplateQuoteRef = ref();
const dialogTemplateManageRef = ref();
const dialogAddItemRef = ref();
const inputRef = ref();
const inputValue = ref("");
const generalResultInfo = ref({});

// 按钮配置
const btnConfig = computed(() => {
  const disabled = props.sampleData?.status == 1 ? false : true;
  return [
    {
      label: "保存",
      type: "primary",
      onClick: () => handleAction("保存"),
      disabled
    },
    {
      label: "模板引用",
      type: "primary",
      plain: true,
      onClick: () => handleAction("模板引用"),
      disabled
    },
    {
      label: "模板维护",
      type: "primary",
      plain: true,
      onClick: () => handleAction("模板维护"),
      disabled
    },
    {
      label: "新增项目",
      type: "primary",
      plain: true,
      onClick: () => handleAction("新增项目"),
      disabled,
      isHidden: !!generalResultInfo.value.itemName
    },
    {
      label: "删除",
      type: "danger",
      plain: true,
      onClick: () => handleAction("删除"),
      disabled: disabled || !generalResultInfo.value?.id
    }
  ];
});

// 清理旧的拖拽处理代码

// 移除不再需要的 handleColumnCommand 函数

// 按钮操作
const handleAction = (action) => {
  switch (action) {
    case "保存":
      handleSave();
      break;
    case "模板引用":
      dialogTemplateQuoteRef.value?.open(props.sampleData, props.groupId);
      break;
    case "模板维护":
      dialogTemplateManageRef.value?.open(props.sampleData, props.groupId);
      break;
    case "新增项目":
      dialogAddItemRef.value?.open(props.sampleData, props.groupId);
      break;
    case "删除":
      handleDeleteItem();
      break;
    default:
      ElMessage.info(`执行操作: ${action}`);
  }
};

/**
 * 查询结果文本转输入框值
 */
const getGeneralResultInputValue = (value) => {
  if (!value) {
    return "";
  }
  return value.replaceAll("\\n", "\n");
};

/**
 * 输入框值转保存值
 */
const getGeneralResultSubmitValue = (value) => {
  if (!value) {
    return value;
  }
  return value.replaceAll("\r\n", "\n").replaceAll("\n", "\\n");
};

/**
 * 清空当前一般结果
 */
const resetGeneralResult = () => {
  generalResultInfo.value = {};
  inputValue.value = "";
};

/**
 * 查询一般结果文本
 */
const loadGeneralResult = async () => {
  if (!props.sampleData?.id) {
    resetGeneralResult();
    return;
  }
  try {
    const res = await ybjg_generalResult({
      sampleId: props.sampleData.id,
      testGroupId: props.groupId
    });
    if (res.code != 200 && res.code != 0) {
      resetGeneralResult();
      ElMessage.error(res.message || "查询失败");
      return;
    }
    generalResultInfo.value = res.data || {};
    inputValue.value = getGeneralResultInputValue(res.data?.resultValue || "");
  } catch (error) {
    resetGeneralResult();
    console.error("查询一般结果失败:", error);
  }
};

// 保存一般结果文本
const handleSave = async () => {
  if (!props.sampleData?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }
  try {
    const res = await ybjg_generalResult_save({
      id: generalResultInfo.value?.id,
      applyReportId: generalResultInfo.value?.applyReportId,
      sampleId: props.sampleData.id,
      resultValue: getGeneralResultSubmitValue(inputValue.value)
    });
    if (res.code == 200 || res.code == 0) {
      ElMessage.success("保存成功");
      await loadGeneralResult();
      emitter.emit("onRefreshLeftTable");
      return;
    }
    ElMessage.error(res.message || "保存失败");
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
  }
};

/**
 * 删除当前一般结果项目
 */
const handleDeleteItem = async () => {
  if (!generalResultInfo.value?.id) {
    ElMessage.warning("暂无可删除项目");
    return;
  }
  try {
    const res = await ybjg_delete({
      ids: [generalResultInfo.value.id]
    });
    if (res.code == 200 || res.code == 0) {
      ElMessage.success("删除成功");
      await loadGeneralResult();
      emitter.emit("onRefreshLeftTable");
      return;
    }
    ElMessage.error(res.message || "删除失败");
  } catch (error) {
    console.error("删除失败:", error);
    ElMessage.error("删除失败");
  }
};

/**
 * 新增项目成功后刷新当前一般结果
 */
const handleAddItemSuccess = async () => {
  await loadGeneralResult();
  emitter.emit("onRefreshLeftTable");
};

/**
 * 模板引用双击后写入父组件输入框
 */
const handleTemplateQuoteSelect = (item) => {
  if (!generalResultInfo.value.itemName) {
    ElMessage.warning("请先新增项目");
    return;
  }
  const insertText = item?.label || "";
  if (!insertText) {
    return;
  }
  const textareaRef = inputRef.value?.textarea;
  if (!textareaRef) {
    inputValue.value = inputValue.value ? `${inputValue.value}\n${insertText}` : insertText;
    return;
  }
  const start = textareaRef.selectionStart || 0;
  const end = textareaRef.selectionEnd || start;
  const beforeText = inputValue.value.slice(0, start);
  const afterText = inputValue.value.slice(end);
  const isLineStart = start == 0 || inputValue.value.charAt(start - 1) == "\n";
  const content = `${isLineStart ? "" : "\n"}${insertText}`;
  inputValue.value = `${beforeText}${content}${afterText}`;
  nextTick(() => {
    const cursor = beforeText.length + content.length;
    textareaRef.focus();
    textareaRef.setSelectionRange(cursor, cursor);
  });
};

// 监听样本变化，刷新文本结果
watch(
  () => [props.sampleData?.id, props.groupId],
  ([sampleId]) => {
    if (!sampleId) {
      resetGeneralResult();
      return;
    }
    nextTick(() => {
      loadGeneralResult();
    });
  },
  { immediate: true }
);

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.id) {
    loadGeneralResult();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss">
// 全局 popover 样式优化（保留部分深度选择器样式）
:deep(.el-popper) {
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

:deep(.ybjg-blue-header .cell) {
  color: var(--el-color-primary);
}

// 单元格编辑样式
.cursor-pointer {
  // transition: all 0.2s ease;
  // border-radius: 4px;
  // margin: -2px;

  // &:hover {
  //   background-color: #f5f7fa;
  // }

  // &:active {
  //   background-color: #e8ecf1;
  // }
}

.teleport-buttons-wrap {
  height: 40px;
}

.teleport-buttons-wrap :deep(.buttons-comp) {
  height: 100%;
  border-bottom: 0;
}

.ybjg-large-input {
  height: 100%;
}

.ybjg-large-input :deep(.el-textarea) {
  height: 100%;
}

.ybjg-large-input :deep(.el-textarea__inner) {
  height: 100%;
  min-height: 100%;
}
</style>
