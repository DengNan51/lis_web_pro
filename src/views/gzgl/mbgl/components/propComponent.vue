<script setup>
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import DialogOptions from "@/views/gzgl/mbgl/components/DialogOptions.vue";
import { ref } from "vue";

const customFormRef = ref();

const props = defineProps(["formData", "formConfig"]);

const dialogOptionsRef = ref();

const getAttrs = (formData, item) => {
  if (typeof item.attrs == "function") {
    return item.attrs(formData, item);
  }
  if (typeof item.attrs == "object") {
    return item.attrs;
  }
  return {};
};

const getEvents = (formData, item) => {
  if (typeof item.events == "function") {
    return item.events(formData, item);
  }
  if (typeof item.events == "object") {
    return item.events;
  }
  return {};
};

defineExpose({
  validate: (...arg) => customFormRef.value.getRef().validate(...arg)
});
</script>

<template>
  <div>
    <CustomForm ref="customFormRef" :form-data="formData" :form-config="formConfig" :label-width="'auto'" label-position="left">
      <!--必填-->
      <template #isRequired="{ item }">
        <el-select
          v-model="formData[item.prop]"
          v-bind="getAttrs(formData, item)"
          v-on="getEvents(formData, item)"
          @change="
            (val) => {
              formData.defaultValue = null;
              if (val == false) {
                formData.options = [{ label: '无', value: '无' }, ...formData.options];
              } else {
                formData.options = formData.options.filter((item) => item.value != '无');
              }
            }
          "
        >
          <el-option v-for="(option, index) in item.options" :key="option.label" :label="option.label" :value="option.value" />
        </el-select>
      </template>

      <!--类型-->
      <template #fieldType="{ item }">
        <div class="flex gap-2 w-full">
          <el-select
            v-model="formData[item.prop]"
            v-bind="getAttrs(formData, item)"
            v-on="getEvents(formData, item)"
            @change="
              () => {
                formData.defaultValue = null;
              }
            "
            class="flex-1"
          >
            <el-option v-for="(option, index) in item.options" :key="option.label" :label="option.label" :value="option.value" />
          </el-select>
          <el-button
            v-if="['radio', 'checkbox', 'dropdown']?.includes(formData?.fieldType)"
            link
            type="primary"
            class="flex-shrink-0"
            @click="
              () => {
                dialogOptionsRef?.open(formData);
              }
            "
          >
            选项
          </el-button>
        </div>
      </template>

      <!--默认值-->
      <template #defaultValue="{ item }">
        <!--下拉-->
        <template v-if="['radio', 'checkbox', 'dropdown']?.includes(formData?.fieldType)">
          <el-select v-model="formData[item.prop]" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" :multiple="formData.fieldType == 'checkbox'">
            <el-option v-for="(option, index) in formData.options" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </template>
        <!--日期-->
        <template v-else-if="['date']?.includes(formData?.fieldType)">
          <el-date-picker v-model="formData[item.prop]" format="YYYY-MM-DD" value-format="YYYY-MM-DD" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" class="" />
        </template>
        <!--输入框-->
        <template v-else>
          <el-input v-model="formData[item.prop]" :maxlength="formData?.length" v-bind="getAttrs(formData, item)" v-on="getEvents(formData, item)" />
        </template>
      </template>
    </CustomForm>
    <DialogOptions ref="dialogOptionsRef" @success=""></DialogOptions>
  </div>
</template>

<style scoped lang="scss"></style>
