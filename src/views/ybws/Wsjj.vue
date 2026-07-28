<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[48px] flex-shrink-0 bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" :suffixIcon="Search" placeholder="请输入条码号/就诊号/包裹号/姓名" clearable class="w-[273px]" @keyup.enter="handleSearch" />
      <el-radio-group v-model="queryForm.receiveStatus" @change="handleSearch">
        <el-radio :value="0">未签收</el-radio>
        <el-radio :value="1">已签收</el-radio>
      </el-radio-group>
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">{{ dateRangeLabel }}</span>
        <el-date-picker v-model="queryForm.dateRange" :clearable="false" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="flex-1 !w-full" @change="handleSearch" />
      </div>
      <div class="flex items-center gap-[8px] w-[200px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">送检机构</span>
        <el-select v-model="queryForm.sendOrgName" placeholder="全部" class="flex-1" @change="handleSearch">
          <el-option label="全部" value="" />
        </el-select>
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="h-[44px] flex-shrink-0 flex items-start justify-between">
        <div class="flex items-center gap-[12px]">
          <el-button type="primary" @click="handleConfirmSign">确认签收</el-button>
          <el-button type="primary" @click="handleDistribution">分发</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button class="danger-outline-btn" @click="handleRejectSample">拒收样本</el-button>
        </div>
        <div class="sample-statistics">
          <span v-for="(sampleNum, sampleTypeName) in sampleNumMap" :key="sampleTypeName" class="sample-stat-item">
            <i class="sample-stat-mark"></i>
            {{ sampleTypeName }} {{ sampleNum }}
          </span>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="receiveColumns" :pagination-is-show="true" :indexType="false" :isShowSelection="true" :selectionWidth="50" :is-loading="true" :get-list-api="getListApi" @handleSelectionChange="handleSelectionChange">
          <template #statusName="{ row }">
            <span :class="row.statusName == '已签收' ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ row.statusName }}</span>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag v-if="row.urgentFlag == 1" type="danger" effect="dark" size="small">急</el-tag>
            <span v-else></span>
          </template>
        </ShowTable>
      </div>

      <div class="h-[192px] flex-shrink-0 mt-[12px] overflow-hidden">
        <div class="h-[30px] flex items-center mb-[12px]">
          <span class="text-[16px] font-[600] leading-[24px] text-[rgba(0,0,0,0.9)]">包裹列表 ({{ packageList.length }})</span>
        </div>
        <div class="package-list">
          <div class="package-card" v-for="packageItem in packageList" :key="packageItem.packageNo">
            <div class="package-card-header">
              <el-checkbox v-model="packageItem.checked" @change="handlePackageSelection(packageItem, $event)">{{ packageItem.packageNo }}</el-checkbox>
              <span :class="packageItem.statusName == '已签收' ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ packageItem.statusName }}</span>
            </div>
            <div class="package-count">
              <span>总数 {{ packageItem.samples.length }}</span>
              <span>未签收 {{ getPackageUnsignedCount(packageItem) }}</span>
            </div>
            <div class="package-card-actions">
              <el-button type="primary" class="w-[102px]" :disabled="packageItem.statusName == '已签收'" @click="handleSignPackage(packageItem.packageNo)">签收</el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="sample-pill-list">
        <div class="sample-pill" v-for="sampleItem in packageSamples" :key="`${sampleItem.barCode}-${sampleItem.packageNo}`">
          <span>{{ sampleItem.barCode }}</span>
          <span>{{ sampleItem.patientName }}</span>
        </div>
      </div>
    </div>
    <ManualDistributionDialog ref="manualDistributionDialogRef" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import ManualDistributionDialog from "./components/manualDistributionDialog.vue";

const getDefaultDateRange = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return [today, today];
};

const queryForm = ref({
  keyword: "",
  receiveStatus: 0,
  dateRange: getDefaultDateRange(),
  sendOrgName: ""
});
const tableRef = ref();
const selectedSampleRows = ref([]);
const manualDistributionDialogRef = ref();
const packageList = ref([
  {
    packageNo: "PKG-001",
    checked: false,
    statusName: "未签收",
    samples: [
      { statusName: "未签收", patientName: "张三", patientSexName: "男", age: 32, barCode: "10001", visitNo: "MZ20251101", appliedItems: "血常规", labApplyItems: "血细胞分析", sampleTubeName: "EDTA抗凝管", sampleTypeName: "静脉血", testGroupName: "临检组", urgentFlag: 1, deliveryCode: "WS20251101001", deliveryWayName: "自配", deliveryCompany: "", externalOrgName: "市人民医院", inspectUserName: "王医生", deliveryTime: "2025-11-01 10:20", sendOrgName: "XX检测中心", deliverySignUserId: "", deliverySignTime: "", sampleTime: "2025-11-01 09:50", sampleUserName: "李护士", patientId: "DJ1001", applyDeptName: "门诊内科", applyUserName: "赵医生", applyCode: "SQ20251101001", applyTime: "2025-11-01 09:40", visitTypeName: "门诊", phone: "13800000001", diags: "贫血" },
      { statusName: "未签收", patientName: "李四", patientSexName: "女", age: 28, barCode: "10002", visitNo: "ZY20251102", appliedItems: "尿常规", labApplyItems: "尿液分析", sampleTubeName: "尿液管", sampleTypeName: "尿液", testGroupName: "临检组", urgentFlag: 0, deliveryCode: "WS20251101001", deliveryWayName: "自配", deliveryCompany: "", externalOrgName: "市人民医院", inspectUserName: "王医生", deliveryTime: "2025-11-01 10:20", sendOrgName: "XX检测中心", deliverySignUserId: "", deliverySignTime: "", sampleTime: "2025-11-01 09:55", sampleUserName: "李护士", patientId: "DJ1002", applyDeptName: "住院内科", applyUserName: "孙医生", applyCode: "SQ20251101002", applyTime: "2025-11-01 09:45", visitTypeName: "住院", phone: "13800000002", diags: "泌尿系统感染" }
    ]
  },
  {
    packageNo: "PKG-002",
    checked: false,
    statusName: "已签收",
    samples: [
      { statusName: "已签收", patientName: "王五", patientSexName: "男", age: 45, barCode: "10003", visitNo: "MZ20251103", appliedItems: "肝功能", labApplyItems: "肝功组合", sampleTubeName: "促凝管", sampleTypeName: "血清", testGroupName: "生化组", urgentFlag: 0, deliveryCode: "WS20251101002", deliveryWayName: "快递", deliveryCompany: "顺丰", externalOrgName: "市人民医院", inspectUserName: "刘医生", deliveryTime: "2025-11-01 11:20", sendOrgName: "XX检测中心", deliverySignUserId: "张检验", deliverySignTime: "2025-11-01 12:00", sampleTime: "2025-11-01 10:30", sampleUserName: "周护士", patientId: "DJ1003", applyDeptName: "消化内科", applyUserName: "陈医生", applyCode: "SQ20251101003", applyTime: "2025-11-01 10:20", visitTypeName: "门诊", phone: "13800000003", diags: "肝功能异常" }
    ]
  }
]);
const receiveColumns = ref([
  { prop: "statusName", label: "状态", width: 95, align: "center" },
  { prop: "packageNo", label: "包裹号", width: 150 },
  { prop: "patientName", label: "患者姓名", width: 172 },
  { prop: "patientSexName", label: "性别", width: 88 },
  { prop: "age", label: "年龄", width: 81 },
  { prop: "barCode", label: "条码号", width: 120 },
  { prop: "visitNo", label: "就诊号", width: 98 },
  { prop: "appliedItems", label: "检测项目", width: 98 },
  { prop: "labApplyItems", label: "医嘱项目", width: 98 },
  { prop: "sampleTubeName", label: "分管类型", width: 98 },
  { prop: "sampleTypeName", label: "样本类型", width: 98 },
  { prop: "urgentFlag", label: "急", width: 46, align: "center" },
  { prop: "testGroupName", label: "检验组", width: 98 },
  { prop: "deliveryCode", label: "外送单号", width: 98 },
  { prop: "deliveryWayName", label: "配送方式", width: 98 },
  { prop: "deliveryCompany", label: "快递公司", width: 98 },
  { prop: "externalOrgName", label: "送检机构", width: 98 },
  { prop: "inspectUserName", label: "送检人", width: 98 },
  { prop: "deliveryTime", label: "外送时间", width: 151 },
  { prop: "sendOrgName", label: "检测机构", width: 98 },
  { prop: "deliverySignUserId", label: "外送签收人", width: 98 },
  { prop: "deliverySignTime", label: "外送签收时间", width: 151 },
  { prop: "sampleTime", label: "采样时间", width: 151 },
  { prop: "sampleUserName", label: "采样员", width: 98 },
  { prop: "patientId", label: "登记号", width: 98 },
  { prop: "applyDeptName", label: "开单科室", width: 98 },
  { prop: "applyUserName", label: "开单医师", width: 98 },
  { prop: "applyCode", label: "申请单号", width: 98 },
  { prop: "applyTime", label: "申请时间", width: 151 },
  { prop: "visitTypeName", label: "病人来源", width: 98 },
  { prop: "phone", label: "联系电话", width: 110 },
  { prop: "diags", label: "诊断", width: 98 }
]);

// 汇总所有包裹样本作为表格数据源
const handoverTableData = computed(() => {
  return packageList.value.flatMap((packageItem) => {
    return packageItem.samples.map((sampleItem) => {
      return { ...sampleItem, packageNo: packageItem.packageNo };
    });
  });
});

// 根据签收状态切换日期筛选字段
const dateRangeLabel = computed(() => {
  return queryForm.value.receiveStatus == 0 ? "外送时间" : "签收时间";
});

// 根据签收状态及对应日期范围筛选样本
const visibleTableData = computed(() => {
  const timeProp = queryForm.value.receiveStatus == 0 ? "deliveryTime" : "deliverySignTime";
  const [startDate, endDate] = queryForm.value.dateRange;
  return handoverTableData.value.filter((sampleItem) => {
    const isReceived = sampleItem.statusName == "已签收";
    const sampleDate = sampleItem[timeProp].slice(0, 10);
    return isReceived == Boolean(queryForm.value.receiveStatus) && sampleDate >= startDate && sampleDate <= endDate;
  });
});

// 按样本类型汇总顶部统计数据
const sampleNumMap = computed(() => {
  return visibleTableData.value.reduce((result, sampleItem) => {
    const sampleTypeName = sampleItem.sampleTypeName || "其他";
    result[sampleTypeName] = (result[sampleTypeName] || 0) + 1;
    return result;
  }, {});
});

// 展示所有包裹内样本条码
const packageSamples = computed(() => {
  return handoverTableData.value;
});

// 表格查询接口，当前使用本地绘制数据
const getListApi = () => {
  return Promise.resolve({
    code: 0,
    data: {
      records: visibleTableData.value,
      total: visibleTableData.value.length
    }
  });
};

// 查询外送接收样本
const handleSearch = () => {
  tableRef.value.getList();
};

// 重置外送接收筛选项
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    receiveStatus: 0,
    dateRange: getDefaultDateRange(),
    sendOrgName: ""
  };
  tableRef.value.getList();
};

// 记录当前勾选的样本明细
const handleSelectionChange = (rows) => {
  selectedSampleRows.value = rows;
};

// 同步包裹勾选状态至明细表格
const handlePackageSelection = (packageItem, checked) => {
  packageItem.samples.forEach((sampleItem) => {
    const tableRow = handoverTableData.value.find((row) => row.barCode == sampleItem.barCode);
    tableRef.value.elTableRef.toggleRowSelection(tableRow, checked);
  });
};

// 签收已勾选包裹内的全部样本
const handleConfirmSign = () => {
  packageList.value.forEach((packageItem) => {
    if (packageItem.checked) {
      handleSignPackage(packageItem.packageNo);
    }
  });
};

// 分发操作入口
const handleDistribution = () => {
  manualDistributionDialogRef.value.open(selectedSampleRows.value);
};

// 重打条码操作入口
const handlePrintBarcode = () => {
  console.log("重打条码", selectedSampleRows.value);
};

// 拒收样本操作入口
const handleRejectSample = () => {
  console.log("拒收样本", selectedSampleRows.value);
};

// 签收指定包裹内的全部样本
const handleSignPackage = (packageNo) => {
  const targetPackage = packageList.value.find((packageItem) => packageItem.packageNo == packageNo);
  if (!targetPackage) {
    return;
  }
  targetPackage.samples.forEach((sampleItem) => {
    sampleItem.statusName = "已签收";
  });
  targetPackage.statusName = "已签收";
  tableRef.value.getList();
};

// 计算包裹中尚未签收的样本数量
const getPackageUnsignedCount = (packageItem) => {
  return packageItem.samples.filter((sampleItem) => sampleItem.statusName != "已签收").length;
};

// 首次进入页面加载样本明细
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
  color: #fff;
  background: #2ba471;
  border-color: #2ba471;
}
.status-tag-warning {
  color: #fff;
  background: #3562ec;
  border-color: #3562ec;
}
.package-card {
  width: 258px;
  height: 150px;
  flex-shrink: 0;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e7e7e7;
  background: #fff;
}
.package-list {
  display: flex;
  gap: 12px;
  min-height: 150px;
  overflow-x: auto;
}
.package-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.package-count {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  height: 22px;
  margin-top: 20px;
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
.sample-statistics {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 32px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}
.sample-stat-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.sample-stat-mark {
  display: inline-block;
  width: 12px;
  height: 12px;
  background: #2ba471;
}
.sample-stat-item:nth-child(4n + 2) .sample-stat-mark {
  background: #a1a1aa;
}
.sample-stat-item:nth-child(4n + 3) .sample-stat-mark {
  background: #e37318;
}
.sample-stat-item:nth-child(4n) .sample-stat-mark {
  background: #3562ec;
}
.sample-pill-list {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 38px;
  flex-shrink: 0;
  margin-top: 12px;
  overflow-x: auto;
}
.sample-pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 38px;
  flex-shrink: 0;
  padding: 4px 12px;
  border: 1px solid #d9e1ff;
  border-radius: 8px;
  background: #f2f3ff;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}
.ybws-table :deep(.el-table__header th.el-table__cell) {
  height: 40px;
  padding: 0;
  background: #f3f3f3;
}
.ybws-table :deep(.el-table__body td.el-table__cell) {
  height: 40px;
  padding: 0;
}
</style>
