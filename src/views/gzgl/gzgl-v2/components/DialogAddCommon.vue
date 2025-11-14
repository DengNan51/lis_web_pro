<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="500px" :title="dialogTitle" align-center destroy-on-close>
    <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig"></CustomForm>

    <template #footer>
      <div class="dialog-footer flex justify-center">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">保 存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import _ from "lodash";
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { typeToCom } from "@/views/gzgl/mbgl/components/index.js";
import { ElMessage } from "element-plus";
import { mbgl_addDynamicKnowledge, mbgl_updateDynamicKnowledge } from "@/api/gzgl/gzgl_v2.js";

const emits = defineEmits(["refresh"]);

const dialogVisible = ref(false);
const dialogTitle = ref("知识配置");
const formRef = ref();
const formData = ref({});

const submit = _.debounce(() => {
  save();
}, 300);

const save = async () => {
  const valid = await new Promise((resolve) => {
    formRef.value.getRef().validate((valid) => resolve(valid));
  });
  if (!valid) {
    ElMessage.error("请填写必填项");
    return;
  }

  // 获取模板配置的所有属性名
  const props = [];
  formConfig.value.forEach((item) => {
    props.push(item.prop);
  });
  const dynamicFields = {};
  props.forEach((item) => {
    dynamicFields[item] = formData.value[item];
  });

  let api;
  if (formData.value.id) {
    api = mbgl_updateDynamicKnowledge;
  } else {
    api = mbgl_addDynamicKnowledge;
  }

  const res = await api({
    ...formData.value,
    dynamicFields: { ...dynamicFields },
  });

  if (res.code == 0) {
    ElMessage.success("保存成功");
    dialogVisible.value = false;
    emits("refresh");
  }
};

//打开弹框
const openDialog = (data = {}) => {
  // 显示弹窗
  dialogVisible.value = true;
  formData.value = { ...data };
};

const formConfig = ref([]);

const setConfig = (columns) => {
  formConfig.value =
    columns?.map((item) => {
      const label = item.label;
      const obj = item.children?.[0] || {};

      // 设置默认值
      formData.value[obj.code] = obj.defaultValue;

      let rules = [];
      if (obj.strategy) {
        const strategy = JSON.parse(obj.strategy);
        if (Array.isArray(strategy)) {
          rules = strategy;
        }
      }

      return {
        label: label,
        prop: obj.code,
        type: typeToCom[obj.fieldType],
        span: 24,
        rules: [{ required: obj.isRequired, message: "请输入", trigger: "blur" }, ...rules],
        attrs: {
          placeholder: typeToCom[obj.fieldType] == "input" ? "请输入" : "请选择",
          maxLength: obj.maxLength
        },
        events: {},
        options: obj.options
      };
    }) || [];

  formConfig.value = formConfig.value.concat([
    {
      label: "说明",
      prop: "description",
      type: "input",
      span: 24,
      rules: [{ required: false, message: "请输入", trigger: "blur" }],
      attrs: {
        type: "textarea",
        placeholder: "请输入"
      }
    },
    {
      label: "状态",
      prop: "status",
      type: "switch",
      span: 24,
      rules: [{ required: false, message: "请输入", trigger: "blur" }],
      attrs: {
        placeholder: "请选择",
        "active-value": "1",
        "inactive-value": "0"
      }
    }
  ]);
};

defineExpose({
  openDialog,
  setConfig
});
</script>

<style scoped lang="scss">
.el-dialog {
  display: flex;
  flex-direction: column;

  .el-dialog__body {
    flex: 1;
  }
}
</style>
