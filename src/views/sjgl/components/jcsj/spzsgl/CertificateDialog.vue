<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getEnabledProductList, saveOrUpdateCertificate, uploadScanFile } from "@/api/server/sjgl/reagentBaseData";

const props = defineProps({ certificateTypeOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const visible = ref(false);
const saving = ref(false);
const uploading = ref(false);
const formRef = ref();
const fileInputRef = ref();
const form = ref({});
const products = ref([]);

const productOptions = computed(() => products.value.map((item) => ({ label: `${item.productName}（${item.productCode}）`, value: item.id })));
const formConfig = computed(() => [
  { type: "select", prop: "productId", label: "商品名称", span: 12, labelPosition: "right", options: productOptions.value, attrs: { placeholder: "请选择商品", filterable: true }, events: { change: changeProduct } },
  { type: "input", prop: "certificateCode", label: "证书编号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入证书编号", maxlength: 100 } },
  { type: "select", prop: "certificateType", label: "证书类型", span: 12, labelPosition: "right", options: props.certificateTypeOptions, attrs: { placeholder: "请选择证书类型" } },
  { type: "input", prop: "registrationNo", label: "证号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入证号", maxlength: 100 } },
  { type: "input", prop: "manufacturer", label: "厂家", span: 12, labelPosition: "right", attrs: { placeholder: "请输入厂家", maxlength: 200 } },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择有效期" } },
  { type: "scan", prop: "scanFile", label: "扫描件", labelPosition: "right" }
]);
// 证书状态按有效期计算，有效期必填。
const formRules = {
  productId: [{ required: true, message: "请选择商品", trigger: "change" }],
  certificateType: [{ required: true, message: "请选择证书类型", trigger: "change" }],
  registrationNo: [{ required: true, message: "请输入证号", trigger: "blur" }],
  expiryDate: [{ required: true, message: "请选择有效期", trigger: "change" }]
};

// 选择商品后，证号、厂家为空时带出商品字典里的注册证号和生产厂家。
const changeProduct = (value) => {
  const product = products.value.find((item) => item.id == value);
  if (!product) return;
  if (!form.value.registrationNo) form.value.registrationNo = product.registrationNo || "";
  if (!form.value.manufacturer) form.value.manufacturer = product.manufacturer || "";
};

// 商品从已启用的商品字典中选择。
const loadProducts = async () => {
  const res = await getEnabledProductList();
  products.value = res.data || [];
};

// 根据列表字段初始化独立表单，关闭时不改变原证书。
const open = async (row) => {
  form.value = row
    ? { id: row.id, productId: row.productId, certificateCode: row.certificateCode, certificateType: row.certificateType, registrationNo: row.registrationNo, manufacturer: row.manufacturer, expiryDate: row.expiryDate, scanFileName: row.scanFileName, scanFileOriginalName: row.scanFileOriginalName }
    : { id: undefined, productId: undefined, certificateCode: "", certificateType: "", registrationNo: "", manufacturer: "", expiryDate: "", scanFileName: "", scanFileOriginalName: "" };
  visible.value = true;
  await loadProducts();
  // 商品已停用时补一个选项，保证编辑时能正常回显。
  if (row && row.productId && !products.value.some((item) => item.id == row.productId)) {
    products.value = [...products.value, { id: row.productId, productName: row.productName, productCode: row.productCode }];
  }
};

// 通过浏览器选择本地扫描件。
const chooseFile = () => {
  fileInputRef.value.click();
};

// 仅接收图片或PDF，选择后立即上传到 MinIO，保存时只提交文件名。
const changeFile = async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/") && file.type != "application/pdf") {
    ElMessage.warning("请选择图片或PDF扫描件");
    return;
  }
  uploading.value = true;
  try {
    const res = await uploadScanFile(file);
    form.value.scanFileName = res.data;
    form.value.scanFileOriginalName = file.name;
  } finally {
    uploading.value = false;
  }
};

// 移除当前表单的扫描件，保存后才同步到台账。
const removeFile = () => {
  form.value.scanFileName = "";
  form.value.scanFileOriginalName = "";
};

// 校验必填项后提交，保存失败时保留弹窗。
const save = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      await saveOrUpdateCertificate({ ...form.value });
      ElMessage.success("保存成功");
      visible.value = false;
      emit("saved");
    } finally {
      saving.value = false;
    }
  });
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="form.id ? '更新证书' : '新建证书'" width="760px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24">
      <template #scanFile>
        <div class="flex items-center flex-wrap gap-[12px] w-full">
          <input ref="fileInputRef" type="file" accept="image/*,application/pdf" class="hidden" @change="changeFile" />
          <el-button :loading="uploading" @click="chooseFile">选择扫描件</el-button>
          <span class="text-[12px] text-[#909399]">支持图片、PDF</span>
          <template v-if="form.scanFileName">
            <span class="text-[13px] text-[#606266] break-all">{{ form.scanFileOriginalName || form.scanFileName }}</span>
            <el-button link type="danger" @click="removeFile">移除</el-button>
          </template>
        </div>
      </template>
    </CustomForm>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" :loading="saving" :disabled="uploading" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
