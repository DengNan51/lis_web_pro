<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 13:46:21
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_ybcl_cgzhzk.vue
 * @Description: 常规转质控弹窗
-->
<template>
  <el-dialog v-model="visible" title="常规转质控" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content m-h-[300px]">
      <!-- 输入区域 -->
      <div class="mb-4">
        <div class="flex items-center gap-4 mb-3">
          <span class="text-sm whitespace-nowrap">请输入需转换质控的样本号</span>
          <el-input v-model="sampleNo" placeholder="请输入样本号" class="w-[280px]" clearable @keyup.enter="handleQuery"/>
        </div>

        <el-checkbox v-model="deleteOriginal" :true-value="1" :false-value="0">
          转换成功后，删除原样本
        </el-checkbox>
      </div>

      <!-- 表格区域 -->
      <div class="table-wrapper">
        <div class="mb-2 text-sm font-medium">核对转换质控的申请单</div>
        <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :border="true"
          :index-type="true" />
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button type="primary" :loading="loading" :disabled="!tableData.length" @click="handleConfirm">
          执行转换
        </el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import ShowTable from '@/components/showTable/index.vue';
import { http } from '@/api/index';

const emits = defineEmits(['refresh']);

const visible = ref(false);
const loading = ref(false);
const sampleNo = ref('');
const deleteOriginal = ref(1); // 默认勾选
const tableData = ref([]);
const tableRef = ref(null);

// 表格列配置
const columns = [
  { prop: 'hsrq', label: '核收日期', minWidth: 120 },
  { prop: 'ybh', label: '样本号', minWidth: 120 },
  { prop: 'yblx', label: '样本类型', minWidth: 100 },
  { prop: 'tmh', label: '条码号', minWidth: 120 }
];

const open = (data) => {
  visible.value = true;
  // 重置状态
  sampleNo.value = '';
  deleteOriginal.value = 1;
  tableData.value = [];
  console.log('常规转质控 - 选中的样本:', data);
};

// 查询表格数据
const handleQuery = async () => {
  if (!sampleNo.value?.trim()) {
    ElMessage.warning('请输入样本号');
    return;
  }

  loading.value = true;
  try {
    // TODO: 替换为实际的查询接口
    const response = await http.request('post', '/ybcl/cgzhzk/query', {
      data: {
        ybh: sampleNo.value.trim(),
        sfscyb: deleteOriginal.value
      }
    });

    if (response.code === 200 && response.data) {
      tableData.value = Array.isArray(response.data) ? response.data : [response.data];
      if (tableData.value.length === 0) {
        ElMessage.warning('未查询到相关数据');
      }
    }
  } catch (error) {
    console.error('查询失败:', error);
    ElMessage.error(error?.message || '查询失败');
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

// 执行转换
const handleConfirm = async () => {
  if (!tableData.value.length) {
    ElMessage.warning('请先查询数据');
    return;
  }

  loading.value = true;
  try {
    // TODO: 替换为实际的转换接口
    const response = await http.request('post', '/ybcl/cgzhzk/convert', {
      data: {
        ybh: sampleNo.value.trim(),
        sfscyb: deleteOriginal.value,
        list: tableData.value
      }
    });

    if (response.code === 200) {
      ElMessage.success('转换成功');
      // 清空数据
      sampleNo.value = '';
      tableData.value = [];
      visible.value = false;
      emits('refresh');
    }
  } catch (error) {
    console.error('转换失败:', error);
    ElMessage.error(error?.message || '转换失败');
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
  sampleNo.value = '';
  deleteOriginal.value = 1;
  tableData.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss"></style>
