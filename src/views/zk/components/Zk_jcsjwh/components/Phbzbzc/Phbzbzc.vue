<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 批号靶值标准差
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：仪器质控物批号 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <!-- 上部：批号列表 -->
        <div class="flex-[2] border-b border-[#e5e6eb] flex flex-col min-h-0 p-[12px]">
          <div class="flex items-center justify-between gap-2 mb-[12px]">
            <div class="flex items-center gap-2">
              <!-- 仪器选择 -->
              <searchSelectVal
                v-model="query.instrumentId"
                placeholder="请选择仪器"
                clearable
                class="!w-[180px]"
                :httpFn="yqsz_getTableList"
                :sendData="{ status: 1 }"
                label="tname"
                value="id"
                listName="records"
                pageSizeKey="pageSize"
                pageKey="pageNum"
                :includeKeyword="true"
                :defaults="[]"
                @change="refreshPhTable(true)"
              />
              <!-- 关键字搜索 -->
              <!-- <el-input class="w-[200px]" v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshPhTable(true)" /> -->
            </div>
            <!-- <div class="flex gap-2">
              <el-button type="primary" @click="handleAddPh" :icon="Plus">新增</el-button>
            </div> -->
          </div>
          <div class="flex-1 min-h-0">
            <ShowTable ref="phTableRef" class="flex-1" :columns="phColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getZkwListApi" @handleCurrentChange="onZkwRowClick" :empty-description="query.instrumentId ? null : '请先选择上方仪器'">
              <template #operate="{ row }">
                <el-button link size="small" type="primary" @click="handleEditPh(row)">编辑</el-button>
                <el-button link size="small" type="danger" @click="handleDeletePh(row)">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </div>

        <!-- 下部：批号靶值标准差详情 -->
        <div class="flex-1 flex flex-col min-h-0 p-[12px] overflow-hidden">
          <div class="flex items-center justify-between px-1 pb-3">
            <div class="flex-1 text-[#333] text-[14px] font-semibold">
              <span>仪器质控物批号</span>
              <el-button type="primary" @click="handleAddPh" :icon="Plus" class="ml-[12px]" :disabled="!selectedZkw || !selectedZkw.instrumentQcMaterialId">新增</el-button>
            </div>
            <div class="w-[200px]">
              <el-input v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshBottomTable(true)" />
            </div>
          </div>
          <div class="flex-1 min-h-0">
            <ShowTable ref="phDetailTableRef" class="flex-1" :columns="phDetailColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getPhListApi" @handleCurrentChange="onPhRowClick">
              <template #operate="{ row }">
                <el-button link size="small" type="primary" @click.stop="handelClickRow('edit', row)">编辑</el-button>
                <el-button link size="small" type="danger" @click.stop="handelClickRow('delete', row)">删除</el-button>
              </template>
            </ShowTable>
            <!-- <el-empty v-else description="请先选择上方批号" :image-size="80" /> -->
          </div>
        </div>
      </div>

      <!-- 右侧：靶值标准差配置 -->
      <div class="h-full w-[50vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0 overflow-hidden" style="box-sizing: border-box">
        <div class="flex items-center">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">靶值标准差详情</div>
        </div>
        <div class="flex items-center mb-2">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0 overflow-hidden">
          <template v-if="selectedPh && selectedPh.batchId">
            <component ref="rightComp" :is="compMap[activeTab]" :selected-ph="selectedPh" :key="selectedPh?.batchId" :search-instrument-id="selectedZkw?.instrumentId" />
          </template>
          <el-empty v-else description="请先选择左侧批号详情" :image-size="80" />
        </div>
      </div>
    </div>

    <!-- 批号新增/编辑弹框 -->
    <Dialog_add_ph ref="dialogPhRef" @success="onPhSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, nextTick, markRaw } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import Dialog_add_ph from "./components/Dialog_add_ph.vue";
import Tab_bzbzc from "./components/Tab_bzbzc.vue";
import Tab_dx from "./components/Tab_dx.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { yqsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import {
  phzbzc_getInstrumentQcMaterialList, //phTableRef的查询接口
  phzbzc_getBatchPage, //phDetailTableRef的查询接口
  phzbzc_getBatchById, //phDetailTableRef点击编辑查询详情
  phzbzc_deleteBatch //phDetailTableRef点击删除
} from "@/api/server/zk/Zkjcsjwh";
import { LOCAL_DICTS } from "@/stores/localDicts";
const query = reactive({ instrumentId: null });
const phQuery = reactive({ keyword: "" });
const phTableRef = ref();
const phDetailTableRef = ref();
const selectedZkw = ref(null);
const selectedPh = ref(null);
const dialogPhRef = ref();
const rightComp = ref();

// Tab 配置
const tabs = ref([
  { label: "靶值标准差", name: "bzbzc" },
  { label: "定性", name: "dx" }
]);

const activeTab = ref("bzbzc");

// 组件映射（使用 markRaw 避免响应式转换，提升性能）
const compMap = {
  bzbzc: markRaw(Tab_bzbzc),
  dx: markRaw(Tab_dx)
};

// 仪器质控物列表列配置
const phColumns = [
  { prop: "instrumentQcName", label: "仪器质控物名称", minWidth: 180, showOverflowTooltip: true },
  { prop: "concentrationLevel", label: "浓度水平", minWidth: 120, format: (row) => LOCAL_DICTS.ConcentrationLevelEnum.find((item) => item.value == row.concentrationLevel)?.label },
  { prop: "qcGroup", label: "质控物分组", minWidth: 130 },
  { prop: "status", label: "是否使用", minWidth: 130, format: (row) => row.status == 1 ? "是" : "否" }
];

// 仪器质控物批号列表列配置
const phDetailColumns = [
  { prop: "instrumentQcName", label: "仪器质控物名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "batchName", label: "批号", width: 140 },
  { prop: "concentrationLevel", label: "浓度水平", width: 100, format: (row) => LOCAL_DICTS.ConcentrationLevelEnum.find((item) => item.value == row.concentrationLevel)?.label },
  { prop: "manufacturer", label: "厂家", width: 120 },
  { prop: "validDate", label: "有效日期", width: 140, format: (row) => (row.validDate ? dayjs(row.validDate).format("YYYY-MM-DD") : "") },
  { prop: "startUseDate", label: "开始使用日期", width: 150, format: (row) => (row.startUseDate ? dayjs(row.startUseDate).format("YYYY-MM-DD") : "") },
  { prop: "endUseDate", label: "截至日期", width: 140, format: (row) => (row.endUseDate ? dayjs(row.endUseDate).format("YYYY-MM-DD") : "") },
  { prop: "operate", label: "操作", width: 140, fixed: "right", align: "center" }
];

/**
 * 获取仪器质控物列表
 */
const getZkwListApi = async (params) => {
  const res = await phzbzc_getInstrumentQcMaterialList({ instrumentId: query.instrumentId });
  // 确保返回数据结构正确
  if (res && res.data) {
    return {
      ...res,
      data: {
        records: res.data.records || res.data || [],
        total: res.data.total || 0
      }
    };
  }
  return { code: 200, data: { records: [], total: 0 } };
};

/**
 * 刷新批号列表
 */
const refreshPhTable = async (reset = false) => {
  await phTableRef.value?.getList({ keyword: phQuery.keyword, instrumentId: query.instrumentId }, reset);
  // 等待 DOM 更新完成后再设置选中状态
  await nextTick();

  //默认选中第一行
  if (phTableRef.value?.tableData?.length > 0) {
    // 先设置高亮
    // 再手动触发行点击事件，确保批号详情表格正确加载
    phTableRef.value?.elTableRef?.setCurrentRow(phTableRef.value?.tableData?.[0]);
    selectedZkw.value = phTableRef.value?.tableData?.[0];
  }
};
const refreshBottomTable = async (reset = false) => {
  await phDetailTableRef.value?.getList(
    {
      keyword: phQuery.keyword,
      instrumentId: selectedZkw.value.instrumentId
    },
    reset
  );
};
/**
 * 批号行点击事件
 */
const onZkwRowClick = async (row) => {
  selectedZkw.value = row;
  selectedPh.value = null; // 重置批号详情选中项
  // 刷新批号详情表格
  await refreshPhDetailTable(true);
};
/**
 * 获取仪器质控物批号列表（根据选中的仪器质控物查询）
 */
const getPhListApi = async (params) => {
  if (!selectedZkw.value || !selectedZkw.value.instrumentQcMaterialId) {
    return { code: 200, data: { records: [], total: 0 } };
  }
  const res = await phzbzc_getBatchPage({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: phQuery.keyword || "",
    instrumentQcMaterialId: selectedZkw.value.instrumentQcMaterialId
  });
  // 确保返回数据结构正确
  if (res && res.data) {
    return {
      ...res,
      data: {
        records: res.data.records || res.data || [],
        total: res.data.total || 0
      }
    };
  }
  return { code: 200, data: { records: [], total: 0 } };
};
/**
 * 刷新批号详情表格
 */
const refreshPhDetailTable = async (reset = false) => {
  if (!selectedZkw.value || !selectedZkw.value.instrumentQcMaterialId) {
    return;
  }
  await phDetailTableRef.value?.getList(
    {
      keyword: phQuery.keyword,
      instrumentQcMaterialId: selectedZkw.value.instrumentQcMaterialId
    },
    reset
  );

  // 等待 DOM 更新完成后再设置选中状态
  await nextTick();

  // 默认选中第一行
  if (reset && phDetailTableRef.value?.tableData?.length > 0) {
    phDetailTableRef.value?.elTableRef?.setCurrentRow(phDetailTableRef.value?.tableData?.[0]);
    selectedPh.value = phDetailTableRef.value?.tableData?.[0];
  }
};
/**
 * 批号详情行点击事件
 */
const onPhRowClick = (row) => {
  selectedPh.value = row;
  // 重置右侧选中项
  if (rightComp.value) {
    rightComp.value.selectedItem = null;
  }
};
/**
 * 批号表格操作
 */
const handelClickRow = async (type, row) => {
  switch (type) {
    case "edit":
      await dialogPhRef.value?.open(row, selectedZkw.value);
      break;
    case "delete":
      await handleDeletePh(row);
      break;
  }
};
/**
 * 新增批号
 */
const handleAddPh = () => {
  if (!selectedZkw.value || !selectedZkw.value.instrumentQcMaterialId) {
    ElMessage.warning("请先选择仪器质控物");
    return;
  }
  dialogPhRef.value?.open(null, selectedZkw.value);
};

/**
 * 删除仪器质控物批号
 */
const handleDeletePh = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前批号关联？删除后将无法恢复！", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await phzbzc_deleteBatch({ id: row.id });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      await refreshPhDetailTable(true);
      // 如果删除的是当前选中项，清空选中状态
      if (selectedPh.value?.id === row.id) {
        selectedPh.value = null;
      }
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除批号失败:", e);
      ElMessage.error("删除失败");
    }
  }
};

/**
 * 批号保存成功回调
 */
const onPhSaveSuccess = () => {
  refreshPhDetailTable(true);
};

// 监听批号选择变化，重置批号详情选择
watch(
  () => selectedZkw.value,
  (newVal) => {
    selectedPh.value = null;
  }
);

onMounted(() => {
  // 使用 nextTick 确保组件挂载完成
  nextTick(() => {
    // 如果有默认的 instrumentId，加载数据
    phTableRef.value?.getList({ instrumentId: query.instrumentId }, true).then(() => {
      // 数据加载后，延迟选中第一行（等待 DOM 更新）
      setTimeout(() => {
        if (phTableRef.value?.tableData?.length > 0) {
          phTableRef.value?.elTableRef?.setCurrentRow(phTableRef.value?.tableData?.[0]);
          selectedZkw.value = phTableRef.value?.tableData?.[0];
        }
      }, 100);
    });
  });
});
</script>

<style scoped lang="scss"></style>
