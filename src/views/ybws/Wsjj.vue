<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[56px] bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" :suffixIcon="Search" placeholder="请输入患者条码号,门诊号,包裹号，姓名" clearable class="w-[273px]" />
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.6)]">日期范围</span>
        <el-date-picker v-model="queryForm.dateRange" type="daterange" range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY/MM/DD" class="w-[260px]" />
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="flex items-center gap-[20px] mb-[12px]">
        <div class="flex items-center gap-[12px]">
          <el-button type="primary" @click="handleConfirmSign">确认签收</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button class="danger-outline-btn" @click="handleRejectSample">拒收样本</el-button>
        </div>
        <div class="h-[24px] px-[8px] py-[2px] bg-[#fff0ed] rounded-[3px] text-[12px] leading-[20px] text-[#d54941]">签收失败（10）</div>
      </div>

      <div class="flex gap-[12px] mb-[12px] flex-wrap">
        <div class="handover-package-card w-[298px]" v-for="packageItem in packageList" :key="packageItem.packageNo">
          <div class="flex items-start justify-between">
            <div class="flex items-start gap-[8px]">
              <el-checkbox v-model="packageItem.checked" class="handover-package-checkbox" />
              <span class="text-[14px] font-[600] leading-[22px] text-[rgba(0,0,0,0.9)]">{{ packageItem.packageNo }}</span>
            </div>
            <span :class="packageItem.statusText == '已签收' ? 'package-status-tag package-status-tag-success' : 'package-status-tag package-status-tag-warning'">{{ packageItem.statusText }}</span>
          </div>
          <div class="flex items-center gap-[20px] text-[14px] leading-[22px] text-[rgba(0,0,0,0.6)] mt-[20px]">
            <div class="flex items-center gap-[4px]">
              <span>总数</span>
              <span>{{ packageItem.samples.length }}</span>
            </div>
            <div class="flex items-center gap-[4px]">
              <span>未签收</span>
              <span>{{ getPackageUnsignedCount(packageItem) }}</span>
            </div>
          </div>
          <div class="flex items-center gap-[36px] mt-[20px]">
            <el-button class="package-action-btn package-action-btn-view" @click="handleViewBarcode(packageItem.packageNo)">
              <img :src="packageActionIcon" alt="" class="package-action-icon" />
              <span>查看条码</span>
            </el-button>
            <el-button class="package-action-btn package-action-btn-primary" @click="handleSignPackage(packageItem.packageNo)">
              <img :src="packageSignIcon" alt="" class="package-action-icon" />
              <span>签收此包裹</span>
            </el-button>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="handoverColumns" :pagination-is-show="false" :indexType="false" :isShowSelection="true" :selectionWidth="44" :cell-style="getCellStyle" :is-loading="true" :get-list-api="getListApi" @handleRowClick="handleRowClick" />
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
          <div class="text-[14px] leading-[22px] text-[#3562ec]">未签收{{ currentPackageUnsignedCount }}个条码</div>
        </div>
        <div class="flex gap-[12px] flex-wrap">
          <div class="barcode-pill" v-for="sampleItem in currentPackageSamples" :key="sampleItem.barcode">{{ sampleItem.barcode }}&nbsp;&nbsp;{{ sampleItem.patientName }}</div>
          <div class="text-[14px] leading-[22px] text-[rgba(0,0,0,0.4)]" v-if="!currentPackageSamples.length">当前包裹暂无样本条码</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import packageActionIcon from "@/assets/svgicon/package_action.svg";
import packageSignIcon from "@/assets/svgicon/package_sign.svg";
import { Search } from "@element-plus/icons-vue";

const queryForm = ref({
  keyword: "",
  dateRange: ["2022/10/24", "2022/11/15"]
});
const packageList = ref([
  {
    packageNo: "PKG-001",
    checked: false,
    statusText: "待签收",
    samples: [
      { statusText: "待签收", barcode: "10001", outboundTime: "2022-11-10 10:20", outboundOrg: "XX检测中心", patientName: "张三", gender: "男", registerNo: "DJ1001", sampleType: "血液", visitType: "门诊", sampleGroup: "生化组", sendItem: "血常规" },
      { statusText: "已签收", barcode: "10002", outboundTime: "2022-11-10 10:20", outboundOrg: "XX检测中心", patientName: "李四", gender: "女", registerNo: "DJ1002", sampleType: "尿液", visitType: "住院", sampleGroup: "免疫组", sendItem: "尿沉渣" },
      { statusText: "待签收", barcode: "10003", outboundTime: "2022-11-10 10:20", outboundOrg: "XX检测中心", patientName: "王五", gender: "男", registerNo: "DJ1003", sampleType: "血液", visitType: "住院", sampleGroup: "免疫组", sendItem: "肝功" }
    ]
  },
  {
    packageNo: "PKG-002",
    checked: false,
    statusText: "已签收",
    samples: [
      { statusText: "已签收", barcode: "10011", outboundTime: "2022-11-10 11:20", outboundOrg: "XX检测中心", patientName: "赵六", gender: "女", registerNo: "DJ1011", sampleType: "大便", visitType: "门诊", sampleGroup: "生化组", sendItem: "便常规" },
      { statusText: "已签收", barcode: "10012", outboundTime: "2022-11-10 11:20", outboundOrg: "XX检测中心", patientName: "周七", gender: "男", registerNo: "DJ1012", sampleType: "尿液", visitType: "住院", sampleGroup: "免疫组", sendItem: "尿蛋白" }
    ]
  }
]);
const currentPackageCode = ref("PKG-001");
const tableRef = ref();
const handoverColumns = ref([
  { prop: "statusText", label: "状态", width: 95 },
  { prop: "barcode", label: "条码号", width: 126 },
  { prop: "packageNo", label: "包裹号" },
  { prop: "outboundTime", label: "外送时间", width: 154 },
  { prop: "outboundOrg", label: "外送机构", width: 154 },
  { prop: "patientName", label: "姓名" },
  { prop: "gender", label: "性别" },
  { prop: "registerNo", label: "登记号" },
  { prop: "sampleType", label: "样本类型" },
  { prop: "visitType", label: "就诊类型" },
  { prop: "sampleGroup", label: "采样组" },
  { prop: "sendItem", label: "外送项目" }
]);
// 表体单元格样式
// 仅对状态列设置整格背景色和文字色
const getCellStyle = ({ row, column }) => {
  if (column.property == "statusText") {
    if (row.statusText == "已签收") {
      return {
        background: "#e3f9e9",
        color: "#2ba471"
      };
    }
    return {
      background: "#f2f3ff",
      color: "#3562ec"
    };
  }
  return {};
};

const handoverTableData = computed(() => {
  return packageList.value.flatMap((packageItem) => {
    return packageItem.samples.map((sampleItem) => {
      return {
        ...sampleItem,
        packageNo: packageItem.packageNo
      };
    });
  });
});
// 表格查询接口
// 先使用本地写死数据模拟接口返回
const getListApi = () => {
  return Promise.resolve({
    code: 0,
    data: handoverTableData.value
  });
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

const currentPackageUnsignedCount = computed(() => {
  return currentPackageSamples.value.filter((sampleItem) => sampleItem.statusText != "已签收").length;
});

// 查询按钮事件
// 按条件查询外送交接数据
const handleSearch = () => {
  console.log("查询外送交接", queryForm.value);
};

// 重置按钮事件
// 重置筛选条件
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    dateRange: ["2022/10/24", "2022/11/15"]
  };
};

// 确认签收按钮事件
// 对已勾选包裹执行批量签收
const handleConfirmSign = () => {
  packageList.value.forEach((packageItem) => {
    if (packageItem.checked) {
      packageItem.samples.forEach((sampleItem) => {
        sampleItem.statusText = "已签收";
      });
      packageItem.statusText = "已签收";
    }
  });
};

// 重打条码按钮事件
// 重打条码操作入口
const handlePrintBarcode = () => {
  console.log("重打条码");
};

// 拒收样本按钮事件
// 拒收样本操作入口
const handleRejectSample = () => {
  console.log("拒收样本");
};

// 查看条码按钮事件
// 切换当前包裹并展示对应条码
const handleViewBarcode = (packageNo) => {
  currentPackageCode.value = packageNo;
};

// 表格行点击事件
// 点击样本明细时同步切换当前包裹
const handleRowClick = (row) => {
  currentPackageCode.value = row.packageNo;
};

// 签收包裹按钮事件
// 对单个包裹执行签收
const handleSignPackage = (packageNo) => {
  const targetPackage = packageList.value.find((packageItem) => packageItem.packageNo == packageNo);
  if (!targetPackage) {
    return;
  }
  targetPackage.samples.forEach((sampleItem) => {
    sampleItem.statusText = "已签收";
  });
  targetPackage.statusText = "已签收";
  currentPackageCode.value = packageNo;
};

// 计算包裹中未签收样本数量
const getPackageUnsignedCount = (packageItem) => {
  return packageItem.samples.filter((sampleItem) => sampleItem.statusText != "已签收").length;
};
// 组件初始化
// 首次进入页面主动触发表格查询
onMounted(() => {
  tableRef.value.getList();
});
</script>

<style scoped lang="scss">
.handover-package-card {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--Brand-Brand2-Focus, #d9e1ff);
  background: linear-gradient(180deg, #eaefff 0%, #fff 26.67%);
}
.handover-package-checkbox {
  margin-top: 3px;
}
.handover-package-checkbox :deep(.el-checkbox__inner) {
  border-color: #dcdcdc;
  border-radius: 3px;
}
.package-status-tag {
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
.package-status-tag-success {
  color: #2ba471;
  background: #e3f9e9;
  border-color: #92dab2;
}
.package-status-tag-warning {
  color: #e37318;
  background: #fff1e9;
  border-color: #ffd9c2;
}
.package-action-btn {
  height: 32px;
  padding: 3px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}
.package-action-icon {
  width: 14px;
  height: 14px;
  margin-right: 4px;
}
.package-action-btn-view {
  border-color: rgba(0, 0, 0, 0.6);
  color: rgba(0, 0, 0, 0.9);
  background: #fff;
}
.package-action-btn-view:hover {
  border-color: rgba(0, 0, 0, 0.6);
  color: rgba(0, 0, 0, 0.9);
  background: #fff;
}
.package-action-btn-primary {
  border-color: #3562ec;
  color: rgba(255, 255, 255, 0.9);
  background: #3562ec;
}
.package-action-btn-primary:hover {
  border-color: #3562ec;
  color: rgba(255, 255, 255, 0.9);
  background: #3562ec;
}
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
.ybws-table :deep(.el-table__header th.el-table__cell) {
  background: #f3f3f3;
}
</style>
