<template>
  <el-dialog v-model="visible" title="运送单" width="1348px" class="delivery-order-dialog" @close="handleClose" destroy-on-close>
    <div class="delivery-order-toolbar">
      <el-input v-model="packageKeyword" placeholder="扫包裹号/条码号" clearable class="w-[195px]" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>
    <el-scrollbar max-height="80vh" class="delivery-order-content">
      <div v-for="packageItem in displayPackageList" :key="packageItem.packageNo" class="delivery-package">
        <div class="delivery-package-title">
          <el-tag :type="packageItem.deliveryInfo.sendStatusName == '已外送' ? 'success' : 'primary'" effect="dark" size="small">{{ packageItem.deliveryInfo.sendStatusName }}</el-tag>
          <span>包裹号:{{ packageItem.packageNo }}</span>
          <span>样本数:{{ packageItem.samples.length }}</span>
        </div>
        <el-table :data="packageItem.samples" border class="delivery-package-table">
          <el-table-column label="序号" width="46">
            <template #default="{ $index }">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="barCode" label="条码号" min-width="125" />
          <el-table-column show-overflow-tooltip prop="sampleTypeName" label="样本类型" min-width="100" />
          <el-table-column show-overflow-tooltip prop="appliedItems" label="检测项目" min-width="190" />
          <el-table-column show-overflow-tooltip prop="patientName" label="姓名" min-width="100" />
          <el-table-column show-overflow-tooltip prop="patientSexName" label="性别" width="68" />
          <el-table-column show-overflow-tooltip prop="age" label="年龄" width="74" />
          <el-table-column show-overflow-tooltip prop="externalOrgName" label="送检机构" min-width="160" />
          <el-table-column show-overflow-tooltip prop="applyDeptName" label="申请科室" min-width="130" />
        </el-table>
        <CustomForm class="delivery-info-form" :form-data="packageItem.deliveryInfo" :form-config="deliveryInfoFormConfig" label-position="top" :gutter="16" />
      </div>
      <el-empty v-if="displayPackageList.length === 0" v-loading="loading" description="暂无运送单数据" />
    </el-scrollbar>
    <CustomForm ref="deliveryRequiredFormRef" class="delivery-order-required-form" :form-data="deliveryRequiredForm" :form-config="deliveryRequiredFormConfig" label-position="top" :gutter="12" />
    <template #footer>
      <div class="delivery-order-footer">
        <div class="delivery-order-actions">
          <el-button @click="handleSkip">取消</el-button>
          <el-button type="primary" :loading="saveLoading" @click="handleSave">保存</el-button>
          <el-button type="primary" :loading="saveSendLoading" @click="handleSaveSend">保存并外送</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ybws_getDeliveryDeliveryList, ybws_saveDelivery, ybws_saveDeliverySend } from "@/api/server/ybws/ybws";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["saved"]);
const visible = ref(false);
const loading = ref(false);
const saveLoading = ref(false);
const saveSendLoading = ref(false);
const packageKeyword = ref("");
const deliveryList = ref([]);
const deliveryRequiredFormRef = ref();
const deliveryRequiredForm = ref({
  inspectUserName: "",
  deliveryTime: ""
});

// 运送信息表单配置，仅用于只读展示接口数据
const deliveryInfoFormConfig = [
  { type: "input", label: "外送机构", prop: "sendOrgName", span: 8, attrs: { disabled: true } },
  { type: "input", label: "运送方式", prop: "deliveryWayName", span: 8, attrs: {} },
  { type: "input", label: "快递单号", prop: "deliveryCode", span: 8, attrs: {} },
  { type: "input", label: "快递公司", prop: "deliveryCompany", span: 8, attrs: { disabled: true } },
  { type: "input", label: "签收时间", prop: "deliverySignTime", span: 8, attrs: { disabled: true } },
  { type: "input", label: "签收人", prop: "deliverySignUserId", span: 8, attrs: { disabled: true } }
];

// 运送单必填信息表单配置，仅用于界面展示
const deliveryRequiredFormConfig = [
  { type: "input", label: "送检人", prop: "inspectUserName", span: 12, rules: [{ required: true, message: "请选择送检人", trigger: "blur" }], attrs: { placeholder: "请选择送检人" } },
  { type: "date", label: "送检时间", prop: "deliveryTime", span: 12, rules: [{ required: true, message: "请选择送检时间", trigger: "change" }], attrs: { type: "datetime", placeholder: "请选择送检时间" } }
];

// 将接口中的外送单条码明细按包裹号分组，供弹窗逐包裹展示
const packageList = computed(() => {
  const packages = [];
  deliveryList.value?.forEach((deliveryItem) => {
    deliveryItem.barCodeDetails.forEach((sampleItem) => {
      let packageItem = packages.find((item) => item.packageNo == sampleItem.packageNo);
      if (!packageItem) {
        packageItem = {
          packageNo: sampleItem.packageNo,
          samples: [],
          deliveryInfo: deliveryItem
        };
        packages.push(packageItem);
      }
      packageItem.samples.push(sampleItem);
    });
  });
  return packages;
});

// 根据包裹号筛选已查询到的运送单
const displayPackageList = computed(() => {
  if (!packageKeyword.value) {
    return packageList.value;
  }
  return packageList.value.filter((item) => item.packageNo && item.packageNo.includes(packageKeyword.value));
});

// 使用外送查询参数数组查询勾选样本对应的运送单
const getDeliveryList = async (queryItems) => {
  loading.value = true;
  try {
    const response = await ybws_getDeliveryDeliveryList(queryItems);
    deliveryList.value = response.data;
  } finally {
    loading.value = false;
  }
};

// 打开弹窗并传入外送查询参数数组
const open = (queryItems) => {
  visible.value = true;
  getDeliveryList(queryItems);
};

// 查询按钮事件，筛选由计算属性自动完成
const handleSearch = () => {
  packageKeyword.value = packageKeyword.value.trim();
};

// 按接口 DTO 组装当前运送单内每个包裹的外送信息
const getSaveParams = () => {
  return packageList.value.map((packageItem) => {
    return {
      packageNo: packageItem.packageNo,
      sendOrgId: packageItem.deliveryInfo.sendOrgId,
      deliveryWay: packageItem.deliveryInfo.deliveryWay,
      deliveryCompany: packageItem.deliveryInfo.deliveryCompany,
      deliveryCode: packageItem.deliveryInfo.deliveryCode
    };
  });
};

// 校验送检人和送检时间后才允许提交运送单
const validateDeliveryRequiredForm = async () => {
  await deliveryRequiredFormRef.value.validate();
};

// 保存当前运送单，不变更外送状态
const handleSave = async () => {
  await validateDeliveryRequiredForm();
  saveLoading.value = true;
  try {
    await ybws_saveDelivery(getSaveParams());
    emit("saved");
    visible.value = false;
  } finally {
    saveLoading.value = false;
  }
};

// 保存当前运送单并确认外送
const handleSaveSend = async () => {
  await validateDeliveryRequiredForm();
  saveSendLoading.value = true;
  try {
    await ybws_saveDeliverySend(getSaveParams());
    emit("saved");
    visible.value = false;
  } finally {
    saveSendLoading.value = false;
  }
};

// 暂不填写，直接关闭运送单弹窗
const handleSkip = () => {
  visible.value = false;
};

// 弹窗关闭后清理内部查询状态
const handleClose = () => {
  packageKeyword.value = "";
  deliveryList.value = [];
  saveLoading.value = false;
  saveSendLoading.value = false;
  deliveryRequiredForm.value = {
    inspectUserName: "",
    deliveryTime: ""
  };
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.delivery-order-dialog :deep(.el-dialog__body) {
  padding: 4px 20px 0;
}
.delivery-order-dialog :deep(.el-dialog__footer) {
  padding: 16px 20px 14px;
  border-top: 1px solid #e6e6e6;
}
.delivery-order-toolbar {
  height: 32px;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}
.delivery-order-content {
  margin-top: 8px;
}
.delivery-package {
  margin-bottom: 14px;
  padding: 16px;
  overflow: hidden;
  border: 1px solid #c7dcff;
  border-radius: 8px;
  background: linear-gradient(182deg, #f6f9ff 10%, #fff 111%);
  box-shadow: 0 4px 8px rgba(40, 83, 213, 0.1);
}
.delivery-package-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.9);
}
.delivery-package-table :deep(.el-table__header th.el-table__cell) {
  background: #fff;
  font-weight: 600;
}
.delivery-info-form {
  margin-top: 12px;
}
.delivery-info-form :deep(.el-form-item) {
  margin-bottom: 10px;
}
.delivery-info-form :deep(.el-form-item__label) {
  margin-bottom: 4px;
}
.delivery-order-footer {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
}
.delivery-order-required-form {
  width: 488px;
}
.delivery-order-required-form :deep(.el-form-item) {
  margin-bottom: 0;
}
.delivery-order-required-form :deep(.el-form-item__label) {
  margin-bottom: 4px;
}
.delivery-order-actions {
  display: flex;
  gap: 12px;
}
</style>
