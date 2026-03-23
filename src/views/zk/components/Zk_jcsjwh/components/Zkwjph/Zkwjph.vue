<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:38:51
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 15:26:31
 * @FilePath: \lis_web\src\views\zk\components\Zk_jcsjwh\components\Zkwjph\Zkwjph.vue
 * @Description: 质控物及批号管理
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：质控物列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAddZkw" :icon="Plus">新增</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="zkwQuery.keyword" placeholder="名称/厂家/简称" clearable @change="refreshZkwTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="zkwTableRef" class="flex-1" :columns="zkwColumns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getZkwListApi" @handleCurrentChange="onZkwRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? "是" : "否" }}
              </el-tag>
            </template>
            <template #operate="{ row }">
              <el-button link size="small" type="primary" @click="handleEditZkw(row)">编辑</el-button>
              <el-button link size="small" type="danger" @click="handleDeleteZkw(row)">删除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：批号列表 -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[2px] border-l-[#f2f3f5] flex flex-col">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">质控物批号</div>
        </div>
        <div class="flex items-center justify-between mb-[12px]">
          <el-button type="primary" :icon="Plus" @click="handleAddPh" :disabled="!selectedZkw || !selectedZkw.id">新增</el-button>
          <el-input class="w-[300px]" v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshPhTable(true)" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="phTableRef" class="flex-1" :columns="phColumns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getPhListApi">
            <template #operate="{ row }">
              <el-button link size="small" type="primary" @click="handleEditPh(row)">编辑</el-button>
              <el-button link size="small" type="danger" @click="handleDeletePh(row)">删除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- 新增/编辑质控物弹框 -->
    <Dialog_add_zkw ref="dialogZkwRef" @success="onZkwSaveSuccess" />

    <!-- 新增/编辑批号弹框 -->
    <Dialog_add_zkw_ph ref="dialogPhRef" @success="onPhSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_zkw from "./components/Dialog_add_zkw.vue";
import Dialog_add_zkw_ph from "./components/Dialog_add_zkw_ph.vue";
import dayjs from "dayjs";
import { LOCAL_DICTS } from "@/stores/localDicts";
import {
  zkw_getTableList,//质控物分页查询
  zkw_delete,//删除质控物
  ph_getTableList,//批号分页查询
  ph_delete,//删除批号
 } from "@/api/server/zk/Zkjcsjwh.js";
// ============== 质控物相关 ==============
const zkwQuery = reactive({ keyword: "" });
const zkwTableRef = ref();
const selectedZkw = ref(null);

// 质控物列表列配置
const zkwColumns = computed(() => {
  let fixedHeader = [
    { prop: "qcName", label: "质控物名称", minWidth: 140, showOverflowTooltip: true },
    { prop: "qcCode", label: "编码", minWidth: 120, showOverflowTooltip: true },
    { prop: "nameShort", label: "简称", minWidth: 100, showOverflowTooltip: true },
    { prop: "manufacturer", label: "厂家", minWidth: 120, showOverflowTooltip: true },
    { prop: "concentrationLevel", label: "浓度", minWidth: 120, showOverflowTooltip: true,format: (row) => LOCAL_DICTS.ConcentrationLevelEnum.find((item) => item.value === row.concentrationLevel)?.label },
    { prop: "status", label: "是否使用", minWidth: 100, format: (row) => (row.status === 1 ? "是" : "否") },
    { prop: "operate", label: "操作", minWidth: 100, fixed: "right" }
  ];
  return fixedHeader;
});

// 质控物列表查询接口（参考 Wcy.vue 的 getListApi 写法）
const getZkwListApi = async (params) => {
  const res = await zkw_getTableList({
    ...params,
    keyword: zkwQuery.keyword
  });
  return res;
};

// 刷新质控物列表
const refreshZkwTable = async (reset = false) => {
  await zkwTableRef.value?.getList({ keyword: zkwQuery.keyword }, reset);
  //默认选中第一行
  if (zkwTableRef.value?.tableData?.length > 0) {
    zkwTableRef.value?.elTableRef?.setCurrentRow(zkwTableRef.value?.tableData?.[0]);
    selectedZkw.value = zkwTableRef.value?.tableData?.[0];
  }
};

// 质控物行点击事件
const onZkwRowClick = (row) => {
  selectedZkw.value = row;
  // 选中质控物后，刷新批号列表
  refreshPhTable(true);
};

// 新增质控物
const handleAddZkw = () => {
  dialogZkwRef.value?.open();
};

// 编辑质控物
const handleEditZkw = (row) => {
  dialogZkwRef.value?.open(row);
};

// 删除质控物
const handleDeleteZkw = async (row) => {
  try {
    await ElMessageBox.confirm(`是否确定删除在用质控物【${row.qcName}】？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await zkw_delete({ id: row.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshZkwTable();
      if (selectedZkw.value?.id === row.id) {
        selectedZkw.value = null;
        refreshPhTable(true);
      }
    }
  } catch (e) {
    // 用户取消
  }
};

// 质控物保存成功回调
const onZkwSaveSuccess = () => {
  refreshZkwTable();
};

const dialogZkwRef = ref();

// ============== 批号相关 ==============
const phQuery = reactive({ keyword: "" });
const phTableRef = ref();

// 批号列表列配置
const phColumns = [
  { prop: "batchName", label: "批号名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "validDate", label: "有效日期", minWidth: 120, format: (row) => row.validDate && dayjs(row.validDate).format("YYYY-MM-DD") },
  { prop: "startUseDate", label: "开始使用日期", minWidth: 130, format: (row) => row.startUseDate && dayjs(row.startUseDate).format("YYYY-MM-DD") },
  { prop: "endUseDate", label: "截至日期", minWidth: 120, format: (row) => row.endUseDate && dayjs(row.endUseDate).format("YYYY-MM-DD") },
  { prop: "operate", label: "操作", width: 140, fixed: "right" }
];

// 批号列表查询接口（参考 Wcy.vue 的 getListApi 写法）
const getPhListApi = async (params) => {
  if (!selectedZkw.value || !selectedZkw.value.id) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const res = await ph_getTableList({
    ...params,
    keyword: phQuery.keyword,
    qcMaterialId: selectedZkw.value.id
  });
  return res;
};

// 刷新批号列表
const refreshPhTable = (reset = false) => {
  phTableRef.value?.getList(
    {
      keyword: phQuery.keyword,
      qcMaterialId: selectedZkw.value?.id
    },
    reset
  );
};

// 新增批号
const handleAddPh = () => {
  if (!selectedZkw.value || !selectedZkw.value.id) {
    ElMessage.warning("请先选择质控物");
    return;
  }
  dialogPhRef.value?.open(null, selectedZkw.value.id);
};

// 编辑批号
const handleEditPh = (row) => {
  dialogPhRef.value?.open(row, selectedZkw.value?.id);
};

// 删除批号
const handleDeletePh = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前批号？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await ph_delete({ id: row.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshPhTable();
    }
  } catch (e) {
    // 用户取消
  }
};

// 批号保存成功回调
const onPhSaveSuccess = () => {
  refreshPhTable();
};
onMounted(() => {
  refreshZkwTable(true);
});
const dialogPhRef = ref();
</script>

<style scoped lang="scss"></style>
