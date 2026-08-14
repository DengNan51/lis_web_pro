<template>
  <el-dialog v-model="visible" title="运送单" width="1348px" class="delivery-order-dialog" @close="handleClose" destroy-on-close>
    <div v-if="isOutbound" class="delivery-order-toolbar">
      <el-input v-model="barCode" placeholder="扫包裹号/条码号" clearable class="w-[195px]" @keyup.enter="handlePackageQuery" />
      <el-button type="primary" :loading="queryLoading" @click="handlePackageQuery">查询</el-button>
    </div>
    <el-scrollbar max-height="500px" class="delivery-order-content">
      <div v-for="packageItem in packageList" :key="packageItem.packageNo" class="delivery-package">
        <div class="delivery-package-title">
          <el-tag :type="getSendStatusTagType(packageItem.deliveryInfo.sendStatus)" effect="dark" size="small">{{ getSendStatusLabel(packageItem.deliveryInfo.sendStatus) }}</el-tag>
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
      <el-empty v-if="packageList.length === 0" v-loading="loading" description="暂无运送单数据" />
    </el-scrollbar>
    <CustomForm ref="deliveryRequiredFormRef" class="delivery-order-required-form" :form-data="deliveryRequiredForm" :form-config="deliveryRequiredFormConfig" label-position="top" :gutter="12" />
    <template #footer>
      <div class="delivery-order-footer">
        <div class="delivery-order-actions">
          <el-button @click="handleSkip">取消</el-button>
          <el-button v-if="isOutbound" type="primary" :loading="saveLoading" @click="handleSave">保存</el-button>
          <el-button v-if="isOutbound" type="primary" :loading="saveSendLoading" @click="handleSaveSend">保存并外送</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import dayjs from "dayjs";
import { ybws_getDeliveryDeliveryList, ybws_getDeliveryDeliveryListAdd, ybws_saveDelivery, ybws_saveDeliverySend } from "@/api/server/ybws/ybws";
import { ybsj_getServerTime } from "@/api/server/ybsj/ybsj.js";
import CustomForm from "@/components/CustomForm/index.vue";
import { useSso } from "@/stores/sso.js";
import { ElMessage } from "element-plus";

const emit = defineEmits(["saved", "refresh"]);
const visible = ref(false);
const loading = ref(false);
const queryLoading = ref(false);
const saveLoading = ref(false);
const saveSendLoading = ref(false);
const barCode = ref("");
const isOutbound = ref(false);
const needRefreshOnClose = ref(false);
const deliveryList = ref([]);
const deliveryRequiredFormRef = ref();
const deliveryRequiredForm = ref({
  deliveryUser: "",
  deliveryTime: ""
});
const ssoStore = useSso();

// 运送方式固定选项，按接口要求提交编码值
const deliveryWayOptions = [
  { label: "快递配送", value: "1" },
  { label: "自行配送", value: "2" }
];

// 清空运送方式时同步清空关联的快递和签收信息
const handleDeliveryWayChange = (deliveryWay, formData) => {
  if (!deliveryWay) {
    formData.deliveryCode = "";
    formData.deliveryCompany = "";
  }
};

// 送检时间统一精确到秒，保证显示值和提交值一致
const formatDeliveryTime = (deliveryTime) => {
  return deliveryTime ? dayjs(deliveryTime).format("YYYY-MM-DD HH:mm:ss") : "";
};

// 外送状态按接口状态值转换为页面展示文案
const getSendStatusLabel = (sendStatus) => {
  if (sendStatus == 1) {
    return "已外送";
  }
  if (sendStatus == 3) {
    return "已签收";
  }
  if (sendStatus == 2) {
    return "已取消";
  }
  if (sendStatus == 4) {
    return "已拒绝";
  }
  if (sendStatus == 5) {
    return "已分发";
  }
  if (sendStatus == 6) {
    return "已报告";
  }
  return "未外送";
};

// 外送状态标签颜色与接口状态值保持一致
const getSendStatusTagType = (sendStatus) => {
  if (sendStatus == 1) {
    return "success";
  }
  if (sendStatus == 3) {
    return "success";
  }
  if (sendStatus == 2) {
    return "info";
  }
  if (sendStatus == 4) {
    return "danger";
  }
  if (sendStatus == 5) {
    return "primary";
  }
  if (sendStatus == 6) {
    return "success";
  }
  return "primary";
};

// 根据当前操作模式和配送方式控制运送方式、快递单号及快递公司是否可编辑
const deliveryInfoFormConfig = computed(() => [
  { type: "input", label: "外送机构", prop: "receiveOrgName", span: 8, attrs: { disabled: true } },
  { type: "select", label: "运送方式", prop: "deliveryWay", span: 8, options: deliveryWayOptions, attrs: { clearable: true, placeholder: "请选择运送方式", disabled: !isOutbound.value }, events: (formData) => ({ change: (deliveryWay) => handleDeliveryWayChange(deliveryWay, formData) }) },
  { type: "input", label: "快递单号", prop: "deliveryCode", span: 8, attrs: (formData) => ({ disabled: !isOutbound.value || !formData.deliveryWay }) },
  { type: "input", label: "快递公司", prop: "deliveryCompany", span: 8, attrs: (formData) => ({ disabled: !isOutbound.value || !formData.deliveryWay }) },
  { type: "input", label: "签收时间", prop: "deliverySignTime", span: 8, attrs: (formData) => ({ disabled: true }) },
  { type: "input", label: "签收人", prop: "deliverySignUserName", span: 8, attrs: (formData) => ({ disabled: true }) }
]);

// 运送单必填信息表单配置，仅用于界面展示
const deliveryRequiredFormConfig = [
  { type: "input", label: "送检人", prop: "deliveryUser", span: 12, rules: [{ required: true, message: "请选择送检人", trigger: "blur" }], attrs: { placeholder: "请选择送检人" } },
  { type: "date", label: "送检时间", prop: "deliveryTime", span: 12, rules: [{ required: true, message: "请选择送检时间", trigger: "change" }], attrs: { type: "datetime", placeholder: "请选择送检时间", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss" } }
];

// 将接口中的外送单条码明细按包裹号分组，供弹窗逐包裹展示
const packageList = computed(() => {
  return deliveryList.value.map((deliveryItem) => {
    return {
      packageNo: deliveryItem.packageNo,
      samples: deliveryItem.barCodeDetails,
      deliveryInfo: deliveryItem
    };
  });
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

// 追加运送单数据时，按包裹号和条码号去重，避免重复扫描后出现重复数据
const mergeDeliveryList = (appendList) => {
  let hasDuplicate = false;
  const packageMap = new Map(
    deliveryList.value.map((deliveryItem) => {
      return [
        deliveryItem.packageNo,
        {
          ...deliveryItem,
          barCodeDetails: [...deliveryItem.barCodeDetails]
        }
      ];
    })
  );
  appendList.forEach((deliveryItem) => {
    const currentDeliveryItem = packageMap.get(deliveryItem.packageNo);
    if (!currentDeliveryItem) {
      packageMap.set(deliveryItem.packageNo, {
        ...deliveryItem,
        barCodeDetails: [...deliveryItem.barCodeDetails]
      });
      return;
    }
    const sampleBarCodeList = currentDeliveryItem.barCodeDetails.map((sampleItem) => sampleItem.barCode);
    const appendSampleList = deliveryItem.barCodeDetails.filter((sampleItem) => {
      return !sampleBarCodeList.includes(sampleItem.barCode);
    });
    hasDuplicate = hasDuplicate || appendSampleList.length != deliveryItem.barCodeDetails.length;
    packageMap.set(deliveryItem.packageNo, {
      ...currentDeliveryItem,
      ...deliveryItem,
      barCodeDetails: [...currentDeliveryItem.barCodeDetails, ...appendSampleList]
    });
  });
  deliveryList.value = Array.from(packageMap.values());
  return {
    hasDuplicate
  };
};

// 根据输入条码查询并追加运送单数据
const handlePackageQuery = async () => {
  queryLoading.value = true;
  try {
    const response = await ybws_getDeliveryDeliveryListAdd({
      barCode: barCode.value
    });
    needRefreshOnClose.value = true;
    const mergeResult = mergeDeliveryList(response.data);
    if (mergeResult.hasDuplicate) {
      ElMessage.warning("存在重复数据，已自动去重");
    }
  } finally {
    queryLoading.value = false;
  }
};

// 获取服务器时间作为送检时间默认值
const getServerTime = async () => {
  const response = await ybsj_getServerTime();
  deliveryRequiredForm.value.deliveryTime = formatDeliveryTime(response.data);
};

// 打开弹窗并设置送检人、送检时间和外送操作标记
const open = async (queryItems, outbound = false) => {
  deliveryRequiredForm.value.deliveryUser = ssoStore.ssoData?.data?.name;
  isOutbound.value = outbound;
  await getServerTime();
  visible.value = true;
  getDeliveryList(queryItems);
};

// 按接口 DTO 组装外送保存参数
const getSaveParams = () => {
  return {
    dtos: packageList.value.map((packageItem) => {
      return {
        packageNo: packageItem.packageNo,
        receiveOrgId: packageItem.deliveryInfo.receiveOrgId,
        deliveryWay: packageItem.deliveryInfo.deliveryWay,
        deliveryCompany: packageItem.deliveryInfo.deliveryCompany,
        deliveryCode: packageItem.deliveryInfo.deliveryCode
      };
    }),
    deliveryUser: deliveryRequiredForm.value.deliveryUser,
    deliveryTime: formatDeliveryTime(deliveryRequiredForm.value.deliveryTime)
  };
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
    needRefreshOnClose.value = false;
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
    needRefreshOnClose.value = false;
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
  if (needRefreshOnClose.value) {
    emit("refresh");
  }
  barCode.value = "";
  isOutbound.value = false;
  needRefreshOnClose.value = false;
  deliveryList.value = [];
  queryLoading.value = false;
  saveLoading.value = false;
  saveSendLoading.value = false;
  deliveryRequiredForm.value = {
    deliveryUser: "",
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
