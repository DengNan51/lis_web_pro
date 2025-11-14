<!--
 * @Author: @tangby 447765893@qq.com
 * @Date: 2024-05-22 13:00:37
 * @LastEditors: zkp 13548170205@163.com
 * @LastEditTime: 2024-08-23 16:30:39
 * @FilePath: \medicalsystem\src\views\systemSettings\components\searchOperation.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script lang="ts" setup>
import { ref, onMounted, useSlots } from "vue";

defineOptions({
  name: "ZySearchBaseBar",
});

const keyword = ref("");

const emit = defineEmits(["inputSearch", "search", "add", "reset", "status"]);
const handleInputSearch = () => {
  emit("search", keyword.value);
};
const handleSearch = () => {
  emit("search", keyword.value);
};
const handleAdd = () => {
  emit("add");
};
const handleRest = () => {
  keyword.value = "";
  emit("reset", keyword.value);
};
const handleStatus = (type) => {
  emit("status", type);
};
// 定义 isPadding prop 并设置默认值为 true
const props = withDefaults(
  defineProps<{
    isPadding?: boolean;
    showKeyWordTitle?: boolean;
    slotMode?: boolean; // slotMode为true，则原本的输入框隐藏
    isButton?: boolean;
    isShowCrudButton?: boolean;
    placeholder?: "请输入名称/拼音码";
  }>(),
  {
    isPadding: false,
    showKeyWordTitle: false,
    slotMode: false,
    isButton: true,
    isShowCrudButton: true,
    placeholder: "请输入名称/拼音码",
  }
);

const slots = useSlots();
onMounted(() => {
  // console.log('slots',slots)
  // console.log('slots default',slots.default)
  // console.log('slots right',slots.right)
});
</script>

<template>
  <div
    class="zy-search-base-bar flex w-full justify-between flex-wrap"
    :class="{ '__padding-class': props.isPadding }"
  >
    <div class="options-right flex" v-if="isShowCrudButton">
      <div class="flex mb-1">
        <el-button type="primary" icon="Plus" v-if="isButton" @click="handleAdd"
          >新增</el-button
        >
        <el-button type="success" plain @click="handleStatus('1')"
          >启用</el-button
        >
        <el-button type="warning" plain @click="handleStatus('2')"
          >停用</el-button
        >
        <slot name="rightbtn" />
      </div>
    </div>
    <div v-else class="options-right flex"></div>
    <div class="options-left flex" style="align-items: center">
      <!-- <el-button v-if="isButton" type="primary" @click="handleAdd">新增</el-button> -->
      <div class="slot-class" :class="{ 'mr-4': slots.default }">
        <slot name="default" />
      </div>
      <!--   slotMode为true，则原本的输入框隐藏   -->
      <div v-if="!props.slotMode" class="mr-4 flex items-center justify-end">
        <span v-if="props.showKeyWordTitle" class="text-sm text-[#666] w-16">
          {{ props.showKeyWordTitle ? "关键字" : "" }}
        </span>
        <el-input
          v-model="keyword"
          @keyup.enter="handleSearch"
          @change="handleSearch"
          v-trimAll
          :placeholder="props.placeholder"
          suffix-icon="Search"
          clearable
          class="w-[250px]"
        />
      </div>
      <div :class="{ 'mr-4': slots.right }">
        <slot name="right" />
      </div>
      <div class="ui-flex-center-center" v-if="!props.slotMode">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <!-- <el-button @click="handleRest">重置</el-button> -->
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.zy-search-base-bar {
  width: 100%;
}

.__padding-class {
  padding: 12px 16px;
}
</style>
