<template>
  <el-dialog
    v-model="visible"
    class="blood-bag-receive-dialog"
    title="血袋接收"
    width="80vw"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
  >
    <div class="receive-toolbar">
      <el-input v-model="searchCode" class="receive-search" placeholder="献血码入库" clearable :suffix-icon="Search" @keyup.enter="handleSearch" />
      <el-button type="primary" :icon="Check" @click="handleConfirm">保存</el-button>
      <el-button :icon="Refresh" @click="handleRefresh">刷新</el-button>
    </div>

    <CustomForm ref="formRef" class="mt-[12px]" :form-data="form" :form-config="formConfig" label-position="top" :gutter="18">
      <template #volume>
        <div class="volume-control">
          <el-input v-model="form.volume" placeholder="请输入" clearable />
          <el-select v-model="form.unit" class="volume-unit" aria-label="血量单位">
            <el-option v-for="item in volumeUnitOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </template>

      <template #temperature>
        <el-input v-model="form.temperature" placeholder="请输入" clearable>
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { Check, Refresh, Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["confirm"]);

const visible = ref(false);
const formRef = ref();
const searchCode = ref("");
const currentBloodData = ref({});
const form = ref({});

const volumeUnitOptions = [
  { label: "U", value: "U" },
  { label: "mL", value: "mL" }
];
const aboOptions = ["A型", "B型", "AB型", "O型"].map((item) => ({ label: item, value: item }));
const rhdOptions = ["阳性", "阴性"].map((item) => ({ label: item, value: item }));
const bloodComponentOptions = [
  "去白细胞悬浮红细胞 100ml",
  "辐照悬浮去白细胞红细胞",
  "洗涤红细胞"
].map((item) => ({ label: item, value: item }));
const sourceOptions = [{ label: "巴州中心血站", value: "巴州中心血站" }];

// 按当前选中的血袋生成接收表单，保留血袋 id 用于保存后回写父页面。
const createForm = (bloodData) => ({
  id: bloodData.id,
  donationCode: bloodData.bloodCode,
  componentCode: bloodData.productCode,
  volume: bloodData.volume,
  unit: bloodData.unit,
  abo: bloodData.abo,
  rhd: bloodData.rhd,
  bloodTypeCode: bloodData.bloodTypeCode,
  expiryCode: bloodData.expiryCode,
  bloodComponent: bloodData.bloodName,
  expiryTime: bloodData.expiryTime,
  preparationTime: bloodData.preparationTime,
  temperature: bloodData.temperature ? bloodData.temperature.replace("°C", "") : "",
  price: bloodData.price,
  source: bloodData.source || sourceOptions[0].value,
  remark: bloodData.remark
});

// 接收弹窗表单按业务字段配置，CustomForm 会根据 span 组织每行布局。
const formConfig = [
  { type: "input", label: "献血码", prop: "donationCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "input", label: "成分码", prop: "componentCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "slot", label: "血量", prop: "volume", span: 5 },
  { type: "select", label: "ABO血型", prop: "abo", span: 5, options: aboOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "select", label: "RhD血型", prop: "rhd", span: 4, options: rhdOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "血型码", prop: "bloodTypeCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "input", label: "失效码", prop: "expiryCode", span: 5, attrs: { placeholder: "请扫码/输入", clearable: true } },
  { type: "select", label: "血液成分", prop: "bloodComponent", span: 5, options: bloodComponentOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "date", label: "失效时间", prop: "expiryTime", span: 5, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "date", label: "制备时间", prop: "preparationTime", span: 4, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择", clearable: true } },
  { type: "slot", label: "血袋温度", prop: "temperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true } },
  { type: "select", label: "血液来源", prop: "source", span: 5, options: sourceOptions, attrs: { placeholder: "请选择", clearable: true } },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true, maxlength: 200, showWordLimit: true } }
];

// 将扫码输入的献血码写入当前表单，后续可替换为接口查询血袋详情。
const handleSearch = () => {
  if (!searchCode.value.trim()) return;
  form.value.donationCode = searchCode.value.trim();
};

// 恢复打开弹窗时的血袋数据，避免刷新影响父页面原始记录。
const handleRefresh = () => {
  form.value = createForm(currentBloodData.value);
  searchCode.value = "";
};

// 校验接收信息并把表单副本交给父页面保存。
const handleConfirm = () => {
  formRef.value?.validate?.((valid) => {
    if (!valid) return;
    visible.value = false;
    emit("confirm", { ...form.value });
  });
};

// 由父组件通过 ref 调用，打开弹窗并加载当前选中的血袋。
const open = (bloodData) => {
  currentBloodData.value = { ...bloodData };
  form.value = createForm(currentBloodData.value);
  searchCode.value = "";
  visible.value = true;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.blood-bag-receive-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.receive-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  //padding: 8px 12px;
  //background: #f5f7fa;
}

.receive-search {
  width: 360px;
}

.receive-toolbar :deep(.el-button) {
  margin-left: 0;
}

.receive-form {
  padding: 28px 24px 12px;
}

.receive-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.receive-form :deep(.el-form-item__label) {
  padding-bottom: 6px;
  color: #303133;
  font-size: 14px;
  line-height: 22px;
}

.receive-form :deep(.el-input__wrapper),
.receive-form :deep(.el-select__wrapper),
.receive-form :deep(.el-date-editor.el-input) {
  min-height: 40px;
}

.receive-form :deep(.el-date-editor.el-input) {
  width: 100%;
}

.volume-control {
  display: flex;
  width: 100%;
}

.volume-control :deep(.el-input) {
  min-width: 0;
  flex: 1;
}

.volume-control :deep(.el-input__wrapper) {
  border-radius: 4px 0 0 4px;
}

.volume-unit {
  width: 72px;
  flex: 0 0 72px;
}

.volume-unit :deep(.el-select__wrapper) {
  border-left: 0;
  border-radius: 0 4px 4px 0;
}

.receive-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

@media (max-width: 1000px) {
  .receive-form :deep(.el-col) {
    max-width: 50%;
    flex: 0 0 50%;
  }
}
</style>
