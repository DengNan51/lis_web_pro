<script setup>
import { ref } from "vue";
import { getRequisitionDetail } from "@/api/server/sjgl/reagentRequisition";

defineProps({ columns: { type: Array, required: true } });
const visible = ref(false);
const activeRow = ref({});

// 打开选中领用单的详情。
const open = async (row) => {
  const res = await getRequisitionDetail(row.id);
  activeRow.value = res.data;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="领用单详情" width="800px" append-to-body destroy-on-close>
    <el-descriptions :column="2" border>
      <el-descriptions-item v-for="item in columns.filter((item) => item.prop != 'operation')" :key="item.prop" :label="item.label">
        {{ item.prop === "status" ? activeRow.statusName : activeRow[item.prop] }}
      </el-descriptions-item>
      <el-descriptions-item label="审批意见">{{ activeRow.reviewRemark }}</el-descriptions-item>
    </el-descriptions>
    <el-table :data="activeRow.items" border>
      <el-table-column prop="productName" label="商品" />
      <el-table-column prop="batchNo" label="批号" />
      <el-table-column prop="quantity" label="数量" />
      <el-table-column prop="packageUnit" label="单位" />
      <el-table-column prop="instrumentName" label="仪器" />
    </el-table>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>
