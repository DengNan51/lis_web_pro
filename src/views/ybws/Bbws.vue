<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[56px] bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" :suffixIcon="Search" placeholder="请输入患者条码号,门诊号,包裹号，姓名" clearable class="w-[273px]" @keyup.enter="handleSearch" />
      <el-radio-group v-model="queryForm.deliveryStatus">
        <el-radio :value="0">未外送</el-radio>
        <el-radio :value="1">已外送</el-radio>
      </el-radio-group>
      <div class="flex items-center gap-[8px] w-[423px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.6)]">{{ dateRangeLabel }}</span>
        <el-date-picker v-model="queryForm.dateRange" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="w-[300px]" />
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="flex items-center justify-between">
        <div class="h-[24px] w-[110px] px-[8px] py-[3px] bg-gradient-to-l from-[rgba(228,235,255,0)] to-[#e4ebff] flex items-center">
          <span class="text-[14px] font-[600] leading-[22px] text-[rgba(0,0,0,0.9)]">样本明细</span>
        </div>
      </div>
      <div class="pt-[12px] pb-[12px] flex items-center justify-between">
        <div class="flex items-center gap-[12px]">
          <el-button @click="handleOutboundPack">打包</el-button>
          <el-button type="primary" @click="handleOutbound">外送</el-button>
          <el-button>取消外送</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button @click="handleViewDeliveryOrder">查看运送单</el-button>
          <el-button class="danger-outline-btn" @click="handleReturnSample">退回样本</el-button>
        </div>
        <div class="px-[8px] py-[4px] rounded-[4px] text-[14px] text-[rgba(0,0,0,0.9)] leading-[22px]">
          共计样本
          <span class="text-[#3562ec]">{{ totalSampleNum }}</span>
          例
          <span v-for="(sampleNum, sampleTypeName) in sampleNumMap" :key="sampleTypeName" class="ml-[12px]">
            {{ sampleTypeName }}:
            <span class="text-[#3562ec]">{{ sampleNum }}</span>
          </span>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable
          ref="tableRef"
          class="ybws-table h-full"
          :columns="sampleColumns"
          :pagination-is-show="true"
          :indexType="false"
          :isShowSelection="true"
          :selectionWidth="44"
          :is-loading="true"
          :get-list-api="getListApi"
          @handleSelectionChange="handleSelectionChange"
          @handleRowClick="handleRowClick"
        >
          <template #sendStatusName="{ row }">
            <span :class="row.sendStatusName == '已外送' ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ row.sendStatusName }}</span>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag v-if="row.urgentFlag == 1" type="danger" effect="dark" size="small">急</el-tag>
          </template>
        </ShowTable>
      </div>

      <div class="mt-[12px]">
        <div class="flex items-center gap-[4px] mb-[12px]">
          <div class="h-[24px] w-[110px] px-[8px] py-[3px] bg-gradient-to-l from-[rgba(228,235,255,0)] to-[#e4ebff] flex items-center">
            <span class="text-[14px] font-[600] leading-[22px] text-[rgba(0,0,0,0.9)]">包裹列表</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-[12px]">
          <div class="package-card w-[412px] p-[16px]" v-for="packageItem in packageList" :key="packageItem.packageNo">
            <div class="package-card-header">
              <el-checkbox v-model="packageItem.checked" @change="handlePackageSelection(packageItem, $event)">{{ packageItem.packageNo }}</el-checkbox>
              <el-tag :type="packageItem.sendStatusName == '已外送' ? 'success' : 'warning'">{{ packageItem.sendStatusName }}</el-tag>
            </div>
            <div class="package-count">总数 {{ packageItem.totalCount }}&nbsp;&nbsp;未外送 {{ getPackageUndeliveredCount(packageItem) }}</div>
            <div class="package-card-actions">
              <el-button @click="handleCancelPack(packageItem.packageNo)">取消打包</el-button>
              <el-button type="primary" :disabled="packageItem.sendStatusName == '已外送'" :class="packageItem.sendStatusName == '已外送' ? '!bg-[#b5c7ff] !border-[#b5c7ff] !text-[rgba(255,255,255,0.9)] !cursor-not-allowed' : ''" @click="handleOutboundOnePackage(packageItem.packageNo)">
                <img :src="outboundPackageIcon" alt="" class="package-action-icon" />
                外送此包裹
              </el-button>
            </div>
          </div>
          <div v-if="!packageList.length" class="h-[120px] w-full flex items-center justify-center text-[14px] text-[rgba(0,0,0,0.4)]">暂无包裹</div>
        </div>
      </div>
      <div class="mt-[12px]">
        <div class="flex items-center gap-[12px] mb-[8px]">
          <div class="h-[24px] w-[144px] px-[8px] py-[3px] bg-gradient-to-l from-[rgba(228,235,255,0)] to-[#e4ebff] flex items-center">
            <span class="text-[14px] font-[600] leading-[22px] text-[rgba(0,0,0,0.9)]">当前包裹内样本条码</span>
          </div>
          <div class="text-[14px] leading-[22px] text-[rgba(0,0,0,0.9)]">
            共
            <span class="text-[#3562ec]">{{ currentPackageSamples.length }}</span>
            个条码
          </div>
          <div class="text-[14px] leading-[22px] text-[#3562ec]">未外送{{ currentPackageUndeliveredCount }}个条码</div>
        </div>
        <div class="flex gap-[12px] flex-wrap">
          <div class="barcode-pill" v-for="sampleItem in currentPackageSamples" :key="sampleItem.barCode">{{ sampleItem.barCode }}&nbsp;&nbsp;{{ sampleItem.patientName }}</div>
          <div class="text-[14px] leading-[22px] text-[rgba(0,0,0,0.4)]" v-if="!currentPackageSamples.length">当前包裹暂无样本条码</div>
        </div>
      </div>
    </div>
    <PackDialog ref="packDialogRef" @saved="() => tableRef.getList()" />
    <DeliveryOrderDialog ref="deliveryOrderDialogRef" />
    <DialogThbb ref="dialogThbbRef" @refresh="handleSearch" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import PackDialog from "./components/packDialog.vue";
import DeliveryOrderDialog from "./components/deliveryOrderDialog.vue";
import DialogThbb from "../ybqs/components/Dialog_thbb.vue";
import outboundPackageIcon from "@/assets/svgicon/outbound_package.svg";
import { Search } from "@element-plus/icons-vue";
import { ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { ybws_cancelDeliveryPackage, ybws_getDeliveryList, ybws_getDeliveryPackageList } from "@/api/server/ybws/ybws";

// 获取当天查询时间范围
const getDefaultDateRange = () => {
  return [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")];
};

const queryForm = ref({
  keyword: "",
  dateRange: getDefaultDateRange(),
  deliveryStatus: 0
});
const packageList = ref([]);
const totalSampleNum = ref(0);
const sampleNumMap = ref({});
const selectedSampleRows = ref([]);
const currentPackageCode = ref("");
const tableRef = ref();
const packDialogRef = ref();
const deliveryOrderDialogRef = ref();
const dialogThbbRef = ref();
const sampleColumns = ref([
  { prop: "sendStatusName", label: "状态", width: 95, align: "center" },
  { prop: "packageNo", label: "包裹号", minWidth: 150 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别" },
  { prop: "age", label: "年龄" },
  { prop: "barCode", label: "条码号", minWidth: 126 },
  { prop: "visitNo", label: "就诊号", minWidth: 126 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150 },
  // 接口暂未提供医嘱项目字段，表格保留空列
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100 },
  { prop: "urgentFlag", label: "急", width: 60, align: "center" },
  { prop: "deliveryCode", label: "外送单号", minWidth: 140 },
  { prop: "deliveryWayName", label: "配送方式", minWidth: 100 },
  { prop: "deliveryCompany", label: "快递公司", minWidth: 120 },
  { prop: "externalOrgName", label: "送检机构", minWidth: 140 },
  { prop: "inspectUserName", label: "送检人", minWidth: 100 }
]);

// 根据外送状态展示对应的日期查询字段
const dateRangeLabel = computed(() => {
  return queryForm.value.deliveryStatus == 1 ? "外送时间" : "采样时间";
});

// 分别请求样本明细和包裹列表，包裹接口异常不影响样本表格
const getListApi = async () => {
  const params = {
    barCode: queryForm.value.keyword,
    startTime: queryForm.value.dateRange[0],
    endTime: queryForm.value.dateRange[1],
    isSend: queryForm.value.deliveryStatus
  };
  const sampleResponse = await ybws_getDeliveryList(params);
  const samples = sampleResponse.data.vos;

  totalSampleNum.value = sampleResponse.data.totalSampleNum;
  sampleNumMap.value = sampleResponse.data.sampleNumMap;
  ybws_getDeliveryPackageList(params).then((packageResponse) => {
    packageList.value = packageResponse.data.map((item) => {
      return {
        ...item,
        checked: false,
        // 根据包裹返回的申请单与外送单标识，关联当前查询到的样本明细
        samples: samples.filter((sampleItem) => item.ids.some((idItem) => idItem.applyId == sampleItem.labApplyId && idItem.deliveryId == sampleItem.deliveryId))
      };
    });
    if (packageList.value.length) {
      currentPackageCode.value = packageList.value[0].packageNo;
    } else {
      currentPackageCode.value = "";
    }
  });

  return {
    ...sampleResponse,
    data: {
      records: samples,
      total: totalSampleNum.value
    }
  };
};

const currentPackage = computed(() => {
  return packageList.value.find((packageItem) => packageItem.packageNo == currentPackageCode.value);
});

const currentPackageSamples = computed(() => {
  if (!currentPackage.value) {
    return [];
  }
  return currentPackage.value.samples;
});

const currentPackageUndeliveredCount = computed(() => {
  return currentPackageSamples.value.filter((sampleItem) => sampleItem.sendStatusName != "已外送").length;
});

// 统计指定包裹中尚未外送的样本数量
const getPackageUndeliveredCount = (packageItem) => {
  return packageItem.samples.filter((sampleItem) => sampleItem.sendStatusName != "已外送").length;
};

// 查询按钮事件
// 按筛选条件查询外送样本
const handleSearch = () => {
  tableRef.value.getList();
};

// 重置按钮事件
// 重置筛选条件
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    dateRange: getDefaultDateRange(),
    deliveryStatus: 0
  };
  tableRef.value.getList();
};

// 外送按钮事件
// 外送操作入口
const handleOutbound = () => {
  console.log("外送");
};

// 表格多选事件，记录待打包样本
const handleSelectionChange = (rows) => {
  selectedSampleRows.value = rows;
};

// 包裹勾选状态同步到其包含的样本明细
const handlePackageSelection = (packageItem, checked) => {
  packageItem.samples.forEach((sampleItem) => {
    tableRef.value.elTableRef.toggleRowSelection(sampleItem, checked);
  });
};

// 外送打包按钮事件，传入待打包样本参数并立即打开弹窗
const handleOutboundPack = () => {
  const params = selectedSampleRows.value.map((row) => {
    return {
      applyId: row.labApplyId,
      deliveryId: row.deliveryId
    };
  });
  packDialogRef.value.open({ params });
};

// 查看运送单，使用勾选样本的申请单与外送单标识查询详情
const handleViewDeliveryOrder = () => {
  const applyIds = selectedSampleRows.value.map((row) => row.labApplyId);
  const deliveryIds = selectedSampleRows.value.filter((row) => row.deliveryId).map((row) => row.deliveryId);
  deliveryOrderDialogRef.value.open({ applyIds, deliveryIds });
};

// 重打条码按钮事件
// 重打条码操作入口
const handlePrintBarcode = () => {
  console.log("重打条码");
};

// 退回样本按钮事件
// 复用样本签收的退回标本弹窗，并带入当前勾选样本
const handleReturnSample = () => {
  dialogThbbRef.value.open(selectedSampleRows.value);
};

// 外送所选包裹按钮事件
// 对勾选包裹执行外送
const handleOutboundSelectedPackages = () => {
  packageList.value.forEach((packageItem) => {
    if (packageItem.checked) {
      packageItem.samples.forEach((sampleItem) => {
        sampleItem.sendStatusName = "已外送";
      });
      packageItem.sendStatusName = "已外送";
    }
  });
};

// 确认后取消指定包裹的打包状态
const handleCancelPack = async (packageNo) => {
  try {
    await ElMessageBox.confirm("确认取消该包裹打包？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
  } catch {
    return;
  }
  const packageItem = packageList.value.find((item) => item.packageNo == packageNo);
  const params = {
    applyIds: packageItem.ids.map((item) => item.applyId),
    deliveryIds: packageItem.ids.filter((item) => item.deliveryId).map((item) => item.deliveryId)
  };
  await ybws_cancelDeliveryPackage(params);
  tableRef.value.getList();
};

// 查看包裹按钮事件
// 切换当前包裹
const handleViewPackage = (packageNo) => {
  currentPackageCode.value = packageNo;
};

// 查看条码按钮事件
// 切换当前包裹并展示条码
const handleViewBarcode = (packageNo) => {
  currentPackageCode.value = packageNo;
};

// 外送单个包裹按钮事件
// 对单个包裹执行外送
const handleOutboundOnePackage = (packageNo) => {
  const targetPackage = packageList.value.find((packageItem) => packageItem.packageNo == packageNo);
  if (!targetPackage) {
    return;
  }
  targetPackage.samples.forEach((sampleItem) => {
    sampleItem.sendStatusName = "已外送";
  });
  targetPackage.sendStatusName = "已外送";
  currentPackageCode.value = packageNo;
};

// 表格行点击事件
// 点击样本明细时同步切换当前包裹
const handleRowClick = (row) => {
  currentPackageCode.value = row.packageNo;
};
// 组件初始化
// 首次进入页面主动触发表格查询
onMounted(() => {
  tableRef.value.getList();
});
</script>

<style scoped lang="scss">
.danger-outline-btn {
  border: 1px solid #d54941;
  color: #d54941;
  background: #fff;
}
.danger-outline-btn:hover {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}
.status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 50px;
  height: 24px;
  padding: 2px 8px;
  border-radius: 9999px;
  border: 0.5px solid;
  font-size: 12px;
  line-height: 20px;
}
.status-tag-success {
  color: #2ba471;
  background: #e3f9e9;
  border-color: #92dab2;
}
.status-tag-warning {
  color: #e37318;
  background: #fff1e9;
  border-color: #ffd9c2;
}
.package-card {
  border-radius: 12px;
  border: 1px solid #e7e7e7;
  background: #fff;
}
.package-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.package-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}
.package-status-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: #fff;
  font-size: 14px;
  line-height: 16px;
}
.package-status-sent {
  background: #4bc89b;
}
.package-status-unsent {
  background: #f59e0b;
}
.package-count {
  display: inline-flex;
  align-items: center;
  height: 32px;
  margin-top: 20px;
  padding: 0 8px;
  border: 1px solid #dcdfe6;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}
.package-card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
}
.ybws-table :deep(.el-table__header th.el-table__cell) {
  background: #f3f3f3;
}
.barcode-pill {
  height: 38px;
  padding: 4px 12px;
  border: 1px solid #d9e1ff;
  border-radius: 8px;
  background: #f2f3ff;
  color: rgba(0, 0, 0, 0.9);
  line-height: 30px;
  font-size: 14px;
}
.package-action-icon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
}
</style>
