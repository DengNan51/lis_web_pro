<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-26 10:31:00
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-05 16:25:33
 * @FilePath: \lis_web\src\views\ybcl\components\ButtonsComp\ButtonsComp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="buttons-comp bg-white border-b border-[#e5e6eb]" :class="{ 'img-style': styleType === 'img' }">
    <div class="flex items-center justify-between gap-[8px]">
      <!-- 左侧：按钮群 -->
      <div class="flex items-center flex-wrap" :style="{ gap: styleType === 'img' ? '0' : '12px' }">
        <template v-for="(btn, index) in visibleBtnConfig" :key="index">
          <!-- 下拉按钮 -->
          <el-dropdown v-if="btn.isDropdown" @command="(command) => handleDropdownCommand(command, btn)" v-bind="btn.dropdownProps">
            <div class="btn-item" :class="{ 'has-badge': btn.badgeCount }">
              <img v-if="styleType === 'img' && btn.url" :src="getImageUrl(btn.url)" alt="" class="btn-img" />
              <el-button :type="btn.type || 'default'" :plain="btn.plain" :disabled="btn.disabled" :link="styleType === 'img'" :loading="btn.loading" v-bind="mergeButtonProps(btn.buttonProps)">
                {{ btn.label }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <span v-if="btn.badgeCount" class="btn-corner-badge">{{ btn.badgeCount }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="(item, idx) in getVisibleDropdownItems(btn.items)" :key="idx" :command="item.originalIndex" :disabled="item?.disabled">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- 普通按钮 -->
          <div v-else class="btn-item" :class="{ 'is-disabled': btn.disabled, 'has-badge': btn.badgeCount }" @click.stop="btn.onClick">
            <img v-if="styleType === 'img' && btn.url" :src="getImageUrl(btn.url)" alt="" class="btn-img" />
            <el-button :type="btn.type || 'default'" :plain="btn.plain" :disabled="btn.disabled" :link="styleType === 'img'" :loading="btn.loading" v-bind="mergeButtonProps(btn.buttonProps)">
              {{ btn.label }}
            </el-button>
            <span v-if="btn.badgeCount" class="btn-corner-badge">{{ btn.badgeCount }}</span>
          </div>
        </template>
      </div>

      <!-- 右侧：插槽内容（仅当有插槽内容时显示） -->
      <div v-if="$slots.right" class="flex items-center gap-4">
        <slot name="right"></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAttrs, computed } from "vue";
import { ArrowDown } from "@element-plus/icons-vue";

const props = defineProps({
  // 按钮配置列表
  btnConfig: {
    type: Array,
    default: () => []
  },
  // 样式类型：'img' 表示图标按钮样式
  styleType: {
    type: String,
    default: ""
  }
});

// 过滤按钮：父级隐藏时不显示；下拉按钮没有可见子项时也不显示
const visibleBtnConfig = computed(() => {
  return props.btnConfig.filter((btn) => {
    if (btn.isHidden) return false;
    if (!btn.isDropdown) return true;
    return getVisibleDropdownItems(btn.items).length;
  });
});

// 不再需要emit，因为右侧内容通过插槽传入

// 将外部传入到组件的 attrs 合并到每个按钮上，避免模板中多次 v-bind 报重复属性
const attrs = useAttrs();
const mergeButtonProps = (localProps) => {
  const { type, plain, disabled, loading, ...restLocal } = localProps || {};
  const { type: a1, plain: a2, disabled: a3, loading: a4, ...restAttrs } = attrs || {};
  return { ...restAttrs, ...restLocal };
};

// 获取可见的下拉菜单项（过滤 isHidden）并保留原始索引
const getVisibleDropdownItems = (items) => {
  if (!items) return [];
  return items.map((item, index) => ({ ...item, originalIndex: index })).filter((item) => !item.isHidden);
};

// 下拉按钮命令处理
const handleDropdownCommand = (originalIndex, btn) => {
  const items = btn.items;
  if (items && items[originalIndex] && typeof items[originalIndex].onClick === "function") {
    items[originalIndex].onClick();
  }
};

// 处理图片路径：支持本地路径（@/assets）和 http 路径
const getImageUrl = (url) => {
  if (!url) return "";

  // 如果是 http/https 路径，直接返回
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  // 如果是本地路径（@/ 开头），转换为相对路径
  if (url.startsWith("@/")) {
    // Vite 中使用 new URL 处理静态资源
    // @/assets/image/xxx.svg -> ../../../../assets/image/xxx.svg
    // ButtonsComp.vue 位于 src/views/ybjy/components/ButtonsComp/，需要回退 4 层到 src
    const relativePath = url.replace("@/", "../../../../");
    try {
      return new URL(relativePath, import.meta.url).href;
    } catch (error) {
      console.warn("图片路径转换失败:", url, error);
      return url;
    }
  }

  // 其他情况直接返回
  return url;
};

// 事件处理函数已移除，右侧内容通过插槽传入
</script>

<style scoped lang="scss">
.buttons-comp {
  height: 100%;

  > .flex {
    height: 100%;
  }

  .btn-item {
    position: relative;
    display: inline-flex;
    align-items: center;

    &.has-badge {
      margin-right: 6px;
    }
  }

  .btn-corner-badge {
    position: absolute;
    top: -4px;
    right: -6px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: #f56c6c;
    color: #fff;
    font-size: 12px;
    line-height: 16px;
    text-align: center;
    pointer-events: none;
    box-sizing: border-box;
  }

  :deep(.el-button) {
    //height: 24px;
    padding: 0 11px;
    display: inline-flex;
    align-items: center;
    gap: 4px;

    .el-icon--right {
      font-size: 12px;
      margin-left: 8px;
    }

    .btn-icon {
      width: 16px;
      height: 16px;
      object-fit: contain;
      flex-shrink: 0;
    }
  }

  :deep(.el-checkbox) {
    --el-checkbox-font-size: 14px;
  }

  // 图标按钮样式
  &.img-style {
    // 按钮容器样式（图标+文字的包装div）
    .btn-item {
      height: 24px;
      padding: 0 8px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 14px;
      &:hover {
        background: #f5f7fa;

        .btn-img {
          opacity: 0.85;
        }
      }

      &:active {
        background: #e8eaed;
      }

      // 图标样式
      .btn-img {
        width: 20px;
        height: 20px;
        margin-right: 4px;
        flex-shrink: 0;
        transition: opacity 0.2s;
      }
    }

    // TAT监控专用按钮：图标、文字、角标按设计稿绝对定位
    &.btn-item--tat {
      position: relative;
      width: 120px;
      height: 31px;
      padding: 0;
      background: transparent;

      &:hover,
      &:active {
        background: transparent;
      }

      .btn-tat-badge-wrap {
        display: inline-flex;
        align-items: center;
        width: 100%;
        height: 100%;
        line-height: 0;
      }

      .btn-tat-content {
        position: relative;
        display: inline-block;
        width: 100%;
        height: 100%;
        padding-right: 14px;
      }

      .btn-tat-icon {
        position: absolute;
        left: 0;
        top: 2px;
        width: 28px;
        height: 28px;
        flex-shrink: 0;
      }

      .btn-tat-label {
        position: absolute;
        left: 59.5px;
        top: 15px;
        transform: translate(-50%, -50%);
        font-family: "PingFang SC", sans-serif;
        font-size: 14px;
        line-height: 22px;
        font-weight: 400;
        color: rgba(0, 0, 0, 0.9);
        white-space: nowrap;
      }

      :deep(.el-badge__content.is-fixed) {
        top: 2px;
        right: 0;
      }
    }

    // link 样式的按钮
    :deep(.el-button) {
      height: auto;
      line-height: 1.2;
      padding: 0;
      border: none;
      // 顶部工具栏文字统一保持 14px，外层高度继续跟随页面 40px 容器
      font-size: 14px;
      font-weight: normal;
      color: #333;
      background: transparent !important;

      &:hover,
      &:active,
      &:focus {
        background: transparent !important;
        border: none !important;
        color: #333 !important;
      }

      // 下拉图标样式
      .el-icon--right {
        margin-left: 2px;
        width: 24px;
        height: 24px;
        font-size: 12px;
      }

      // 覆盖所有 type 样式
      &.el-button--primary,
      &.el-button--success,
      &.el-button--warning,
      &.el-button--danger,
      &.el-button--info {
        color: #333 !important;
        background: transparent !important;
        border: none !important;

        &:hover,
        &:active,
        &:focus {
          color: #333 !important;
          background: transparent !important;
          border: none !important;
        }
      }
    }

    // 下拉按钮特殊处理
    :deep(.el-dropdown) {
      .btn-item {
        display: inline-flex;
        align-items: center;
      }
    }
  }
}
:deep(.el-button + .el-button) {
  // margin-left: 0px;
}
</style>
