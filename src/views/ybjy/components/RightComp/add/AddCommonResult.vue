<template>
  <div class="h-full flex flex-col overflow-hidden bg-white border border-[#e5e6eb] rounded-md">
    <div class="border-b border-[#e5e6eb] flex items-center justify-between">
      <div class="font-semibold text-sm">{{ title }}</div>
      <el-button type="primary" @click="handleOpenDialog">新增项目</el-button>
    </div>
    <div class="flex-1 overflow-hidden mt-2">
      <el-table :data="tableData" border height="100%" class="w-full">
        <template v-if="groupType != 2">
          <el-table-column type="index" width="60" label="序号" />
          <el-table-column prop="groupItemName" label="组合项目" min-width="120" show-overflow-tooltip />
          <el-table-column prop="tname" label="检测项目" min-width="130" show-overflow-tooltip />
          <el-table-column prop="nameShort" label="简称" width="80" show-overflow-tooltip />
          <el-table-column prop="resultValue" label="报告值" min-width="100">
            <template #default="{ row }">
              <el-input v-model="row.resultValue" placeholder="请输入" />
            </template>
          </el-table-column>
          <el-table-column prop="resultStatus" label="结果状态" width="80">
            <template #default="{ row }">
              <span>{{ row.resultStatus }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultUnit" label="结果单位" width="80">
            <template #default="{ row }">
              <span>{{ row.resultUnit }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="referenceRange" label="参考范围" min-width="120">
            <template #default="{ row }">
              <span>{{ row.referenceRange }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="originalValue" label="原始值" min-width="100">
            <template #default="{ row }">
              <span>{{ row.originalValue }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="instrumentName" label="检验仪器" width="100">
            <template #default="{ row }">
              <span>{{ row.instrumentName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="historyResult" label="历史结果" min-width="120">
            <template #default="{ row }">
              <span>{{ row.historyResult }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="criticalRange" label="危急值范围" min-width="120">
            <template #default="{ row }">
              <span>{{ row.criticalRange }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultDescription" label="结果说明" min-width="150">
            <template #default="{ row }">
              <el-select v-model="row.resultDescription" filterable allow-create default-first-option :reserve-keyword="false" clearable placeholder="请选择/输入">
                <el-option v-for="(item, index) in row.itemPhrase || []" :key="index" :label="item" :value="item" />
              </el-select>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column type="index" width="60" label="序号" />
          <el-table-column prop="tname" label="检验项目" min-width="130" show-overflow-tooltip />
          <el-table-column prop="nameShort" label="简称" width="80" show-overflow-tooltip />
          <el-table-column prop="resultValue" label="报告值" min-width="100">
            <template #default="{ row }">
              <el-input v-model="row.resultValue" placeholder="请输入" />
            </template>
          </el-table-column>
          <el-table-column prop="instrumentName" label="检验仪器" width="100">
            <template #default="{ row }">
              <span>{{ row.instrumentName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultDescription" label="结果说明" min-width="150">
            <template #default="{ row }">
              <el-input v-model="row.resultDescription" placeholder="请输入" />
            </template>
          </el-table-column>
        </template>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ $index }">
            <el-button link type="primary" :disabled="$index == 0" @click="handleMoveRow($index, 'up')">上移</el-button>
            <el-button link type="primary" :disabled="$index == tableData.length - 1" @click="handleMoveRow($index, 'down')">下移</el-button>
            <el-button link type="danger" @click="handleDeleteRow($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <DialogGroupItems ref="dialogRef" :group-id="groupId" :group-type="groupType" @confirm="handleConfirmItems" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import DialogGroupItems from "./DialogGroupItems.vue";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  title: {
    type: String,
    default: "一般结果"
  }
});

const dialogRef = ref();
const tableData = ref([]);

// 打开项目选择弹框
const handleOpenDialog = () => {
  dialogRef.value?.open();
};

// 合并前端选择的项目
const handleConfirmItems = (rows = []) => {
  const ids = new Set(tableData.value.map((item) => item.id));
  let duplicateCount = 0;
  for (let i = 0; i < rows?.length; i++) {
    const id = rows?.[i]?.id;
    if (ids.has(id)) {
      duplicateCount += 1;
      continue;
    }
    tableData.value.push({ ...rows[i], itemId: id });
  }
  // 提示重复项目数量
  if (duplicateCount > 0) {
    ElMessage.warning(`有${duplicateCount}个重复项目，已自动跳过`);
  }
};

// 生成提交行数据，保留页面编辑态字段，仅在提交时清空主键
const buildSubmitRow = (item) => {
  return {
    ...item,
    id: null
  };
};

// 删除一行
const handleDeleteRow = (index) => {
  tableData.value.splice(index, 1);
};

// 调整行顺序
const handleMoveRow = (index, direction) => {
  // 计算目标索引
  const targetIndex = direction == "up" ? index - 1 : index + 1;
  const currentRow = tableData.value[index];
  tableData.value.splice(index, 1);
  tableData.value.splice(targetIndex, 0, currentRow);
};

// 导出新增态结果数据
const getSubmitPayload = () => {
  return tableData.value.map((item) => buildSubmitRow(item));
};

defineExpose({
  getSubmitPayload
});
</script>
