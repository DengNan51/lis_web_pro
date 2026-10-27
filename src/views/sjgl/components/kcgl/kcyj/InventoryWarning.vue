<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "../InventoryPage.vue";
import WarningSettings from "./WarningSettings.vue";

const activeTab = ref("全部");
const warehouse = ref("");
const dialog = ref("");
const tabs = [{ name: "全部", count: 30 }, { name: "效期预警", count: 16 }, { name: "下限预警", count: 1 }, { name: "上限预警", count: 2 }, { name: "证件到期", count: 3 }, { name: "滞销/库龄", count: 1 }];
const rows = [
  { id: "1", level: "一级", type: "效期预警", productName: "雌二醇测定试剂盒", batchNo: "456456", warehouse: "免疫组冷库", currentValue: "已过期 26 天", threshold: "0" },
  { id: "2", level: "一级", type: "效期预警", productName: "核酸提取试剂盒", batchNo: "454334", warehouse: "免疫组冷库", currentValue: "剩余 10 天", threshold: "30天" },
  { id: "3", level: "二级", type: "效期预警", productName: "凝血酶原时间测定试剂盒", batchNo: "33443", warehouse: "血液组", currentValue: "剩余 40 天", threshold: "60天" },
  { id: "4", level: "二级", type: "下限预警", productName: "生化室内质控品", batchNo: "34333", warehouse: "生化组冷库", currentValue: "当前库存 2 盒", threshold: "10" },
  { id: "5", level: "三级", type: "上限预警", productName: "", batchNo: "", warehouse: "", currentValue: "当前库存 100盒", threshold: "80" },
  { id: "6", level: "二级", type: "证件到期", productName: "", batchNo: "", warehouse: "", currentValue: "", threshold: "" },
  { id: "7", level: "三级", type: "滞销/库龄", productName: "", batchNo: "", warehouse: "", currentValue: "", threshold: "" }
];
// 标签仅切换静态示例的预警类别。
const visibleRows = computed(() => activeTab.value == "全部" ? rows : rows.filter((row) => row.type == activeTab.value));
const columns = [
  { prop: "level", label: "级别", width: 85 }, { prop: "type", label: "类型", width: 110 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "warehouse", label: "位置", minWidth: 140 }, { prop: "currentValue", label: "当前值", minWidth: 150 },
  { prop: "threshold", label: "阈值", width: 90 }
];
const rules = ref([
  { name: "近效期预警", description: "60/30逐级触发", dialog: "expiry", enabled: true },
  { name: "低储下限预警", description: "库存低于安全下限即触发", enabled: true },
  { name: "超储上限预警", description: "库存高于上限(积压)触发", enabled: true },
  { name: "证照到期预警", description: "注册证/经营许可到期前___天", enabled: true },
  { name: "滞销(库龄)预警", description: "库龄 >_____ 天未动销触发", enabled: true }
]);
</script>

<template>
  <InventoryPage title="库存预警" subtitle="效期 / 低储 / 超储 / 证照到期 · 智能预警与流转">
    <template #actions><el-tag type="danger" size="small" effect="light">一级预警3条</el-tag><el-select v-model="warehouse" placeholder="全部仓库" clearable class="!w-[150px]"><el-option v-for="item in ['二级', '三级']" :key="item" :label="item" :value="item" /></el-select></template>
    <el-tabs v-model="activeTab" class="warning-tabs"><el-tab-pane v-for="item in tabs" :key="item.name" :name="item.name" :label="`${item.name}　${item.count}`" /></el-tabs>
    <div class="warning-body">
      <div class="table-area"><ShowTable :columns="columns" :data="visibleRows" :index-type="false" :pagination-is-show="false" row-key="id"><template #level="{ row }"><el-tag :type="row.level == '一级' ? 'danger' : row.level == '二级' ? 'warning' : 'info'" size="small" effect="light">{{ row.level }}</el-tag></template><template #currentValue="{ row }"><span :class="{ danger: row.level == '一级' }">{{ row.currentValue }}</span></template></ShowTable></div>
      <aside class="warning-rules">
        <h3 class="section-title">预警规则</h3>
        <div v-for="rule in rules" :key="rule.name" class="rule-item"><div class="rule-heading"><el-button v-if="rule.dialog" link type="primary" @click="dialog = rule.dialog">{{ rule.name }}</el-button><strong v-else>{{ rule.name }}</strong><el-switch v-model="rule.enabled" :aria-label="rule.name" size="small" /></div><p>{{ rule.description }}</p></div>
        <el-button type="primary" plain class="!ml-0 !w-full" @click="dialog = 'stock'">配置商品库存上下阈值</el-button>
      </aside>
    </div>
    <template #footer><Pagination :total="30" :page="1" :size="20" /></template>
    <template #dialogs><WarningSettings v-model="dialog" /></template>
  </InventoryPage>
</template>

<style scoped>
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
