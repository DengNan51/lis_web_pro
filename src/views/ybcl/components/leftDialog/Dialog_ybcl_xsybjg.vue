<template>
  <el-dialog v-model="visible" title="稀释样本结果" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- 样本信息 -->
      <div class="sample-info bg-gray-50 p-3 mb-4 rounded">
        <span class="mr-4">{{ sampleData?.patientName || '-' }}</span>
        <span class="mr-4">{{ sampleData?.genderName || '-' }}/{{ sampleData?.age || '-' }}</span>
        <span class="mr-4">样本号:{{ sampleData?.sampleNo || '-' }}</span>
        <span class="mr-4">条码号:{{ sampleData?.barCode || '-' }}</span>
        <span>样本类型:{{ sampleData?.sampleTypeName || '-' }}</span>
      </div>

      <!-- 选择检验项目和稀释倍数 -->
      <div class="flex items-center gap-3 mb-4">
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">检验项目</span>
          <searchSelectVal v-model="selectedItems" placeholder="请选择" clearable multiple :collapse-tags="false"
            :collapse-tags-tooltip="true" class="w-[300px]" :httpFn="getTestItemList"
            :sendData="{ sampleId: sampleData?.id }" label="itemName" value="itemId" listName="records"
            pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-gray-700 whitespace-nowrap">稀释倍数</span>
          <el-input v-model.number="dilutionFactor" type="number" placeholder="请输入" clearable class="w-[150px]"
            :min="1" />
        </div>
        <el-button type="primary" @click="handleCalculate">计算</el-button>
      </div>

      <!-- 结果表格 -->
      <div class="h-[300px]">
        <ShowTable 
          ref="tableRef" 
          :columns="columns" 
          :data="tableData" 
          :pagination-is-show="false"
          :index-type="true"
          :highlight-current-row="false"
        />
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import searchSelectVal from '@/components/searchSelectVal/index.vue';
// import { xsybjg_getTestItems, xsybjg_saveDilutionResult } from '@/api/server/ybcl/ybcl.js';

const emits = defineEmits(['refresh']);

const visible = ref(false);
const loading = ref(false);
const sampleData = ref(null);
const selectedItems = ref([]); // 选中的检验项目
const dilutionFactor = ref(null); // 稀释倍数
const tableData = ref([]); // 表格数据

/**
 * 获取检验项目列表（模拟接口）
 * TODO: 替换为真实接口
 */
const getTestItemList = async (params) => {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: {
          records: [
            { itemId: '1', itemName: '钙', itemShortName: 'Ca', originalValue: 22, referenceRange: '2.1-2.7' },
            { itemId: '2', itemName: '钾', itemShortName: 'K', originalValue: 45, referenceRange: '3.5-5.5' },
            { itemId: '3', itemName: '钠', itemShortName: 'Na', originalValue: 150, referenceRange: '135-145' },
            { itemId: '4', itemName: '氯', itemShortName: 'Cl', originalValue: 110, referenceRange: '96-108' },
            { itemId: '5', itemName: '镁', itemShortName: 'Mg', originalValue: 18, referenceRange: '0.7-1.2' }
          ],
          total: 5
        }
      });
    }, 300);
  });

  // 真实接口调用示例：
  // return xsybjg_getTestItems(params);
};

/**
 * 打开弹窗
 */
const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  resetForm();
  console.log('稀释样本结果 - 选中的样本:', data);
};

/**
 * 重置表单
 */
const resetForm = () => {
  selectedItems.value = [];
  dilutionFactor.value = null;
  tableData.value = [];
};

/**
 * 计算稀释结果
 */
const handleCalculate = async () => {
  if (!selectedItems.value || selectedItems.value.length === 0) {
    ElMessage.warning('请选择检验项目');
    return;
  }

  if (!dilutionFactor.value || dilutionFactor.value <= 0) {
    ElMessage.warning('请输入有效的稀释倍数');
    return;
  }

  try {
    // 获取选中项目的完整信息
    const allItems = await getTestItemList({ sampleId: sampleData.value?.id });
    const selectedItemsData = allItems.data.records.filter(item =>
      selectedItems.value.some(selected =>
        (typeof selected === 'object' ? selected.itemId : selected) === item.itemId
      )
    );

    // 计算稀释结果
    tableData.value = selectedItemsData.map(item => ({
      itemId: item.itemId,
      itemName: item.itemName,
      itemShortName: item.itemShortName,
      originalValue: item.originalValue,
      dilutionResult: (item.originalValue * dilutionFactor.value).toFixed(2),
      referenceRange: item.referenceRange
    }));

    ElMessage.success('计算成功');
  } catch (error) {
    console.error('计算失败:', error);
    ElMessage.error(error?.message || '计算失败');
  }
};

/**
 * 确认保存
 */
const handleConfirm = async () => {
  if (!sampleData.value) {
    ElMessage.warning('样本数据异常');
    return;
  }

  if (tableData.value.length === 0) {
    ElMessage.warning('请先计算稀释结果');
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用保存稀释样本结果接口
    const params = {
      sampleId: sampleData.value.id,
      barCode: sampleData.value.barCode,
      dilutionFactor: dilutionFactor.value,
      results: tableData.value.map(item => ({
        itemId: item.itemId,
        itemName: item.itemName,
        originalValue: item.originalValue,
        dilutionResult: item.dilutionResult
      }))
    };

    console.log('保存稀释样本结果参数:', params);

    // 模拟接口调用
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 真实接口调用示例：
    // await xsybjg_saveDilutionResult(params);

    ElMessage.success('稀释样本结果保存成功');
    visible.value = false;
    emits('refresh');
  } catch (error) {
    console.error('保存失败:', error);
    ElMessage.error(error?.message || '保存失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  resetForm();
  sampleData.value = null;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 400px;
}

.sample-info {
  font-size: 14px;
  color: #333;
}
</style>
