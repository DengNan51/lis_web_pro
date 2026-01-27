<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-26 10:31:00
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-26 18:10:03
 * @FilePath: \lis_web\src\views\ybcl\components\ButtonsComp\ButtonsComp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="buttons-comp bg-white border-b border-[#e5e6eb] px-[12px] py-[8px]">
    <div class="flex items-center justify-between">
      <!-- 左侧：按钮群 -->
      <div class="flex items-center gap-2 flex-wrap">
        <template v-for="(btn, index) in btnConfig" :key="index">
          <!-- 下拉按钮 -->
          <el-dropdown v-if="btn.isDropdown" @command="(command) => handleDropdownCommand(command, btn.items)" v-bind="btn.dropdownProps">
            <el-button :type="btn.type || 'default'" :plain="btn.plain" :disabled="btn.disabled" :loading="btn.loading" v-bind="mergeButtonProps(btn.buttonProps)">
              {{ btn.label }}
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="(item, idx) in btn.items" :key="idx" :command="idx" :disabled="item?.disabled">
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <!-- 普通按钮 -->
          <el-button v-else :type="btn.type || 'default'" :plain="btn.plain" :disabled="btn.disabled" :loading="btn.loading" @click="btn.onClick" v-bind="mergeButtonProps(btn.buttonProps)">
            {{ btn.label }}
          </el-button>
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
import { useAttrs } from "vue";
import { ArrowDown } from "@element-plus/icons-vue";

const props = defineProps({
  // 按钮配置列表
  btnConfig: {
    type: Array,
    default: () => []
  }
});

// 不再需要emit，因为右侧内容通过插槽传入

// 将外部传入到组件的 attrs 合并到每个按钮上，避免模板中多次 v-bind 报重复属性
const attrs = useAttrs();
const mergeButtonProps = (localProps) => {
  const { type, plain, disabled, loading, ...restLocal } = localProps || {};
  const { type: a1, plain: a2, disabled: a3, loading: a4, ...restAttrs } = attrs || {};
  return { ...restAttrs, ...restLocal };
};

// 下拉按钮命令处理
const handleDropdownCommand = (index, items) => {
  if (items && items[index] && typeof items[index].onClick === "function") {
    items[index].onClick();
  }
};

// 事件处理函数已移除，右侧内容通过插槽传入
</script>

<style scoped lang="scss">
.buttons-comp {
  :deep(.el-button) {
    height: 32px;
    padding: 0 15px;
  }

  :deep(.el-checkbox) {
    --el-checkbox-font-size: 14px;
  }
}
:deep(.el-button + .el-button) {
  margin-left: 0px;
}
</style>
