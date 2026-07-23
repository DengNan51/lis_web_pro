<template>
  <el-dialog v-model="visible" title="运送单" width="1348px" @close="handleClose" destroy-on-close>
    <div class="delivery-order-toolbar">
      <el-input v-model="packageKeyword" placeholder="扫描包裹码查询运送信息" clearable class="w-[321px]" @keyup.enter="handleSearch" />
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>
    <el-scrollbar max-height="650px">
      <div v-for="(packageItem, packageIndex) in displayPackageList" :key="packageItem.packageNo" class="delivery-package">
        <div class="delivery-package-title">
          <span>包裹{{ packageIndex + 1 }}·总计{{ packageItem.samples.length }}</span>
          <span class="delivery-package-number">{{ packageItem.packageNo }}</span>
        </div>
        <el-table :data="packageItem.samples" border class="delivery-package-table">
          <el-table-column label="序号" width="62" align="center">
            <template #default="{ $index }">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="barCode" label="条码号" min-width="125" />
          <el-table-column show-overflow-tooltip prop="sampleTypeName" label="样本类型" min-width="100" />
          <el-table-column show-overflow-tooltip prop="appliedItems" label="检验项目" min-width="190" />
          <el-table-column show-overflow-tooltip prop="patientName" label="姓名" min-width="100" />
          <el-table-column show-overflow-tooltip prop="patientSexName" label="性别" width="70" />
          <el-table-column show-overflow-tooltip prop="age" label="年龄" width="80" />
          <el-table-column show-overflow-tooltip prop="externalOrgName" label="所属机构" min-width="160" />
          <el-table-column show-overflow-tooltip prop="sendOrgName" label="外送机构" min-width="160" />
        </el-table>
        <div class="delivery-info">
          <div class="delivery-info-title">外送信息</div>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="外送机构">{{ packageItem.deliveryInfo.sendOrgName || "-" }}</el-descriptions-item>
            <el-descriptions-item label="运送方式">{{ packageItem.deliveryInfo.deliveryWayName || "-" }}</el-descriptions-item>
            <el-descriptions-item label="快递单号">{{ packageItem.deliveryInfo.deliveryCode || "-" }}</el-descriptions-item>
            <el-descriptions-item label="快递公司">{{ packageItem.deliveryInfo.deliveryCompany || "-" }}</el-descriptions-item>
            <el-descriptions-item label="签收时间">{{ packageItem.deliveryInfo.deliverySignTime || "-" }}</el-descriptions-item>
            <el-descriptions-item label="签收人">{{ packageItem.deliveryInfo.deliverySignUserId || "-" }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <el-empty v-if="displayPackageList.length === 0" v-loading="loading" description="暂无运送单数据" />
    </el-scrollbar>
    <template #footer>
      <div class="flex gap-2 items-center justify-center">
        <el-button @click="handleSkip">暂不填写</el-button>
        <!--<el-button type="primary">预约取件</el-button>-->
        <el-button type="primary">保存并外送</el-button>
        <el-button type="primary">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { ybws_getDeliveryDeliveryList } from "@/api/server/ybws/ybws";

const visible = ref(false);
const loading = ref(false);
const packageKeyword = ref("");
const deliveryList = ref([]);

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

// 查询勾选样本对应的运送单
const getDeliveryList = async (params) => {
  loading.value = true;
  try {
    const response = await ybws_getDeliveryDeliveryList(params);
    deliveryList.value = response.data;
  } finally {
    loading.value = false;
  }
};

// 打开弹窗并请求运送单数据
const open = (params) => {
  visible.value = true;
  getDeliveryList(params);
};

// 查询按钮事件，筛选由计算属性自动完成
const handleSearch = () => {
  packageKeyword.value = packageKeyword.value.trim();
};

// 暂不填写，直接关闭运送单弹窗
const handleSkip = () => {
  visible.value = false;
};

// 弹窗关闭后清理内部查询状态
const handleClose = () => {
  packageKeyword.value = "";
  deliveryList.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.delivery-order-toolbar {
  height: 48px;
  padding: 8px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: #f9fafb;
  border-bottom: 1px solid #e7e7e7;
}
.delivery-package {
  margin: 16px 20px;
  overflow: hidden;
  border: 1px solid #e7e7e7;
  border-radius: 8px;
}
.delivery-package-title {
  height: 42px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.9);
  background: #f2f3ff;
}
.delivery-package-number {
  font-weight: 400;
  color: rgba(0, 0, 0, 0.6);
}
.delivery-package-table :deep(.el-table__header th.el-table__cell) {
  background: #f7f8fc;
}
.delivery-info {
  padding: 16px;
  border-top: 1px solid #e7e7e7;
  background: #fff;
}
.delivery-info-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.9);
}
</style>
