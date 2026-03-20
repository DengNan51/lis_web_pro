<template>
  <div class="rzk flex flex-col flex-1 h-full overflow-hidden">
    <!-- 查询条件 -->
    <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
      <div class="flex">
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">检验组</span>
          <el-select v-model="queryForm.groupId" placeholder="请选择" class="w-[180px]" clearable @change="handleJYZChange">
            <el-option v-for="(item, index) in jyzList" :key="index" :label="item.tname" :value="item.id" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">仪器</span>
          <el-select v-model="queryForm.instrumentId" placeholder="请选择" class="w-[180px]" clearable>
            <el-option v-for="(item, index) in yqList" :key="index" :label="item.tname" :value="item.id" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">质控日期</span>
          <el-date-picker v-model="queryForm.date" type="date" placeholder="请选择日期" class="w-[180px]" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :clearable="false" />
        </div>
        <!-- 查询 -->
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <!-- 重置 -->
        <el-button plain @click="handleReset">重置</el-button>
      </div>
      <div class="flex">
        <el-button @click="handleCzrz">操作日志</el-button>
        <el-button @click="handleExport">
          <img :src="daochuIcon" class="w-4 h-4 mr-1" alt="" />
          导出
        </el-button>
        <el-button @click="handlePrintf">
          <img :src="dayinIcon" class="w-4 h-4 mr-1" alt="" />
          打印
        </el-button>
      </div>
    </div>
    <!-- 相关信息 -->
    <div class="px-3 pt-3 text-[14px] text-[#1A1A1A] font-semibold">相关信息</div>
    <!-- 主要内容 -->
    <div class="content flex flex-1 flex-col overflow-hidden">
      <div class="flex items-center">
        <el-tabs v-model="activeTab" class="flex-1">
          <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
        </el-tabs>
      </div>
      <div class="flex flex-1 flex-col overflow-hidden">
        <component class="flex-1" ref="comRef" :is="compMap[activeTab]" :query-form="queryForm" />
      </div>
    </div>

    <!-- PDF预览弹窗 -->
    <PdfViewerDialog ref="pdfViewerDialogRef" />
    <!-- 操作日志弹窗 -->
    <Dialog_ybcl_czjl ref="czjlDialogRef" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import Zkxx from "./components/zkxx/index.vue";
import Drpy from "./components/drpy.vue";
import Sh from "./components/sh.vue";
import daochuIcon from "@/assets/image/daochu.png";
import dayinIcon from "@/assets/image/dayin.png";
import PdfViewerDialog from "@/components/PdfViewerDialog/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getPrintConfigApi } from "@/api/server/print";
import {
  getCompareInfxoGroupDetail, //相关信息-动态tab的表格明细
  getCurrentUserCheckGroup //获取当前用户检验组
} from "@/api/server/zk/rjk.js";
import {
  getPubInstrument, //仪器下拉框查询
  getQcInfo, //日质控-质控信息（上面表格查询）
  getCompareInfoHeaders, //对比信息-表头(对比信息的动态表头和对比信息后面动态tab的取值)
  getCompareInfoDetails, //对比信息表格明细
  getUpdateProjectDisplayDelete, //动态tabs下的删除
  getUpdateQcInfo, //动态tabs下的编辑
  getUpdateDailyComment, //更新当日评语
  getDailyComment, //获取当日评语
  getDailyAuditOpinion, //获取当日审核意见
  getUpdateDailyAuditOpinion, //审核
  getCancelDailyAuditOpinion, //取消审核
  getSaveDailyAuditOpinion, //审核保存
  getExportCompareInfoGroupDetail //导出对比信息分组明细
} from "@/api/server/zk/rzk.js";
import Dialog_ybcl_czjl from "@/views/ybjy/components/leftDialog/Dialog_ybcl_czjl.vue";

// 获取当天日期
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// 使用 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, handlePdfReady } = usePdfPrint();

const pdfViewerDialogRef = ref(); // PDF预览弹框组件引用

const queryForm = reactive({
  groupId: "",
  instrumentId: "",
  date: getTodayDate()
});
const tabs = ref([
  { label: "质控信息", name: "Zkxx" },
  { label: "当日评语", name: "Drpy" },
  { label: "审核", name: "Sh" }
]);
const activeTab = ref("Zkxx");
const comRef = ref("Zkxx");
const compMap = { Zkxx, Drpy, Sh };

watch(
  () => activeTab.value,
  async (val) => {
    if (val === "Zkxx") {
      await nextTick();
      comRef.value?.refreshTable?.();
    }
  }
);

const czjlDialogRef = ref();

//操作日志
const handleCzrz = () => {
  czjlDialogRef.value?.open({ module: "qc" });
};
//查询
const handleQuery = () => {
  // 调用当前tab组件的刷新方法
  comRef.value?.refreshTable?.();
};

//重置
const handleReset = async () => {
  // 重置查询条件
  if (jyzList.value.length > 0) {
    queryForm.groupId = jyzList.value[0].id;
    // 重新获取仪器列表并默认选中第一个
    await getyqList();
  } else {
    queryForm.groupId = "";
    queryForm.instrumentId = "";
    yqList.value = [];
  }
  queryForm.date = getTodayDate();
  // 调用当前tab组件的刷新方法
  comRef.value?.refreshTable?.();
};

//导出
const handleExport = async () => {
  if (!queryForm.groupId || !queryForm.instrumentId || !queryForm.date) {
    ElMessage.warning("请先选择检验组、仪器和质控日期");
    return;
  }

  try {
    const params = {
      date: queryForm.date,
      instrumentId: queryForm.instrumentId,
      groupId: queryForm.groupId
    };
    await getExportCompareInfoGroupDetail(params);
  } catch (error) {
    console.error("导出失败:", error);
    ElMessage.error("导出失败");
  }
};

//打印 - 打开预览弹窗
const handlePrintf = async () => {
  if (!queryForm.groupId || !queryForm.instrumentId || !queryForm.date) {
    ElMessage.warning("请先选择检验组、仪器和质控日期");
    return;
  }

  try {
    // 获取打印配置参数
    const res = await getPrintConfigApi();

    // 构建查询参数（根据实际需求调整）
    const queryParams = {
      date: queryForm.date,
      instrumentId: queryForm.instrumentId,
      groupId: queryForm.groupId
    };

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId,
      serviceType: "lis-qc-report" // 质控报告打印服务类型
    };

    // 设置 pdfPrintConfig
    Object.assign(pdfPrintConfig, {
      ...baseConfig,
      show: false
    });

    // 打开预览弹窗
    pdfViewerDialogRef.value?.openDialog(
      {
        ...baseConfig,
        mode: "preview",
        queryParams,
        barCodes: `${queryForm.groupId}_${queryForm.instrumentId}_${queryForm.date}`, // 用于打印标识
        onPrint: async (dialogPdfViewerRef, serviceType, barCodes) => {
          printViewerRef.value = dialogPdfViewerRef;
          pdfPrintConfig.serviceType = serviceType;
          await handlePdfReady(barCodes);
        }
      },
      "质控报告打印预览"
    );
  } catch (error) {
    console.error("打开打印预览失败:", error);
    ElMessage.error("打开打印预览失败: " + (error?.message || "未知错误"));
  }
};

//获取检验组下拉数据
const jyzList = ref([]);
const getjyzList = async () => {
  const res = await getCurrentUserCheckGroup({
    spcialtyType: 1
  });
  if (res.code === 200) {
    jyzList.value = res.data || [];
    if (jyzList.value.length > 0) {
      queryForm.groupId = jyzList.value[0].id;
      // 等待仪器列表获取完成
      await getyqList();
    }
  }
};
//检验组下拉框变化
const handleJYZChange = (val) => {
  // 检验组变化时，清空仪器选择
  queryForm.instrumentId = "";
  yqList.value = [];
  // 如果检验组有值，则查询仪器列表
  if (val) {
    getyqList();
  }
};
//获取仪器下拉数据
const yqList = ref([]);
const getyqList = async () => {
  const res = await getPubInstrument({
    pageNum: 1,
    pageSize: 999,
    groupId: queryForm.groupId,
    status: 1
  });
  if (res.code === 200 && res.data && res.data.records) {
    yqList.value = res.data.records || [];
    // 如果有数据，默认选中第一个
    if (yqList.value.length > 0) {
      queryForm.instrumentId = yqList.value[0].id;
    }
  }
};

onMounted(async () => {
  // 等待检验组和仪器列表获取完成后，再刷新子组件数据
  await getjyzList();
  // 数据准备好后，刷新当前tab组件
  comRef.value?.refreshTable?.();
});
</script>

<style scoped lang="scss">
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}

:deep(.content .el-tabs__nav) {
  padding: 0px 12px;
}
</style>
