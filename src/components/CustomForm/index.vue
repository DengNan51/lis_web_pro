<template>
  <div class="custom-form-wrapper">
    <el-form :model="formData" :rules="formRules" :label-width="formAttrs.labelWidth || 100" v-bind="formAttrs" ref="formRef">
      <el-row :gutter="formAttrs.gutter || 12">
        <el-col :span="item.span || 24" v-for="(item, index) in normalizedFormConfig" :key="item.prop">
          <el-form-item v-if="!item.hidden" :label="item.label" :prop="item.prop" :rules="item.rules" :label-width="item.labelWidth" :label-position="item.labelPosition || 'top'">
            <template #label>
              <slot :name="`label-${item.prop}`"></slot>
            </template>

            <!-- 根据不同类型生成对应控件 -->
            <template v-if="item.type === 'input'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <el-input v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" />
                </div>
              </el-tooltip>
            </template>
            <template v-if="item.type === 'color'">
              <el-input v-model="formData[item.prop]" type="color" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" class="w-[60px]" />
            </template>

            <template v-if="item.type === 'input-number'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <el-input-number v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" />
                </div>
              </el-tooltip>
            </template>

            <template v-else-if="item.type === 'tree-select'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <el-tree-select v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" :data="item.options" />
                </div>
              </el-tooltip>
            </template>

            <template v-else-if="item.type === 'select'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <el-select v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)">
                    <el-option v-for="(option, index) in item.options" :key="option?.[getAttrs(formData, item)?.valueKey] ?? option.value" :label="option?.[getAttrs(formData, item)?.labelKey] ?? option.label" :value="option?.[getAttrs(formData, item)?.valueKey] ?? option.value" />
                  </el-select>
                </div>
              </el-tooltip>
            </template>

            <template v-else-if="item.type === 'select-pinyin'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <select-pinyin v-model="formData[item.prop]" :options="item.options" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" />
                </div>
              </el-tooltip>
            </template>

            <template v-else-if="item.type === 'search-select-val'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <search-selectval v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)">
                    <el-option v-for="(option, index) in item.options" :key="option.label" :label="option.label" :value="option.value" />
                  </search-selectval>
                </div>
              </el-tooltip>
            </template>

            <template v-else-if="item.type === 'radio'">
              <el-radio-group v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)">
                <el-radio v-for="(option, index) in item.options" :key="option.label" :value="option.value">
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
            </template>

            <template v-else-if="item.type === 'checkbox'">
              <el-checkbox-group v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)">
                <el-checkbox v-for="(option, index) in item.options" :key="option.label" :value="option.value">
                  {{ option.label }}
                </el-checkbox>
              </el-checkbox-group>
            </template>

            <template v-else-if="item.type === 'switch'">
              <el-switch v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" />
            </template>

            <template v-else-if="item.type === 'date'">
              <el-tooltip :content="getTooltipContent(item, formData[item.prop])" placement="top" :disabled="!hasTooltipContent(item, formData[item.prop])">
                <div class="w-full">
                  <el-date-picker v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" style="width: 100%" />
                </div>
              </el-tooltip>
            </template>

            <!-- 如果没有匹配到任何类型，使用slot提供自定义内容 -->
            <template v-else>
              <slot :name="item.prop" :item="item" :formData="formData" :events="getEvents(formData, item)" :index="index" />
            </template>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import { computed, ref, useAttrs } from "vue";
import SearchSelectval from "@/components/searchSelectVal/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

const formAttrs = useAttrs();

/**
 * @type FormConfig
 * @property { string } type 控件类型
 * @property { string } label 控件名称
 * @property { string } prop 字段名称
 * @property { Object } [rules] 验证规则
 * @property { Object } [attrs] 控件属性
 * @property { Object } [events] 控件事件
 * @property { Array } [options] 选项列表
 */

/**
 * @type {Object} props
 * @property { (FormConfig | ((formData: Object) => FormConfig))[] } formConfig 表单配置
 */
const props = defineProps({
  formConfig: {
    type: Array,
    required: true
  },
  formData: {
    type: Object,
    required: true
  },
  formRules: {
    type: Object,
    default: () => ({})
  }
});

// 获取 formRef 引用
const formRef = ref(null);

/**
 * 将 formConfig 统一转换为对象数组，支持配置项为函数
 * 函数签名：(formData) => itemConfig
 */
const normalizedFormConfig = computed(() => {
  return props.formConfig.map((item) => {
    if (typeof item == "function") {
      return item(props.formData);
    }
    return item;
  });
});

/**
 * 获取控件 attrs，支持对象和函数
 */
const getAttrs = (formData, item) => {
  if (typeof item.attrs == "function") {
    return item.attrs(formData, item);
  }
  if (typeof item.attrs == "object") {
    return item.attrs;
  }
  return {};
};

/**
 * 获取控件 events，支持对象和函数
 */
const getEvents = (formData, item) => {
  if (typeof item.events == "function") {
    return item.events(formData, item);
  }
  if (typeof item.events == "object") {
    return item.events;
  }
  return {};
};

/**
 * 判断 tooltip 是否需要展示，空数组按空值处理
 */
const hasTooltipValue = (val) => {
  if (Array.isArray(val)) {
    return val.length > 0;
  }
  return !!val || val == 0;
};

/**
 * 生成表单项 tooltip 文案
 */
const getTooltipContent = (item, val) => {
  if (!hasTooltipValue(val)) return "";
  if (item.type == "select" || item.type == "select-pinyin" || item.type == "tree-select") {
    const attrs = getAttrs(props.formData, item);
    const labelKey = attrs.labelKey || "label";
    const valueKey = attrs.valueKey || "value";
    if (!item.options?.length) return "";
    if (Array.isArray(val)) {
      return val
        .map((v) => {
          const option = item.options?.find((opt) => opt[valueKey] == v);
          return option ? String(option[labelKey] ?? option.label ?? option.name ?? v) : "";
        })
        .filter((label) => label)
        .join(", ");
    }
    const option = item.options?.find((opt) => opt[valueKey] == val);
    return option ? String(option[labelKey] ?? option.label ?? option.name ?? val) : "";
  }
  // search-select-val 类型：从 defaults 中匹配名称
  if (item.type == "search-select-val") {
    const attrs = getAttrs(props.formData, item);
    const defaults = attrs.defaults || [];
    if (!defaults.length) return "";
    const valArr = Array.isArray(val) ? val : [val];
    return valArr.map(v => defaults.find(d => d[attrs.value || "id"] == v)?.[attrs.label || "name"] || "").filter((label) => label).join(", ");
  }
  return String(val);
};

/**
 * 判断 tooltip 是否需要展示，按最终文案判断
 */
const hasTooltipContent = (item, val) => {
  return !!getTooltipContent(item, val);
};

defineExpose({
  getRef: () => formRef.value,
  validate: (...args) => formRef.value?.validate?.(...args),
  validateField: (...args) => formRef.value?.validateField?.(...args),
  clearValidate: (...args) => formRef.value?.clearValidate?.(...args),
  resetFields: () => formRef.value?.resetFields?.()
});
</script>

<style scoped lang="scss">
/* 外层容器宽度限制 */
.custom-form-wrapper {
  // width: 100%;
  // overflow: hidden;
}

/* 添加样式 */
.el-input-number {
  width: 100%;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left;
}
:deep(.el-form-item__label) {
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
}

/* 确保所有表单控件不超出容器 */
:deep(.el-form-item__content) {
  // overflow: hidden;
}
:deep(.el-select),
:deep(.el-input),
:deep(.el-date-picker),
:deep(.el-textarea) {
  // max-width: 100%;
}

/* 限制 el-row 和 el-col 不超出容器 */
:deep(.el-row) {
  width: 100%;
}
:deep(.el-col) {
  box-sizing: border-box;
}
</style>
