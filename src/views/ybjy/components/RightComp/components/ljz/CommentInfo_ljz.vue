<template>
  <div ref="wrapRef" :class="['comment-info-wrap', { 'comment-info-wrap-expanded': !isCollapsed }]">
    <div v-if="!isCollapsed" class="comment-info bg-white border border-[#e5e6eb] rounded-md">
      <!-- tabs右侧操作区 -->
      <div class="absolute right-0 top-0 text-gray-500 flex items-center gap-[12px] h-[40px]">
        <div class="info-text">操作人:{{ commentData.operatorUser || "  " }}</div>
        <div class="info-text">操作时间:{{ commentData.operatorTime || "  " }}</div>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
      <!-- Tabs切换 -->
      <el-tabs v-model="activeTab" class="comment-tabs">
        <!-- 细菌评语 Tab -->
        <el-tab-pane label="描述结果" name="bacteria">
          <div class="tab-content">
            <div class="">
              <el-input v-model="commentData.resultDescription" type="textarea" :rows="1" placeholder="请输入..." maxlength="500" show-word-limit />
            </div>
          </div>
        </el-tab-pane>

        <!-- 审核意见 Tab -->
        <el-tab-pane label="审核意见" name="review">
          <div class="tab-content">
            <div class="">
              <el-input v-model="commentData.auditComment" type="textarea" :rows="1" placeholder="请输入..." maxlength="500" show-word-limit />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="bottom-toggle" :style="bottomToggleStyle" @mousedown="startDrag" @click="toggleCollapse">
      <el-icon class="bottom-toggle-icon">
        <ArrowDown v-if="!isCollapsed" />
        <ArrowUp v-else />
      </el-icon>
      <span>{{ isCollapsed ? "显示描述结果/审核意见" : "隐藏描述结果/审核意见" }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown, ArrowUp } from "@element-plus/icons-vue";
import {
  ybjy_ty_ybjg_auditCommentGet, //描述结果/审核意见 查询
  ybjy_ty_ybjg_auditCommentSave //描述结果/审核意见 保存
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  // 评论数据
  commentInfo: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(["update:commentInfo", "save"]);

// 当前激活的 Tab
const activeTab = ref("bacteria");
const isCollapsed = ref(true);
const wrapRef = ref(null);
const toggleOffsetX = ref(0);
const dragStartX = ref(0);
const dragStartOffsetX = ref(0);
const suppressClick = ref(false);

// 评论数据
const commentData = ref({
  resultDescription: "",
  auditComment: "",
  operatorUser: "",
  operatorTime: ""
});

/**
 * 底部切换按钮横向偏移样式
 */
const bottomToggleStyle = computed(() => {
  return {
    transform: `translateX(${toggleOffsetX.value}px)`
  };
});

// 监听props变化，更新本地数据
watch(
  () => props.commentInfo,
  (newVal) => {
    if (newVal) {
      Object.assign(commentData.value, newVal);
    }
  },
  { immediate: true, deep: true }
);

/**
 * 加载描述结果/审核意见
 */
const loadCommentData = async () => {
  if (!props.sampleData?.id) {
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_auditCommentGet({
      sampleId: props.sampleData.id
    });

    if (res.code == 200 && res.data) {
      // 描述结果对应 resultDescription
      commentData.value.resultDescription = res.data.resultDescription || "";
      // 审核意见对应 auditComment
      commentData.value.auditComment = res.data.auditComment || "";
      // 更新操作人信息
      commentData.value.operatorUser = res.data.operatorUser;
      commentData.value.operatorTime = res.data.operatorTime;
      commentData.value.id = res.data.id;
    }
  } catch (error) {
    console.error("加载描述结果/审核意见失败:", error);
  }
};

// 监听sampleData变化
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal?.id) {
      loadCommentData();
    }
  },
  { immediate: true }
);

// 监听本地数据变化，向外传递
watch(
  commentData,
  (newVal) => {
    emit("update:commentInfo", { ...newVal });
  },
  { deep: true }
);

// 保存评语
const handleSave = async () => {
  const currentComment = activeTab.value == "bacteria" ? commentData.value.resultDescription : commentData.value.auditComment;

  if (!currentComment?.trim()) {
    ElMessage.warning(`请输入${activeTab.value == "bacteria" ? "描述结果" : "审核意见"}`);
    return;
  }

  if (!props.sampleData?.id) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const saveData = {
      sampleId: props.sampleData.id,
      id: commentData.value.id,
      resultDescription: commentData.value.resultDescription,
      auditComment: commentData.value.auditComment
    };

    const res = await ybjy_ty_ybjg_auditCommentSave(saveData);

    if (res.code == 200) {
      // 更新操作时间
      commentData.value.operatorTime = new Date()
        .toLocaleString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        })
        .replace(/\//g, ".")
        .replace(",", "");

      emit("save", { ...commentData.value, activeTab: activeTab.value });
      ElMessage.success(`${activeTab.value == "bacteria" ? "描述结果" : "审核意见"}保存成功`);
      // 保存成功后，重新查询数据刷新
      await loadCommentData();
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  }
};

/**
 * 根据容器宽度限制拖拽范围
 */
const getMaxOffsetX = () => {
  const wrapWidth = wrapRef.value?.clientWidth || 0;
  const toggleWidth = 180;
  const maxOffsetX = (wrapWidth - toggleWidth) / 2;
  return maxOffsetX > 0 ? maxOffsetX : 0;
};

/**
 * 拖拽中更新按钮横向位置
 */
const handleDrag = (event) => {
  const moveX = event.clientX - dragStartX.value;
  const nextOffsetX = dragStartOffsetX.value + moveX;
  const maxOffsetX = getMaxOffsetX();
  const offsetX = Math.min(Math.max(nextOffsetX, -maxOffsetX), maxOffsetX);
  toggleOffsetX.value = offsetX;
  if (Math.abs(moveX) > 3) {
    suppressClick.value = true;
  }
};

/**
 * 结束拖拽并移除全局事件
 */
const stopDrag = () => {
  window.removeEventListener("mousemove", handleDrag);
  window.removeEventListener("mouseup", stopDrag);
};

/**
 * 开始横向拖拽底部切换按钮
 */
const startDrag = (event) => {
  dragStartX.value = event.clientX;
  dragStartOffsetX.value = toggleOffsetX.value;
  suppressClick.value = false;
  window.addEventListener("mousemove", handleDrag);
  window.addEventListener("mouseup", stopDrag);
};

/**
 * 切换底部评语区域显示状态
 */
const toggleCollapse = () => {
  if (suppressClick.value) {
    suppressClick.value = false;
    return;
  }
  isCollapsed.value = !isCollapsed.value;
};

onBeforeUnmount(() => {
  stopDrag();
});
</script>

<style scoped lang="scss">
.comment-info-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.comment-info-wrap-expanded::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 42px;
  background: #fff;
  border-radius: 0 0 8px 8px;
  z-index: 20;
}

.comment-info {
  position: relative;
  width: 100%;
  z-index: 21;

  .tabs-extra {
    position: absolute;
    //top: 8px;
    right: 0;
    z-index: 2;

    .info-text {
      min-width: 80px;
    }
  }

  :deep(.el-tabs__header) {
    margin-bottom: 0;
    padding-right: 260px;
    padding-left: 0;
  }

  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background-color: #e5e6eb;
  }

  :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 0 20px;
    height: 40px;
    line-height: 40px;
  }

  :deep(.el-tabs__content) {
    padding: 0;
  }

  .tab-content {
    padding: 8px 0;
    padding-bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  :deep(.el-textarea__inner) {
    resize: none;
  }

  :deep(.el-input__count) {
    background: transparent;
    font-size: 12px;
  }
}

.bottom-toggle {
  position: relative;
  min-width: 180px;
  height: 28px;
  margin-top: 4px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1px solid #dcdfe6;
  border-radius: 14px;
  background: #fff;
  color: #606266;
  font-size: 12px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  z-index: 22;
}

.bottom-toggle-icon {
  color: #409eff;
}
</style>
