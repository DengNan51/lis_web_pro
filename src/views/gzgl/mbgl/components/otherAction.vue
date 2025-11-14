<script setup>
import { computed, ref } from "vue";

const popoverRef = ref();

const props = defineProps(['length'])

const emits = defineEmits(['add', 'copy', 'del'])

const actions = computed(() => [
  { name: "新增", click: () => (popoverRef.value.hide(),emits('add')) },
  { name: "复制", click: () => (popoverRef.value.hide(),emits('copy')) },
  props.length > 1 && { name: "删除", click: () => (popoverRef.value.hide(), emits('del')) },
]);

const show = ref(false);
</script>

<template>
  <el-popover ref="popoverRef"  trigger="click" placement="bottom-start" popper-class="other-action" :show-after="0" :hide-after="0" @show="show = true" @hide="show = false">
    <template #reference>
      <div class="svg" :class="{ active: show }">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 9V7H4V9H2ZM7 9V7H9V9H7ZM12 9V7H14V9H12Z" :fill="show ? 'white' : '#333'" fill-opacity="0.9" />
        </svg>
      </div>
    </template>
    <template #default>
      <div v-for="i in actions" @click="i.click" class="btn cursor-pointer">{{ i.name }}</div>
    </template>
  </el-popover>
</template>

<style scoped lang="scss">
.svg {
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  display: flex;
  width: 28px;
  height: 28px;
  justify-content: center;
  align-items: center;
  background: white;

  &.active {
    background: #3562ec;
  }
}
.btn {
  overflow: hidden;
  color: var(--text-icon-font-gy-190-primary, rgba(0, 0, 0, 0.9));
  text-overflow: ellipsis;
  white-space: nowrap;

  /* Body/Medium */
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px; /* 157.143% */

  padding: 3px 8px;
  width: 100%;

  &:hover {
    background: #d7e0fb;
  }
}
</style>

<style lang="scss">
.other-action {
  &.el-popper {
    display: flex;
    padding: 6px;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    border-radius: 6px;
    border: 0.5px solid var(--Gray-Gray4-, #dcdcdc);
    background: var(--Gray-White, #fff);

    /* Shadow/Shadow-2 中层投影 */
    box-shadow:
      0 3px 14px 2px rgba(0, 0, 0, 0.05),
      0 8px 10px 1px rgba(0, 0, 0, 0.06),
      0 5px 5px -3px rgba(0, 0, 0, 0.1);
  }
}
</style>
