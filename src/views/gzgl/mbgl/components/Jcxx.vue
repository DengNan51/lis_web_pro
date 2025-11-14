<template>
  <div class="flex gap-[12px] overflow-hidden mbgl-jcxx">
    <div class="w-[240px] flex-shrink-0 pr-3 left flex flex-col gap-[8px]">
      <el-scrollbar>
        <div class="flex flex-col gap-[8px]">
          <TitleShaw title="母版信息" />
          <CustomForm ref="formRef" :form-data="formData" :form-config="formConfigMbxx" label-width="auto" label-position="top"></CustomForm>
          <TitleShaw title="配置" />
          <h4>适用场景</h4>
          <!--<el-checkbox>适用场景</el-checkbox>-->
          <el-tree
            ref="treeRef"
            :data="dictsData.scene"
            show-checkbox
            node-key="key"
            :props="{
              label: 'value',
              children: 'children'
            }"
            @check="handleCheck"
          ></el-tree>
        </div>
        <!--<h3 class="py-[10px]">母版信息</h3>-->
      </el-scrollbar>
    </div>
    <div class="right flex flex-col">
      <el-scrollbar class="flex-1">
        <h3 style="" class="text-1 mb-[12px]">预览</h3>
        <TitleShaw title="基础信息" class="mb-[12px]" />

        <CustomForm :form-data="allData" :form-config="formConfig" label-width="100px" class="mb-[20px]" disabled></CustomForm>

        <TitleShaw title="实时提醒场景" class="mb-[12px]" />
        <el-checkbox v-model="allChecked" :indeterminate="isIndeterminate" @change="handleAllCheck" disabled>全选</el-checkbox>
        <el-checkbox-group v-model="allData.sceneCode" @change="handleSceneChange" class="mb-[20px]" disabled>
          <el-checkbox v-for="(item, index) in formData.scene" :key="index" :value="item.key">
            {{ item.value }}
          </el-checkbox>
        </el-checkbox-group>
        <TitleShaw title="灰度测试" class="mb-[12px]" />
        <el-switch v-model="allData.grayScale" active-value="1" inactive-value="0" disabled />
      </el-scrollbar>
      <view class="p-[20px] flex justify-center items-start w-full flex-shrink-0">
        <slot></slot>
      </view>
    </div>
  </div>
</template>

<script setup>
import TitleShaw from "./TitleShaw.vue";
import { ref, watch, computed, nextTick } from "vue";
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
const allData = defineModel("allData");
const emits = defineEmits(["nextStep", "prevStep"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {};
    }
  },
  openType: {
    type: String,
    default: "add"
  }
});
const formData = defineModel("formData");

const treeRef = ref();

const formRef = ref();

const formConfig = computed(() => [
  {
    label: "规则名称",
    prop: "ruleName",
    type: "input",
    placeholder: "请输入",
    span: 6,
    rules: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
    attrs: {},
    events: {}
  },
  {
    label: "严重程度",
    prop: "sevDegCode",
    type: "select",
    placeholder: "请选择",
    options: props.dictsData?.sevDeg?.map((i) => ({ label: i.value, value: i.key })) || [],
    span: 6,
    rules: [{ required: true, message: "请选择严重程度", trigger: "change" }],
    attrs: {},
    events: {}
  },
  {
    label: "规则分类",
    prop: "categoryCode",
    type: "select",
    placeholder: "请选择",
    options: props.dictsData?.category?.map((i) => ({ label: i.value, value: i.key })) || [],
    span: 6,
    rules: [{ required: true, message: "请选择规则分类", trigger: "change" }],
    attrs: {},
    events: {}
  },
  {
    label: "适用范围",
    prop: "medinsId",
    type: "select",
    placeholder: "请选择",
    options: props.dictsData?.medins?.map((i) => ({ label: i.value, value: i.key })) || [],
    span: 6,
    rules: [{ required: true, message: "请选择适用范围", trigger: "change" }],
    attrs: {},
    events: {}
  },
  {
    label: "规则来源",
    prop: "source",
    type: "input",
    placeholder: "请输入",
    span: 6,
    attrs: {},
    events: {}
  },
  {
    label: "应用类型",
    prop: "applicationTypeCode",
    type: "select",
    placeholder: "请选择",
    options: props.dictsData?.applicationType?.map((i) => ({ label: i.value, value: i.key })) || [],
    span: 6,
    attrs: {},
    events: {}
  },
  {
    label: "说明",
    prop: "remark",
    type: "input",
    placeholder: "请输入",
    span: 24,
    attrs: {
      type: "textarea"
    },
    events: {}
  }
]);

const save = () => {
  return new Promise((resolve) => {
    //校验必填
    formRef.value.getRef().validate((valid) => {
      if (valid) {
        resolve(true);
      } else {
        resolve(false);
      }
    });
  });
};

const allChecked = ref(false);
const isIndeterminate = ref(false);

watch(
  () => allData.value?.sceneCode || [],
  (val) => {
    const checkedCount = val.length;
    allChecked.value = checkedCount === formData.value?.scene?.length;
    isIndeterminate.value = checkedCount > 0 && checkedCount < formData.value?.scene?.length;
  },
  {
    immediate: true //初始化时执行
  }
);

watch(
  () => formData.value.scene,
  (val) => {
    nextTick(() => {
      treeRef.value?.setCheckedKeys(val.map((i) => i.key));
    });
  },
  {
    immediate: true
  }
);

const handleAllCheck = (val) => {
  allData.value.sceneCode = val ? formData.value?.scene?.map((i) => i.key) : [];
  isIndeterminate.value = false;
};

const handleSceneChange = (value) => {
  const checkedCount = value.length;
  allChecked.value = checkedCount === props.dictsData?.scene.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < props.dictsData?.scene.length;
};

const handleCheck = (current, all) => {
  formData.value.scene = all.checkedNodes;
};

const formConfigMbxx = computed(() => [
  {
    label: "名称",
    prop: "templateName",
    type: "input",
    placeholder: "请输入",
    span: 24,
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {},
    events: {}
  },
  {
    label: "类型",
    prop: "templateType",
    type: "select",
    placeholder: "请输入",
    span: 24,
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {},
    events: {},
    options: props.dictsData.templateType?.map((item) => ({ label: item.value, value: `${item.key}` }))
  },
  {
    label: "说明",
    prop: "description",
    type: "input",
    placeholder: "请输入",
    span: 24,
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { type: "textarea" },
    events: {}
  }
]);

defineExpose({
  save,
  formData
});
</script>
<style scoped lang="scss">
.text-1 {
  color: #333;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  line-height: 22px; /* 157.143% */
  letter-spacing: 0.35px;
}
.left {
  border-right: 1px solid #dcdfe6;
  background: #f9fafb;
  padding: 12px 12px 0 12px;
}
.right {
  padding: 12px 20px 0px 0px;
}
</style>

<style lang="scss">
.mbgl-jcxx {
  .el-form-item {
    margin-bottom: 12px;
  }
  .el-tree {
    display: flex;
    flex-direction: column;
    background: #f9fafb;
    //gap: 12px;
  }
}
</style>
