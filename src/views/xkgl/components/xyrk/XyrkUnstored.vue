<template>
  <div class="unstored-content">
    <div class="unstored-toolbar">
      <div class="unstored-actions">
        <el-button type="primary" @click="handleOpenEntryDialog">入库登记</el-button>
        <el-button type="success">确认入库</el-button>
        <el-button type="danger" plain>删除</el-button>
        <el-button plain>导入</el-button>
      </div>

      <el-input
        v-model="keyword"
        class="w-[250px]"
        placeholder="请输入血液品种/献血码/成分码"
        :suffix-icon="Search"
        aria-label="血液品种/献血码/成分码"
      />
    </div>

    <div class="unstored-table-wrap">
      <ShowTable
        :columns="columns"
        :data="rows"
        :is-loading="false"
        :is-show-selection="true"
        :selection-width="40"
        :index-type="false"
        :pagination-is-show="true"
        row-key="key"
      >
        <template #rhd="{ row }">
          <span :class="{ 'is-negative': row.rhd == '阴性' }">{{ row.rhd }}</span>
        </template>
      </ShowTable>
    </div>

    <DialogXyrkRk ref="entryDialogRef" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import DialogXyrkRk from "@/views/xkgl/components/xyrk/Dialog_xyrk_rk.vue";

const entryDialogRef = ref(null);
const keyword = ref("");
// 未入库数据待接口接入，当前不使用静态假数据。
const rows = ref([]);

// 调用入库登记弹窗暴露的 open 方法。
const handleOpenEntryDialog = () => entryDialogRef.value?.open?.();

// Keep the Figma column order and widths so the existing table wrapper owns horizontal scrolling.
const columns = [
  { prop: "id", label: "序号", width: 50 },
  { prop: "donationCode", label: "献血码", width: 136 },
  { prop: "componentCode", label: "成分码", width: 100 },
  { prop: "bloodType", label: "血液品种", width: 153 },
  { prop: "volume", label: "血量", width: 63 },
  { prop: "unit", label: "单位", width: 69 },
  { prop: "abo", label: "ABO", width: 100 },
  { prop: "rhd", label: "RhD", width: 100 },
  { prop: "price", label: "价格", width: 100 },
  { prop: "bloodTypeCode", label: "血型码", width: 100 },
  { prop: "expiryCode", label: "失效码", width: 100 },
  { prop: "expiryTime", label: "失效时间", width: 157 },
  { prop: "preparationTime", label: "制备时间", width: 157 },
  { prop: "temperature", label: "血袋温度", width: 100 },
  { prop: "source", label: "血液来源", width: 100 },
  { prop: "remark", label: "备注", width: 100 }
];
</script>

<style scoped lang="scss">
.unstored-content {
  display: flex;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 8px 12px 0;
  overflow: hidden;
}

.unstored-toolbar {
  display: flex;
  height: 32px;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.unstored-actions {
  display: flex;
  align-items: center;
}

.unstored-actions {
  gap: 8px;
}

.unstored-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}

.unstored-search {
  position: relative;
  display: block;
  width: 251px;
  height: 32px;
  flex-shrink: 0;
}

.unstored-table-wrap {
  min-height: 0;
  flex: 1 1 auto;
  margin-top: 8px;
  overflow: hidden;
}

.unstored-table {
  width: 100%;
  height: 100%;
}

.unstored-table :deep(.el-table) {
  width: 100%;
  height: 100%;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
}

.unstored-table :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.unstored-table :deep(.el-table th.el-table__cell),
.unstored-table :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0;
  border-right-color: #e7e7e7;
  border-bottom-color: #e7e7e7;
}

.unstored-table :deep(.el-table th.el-table__cell) {
  background: #f3f3f3;
  font-weight: 600;
}

.unstored-table :deep(.el-table th.el-table__cell .cell),
.unstored-table :deep(.el-table td.el-table__cell .cell) {
  box-sizing: border-box;
  padding: 0 12px;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.unstored-table :deep(.el-table-column--selection .cell) {
  padding: 0;
  text-align: center;
}

.unstored-table :deep(.el-table__body tr) {
  height: 40px;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__wrap) {
  overflow-x: auto;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__bar.is-horizontal) {
  height: 6px;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__thumb) {
  background: #bfc4cd;
}

.is-negative {
  color: #d54941;
}

</style>
