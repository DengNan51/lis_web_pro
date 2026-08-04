<template>
  <el-dialog
    v-model="visible"
    class="blood-info-edit-dialog"
    title="血袋信息修改"
    width="1200px"
    append-to-body
    destroy-on-close
  >
    <div class="blood-info-summary">
      <span>入库单号：{{ props.bloodData.storageOrder }}</span>
      <span>入库人：{{ props.bloodData.storagePerson }}</span>
      <span>入库时间：{{ props.bloodData.storedAt }}</span>
    </div>

    <CustomForm
      class="blood-info-form"
      :form-config="formConfig"
      :form-data="form"
      :form-rules="formRules"
      label-position="top"
      :gutter="16"
    >
      <template #volume>
        <div class="volume-control">
          <el-input v-model="form.volume" placeholder="请输入" />
          <el-select v-model="form.unit" class="volume-unit" aria-label="血量单位">
            <el-option v-for="item in volumeUnitOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </div>
      </template>

      <template #temperature>
        <el-input v-model="form.temperature" placeholder="请输入">
          <template #append>°C</template>
        </el-input>
      </template>
    </CustomForm>

    <template #footer>
      <div class="dialog-actions flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const props = defineProps({
  bloodData: {
    type: Object,
    required: true
  }
});

const visible = ref(false);

const volumeUnitOptions = ["U", "ML"];
const aboOptions = ["A型", "B型", "AB型", "O型"];
const rhdOptions = ["阳性", "阴性"];
const bloodProductOptions = ["去白细胞悬浮红细胞 100ml", "辐照悬浮去白细胞红细胞", "洗涤红细胞"];
const sourceOptions = ["巴州中心血站"];

// 生成弹窗表单初始值，字段直接对应库存表数据。
const createForm = () => ({
  donationCode: props.bloodData.donationCode,
  componentCode: props.bloodData.componentCode,
  volume: props.bloodData.volume,
  unit: props.bloodData.unit,
  abo: props.bloodData.abo,
  rhd: props.bloodData.rhd,
  bloodTypeCode: "",
  expiryCode: "",
  bloodName: props.bloodData.bloodName,
  expiredAt: props.bloodData.expiredAt,
  preparedAt: props.bloodData.preparedAt,
  temperature: props.bloodData.temperature,
  price: "",
  source: props.bloodData.source,
  remark: ""
});

const form = ref(createForm());

// 表单控件配置，按参考图的三行字段组织并复用项目 CustomForm。
const formConfig = [
  {
    type: "input",
    label: "血袋号",
    prop: "donationCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  {
    type: "input",
    label: "产品码",
    prop: "componentCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  { type: "slot", label: "血量", prop: "volume", span: 5 },
  {
    type: "select",
    label: "ABO血型",
    prop: "abo",
    span: 5,
    options: aboOptions,
    attrs: { placeholder: "请选择", clearable: true }
  },
  {
    type: "select",
    label: "RhD血型",
    prop: "rhd",
    span: 4,
    options: rhdOptions,
    attrs: { placeholder: "请选择", clearable: true }
  },
  {
    type: "input",
    label: "血型码",
    prop: "bloodTypeCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  {
    type: "input",
    label: "失效码",
    prop: "expiryCode",
    span: 5,
    attrs: { placeholder: "请扫码/输入", clearable: true }
  },
  {
    type: "select",
    label: "血液品种",
    prop: "bloodName",
    span: 5,
    options: bloodProductOptions,
    attrs: { placeholder: "请选择", clearable: true }
  },
  {
    type: "date",
    label: "失效时间",
    prop: "expiredAt",
    span: 5,
    attrs: { type: "datetime", placeholder: "请选择", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  {
    type: "date",
    label: "制备时间",
    prop: "preparedAt",
    span: 4,
    attrs: { type: "datetime", placeholder: "请选择", valueFormat: "YYYY-MM-DD HH:mm:ss" }
  },
  { type: "slot", label: "血袋温度", prop: "temperature", span: 5 },
  { type: "input", label: "价格", prop: "price", span: 5, attrs: { placeholder: "请输入", clearable: true } },
  {
    type: "select",
    label: "血液来源",
    prop: "source",
    span: 5,
    options: sourceOptions,
    attrs: { placeholder: "请选择", clearable: true }
  },
  { type: "input", label: "备注", prop: "remark", span: 9, attrs: { placeholder: "请输入", clearable: true } }
];

const formRules = {};

// 打开弹窗时恢复当前库存行的编辑值。
const open = () => {
  form.value = createForm();
  visible.value = true;
};

// 确认当前表单并关闭弹窗，接口接入后在此处提交 form.value。
const handleConfirm = () => {
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.blood-info-edit-dialog :deep(.el-dialog__body) {
  padding: 20px 24px 8px;
}

.blood-info-edit-dialog :deep(.el-dialog__footer) {
  padding: 12px 24px 20px;
}

.blood-info-summary {
  display: flex;
  align-items: center;
  gap: 32px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 8px;
  background: #f2f3ff;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.blood-info-form {
  padding-top: 20px;
}

.blood-info-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.blood-info-form :deep(.el-form-item__label) {
  padding-bottom: 4px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.blood-info-form :deep(.el-input__wrapper),
.blood-info-form :deep(.el-select__wrapper) {
  min-height: 32px;
}

.blood-info-form :deep(.el-date-editor.el-input) {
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

.blood-info-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

.blood-info-edit-dialog :deep(.el-dialog__footer .el-button) {
  height: 32px;
  margin-left: 0;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}
</style>
