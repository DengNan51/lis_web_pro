<template>
  <div class="echarts-demo-container">
    <h1>🎨 ECharts 图表演示中心</h1>
    
    <el-scrollbar height="calc(100vh - 80px)">
      <!-- Tab切换 -->
      <el-tabs v-model="activeTab" type="border-card" class="demo-tabs">
        <el-tab-pane label="📊 Levey-Jennings 质控图" name="lj">
          <LJ_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📈 质控状态统计柱状图" name="bar">
          <Bar_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📖 综合说明" name="docs">
          <div class="docs-container">
            <el-card class="doc-card">
              <template #header>
                <div class="card-header">
                  <span>📊 Levey-Jennings 质控图</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>功能特性</h3>
                <ul>
                  <li>✅ 双Y轴显示，左右对称</li>
                  <li>✅ Y轴刻度自动对齐SD值</li>
                  <li>✅ Y轴范围自适应数据</li>
                  <li>✅ 支持自定义规则和颜色</li>
                  <li>✅ 动态线段颜色（根据下一点颜色）</li>
                  <li>✅ 响应式更新</li>
                  <li>✅ 鼠标悬停显示详细信息</li>
                </ul>
                
                <h3>适用场景</h3>
                <ul>
                  <li>临床检验质控数据监控</li>
                  <li>仪器性能趋势分析</li>
                  <li>质控失控预警</li>
                  <li>多质控物对比分析</li>
                </ul>
                
                <h3>数据要求</h3>
                <ul>
                  <li>靶值（target）：质控物的目标值</li>
                  <li>标准差（sd）：质控物的标准差</li>
                  <li>数据点（qcData）：包含index、value、date</li>
                  <li>可选：自定义规则（rules）和颜色（colors）</li>
                </ul>
              </div>
            </el-card>
            
            <el-card class="doc-card">
              <template #header>
                <div class="card-header">
                  <span>📈 质控状态统计柱状图</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>功能特性</h3>
                <ul>
                  <li>✅ 多系列柱状图展示</li>
                  <li>✅ 支持多仪器对比</li>
                  <li>✅ 自定义颜色方案</li>
                  <li>✅ 图例可切换显示</li>
                  <li>✅ 响应式设计</li>
                  <li>✅ 鼠标悬停显示详细数据</li>
                </ul>
                
                <h3>适用场景</h3>
                <ul>
                  <li>仪器质控状态统计</li>
                  <li>质控失控率分析</li>
                  <li>多仪器质控对比</li>
                  <li>月度/季度质控报表</li>
                </ul>
                
                <h3>数据要求</h3>
                <ul>
                  <li>图表标题（title）：统计图表的名称</li>
                  <li>X轴数据（xAxisData）：仪器名称或时间段</li>
                  <li>系列数据（series）：在控、失控、警告等状态数据</li>
                  <li>可选：自定义颜色（colors）</li>
                </ul>
              </div>
            </el-card>
            
            <el-card class="doc-card">
              <template #header>
                <div class="card-header">
                  <span>🔧 技术栈</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>核心技术</h3>
                <ul>
                  <li><strong>Vue 3</strong>：Composition API + Setup语法糖</li>
                  <li><strong>ECharts 5</strong>：强大的图表库</li>
                  <li><strong>Element Plus</strong>：UI组件库</li>
                  <li><strong>响应式设计</strong>：自适应各种屏幕尺寸</li>
                </ul>
                
                <h3>组件特点</h3>
                <ul>
                  <li>🎯 <strong>高度可配置</strong>：通过props轻松定制</li>
                  <li>🔄 <strong>响应式更新</strong>：数据变化自动重绘</li>
                  <li>📦 <strong>开箱即用</strong>：无需复杂配置</li>
                  <li>🎨 <strong>美观大方</strong>：专业的视觉设计</li>
                  <li>📱 <strong>移动端友好</strong>：完美适配移动设备</li>
                </ul>
                
                <h3>性能优化</h3>
                <ul>
                  <li>按需加载ECharts模块</li>
                  <li>组件销毁时自动清理资源</li>
                  <li>防抖处理窗口resize事件</li>
                  <li>使用虚拟滚动处理大数据量</li>
                </ul>
              </div>
            </el-card>
            
            <el-card class="doc-card">
              <template #header>
                <div class="card-header">
                  <span>📝 快速开始</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>1. 导入组件</h3>
                <pre><code>import LJ_echarts from '@/views/zk/echarts/LJ_echarts/LJ_echarts.vue'
import Bar_echarts from '@/views/zk/echarts/Bar_echarts/Bar_echarts.vue'</code></pre>
                
                <h3>2. 使用组件</h3>
                <pre><code>&lt;template&gt;
  &lt;!-- Levey-Jennings 质控图 --&gt;
  &lt;LJ_echarts
    :qc-name="chartData.qcName"
    :target="chartData.target"
    :sd="chartData.sd"
    :qc-data="chartData.qcData"
  /&gt;
  
  &lt;!-- 质控状态统计柱状图 --&gt;
  &lt;Bar_echarts
    :title="barData.title"
    :x-axis-data="barData.xAxisData"
    :series="barData.series"
  /&gt;
&lt;/template&gt;</code></pre>
                
                <h3>3. 准备数据</h3>
                <pre><code>const chartData = ref({
  qcName: '质控物1',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' }
  ]
})

const barData = ref({
  title: '质控状态统计',
  xAxisData: ['仪器一', '仪器二'],
  series: [
    { name: '在控', data: [120, 150] },
    { name: '失控', data: [5, 3] }
  ]
})</code></pre>
                
                <h3>4. 更多示例</h3>
                <p>请切换到对应的Tab页查看详细的演示案例和代码示例。</p>
              </div>
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LJ_Demo from './LJ_echarts/index.vue'
import Bar_Demo from './Bar_echarts/index.vue'

// 当前激活的Tab
const activeTab = ref('lj')
</script>

<style scoped>
.echarts-demo-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

h1 {
  text-align: center;
  color: #2c3e50;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 30px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.demo-tabs {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.demo-tabs :deep(.el-tabs__header) {
  background: #fafafa;
  border-radius: 12px 12px 0 0;
}

.demo-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 600;
  padding: 0 30px;
  height: 50px;
  line-height: 50px;
}

.demo-tabs :deep(.el-tabs__content) {
  padding: 0;
}

/* 文档容器样式 */
.docs-container {
  padding: 20px;
}

.doc-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.doc-card :deep(.el-card__header) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 15px 20px;
  border-radius: 8px 8px 0 0;
}

.card-header {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.doc-content {
  padding: 10px;
}

.doc-content h3 {
  color: #409eff;
  font-size: 16px;
  font-weight: 600;
  margin: 20px 0 10px 0;
  padding-bottom: 8px;
  border-bottom: 2px solid #e8e8e8;
}

.doc-content h3:first-child {
  margin-top: 0;
}

.doc-content ul {
  list-style: none;
  padding-left: 0;
  margin: 10px 0;
}

.doc-content ul li {
  padding: 8px 0;
  line-height: 1.8;
  color: #606266;
  position: relative;
  padding-left: 20px;
}

.doc-content ul li:before {
  content: '•';
  position: absolute;
  left: 5px;
  color: #409eff;
  font-weight: bold;
}

.doc-content pre {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 6px;
  border-left: 4px solid #409eff;
  overflow-x: auto;
  margin: 10px 0;
}

.doc-content code {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.8;
  color: #2c3e50;
}

.doc-content p {
  line-height: 1.8;
  color: #606266;
  margin: 10px 0;
}

.doc-content strong {
  color: #409eff;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .echarts-demo-container {
    padding: 10px;
  }
  
  h1 {
    font-size: 24px;
    margin-bottom: 20px;
  }
  
  .demo-tabs :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 0 15px;
  }
  
  .docs-container {
    padding: 10px;
  }
  
  .doc-content h3 {
    font-size: 14px;
  }
  
  .doc-content code {
    font-size: 12px;
  }
}
</style>
