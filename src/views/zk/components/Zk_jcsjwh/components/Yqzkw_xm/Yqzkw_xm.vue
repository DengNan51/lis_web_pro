<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目管理
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：质控物列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center justify-between gap-2 mb-[12px]">
          <div class="flex items-center gap-2">
            <!-- 仪器 -->
            <searchSelectVal
              v-model="query.instrumentId"
              placeholder="全部仪器"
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
              @change="refreshTable(true)"
            />
            <!-- 关键字 -->
            <el-input class="w-[180px]" v-model="query.keyword" placeholder="名称/厂商/简称" clearable @change="refreshTable(true)" />
          </div>
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getTableList" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? "启用" : "禁用" }}
              </el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：Tab 选项卡 -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0" style="box-sizing: border-box">
        <div class="flex items-center">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">仪器质控物详情</div>
        </div>
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" :disabled="isTabDisabled(item.name)" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component ref="rightComp" :is="compMap[activeTab]" :selected-id="selectedRow?.id" :selected-row="selectedRow" @save="handleSave" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧质控物记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Jbxx from "./components/Jbxx.vue";
import Zkxm from "./components/Zkxm.vue";
import Jyff from "./components/Jyff.vue";
import Zkxm_shsz from "./components/Zkxm_shsz.vue";
import Zkxm_zkgz from "./components/Zkxm_zkgz.vue";
import { yqsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { 
  yqzkw_getTableList,
  yqzkw_add,
  yqzkw_edit,
  yqzkw_delete
 } from "@/api/server/zk/Zkjcsjwh.js";
const query = reactive({ keyword: "", instrumentId: null });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const rightComp = ref();

// Tab 配置
const tabs = ref([
  { label: "基本信息", name: "Jbxx" },
  { label: "质控项目", name: "Zkxm" },
  { label: "检验方法", name: "Jyff" },
  { label: "质控项目审核设置", name: "Zkxm_shsz" },
  { label: "质控项目质控规则", name: "Zkxm_zkgz" }
]);

const activeTab = ref("Jbxx");

// 组件映射
const compMap = {
  Jbxx,
  Zkxm,
  Jyff,
  Zkxm_shsz,
  Zkxm_zkgz
};

// 判断 tab 是否禁用
const isTabDisabled = (tabName) => {
  if (tabName === "Jbxx") {
    // 基本信息：新增或选中行时可点击
    return !(isAdding.value || (selectedRow.value && selectedRow.value.id));
  } else {
    // 其他选项：必须选中行（非新增状态）才能点击
    return !(selectedRow.value && selectedRow.value.id && !isAdding.value);
  }
};

// 列配置
const columns = [
  { prop: "instrumentName", label: "仪器", minWidth: 160, showOverflowTooltip: true },
  { prop: "instrumentQcName", label: "仪器质控物名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "qcMaterialName", label: "质控物", minWidth: 160, showOverflowTooltip: true },
  { prop: "qcFlag", label: "质控标识", minWidth: 120, showOverflowTooltip: true },
  { prop: "status", label: "是否启用", width: 100 }
];

// 获取列表数据
const getTableList = async (params) => {
  const res = await yqzkw_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 10,
    keyword: query.keyword,
    instrumentId: query.instrumentId
  });
  return res;
};

// 刷新列表
const refreshTable = async (reset = false) => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  //默认选中第一行
  if (tableRef.value?.tableData?.length > 0) {
    tableRef.value?.elTableRef?.setCurrentRow(tableRef.value?.tableData?.[0]);
    selectedRow.value = tableRef.value?.tableData?.[0];
  }
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  // 如果当前 tab 被禁用，切换到基本信息
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Jbxx";
  }
};

// 新增
const handleAdd = () => {
  rightComp.value?.formRef?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedRow.value = null;
  isAdding.value = true;
  // 切换到基本信息 tab
  activeTab.value = "Jbxx";
};

// 保存
const handleSave = async (data) => {
  try {
    if (isAdding.value) {
      // 新增
      const res = await yqzkw_add(data);
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("新增成功");
        isAdding.value = false;
        if (res.data) {
          selectedRow.value = { ...data, id: res.data };
        }
        refreshTable();
      }
    } else {
      // 编辑
      const res = await yqzkw_edit({ ...data, id: selectedRow.value.id });
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("保存成功");
        if (res.data) {
          selectedRow.value = { ...data, id: res.data };
        }
        refreshTable();

      }
    }
  } catch (e) {
    console.error(e);
  }
};

// 删除
const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前仪器质控物？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const res = await yqzkw_delete({ id: selectedRow.value.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      isAdding.value = false;
    }
  } catch (e) {
    // 用户取消
  }
};

// 监听 selectedRow 变化（用于子组件数据更新）
watch(
  () => selectedRow.value,
  () => {
    // 当选中行变化时，子组件会通过 props 接收到新的 selected-id 和 selected-row
  }
);

onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped lang="scss"></style>
