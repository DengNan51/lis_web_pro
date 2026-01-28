<template>
  <div class="p-4 space-y-6 bg-white">
    <!-- 示例1：使用右侧插槽传入勾选项 -->
    <div>
      <h3 class="text-lg font-semibold mb-3">示例1：右侧插槽 - 样本信息勾选项</h3>
      <ButtonsComp :btn-config="btnConfig">
        <template #right>
          <el-checkbox v-model="showSampleInfo">显示样本信息</el-checkbox>
          <el-checkbox v-model="showAdjacentId">显示相邻样本ID</el-checkbox>
        </template>
      </ButtonsComp>
      <div class="text-sm text-gray-500 mt-2">
        <div>显示样本信息：{{ showSampleInfo }}</div>
        <div>显示相邻样本ID：{{ showAdjacentId }}</div>
      </div>
    </div>

    <!-- 示例2：自定义插槽内容 -->
    <div>
      <h3 class="text-lg font-semibold mb-3">示例2：自定义右侧内容（使用插槽）</h3>
      <ButtonsComp :btn-config="btnConfig2">
        <template #right>
          <div class="flex items-center gap-3">
            <el-switch v-model="autoRefresh" active-text="自动刷新" />
            <el-select v-model="pageSize" style="width: 100px">
              <el-option label="20条" value="20" />
              <el-option label="50条" value="50" />
              <el-option label="100条" value="100" />
            </el-select>
            <el-button size="small" type="primary" @click="handleCustomAction">自定义操作</el-button>
          </div>
        </template>
      </ButtonsComp>
      <div class="text-sm text-gray-500 mt-2">
        <div>自动刷新：{{ autoRefresh }}</div>
        <div>页面大小：{{ pageSize }}</div>
      </div>
    </div>

    <!-- 示例3：空插槽（仅显示左侧按钮）-->
    <div>
      <h3 class="text-lg font-semibold mb-3">示例3：空插槽内容</h3>
      <ButtonsComp :btn-config="btnConfig3">
        <template #right>
          <!-- 空内容，只显示左侧按钮 -->
        </template>
      </ButtonsComp>
    </div>

    <!-- 示例4：不使用插槽（仅显示左侧按钮）-->
    <div>
      <h3 class="text-lg font-semibold mb-3">示例4：不使用插槽（仅显示左侧按钮）</h3>
      <ButtonsComp :btn-config="btnConfig3" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import ButtonsComp from './ButtonsComp.vue';

// 示例1的数据
const showSampleInfo = ref(true);
const showAdjacentId = ref(false);

// 示例2的数据
const autoRefresh = ref(false);
const pageSize = ref('50');

// 示例1按钮配置
const btnConfig = [
  {
    label: '保存',
    type: 'primary',
    onClick: () => ElMessage.success('保存成功')
  },
  {
    label: '提交',
    type: 'success',
    loading: false,
    buttonProps: { size: 'default' },
    onClick: () => ElMessage.info('已提交')
  },
  {
    label: '更多',
    isDropdown: true,
    type: 'default',
    dropdownProps: { placement: 'bottom-start', trigger: 'click' },
    buttonProps: { text: false },
    items: [
      { label: '导出', onClick: () => ElMessage('导出...') },
      { label: '打印', onClick: () => ElMessage('打印...') },
      { label: '禁用项', disabled: true, onClick: () => {} }
    ]
  },
  {
    label: '危险操作',
    type: 'danger',
    disabled: true,
    onClick: () => ElMessage.error('不会触发（禁用）')
  }
];

// 示例2按钮配置
const btnConfig2 = [
  {
    label: '查询',
    type: 'primary',
    onClick: () => ElMessage.info('查询数据')
  },
  {
    label: '重置',
    onClick: () => ElMessage.info('重置条件')
  }
];

// 示例3按钮配置
const btnConfig3 = [
  {
    label: '新增',
    type: 'primary',
    onClick: () => ElMessage.success('新增操作')
  },
  {
    label: '批量删除',
    type: 'danger',
    onClick: () => ElMessage.warning('批量删除')
  }
];

// 自定义操作
const handleCustomAction = () => {
  ElMessage.success(`自定义操作 - 自动刷新:${autoRefresh.value}, 页面大小:${pageSize.value}`);
};
</script>

<style scoped>
</style>
