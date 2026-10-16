<template>
  <el-dialog v-model="visible" title="打包" width="1348px"  @close="handleClose" destroy-on-close>
    <div class="pack-dialog-wrap">
      <div class="pack-dialog-toolbar">
        <el-input v-model="packBarCode" placeholder="请输入条码" clearable class="w-[321px]" />
        <el-button type="primary" @click="handleSearch">查询</el-button>
      </div>
      <div class="pack-dialog-table">
        <el-table v-loading="loading" :data="workingTableData" border height="560" class="pack-table">
          <el-table-column label="序号" width="62" align="center">
            <template #default="{ $index }">
              {{ $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="sampleTypeName" label="样本类型" min-width="100" />
          <el-table-column show-overflow-tooltip prop="appliedItems" label="检验项目" min-width="200" />
          <el-table-column show-overflow-tooltip prop="patientName" label="姓名" min-width="100" />
          <el-table-column show-overflow-tooltip prop="patientSexName" label="性别" width="65" />
          <el-table-column show-overflow-tooltip prop="age" label="年龄" width="68" />
          <el-table-column show-overflow-tooltip prop="externalOrgName" label="所属机构" width="160" />
          <el-table-column show-overflow-tooltip prop="receiveOrgName" label="检测机构" width="180" />
          <el-table-column show-overflow-tooltip prop="packageNo" label="包裹号" min-width="150" />
          <el-table-column show-overflow-tooltip prop="barCode" label="条码号" min-width="100" />
          <el-table-column show-overflow-tooltip label="操作" width="91" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="handleRemove(row)">移除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pack-dialog-footer">
        <el-checkbox v-model="printAfterPack">默认打包后打印包裹条码</el-checkbox>
        <div class="flex items-center gap-[12px]">
          <el-button @click="handleClear">清屏</el-button>
          <!--<el-button @click="handleCancel">取消打包</el-button>-->
          <el-button type="primary" :loading="confirmLoading" @click="handleConfirm">确认打包</el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { ybws_getDeliveryPackageQuery, ybws_getDeliveryPackageQueryByBar, ybws_saveDeliveryPackage } from "@/api/server/ybws/ybws";

const emit = defineEmits(["saved"]);
const visible = ref(false);
const loading = ref(false);
const confirmLoading = ref(false);
const packBarCode = ref("");
const printAfterPack = ref(false);
const originalTableData = ref([]);
const workingTableData = ref([]);

// 查询打包样本明细并更新弹窗表格
const getPackageSamples = async (params) => {
  loading.value = true;
  try {
    const response = await ybws_getDeliveryPackageQuery(params);
    originalTableData.value = response.data;
    workingTableData.value = [...originalTableData.value];
  } finally {
    loading.value = false;
  }
};

// 打开弹窗后加载打包样本明细
const open = (payload = {}) => {
  visible.value = true;
  getPackageSamples(payload.params);
};

// 按打包检索条码号查询样本
const handleSearch = async () => {
  packBarCode.value = packBarCode.value.trim();
  if (!packBarCode.value) {
    workingTableData.value = [...originalTableData.value];
    return;
  }

  loading.value = true;
  try {
    const response = await ybws_getDeliveryPackageQueryByBar({ packBarCode: packBarCode.value });
    if (!response.data.length) {
      ElMessage.warning("未查询到样本");
      return;
    }
    const duplicateSample = response.data.find((sample) => {
      return workingTableData.value.some((item) => item.barCode == sample.barCode);
    });
    if (duplicateSample) {
      ElMessage.warning("该条码号样本已在列表中");
      return;
    }
    workingTableData.value = [...workingTableData.value, ...response.data];
    packBarCode.value = "";
  } finally {
    loading.value = false;
  }
};

// 移除行事件，只影响弹窗内部数据
const handleRemove = (row) => {
  workingTableData.value = workingTableData.value.filter((item) => {
    return item.barCode != row.barCode;
  });
};

// 清屏事件，清空查询和当前展示数据
const handleClear = () => {
  packBarCode.value = "";
  workingTableData.value = [];
};

// 取消打包事件，关闭弹窗
const handleCancel = () => {
  visible.value = false;
};

// 确认打包，提交弹窗中未移除的样本
const handleConfirm = async () => {
  const params = {
    applyIds: workingTableData.value.map((item) => item.labApplyId),
    deliveryIds: workingTableData.value.filter((item) => item.deliveryId).map((item) => item.deliveryId)
  };
  confirmLoading.value = true;
  try {
    await ybws_saveDeliveryPackage(params);
    // 将实际打包样本和打印选项交给父页面处理
    emit("saved", { samples: [...workingTableData.value], printAfterPack: printAfterPack.value });
    visible.value = false;
  } finally {
    confirmLoading.value = false;
  }
};

// 重置弹窗内部状态
const resetData = () => {
  visible.value = false;
  loading.value = false;
  confirmLoading.value = false;
  packBarCode.value = "";
  printAfterPack.value = false;
  originalTableData.value = [];
  workingTableData.value = [];
};

// 弹窗关闭事件，统一重置数据
const handleClose = () => {
  resetData();
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.pack-dialog-wrap {
  border-radius: 8px;
}
.pack-dialog-toolbar {
  height: 48px;
  padding: 8px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e7e7e7;
  display: flex;
  align-items: center;
  gap: 16px;
}
.pack-dialog-table {
  padding: 12px 0px;
}
.pack-dialog-footer {
  padding: 12px 20px 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
}
.pack-table :deep(.el-table__header th.el-table__cell) {
  background: #f3f3f3;
}
</style>
