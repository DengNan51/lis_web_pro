<script setup>
import { ref } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";

const visible = ref(false);
const type = ref("全盘");
const scheduledAt = ref("");
const types = [{ name: "全盘", description: "全部仓库全品盘点" }, { name: "抽盘", description: "随机抽样盘点" }, { name: "效期盘", description: "近效期/过期样品" }];
const warehouses = [
  { id: "1", name: "中心库房　L1", children: [{ id: "2", name: "检验科二级库房　L2", children: [{ id: "3", name: "生化　L3" }, { id: "4", name: "免疫　L3" }, { id: "5", name: "发光　L3" }] }] }
];

// 打开新建盘点单时清空上次填写的信息。
const open = () => {
  type.value = "全盘";
  scheduledAt.value = "";
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建盘点单" width="680px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <h4>盘点类型<span class="required">*</span></h4>
      <div class="type-grid"><label v-for="item in types" :key="item.name" class="type-option" :class="{ selected: type == item.name }"><el-radio v-model="type" :value="item.name">{{ item.name }}</el-radio><span>{{ item.description }}</span></label></div>
      <h4>盘点范围选择<span class="required">*</span></h4>
      <div class="warehouse-tree"><Tree :tree-data="warehouses" :props="{ children: 'children', label: 'name' }" node-key="id" show-checkbox /></div>
      <h4>预约盘点时间</h4><el-date-picker v-model="scheduledAt" type="datetime" placeholder="选择时间" class="!w-full" />
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>创建盘点单</el-button></template>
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
