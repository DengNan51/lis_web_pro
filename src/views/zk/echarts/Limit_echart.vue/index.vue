<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-30 16:30:00
 * @Description: 限值图演示页面
-->
<template>
  <div class="limit-demo-container">
    <h2>📊 限值图演示</h2>
    
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <LimitEchart :chart-data="chartData" />
    </div>
    
    <!-- 数据说明 -->
    <div class="data-info">
      <el-collapse v-model="activeNames">
        <el-collapse-item title="📊 后端数据格式说明" name="1">
          <pre>{{ dataStructureExample }}</pre>
        </el-collapse-item>
        <el-collapse-item title="📝 当前Mock数据" name="2">
          <pre>{{ JSON.stringify(chartData, null, 2) }}</pre>
        </el-collapse-item>
        <el-collapse-item title="💡 使用示例代码" name="3">
          <pre>{{ usageExample }}</pre>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import LimitEchart from "./Limit_echart.vue";
import { limitChartData, dataStructureExample, usageExample } from "./mockData.js";

// 图表数据
const chartData = ref(limitChartData);

// 折叠面板激活项
const activeNames = ref(["1"]);
</script>

<style scoped lang="scss">
.limit-demo-container {
  padding: 20px;

  @media (max-width: 768px) {
    padding: 10px;
  }
}

h2 {
  margin: 0 0 20px 0;
  color: #2c3e50;
  font-size: 24px;
  font-weight: 600;

  @media (max-width: 768px) {
    font-size: 20px;
  }
}

.chart-wrapper {
  margin-bottom: 20px;
  padding: 30px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: 600px;

  @media (max-width: 768px) {
    padding: 15px;
    height: 400px;
  }
}

.data-info {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;

  :deep(.el-collapse-item__header) {
    padding: 0 20px;
    height: 50px;
    line-height: 50px;
    font-size: 15px;
    font-weight: 600;
    color: #2c3e50;
    background: #fafafa;
    border-bottom: 1px solid #e8e8e8;
  }

  pre {
    background: #f8f9fa;
    padding: 20px;
    border-radius: 6px;
    border-left: 4px solid #409eff;
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.8;
    white-space: pre-wrap;
    word-wrap: break-word;
    margin: 0;
  }
}
</style>
