<template>
  <div ref="wrapRef" :class="['xjpy-shyj-wrap', { 'xjpy-shyj-wrap-expanded': !isCollapsed }]">
    <div v-if="!isCollapsed" class="tab_style bg-white rounded border border-[#ebeef5]">
      <div class="">
        <el-tabs v-model="activeTab" class="tp-tabs">
          <el-tab-pane label="细菌评语" name="germComment">
            <div class="py-3 px-[16px]">
              <div class="flex items-center gap-2">
                <div class="text-[#606266] w-[80px] shrink-0">细菌评语</div>
                <el-input v-model="commentText" placeholder="请输入" />
              </div>

              <div class="flex items-center gap-2 mt-2">
                <div class="text-[#606266] w-[80px] shrink-0">耐药表型</div>
                <el-select v-model="resistanceText" placeholder="请选择" class="flex-1" clearable filterable collapse-tags multiple value-key="code">
                  <el-option v-for="opt in optionList" :key="opt.code" :label="opt.name" :value="opt" />
                </el-select>
              </div>

              <div class="mt-2 text-[#606266] flex justify-end items-center">
                <span>操作者:{{ operatorText }}</span>
                <span class="ml-4">操作时间:{{ operateTimeText }}</span>

                <el-button type="primary" class="ml-2" @click="emitSaveComment">保存</el-button>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="审核意见" name="auditComment">
            <div class="py-3 px-[16px]">
              <el-input v-model="reviewText" type="textarea" :rows="4" placeholder="请输入" />
              <div class="flex justify-end mt-2">
                <el-button type="primary" @click="emitSaveReview">保存</el-button>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <div class="bottom-toggle" :style="bottomToggleStyle" @mousedown="startDrag" @click="toggleCollapse">
      <el-icon class="bottom-toggle-icon">
        <ArrowDown v-if="!isCollapsed" />
        <ArrowUp v-else />
      </el-icon>
      <span>{{ isCollapsed ? "显示细菌评语/审核意见" : "隐藏细菌评语/审核意见" }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { ArrowDown, ArrowUp } from "@element-plus/icons-vue";

const props = defineProps({
  germComment: { type: String, default: "" },
  resistance: { type: Array, default: () => [] },
  resistanceOptions: { type: Array, default: () => [] },
  auditComment: { type: String, default: "" },
  operatorUser: { type: String, default: "" },
  operatorTime: { type: String, default: "" }
});

const emit = defineEmits(["update:germComment", "update:resistance", "update:auditComment", "save-germComment", "save-auditComment"]);

const activeTab = ref("germComment");
const isCollapsed = ref(true);
const wrapRef = ref(null);
const toggleOffsetX = ref(0);
const dragStartX = ref(0);
const dragStartOffsetX = ref(0);
const suppressClick = ref(false);

/**
 * 底部切换按钮横向偏移样式
 */
const bottomToggleStyle = computed(() => {
  return {
    transform: `translateX(${toggleOffsetX.value}px)`
  };
});

const commentText = computed({
  get: () => props.germComment,
  set: (val) => emit("update:germComment", val)
});

const optionList = computed(() => {
  return Array.isArray(props.resistanceOptions) ? props.resistanceOptions : [];
});

const resistanceText = computed({
  get: () => (Array.isArray(props.resistance) ? props.resistance : []),
  set: (val) => emit("update:resistance", Array.isArray(val) ? val : [])
});

const reviewText = computed({
  get: () => props.auditComment,
  set: (val) => emit("update:auditComment", val)
});

const operatorText = computed(() => props.operatorUser || "-");
const operateTimeText = computed(() => props.operatorTime || "-");

const emitSaveComment = () => {
  emit("save-germComment", { germComment: props.germComment, resistance: props.resistance });
};

const emitSaveReview = () => {
  emit("save-auditComment", { auditComment: props.auditComment });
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
.xjpy-shyj-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.xjpy-shyj-wrap-expanded::after {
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

:deep(.tp-tabs .el-tabs__nav-wrap::after) {
  height: 1px;
}

.tab_style {
  position: relative;
  border-radius: 8px;
  background: #fff;
  width: 100%;
  z-index: 21;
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
