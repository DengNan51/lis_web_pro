<!--机构管理-->
<template>
  <el-dialog :model-value="true" width="500" title="机构管理" @close="emits('close')">
    <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig"></CustomForm>
    <div class="flex justify-center">
      <el-button @click="emits('close')">取消</el-button>
      <el-button @click="handleSave" type="primary">确定</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { computed, nextTick, onMounted, ref } from "vue";
import { childrenMedinsEnable, saveOrUpdate } from "@/api/server/xtsz/zhgl.js";
import { ElMessage } from "element-plus";

const props = defineProps(['medinsId']);

const emits = defineEmits(["close", "success"]);

const formData = ref({});
const formConfig = computed(() => [
  {
    type: "input",
    label: "机构编码",
    prop: "medinsCode",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20
    },
    events: {}
  },
  {
    type: "input",
    label: "机构名称",
    prop: "medinsName",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20
    },
    events: {}
  },
  {
    type: "select",
    label: "父机构",
    prop: "pid",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    options: parentOptions.value,
    attrs: {
      placeholder: "请输入",
      maxlength: 20,
      disabled: formData.value?.edit
    },
    events: {
      change: (val) => {
        console.log(val);
        const found = parentOptions.value.find((item) => item.value == val);
        formData.value.solution = found.solution;
      }
    }
  }
]);

const parentOptions = ref([]);

const getParentOptions = async () => {
  const res = await childrenMedinsEnable({
    // medinsId: formData.value.zhid,
    medinsId: props.medinsId,
    queryStr: ""
  });

  parentOptions.value = res.data?.map((item) => {
    return {
      ...item,
      label: item.medinsName,
      value: item.medinsId
    };
  });
};

onMounted(async () => {
  await nextTick();
  await getParentOptions();
});

const formRef = ref();

const handleSave = async () => {
  try {
    await formRef.value.getRef().validate();
    console.log("成功");

    const res = await saveOrUpdate({
      ...formData.value
    });
    if (res.code == 0) {
      ElMessage.success("保存成功");
    }
    emits("close");
    emits("success");
  } catch (e) {
    console.log("校验失败", e);
  }
};

const setDefaultData = (data) => {
  if (!data) return;
  for (const dataKey in data) {
    formData.value[dataKey] = data[dataKey];
  }
};

defineExpose({
  setDefaultData
});
</script>

<style scoped lang="scss"></style>
