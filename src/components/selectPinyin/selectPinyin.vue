<script setup>
import { debounce } from "lodash";
import { computed, onBeforeUnmount, ref, useAttrs } from "vue";
import { pinyin } from "pinyin-pro";

defineOptions({
  inheritAttrs: false
});

const props = defineProps({
  options: {
    type: Array,
    default: () => []
  },
  labelKey: {
    type: String,
    default: "label"
  },
  valueKey: {
    type: String,
    default: "value"
  }
});

const attrs = useAttrs();
const keyword = ref("");
const modelValue = defineModel({
  type: [String, Number, Array, Object, Boolean],
  default: null
});

// 生成拼音搜索文本，支持中文、全拼、首字母同时匹配
const getSearchText = (option) => {
  const label = option?.[props.labelKey];
  const text = label ? String(label) : "";
  if (!text) {
    return "";
  }
  const fullPinyin = pinyin(text, { toneType: "none", type: "array" }).join("");
  // pinyin-pro 首字母结果默认带空格，这里去掉空格后再参与检索
  const firstLetter = pinyin(text, { pattern: "first", toneType: "none" }).replaceAll(" ", "");
  return `${text}|${fullPinyin}|${firstLetter}`.toLowerCase();
};

// 防抖更新关键字，减少频繁筛选带来的卡顿
const updateKeyword = debounce((value) => {
  keyword.value = value ? String(value).trim().toLowerCase() : "";
}, 500);

// 自定义过滤逻辑，支持中文、全拼、首字母搜索
const filterMethod = (value) => {
  // 输入防抖，减少频繁筛选带来的卡顿
  updateKeyword(value);
};

// 根据关键字返回当前可见选项
const displayOptions = computed(() => {
  if (!keyword.value) {
    return props.options;
  }
  return props.options.filter((option) => {
    return getSearchText(option).includes(keyword.value);
  });
});

// 组件卸载前清理定时器，避免残留异步更新
onBeforeUnmount(() => {
  updateKeyword.cancel();
});
</script>

<template>
  <el-select
    v-model="modelValue"
    filterable
    :filter-method="filterMethod"
    v-bind="attrs"
  >
    <el-option
      v-for="(item, index) in displayOptions"
      :key="item?.[valueKey] ?? index"
      :label="item?.[labelKey]"
      :value="item?.[valueKey]"
    />
  </el-select>
</template>

<style scoped lang="scss"></style>
