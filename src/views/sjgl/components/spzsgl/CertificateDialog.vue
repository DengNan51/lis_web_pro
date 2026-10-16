<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["save"]);
const visible = ref(false);
const fileInputRef = ref();
const form = ref({});
const formConfig = [
  { type: "input", prop: "productName", label: "商品名称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入商品名称" } },
  { type: "input", prop: "certificateCode", label: "证书编号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入证书编号" } },
  { type: "select", prop: "certificateType", label: "证书类型", span: 12, labelPosition: "right", options: [{ label: "注册证", value: "注册证" }, { label: "备案凭证", value: "备案凭证" }], attrs: { placeholder: "请选择证书类型" } },
  { type: "input", prop: "registrationNo", label: "证号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入证号" } },
  { type: "input", prop: "manufacturer", label: "厂家", span: 12, labelPosition: "right", attrs: { placeholder: "请输入厂家" } },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择有效期" } },
  { type: "scan", prop: "scanFile", label: "扫描件", labelPosition: "right" }
];

// 根据列表字段初始化独立表单，关闭时不改变原证书和文件。
const open = (row) => {
  form.value = row ? { ...row } : { id: "", productName: "", certificateCode: "", certificateType: "", registrationNo: "", manufacturer: "", expiryDate: "" };
  visible.value = true;
};

// 通过浏览器选择本地扫描件，不发起上传请求。
const chooseFile = () => {
  fileInputRef.value.click();
};

// 仅接收可预览的图片或PDF，选择取消时保留原扫描件。
const changeFile = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/") && file.type != "application/pdf") {
    ElMessage.warning("请选择图片或PDF扫描件");
    event.target.value = "";
    return;
  }
  form.value.scanFile = file;
  event.target.value = "";
};

// 移除当前表单的扫描件，保存后才同步到台账。
const removeFile = () => {
  form.value.scanFile = undefined;
};

// 提交本地证书，状态由列表按有效期计算，不额外添加业务必填规则。
const save = () => {
  emit("save", { ...form.value });
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="form.id ? '更新证书' : '新建证书'" width="760px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm :form-data="form" :form-config="formConfig" :gutter="24">
      <template #scanFile>
        <div class="flex items-center flex-wrap gap-[12px] w-full">
          <input ref="fileInputRef" type="file" accept="image/*,application/pdf" class="hidden" @change="changeFile" />
          <el-button @click="chooseFile">选择扫描件</el-button>
          <span class="text-[12px] text-[#909399]">支持图片、PDF</span>
          <template v-if="form.scanFile">
            <span class="text-[13px] text-[#606266] break-all">{{ form.scanFile.name }}</span>
            <el-button link type="danger" @click="removeFile">移除</el-button>
          </template>
        </div>
      </template>
    </CustomForm>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
