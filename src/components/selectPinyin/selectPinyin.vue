<script setup>
import { computed, ref, useAttrs } from "vue";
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
const modelValue = defineModel({
  type: [String, Number, Array, Object, Boolean],
  default: null
});
const keyword = ref("");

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

// 预处理选项搜索字段，避免筛选时重复进行拼音转换
const searchOptions = computed(() => {
  return props.options.map((option) => {
    return {
      ...option,
      searchText: getSearchText(option)
    };
  });
});

// 计算筛选后的选项，保证键盘选择顺序和下拉渲染顺序一致
const filterOptions = computed(() => {
  if (!keyword.value) {
    return searchOptions.value;
  }
  return searchOptions.value.filter((option) => {
    return option.searchText.includes(keyword.value);
  });
});

// 更新当前搜索关键字，交给本地预处理后的字段做匹配
const filterMethod = (value) => {
  keyword.value = value ? String(value).toLowerCase() : "";
};
</script>

<template>
  <el-select v-model="modelValue" filterable :filter-method="filterMethod" v-bind="attrs">
    <el-option
      v-for="(item, index) in filterOptions"
      :key="item?.[valueKey] ?? index"
      :label="item?.[labelKey]"
      :value="item?.[valueKey]"
    >
      <template #default>
        {{ item?.[labelKey] }}
      </template>
    </el-option>
  </el-select>
</template>

<style scoped lang="scss"></style>
