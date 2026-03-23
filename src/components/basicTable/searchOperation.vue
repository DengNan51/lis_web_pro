<!--
 * @Author: @tangby 447765893@qq.com
 * @Date: 2024-05-22 13:00:37
 * @LastEditors: zkp 13548170205@163.com
 * @LastEditTime: 2024-09-06 14:57:47
 * @FilePath: \medicalsystem\src\views\systemSettings\components\searchOperation.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <div
    class="zy-search-base-bar flex w-full justify-between"
    :class="{ '__padding-class': props.isPadding }"
  >

    <!--        <div class="options-left flex flex-1">-->
    <div class="options-left flex flex-1" v-if="isShowLeft">
      <div class=" flex">
        <el-button
            type="primary"
            icon="Plus"
            v-if="isButton"
            @click="handleAdd"
        >
          {{ addButtonText ? addButtonText : "新增" }}
        </el-button>
        <el-button
            v-if="showEditStatus"
            type="success"
            plain
            @click="handleStatus('1')"
        >启用</el-button
        >
        <el-button
            v-if="showEditStatus"
            type="warning"
            plain
            @click="handleStatus('2')"
        >停用</el-button
        >
        <el-button
            icon="Top"
            v-if="showMoveStatus"
            plain
            @click="handleMove('up')"
        >上移</el-button
        >
        <el-button
            icon="Bottom"
            v-if="showMoveStatus"
            plain
            @click="handleMove('Down')"
        >下移</el-button
        >
        <!--                <el-button plain>引用公共目录</el-button>-->
        <!--                <el-button plain>批量调价</el-button>-->
        <slot name="rightBtn" />
      </div>
    </div>
    <div class="options-right flex justify-end">
      <!--            <div class="slot-class" :class="{ 'mr-4': slots.default }">-->
      <div class="slot-class">
        <slot name="default" />
      </div>
      <!--   slotMode为true，则原本的输入框隐藏   -->
      <div v-if="!props.slotMode" class="mr-4 flex items-center justify-end">
        <span v-if="props.showKeyWordTitle" class="text-sm text-[#666] w-16">
          {{ props.showKeyWordTitle ? "关键字" : "" }}
        </span>
        <span
            v-if="props.KeyWordTitle"
            class="text-sm text-[#666] w-[80px] inline-block"
        >
          {{ props.KeyWordTitle ? props.KeyWordTitle : "" }}
        </span>
        <div v-if="selectOptionsTitle">{{ selectOptionsTitle }}</div>
        <el-select
            class="w-[200px] mr-4"
            v-if="selectOptions && selectOptions.length"
            v-model="selectedOption"
            placeholder="请选择"
            @change="handleSelectChange"
        >
          <el-option
              v-for="item in selectOptions"
              :key="item.label"
              :label="item.label"
              :value="item.value"
          >
          </el-option>
        </el-select>

        <el-input
            v-if="props.showInput"
            style="width: 300px"
            v-model="keyword"
            :placeholder="placeholderText"
            v-trimAll
            :suffix-icon="Search"
            @change="handleSearch"
        />
        <el-button
            v-if="showSearchBtn"
            class="ml-5"
            type="primary"
            @click="handleSearch"
        >查询</el-button
        >
        <el-button class="ml-5" v-if="showReset" @click="handleReset"
        >重置</el-button
        >
      </div>
      <div  :class="{ 'mr-4': slots?.right()[0]?.children?.length }">
        <slot name="right" />
      </div>
      <!--          <div :class="{ 'ml-2': slots.rightBtn }">-->
      <!--            -->
      <!--          </div>-->
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, useSlots } from "vue";
import { Search } from "@element-plus/icons-vue";

defineOptions({
  name: "ZySearchBaseBar",
});
const keyword = ref("");
const selectedOption = ref("-999");
const emit = defineEmits([
  "inputSearch",
  "search",
  "add",
  "reset",
  "status",
  "selectChange",
  "moveData",
]);
const handleInputSearch = () => {
  emit("inputSearch", { keyword: keyword.value, type: selectedOption.value });
};
const handleSearch = () => {
  emit("search", { keyword: keyword.value, type: selectedOption.value });
};
const handleAdd = () => {
  emit("add");
};
const handleReset = () => {
  keyword.value = "";
  selectedOption.value = "";
  emit("reset", { keyword: keyword.value, type: selectedOption.value });
};
const handleStatus = (type) => {
  emit("status", type);
};

const handleMove = (type) => {
  emit("moveData", type);
};
const handleSelectChange = (value) => {
  emit("selectChange", { keyword: keyword.value, type: selectedOption.value });
};
// 定义 isPadding prop 并设置默认值为 true
const props = withDefaults(
  defineProps<{
    isPadding?: boolean;
    showKeyWordTitle?: boolean;
    slotMode?: boolean; // slotMode为true，则原本的输入框隐藏
    isButton?: boolean;
    addButtonText?: String;
    showReset?: boolean;
    showInput?: boolean;
    showEditStatus?: boolean;
    showMoveStatus?: boolean;
    showSearchBtn?: boolean; // 是否显示“查询”文字
    placeholderText?: String;
    selectOptions?: Array; // 查询条件中select的option
    selectOptionsTitle?: String; // 查询条件中select的title
    KeyWordTitle?: String;
    isShowLeft?: boolean;
  }>(),
  {
    isPadding: false,
    showKeyWordTitle: false,
    slotMode: false,
    isButton: true,
    showInput: true, // 是否显示输入框
    showSearchBtn: false, // 是否显示“查询”按钮
    placeholderText: "请输入名称/拼音码",
    KeyWordTitle: "",
    selectOptionsTitle: "", // 查询条件中select的title
    isShowLeft: true
  }
);

const slots = useSlots();
onMounted(() => {

  // console.log('slots',slots)
  // console.log('slots default',slots.default)
  // console.log('slots right',slots.right)
});
</script>
<style scoped lang="scss">
.zy-search-base-bar {
  width: 100%;
}

.__padding-class {
  padding: 12px 16px;
}
</style>
