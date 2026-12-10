<script setup>
import { ref } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { countCreate } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const emit = defineEmits(["saved"]);
const warehouseIds = ref([]);
const saving = ref(false);
const type = ref("1");
const scheduledAt = ref("");
const types = [{ value: "1", name: "全盘", description: "全部仓库全品盘点" }, { value: "2", name: "抽盘", description: "随机抽样盘点" }, { value: "3", name: "效期盘", description: "近效期/过期样品" }];
const warehouses = ref([]);
const warehouseTreeProps = { children: "children", label: "warehouseName" };

// 打开新建盘点单时清空上次填写的信息。
const open = async () => {
  type.value = "1";
  warehouseIds.value = [];
  const res = await getEnabledWarehouseList();
  if (res.code != 200) return;
  // 仅展示启用仓库，停用仓库及其下级不进入盘点范围树。
  const warehouseNodes = res.data.filter((warehouse) => warehouse.status == 1).map((warehouse) => ({ ...warehouse, children: [] }));
  warehouses.value = warehouseNodes.filter((warehouse) => {
    const parent = warehouseNodes.find((item) => item.id == warehouse.parentId);
    if (parent) {
      parent.children.push(warehouse);
      return false;
    }
    return warehouse.level == "1";
  });
  scheduledAt.value = "";
  visible.value = true;
};

// 树组件仅暴露勾选变化，按节点 ID 记录完整勾选范围。
const checkWarehouse = ({ data, node }) => {
  if (node) warehouseIds.value.push(data.id);
  else warehouseIds.value = warehouseIds.value.filter((id) => id != data.id);
};

// 创建成功后通知列表刷新。
const save = async () => {
  if (!warehouseIds.value.length) return ElMessage.warning("请选择盘点范围");
  saving.value = true;
  try {
    const res = await countCreate({ countType: type.value, warehouseIds: warehouseIds.value, planStartTime: scheduledAt.value || undefined });
    if (res.code != 200) return;
    ElMessage.success("创建成功");
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建盘点单" width="680px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <h4>盘点类型<span class="required">*</span></h4>
      <div class="type-grid"><label v-for="item in types" :key="item.name" class="type-option" :class="{ selected: type == item.value }"><el-radio v-model="type" :value="item.value">{{ item.name }}</el-radio><span>{{ item.description }}</span></label></div>
      <h4>盘点范围选择<span class="required">*</span></h4>
      <div class="warehouse-tree"><Tree :tree-data="warehouses" :props="warehouseTreeProps" node-key="id" show-checkbox @on-check-change="checkWarehouse" /></div>
      <h4>预约盘点时间</h4><el-date-picker v-model="scheduledAt" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择时间" class="!w-full" />
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">创建盘点单</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.count-dialog h4 { font-size: 14px; margin: 18px 0 12px; }
.required { color: #f56c6c; }
.type-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.type-option { border: 1px solid #dcdfe6; border-radius: 5px; padding: 12px; display: flex; flex-direction: column; font-size: 12px; color: #909399; cursor: pointer; }
.type-option.selected { border-color: #409eff; background: #ecf5ff; }
.warehouse-tree { height: 220px; border: 1px solid #e5e6eb; border-radius: 4px; }
</style>
