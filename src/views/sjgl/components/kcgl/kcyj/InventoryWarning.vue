<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import StockThresholdDialog from "./StockThresholdDialog.vue";
import ExpiryWarningDialog from "./ExpiryWarningDialog.vue";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { alertPage, alertStatistics, alertConfig, alertConfigSave } from "@/api/server/sjgl/reagentInventory";

const activeTab = ref("");
const warehouse = ref("");
const warehouses = ref([]);
const stockRef = ref();
const expiryRef = ref();
const tableRef = ref();
// 加载完成前统计数量留空，避免标签显示 undefined。
const statistics = ref({ allCount: "", expiryCount: "", lowerCount: "", upperCount: "", certificateCount: "", slowMovingCount: "", level1Count: "" });
const config = ref();
const saving = ref(false);
const tabs = [
  { name: "全部", value: "", count: "allCount" }, { name: "效期预警", value: "1", count: "expiryCount" },
  { name: "下限预警", value: "2", count: "lowerCount" }, { name: "上限预警", value: "3", count: "upperCount" },
  { name: "证件到期", value: "4", count: "certificateCount" }, { name: "滞销/库龄", value: "5", count: "slowMovingCount" }
];
const columns = [
  { prop: "level", label: "级别", width: 85 }, { prop: "typeName", label: "类型", width: 110 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "location", label: "位置", minWidth: 140 }, { prop: "currentValue", label: "当前值", minWidth: 150 },
  { prop: "thresholdValue", label: "阈值", width: 90 }
];
// 规则展示直接关联后端配置字段，开关按 0/1 提交。
const rules = computed(() => config.value ? [
  { name: "近效期预警", description: `${config.value.expiryLevel2Days}/${config.value.expiryLevel1Days}天逐级触发`, dialog: "expiry", field: "expiryEnabled" },
  { name: "低储下限预警", description: "库存低于安全下限即触发", field: "lowerEnabled" },
  { name: "超储上限预警", description: "库存高于上限(积压)触发", field: "upperEnabled" },
  { name: "证照到期预警", description: `注册证/经营许可到期前${config.value.certWarningDays}天`, field: "certEnabled" },
  { name: "滞销(库龄)预警", description: `库龄 > ${config.value.slowMovingDays}天未动销触发`, dialog: "slowMoving", field: "slowMovingEnabled" }
] : []);

// 翻页继续使用当前仓库和预警类型。
const getListApi = (params) => alertPage({ pageNum: params.pageNum, pageSize: params.pageSize, warehouseIds: warehouse.value ? [warehouse.value] : [], type: activeTab.value });

// 查询列表并更新当前仓库统计。
const search = () => {
  tableRef.value.getList({}, true);
  alertStatistics(warehouse.value ? [warehouse.value] : []).then((res) => { if (res.code == 200) statistics.value = res.data; });
};

// 重新读取完整配置。
const loadConfig = async () => {
  const res = await alertConfig();
  if (res.code == 200) config.value = res.data;
};

// 保存完整配置后刷新预警，失败时恢复服务端配置。
const saveConfig = async () => {
  saving.value = true;
  try {
    const res = await alertConfigSave(config.value);
    if (res.code == 200) search();
  } finally {
    await loadConfig();
    saving.value = false;
  }
};

// 初始化仓库、预警规则和列表。
onMounted(async () => {
  search();
  loadConfig();
  const res = await getEnabledWarehouseList();
  if (res.code == 200) warehouses.value = res.data;
});
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>库存预警</h2>
      <div class="header-actions"><el-tag type="danger" size="small" effect="light">一级预警{{ statistics.level1Count }}条</el-tag><el-select v-model="warehouse" placeholder="全部仓库" clearable class="!w-[150px]" @change="search"><el-option v-for="item in warehouses" :key="item.id" :label="item.warehouseName" :value="item.id" /></el-select></div>
    </header>
    <div class="page-content">
      <el-tabs v-model="activeTab" @tab-change="search" class="warning-tabs"><el-tab-pane v-for="item in tabs" :key="item.name" :name="item.value" :label="`${item.name}　${statistics[item.count]}`" /></el-tabs>
      <div class="warning-body">
        <div class="table-area"><ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id"><template #level="{ row }"><el-tag :type="row.level == '1' ? 'danger' : row.level == '2' ? 'warning' : 'info'" size="small" effect="light">{{ row.levelName }}</el-tag></template><template #currentValue="{ row }"><span :class="{ danger: row.level == '一级' }">{{ row.currentValue }}</span></template></ShowTable></div>
        <aside class="warning-rules">
          <h3 class="section-title">预警规则</h3>
          <div v-for="rule in rules" :key="rule.name" class="rule-item"><div class="rule-heading"><el-button v-if="rule.dialog" link type="primary" :disabled="saving" @click="expiryRef.open(config, rule.dialog)">{{ rule.name }}</el-button><strong v-else>{{ rule.name }}</strong><el-switch v-model="config[rule.field]" :active-value="1" :inactive-value="0" :disabled="saving" @change="saveConfig" :aria-label="rule.name" size="small" /></div><p>{{ rule.description }}</p></div>
          <el-button type="primary" plain class="!ml-0 !w-full" @click="stockRef.open(warehouse)">配置商品库存上下阈值</el-button>
        </aside>
      </div>
    </div>
    <StockThresholdDialog ref="stockRef" :warehouses="warehouses" @saved="search" />
    <ExpiryWarningDialog ref="expiryRef" @saved="loadConfig(); search()" />
  </section>
</template>

<style scoped>
.inventory-page { height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 0 16px 8px; background: #fff; color: #303133; overflow: hidden; }
.page-header { box-sizing: border-box; height: 49px; margin: 0 -16px; padding: 8px 16px; border-bottom: 1px solid #e5e6eb; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-shrink: 0; line-height: 20px; }
.page-header h2 { margin: 0; font-size: 14px; font-weight: bold; color: #303133; line-height: 20px; }
.header-actions { display: flex; align-items: center; gap: 12px; }
.page-content { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow: auto; }
.table-area { flex: 1; min-height: 220px; }
.section-title { font-size: 14px; font-weight: bold; line-height: 20px; margin: 0; }
.danger { color: #f56c6c; }
.warning-tabs { flex-shrink: 0; }
.warning-tabs :deep(.el-tabs__header) { margin: 0; }
.warning-body { display: flex; flex: 1; min-height: 0; gap: 16px; }
.warning-body > .table-area { min-width: 0; }
.warning-rules { width: 250px; flex-shrink: 0; padding: 18px; background: #f8fafc; border: 1px solid #e5e6eb; border-radius: 6px; overflow: auto; }
.rule-item { border-bottom: 1px solid #e5e6eb; padding: 18px 0; font-size: 13px; }
.rule-item strong { font-weight: 500; }
.rule-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.rule-item p { margin: 8px 0 0; font-size: 12px; color: #909399; line-height: 1.7; }
.warning-rules > .el-button { margin-top: 20px; }
</style>
