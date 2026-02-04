
<template>
  <el-dialog v-model="visible" title="警告与危急值" width="560px" append-to-body :close-on-click-modal="false">
    <div class="pb-2">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="84px" />

      <div class="pl-[84px] pt-1 text-sm">
        <span class="text-[#666]">状态：</span>
        <span class="text-[#f56c6c]">{{ form.statusText }}</span>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button type="primary" @click="handleSend">发送危急值</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["save", "send"]);

const visible = ref(false);
const formRef = ref();
const form = reactive({
  level: "warning",
  content: "",
  statusText: "未发送"
});

const formConfig = computed(() => [
  {
    type: "select",
    label: "警告级别",
    prop: "level",
    span: 24,
    labelPosition: "right",
    options: [
      { label: "警告", value: "warning" },
      { label: "危急", value: "critical" }
    ],
    attrs: { placeholder: "请选择", class: "w-full" }
  },
  {
    type: "input",
    label: "警告内容",
    prop: "content",
    span: 24,
    labelPosition: "right",
    attrs: { type: "textarea", rows: 5, placeholder: "请输入" }
  }
]);

const open = (payload = {}) => {
  form.level = payload.level || "warning";
  form.content = payload.content || "";
  form.statusText = payload.statusText || "未发送";
  visible.value = true;
};

const handleCancel = () => {
  visible.value = false;
};

const handleSave = () => {
  formRef.value?.validate?.();
  emit("save", { ...form });
  visible.value = false;
};

const handleSend = () => {
  formRef.value?.validate?.();
  emit("send", { ...form });
  visible.value = false;
};

defineExpose({ open });
</script>
