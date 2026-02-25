<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-26 09:44:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-25 15:59:14
 * @FilePath: \lis_web\src\views\ybcl\components\RightComp\components\ljz\Tab_xgyzbg.vue
 * @Description: 相关医嘱报告
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <!-- 左侧：医嘱列表 -->
    <div class="flex-1 h-full overflow-hidden flex flex-col min-h-0 p-[12px]">
      <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :data="leftTableData" :highlight-current-row="true" :pagination-is-show="true" @handleCurrentChange="onLeftRowClick">
        <template #status="{ row }">
          <el-tag :type="getStatusType(row.status)" size="small">{{ getStatusText(row.status) }}</el-tag>
        </template>
        <!-- 加急 -->
        <template #urgentFlag="{ row }">
          <el-tag type="danger" size="small" v-if="row.urgentFlag === 1">急</el-tag>
          <span v-else>-</span>
        </template>
        <!-- 分管类型 -->
         <template #sampleTubeName="{ row }">
          <el-tag class='w-full' :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
      </ShowTable>
    </div>

    <!-- 右侧：报告详情 -->
    <div v-if="!isCollapsed" class="h-full flex flex-col min-h-0 transition-all duration-300 p-[12px]" :class="isCollapsed ? 'w-0' : 'w-[45%]'" style="border-left: 1px solid #e5e6eb">
      <!-- 标题栏 -->
      <div class="flex items-center justify-between py-[12px] border-b border-[#e5e6eb]">
        <div class="text-sm font-semibold text-gray-700">
          {{ selectedRow?.yzmc || "报告详情" }}
        </div>
        <el-icon class="cursor-pointer text-gray-600 hover:text-primary transition-colors" :size="18" @click="toggleCollapse">
          <Expand v-if="!isCollapsed" />
          <Fold v-else />
        </el-icon>
      </div>

      <!-- 报告图片 -->
      <div class="flex-1 min-h-0 overflow-auto">
        <div v-if="!reportImageUrl && !imageLoading" class="flex items-center justify-center h-full text-gray-400">暂无报告图片</div>
        <div v-else-if="imageLoading" class="flex items-center justify-center h-full text-gray-400">加载中...</div>
        <img v-else :src="reportImageUrl" alt="报告详情" class="w-full h-auto" @error="handleImageError" />
      </div>
    </div>

    <!-- 收起状态的展开按钮 -->
    <div v-else class="flex items-center justify-center w-10 border border-[#e5e6eb] rounded-md cursor-pointer hover:bg-gray-50 transition-colors" @click="toggleCollapse">
      <el-icon class="text-gray-600" :size="18">
        <Fold />
      </el-icon>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from "vue";
import { Fold, Expand } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  ybjy_ty_xgyz_reportList, //左边列表
  ybjy_ty_xgyz_reportDetail //右边详情
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: { type: Object, default: null }
});

const leftTableRef = ref(null);
const leftTableData = ref([]);
const reportImageUrl = ref(""); // 报告图片URL
const imageLoading = ref(false); // 图片加载状态
const selectedRow = ref(null);//
const isCollapsed = ref(false);//

// 左侧表格列配置（只修改prop映射，保留原有label）
const leftColumns = [
  { prop: "status", label: "检验状态", minWidth: 120, showOverflowTooltip: true },
  { prop: "finalReviewTime", label: "审核时间", minWidth: 100 },
  { prop: "finalReviewUserName", label: "审核者", minWidth: 120 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 120 },
  { prop: "sampleType", label: "样本类型", minWidth: 120 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 180 },
  { prop: "urgentFlag", label: "急", minWidth: 180 },
  { prop: "labApplyItem", label: "申请项目", minWidth: 180 },

  { prop: "testGroupId", label: "检验组", minWidth: 180 },
  { prop: "amount", label: "金额", minWidth: 180 },
  
  { prop: "sampleTime", label: "采样时间", minWidth: 180 },
  { prop: "inspectTime", label: "送检时间", minWidth: 180 },
  { prop: "orderTime", label: "医嘱时间", minWidth: 180 },
  { prop: "applyDeptName", label: "下嘱科室", minWidth: 180 },
  { prop: "applyUserName", label: "下嘱医师", minWidth: 180 },
  { prop: "orderNo", label: "申请单号", minWidth: 180 },
  { prop: "visitNo", label: "登记号", minWidth: 180 },
  { prop: "wardName", label: "病区", minWidth: 180 },
  { prop: "bedNo", label: "床号", minWidth: 180 },
  { prop: "age", label: "年龄", minWidth: 180 },
  { prop: "visitType", label: "就诊类型", minWidth: 180,format:(row)=>{
    // 就诊类型0住院1门诊2急诊
    let obj={
      0:'住院',
      1:'门诊',
      2:'急诊',
    }
    return obj[row.visitType] || ''
  } },
  { prop: "plone", label: "联系电话", minWidth: 180 },
  { prop: "diagName", label: "诊断", minWidth: 180 }
];

// 状态转换函数（status: 0取消核收 1检验中 2检验确认 3初审 4审核）
const getStatusText = (status) => {
  // 状态： 0取消核收 1检验中 2检验确认 3初审 4 审核
  const statusMap = {
    0: "取消核收",
    1: "检验中",
    2: "检验确认",
    3: "初审",
    4: "审核"
  };
  return statusMap[status] || "未知";
};

const getStatusType = (status) => {
  const typeMap = {
    0: "info",
    1: "warning",
    2: "",
    3: "success",
    4: "success"
  };
  return typeMap[status] || "";
};

// 切换展开/收起
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  if (!row) return;
  selectedRow.value = row;
  console.log()
  loadRightTableData(row);
};

// 清空数据
const clearAllData = () => {
  leftTableData.value = [];
  reportImageUrl.value = "";
  imageLoading.value = false;
  selectedRow.value = null;
};

// 默认选中第一行
const selectFirstRow = async () => {
  if (leftTableData.value.length === 0) {
    clearAllData();
    return;
  }

  await nextTick();
  const firstRow = leftTableData.value[0];
  leftTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  selectedRow.value = firstRow;
  await loadRightTableData(firstRow);
};

// 加载左侧表格数据
const loadLeftTableData = async () => {
  if (!props.sampleData) {
    clearAllData();
    return;
  }

  try {
    const res = await ybjy_ty_xgyz_reportList({
      sampleId: props.sampleData.id,
      itemId: 0,
      resultNo: 0,
      startTime: "",
      endTime: ""
    });

    if (res?.code === 0 || res?.code === 200) {
      // 获取分页数据
      const pageData = res.data || {};
      leftTableData.value = Array.isArray(pageData.records) ? pageData.records : [];
      await selectFirstRow();
    } else {
      ElMessage.error(res?.message || "加载医嘱列表失败");
      clearAllData();
    }
  } catch (error) {
    console.error("加载医嘱列表失败:", error);
    ElMessage.error("加载医嘱列表失败，请重试");
    clearAllData();
  }
};

// 加载右侧报告图片
const loadRightTableData = async (row) => {
  if (!row) {
    reportImageUrl.value = "";
    imageLoading.value = false;
    return;
  }

  imageLoading.value = true;
  try {
    const res = await ybjy_ty_xgyz_reportDetail({
      labApplyId: row.labApplyId || row.id || 0
    });

    if (res?.code === 0 || res?.code === 200) {
      // 后端返回的data应该是图片URL字符串
      reportImageUrl.value = res.data || "";
      if (!res.data) {
        ElMessage.warning("暂无报告图片");
      }
    } else {
      ElMessage.error(res?.message || "加载报告详情失败");
      reportImageUrl.value = "";
    }
  } catch (error) {
    console.error("加载报告详情失败:", error);
    ElMessage.error("加载报告详情失败，请重试");
    reportImageUrl.value = "";
  } finally {
    imageLoading.value = false;
  }
};

// 图片加载错误处理
const handleImageError = () => {
  ElMessage.error("图片加载失败");
  reportImageUrl.value = "";
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadLeftTableData();
  } else {
    clearAllData();
  }
};

// 监听 sampleData 变化
watch(
  () => props.sampleData,
  () => initData(),
  { deep: true }
);

onMounted(() => {
  // 初始化数据 
  initData();
});

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.id) {
    loadLeftTableData();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss"></style>
