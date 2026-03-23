<!--
 * @Description: select 下拉
 * @version: 若需要其他功能,请自行添加封装修改
 * @Author: luokun
 * @Date: 2024-05-24 16:12:10
 * @LastEditTime: 2024-05-24 16:59:36
-->
<script setup>
import { ref, watch, useAttrs } from "vue";

defineOptions({
  inheritAttrs: true
})

const props = defineProps({
  // value
  modelValue: { type: [String, Number, Array], default: null },
  // 占位符 默认为Select
  placeholder: { type: String, default: "请选择" },
  // 输入框尺寸 默认为
  size: { type: String, default: "" },
  // 渲染内容
  options: { type: Array, default: () => [] },
  // style
  style: { type: Object, default: null },
  // class
  class: { type: String, default: "" },
  // 是否禁用 默认false
  disabled: { type: Boolean, default: false },
  // 是否支持清空 默认true
  clearable: { type: Boolean, default: true },
  // 是否支持多选 默认false
  multiple: { type: Boolean, default: false },
  // 是否支持搜索 默认false
  filterable: { type: Boolean, default: false },
  // 是否空字符串校验 默认false
  emptyString: { type: Boolean, default: false },
});
const $attrs = useAttrs();

// 自定义事件
const emits = defineEmits(["update:modelValue",'change']);
// value
const modelValueRef = ref(props.modelValue);
// 当选项改变时触发 v-model 更新
const handleChange = (value) => {
  emits("update:modelValue", value);
  emits("change", value);
};

const EMPTY_MAP = [undefined, null, ''];

const initEmptyValues = () => {
  return props.emptyString ? EMPTY_MAP.slice(0, 2) : EMPTY_MAP;
};

const emptyValues = ref(initEmptyValues());

// console.log('emptyValues.value', props.emptyString, emptyValues.value)


// 监听
watch(
  () => props.modelValue,
  (newValue) => {
    modelValueRef.value = newValue;
  }
);

watch(
    () => props.emptyString,
    (newValue) => {
      emptyValues.value = [undefined, null]
    }
);

</script>

<template>
  <el-select
    v-model="modelValueRef"
    :placeholder="placeholder"
    :size="size"
    :style="style"
    :class="class"
    :disabled="disabled"
    :clearable="clearable"
    :multiple="multiple"
    :filterable="filterable"
    @change="handleChange"
    :empty-values="emptyValues"
    v-bind="$attrs"
  >
    <el-option
      v-for="(item,index) in options"
      :key="index"
      :label="item.label"
      :value="item.value"
    />
  </el-select>
</template>

<style lang="scss" scoped></style>
