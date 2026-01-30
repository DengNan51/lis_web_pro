<template>
  <div class="echarts-demo-container">
    <h1>🎨 ECharts 图表演示中心</h1>
    
    <el-scrollbar height="calc(100vh - 80px)">
      <!-- Tab切换 -->
      <el-tabs v-model="activeTab" type="border-card" class="demo-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="📊 Levey-Jennings 质控图" name="lj">
          <LJ_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📈 质控状态统计柱状图" name="bar">
          <Bar_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📉 Z值质控图" name="z">
          <Z_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📈 折线图" name="line">
          <Line_Demo />
        </el-tab-pane>
        
        <el-tab-pane label="📊 限值图" name="limit">
          <Limit_Demo />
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
                  <span>📉 Z值质控图</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>功能特性</h3>
                <ul>
                  <li>✅ 双Y轴显示，左右对称</li>
                  <li>✅ Y轴使用正整数（1-7），标签显示 -3SD 到 +3SD</li>
                  <li>✅ 靶值线自动加粗显示（绿色 2px）</li>
                  <li>✅ 自动封顶线在最大值上方</li>
                  <li>✅ 支持多质控物同时显示</li>
                  <li>✅ 不同标记符号区分（圆形、三角形、菱形）</li>
                  <li>✅ 自动不连接空值数据点</li>
                  <li>✅ 响应式更新</li>
                </ul>
                
                <h3>适用场景</h3>
                <ul>
                  <li>质控数据Z值监控</li>
                  <li>多质控物对比分析</li>
                  <li>质控趋势可视化</li>
                  <li>质控对比页面</li>
                </ul>
                
                <h3>数据要求（⚠️ 重要）</h3>
                <ul>
                  <li><strong>Y轴数据</strong>：使用正整数值（1-7），"-3SD"中的"-"只是标签名称</li>
                  <li><strong>折线数据</strong>：值必须在1-7范围内（可以有小数）</li>
                  <li><strong>参考线</strong>：传入 -3SD 到 +3SD 的配置（封顶线自动生成）</li>
                  <li><strong>父容器</strong>：必须设置明确的高度（如 height: 400px）</li>
                  <li><strong>标记符号</strong>：circle（圆形）、triangle（三角形）、diamond（菱形）、rect（矩形）</li>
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
                  <span>📈 折线图</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>功能特性</h3>
                <ul>
                  <li>✅ 多条折线同时显示</li>
                  <li>✅ 平滑折线显示</li>
                  <li>✅ 十字准星辅助线</li>
                  <li>✅ 图例可切换显示</li>
                  <li>✅ 响应式设计</li>
                  <li>✅ 自适应容器大小</li>
                  <li>✅ 鼠标悬停显示详细数据</li>
                </ul>
                
                <h3>适用场景</h3>
                <ul>
                  <li>趋势数据展示</li>
                  <li>多指标对比分析</li>
                  <li>时间序列数据可视化</li>
                  <li>质控数据趋势监控</li>
                </ul>
                
                <h3>数据要求</h3>
                <ul>
                  <li>X轴数据（xAxisData）：时间、批次等类目数据</li>
                  <li>系列数据（series）：折线数据，支持多条</li>
                  <li>可选：Y轴数据（yAxisData）不传则自动计算</li>
                  <li>可选：自定义颜色（color）</li>
                </ul>
              </div>
            </el-card>
            
            <el-card class="doc-card">
              <template #header>
                <div class="card-header">
                  <span>📊 限值图</span>
                </div>
              </template>
              
              <div class="doc-content">
                <h3>功能特性</h3>
                <ul>
                  <li>✅ 动态 X 轴和 Y 轴配置</li>
                  <li>✅ Y轴自定义显示格式：label(value)，如 A+(2.5)</li>
                  <li>✅ X轴三行显示：日期 + 仪器名称 + 数量</li>
                  <li>✅ 上下限虚线显示（红色虚线）</li>
                  <li>✅ 超限点自动标红（超出上限或低于下限）</li>
                  <li>✅ 支持多条折线同时显示</li>
                  <li>✅ 刻度线显示在坐标轴内侧</li>
                  <li>✅ 数据标签可配置显示</li>
                  <li>✅ 十字准星辅助线</li>
                  <li>✅ Tooltip显示详细信息（仪器名称、数量、超限提示）</li>
                  <li>✅ 响应式设计，自适应窗口大小</li>
                </ul>
                
                <h3>适用场景</h3>
                <ul>
                  <li>检验项目限值监控</li>
                  <li>上下限预警提示</li>
                  <li>多项目限值对比分析</li>
                  <li>实时数据异常监测</li>
                  <li>质量控制数据追踪</li>
                  <li>仪器性能监控</li>
                </ul>
                
                <h3>数据要求</h3>
                <ul>
                  <li><strong>标题（title）</strong>：图表标题（可选）</li>
                  <li><strong>上限值（limitUp）</strong>：Number，超出此值的点变红色</li>
                  <li><strong>下限值（limitDown）</strong>：Number，低于此值的点变红色</li>
                  <li><strong>Y轴数据（yAxisData）</strong>：[{label:'A+', value:2.5}, ...] 格式
                    <ul>
                      <li>label：刻度标签，如 'A+', 'A', 'B'</li>
                      <li>value：刻度值，如 2.5, 3, 3.5</li>
                      <li>显示格式：label(value)，如 "A+(2.5)"</li>
                    </ul>
                  </li>
                  <li><strong>系列数据（series）</strong>：[{name, color, data}] 格式
                    <ul>
                      <li>name：系列名称</li>
                      <li>color：折线颜色（可选）</li>
                      <li>data：[{date, value, yqName, count}] 数据点数组
                        <ul>
                          <li>date：日期（YYYY-MM-DD）</li>
                          <li>value：测量值</li>
                          <li>yqName：仪器名称（可选，X轴第二行显示）</li>
                          <li>count：数量（可选，X轴第三行显示）</li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                  <li><strong>图表配置（echartsConfig）</strong>：可选
                    <ul>
                      <li>showLabel：是否显示数据标签</li>
                      <li>showLegend：是否显示图例</li>
                    </ul>
                  </li>
                </ul>
                
                <h3>视觉效果</h3>
                <ul>
                  <li>上下限线：红色虚线（2px）</li>
                  <li>正常点：系列原色（蓝色圆点）</li>
                  <li>超限点：红色（超出上限或低于下限）</li>
                  <li>刻度线：显示在坐标轴内侧</li>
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
import Bar_echarts from '@/views/zk/echarts/Bar_echarts/Bar_echarts.vue'
import Z_echarts from '@/views/zk/echarts/Z_echarts/Z_echarts.vue'
import LimitEchart from '@/views/zk/echarts/Limit_echart.vue/Limit_echart.vue'</code></pre>
                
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
  
  &lt;!-- ⚠️ Z值质控图 - 父容器必须设置高度 --&gt;
  &lt;div style="width: 100%; height: 400px;"&gt;
    &lt;Z_echarts :chart-data="zData" /&gt;
  &lt;/div&gt;
  
  &lt;!-- 限值图 --&gt;
  &lt;LimitEchart :chart-data="limitData" /&gt;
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
})

// ⚠️ Z值图表数据（Y轴使用正整数1-7）
const zData = ref({
  xAxisData: ['0', '1', '2', '3', '4'],
  yAxisData: [
    { label: '-3SD', value: 1, color: '#ff0000' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-1SD', value: 3, color: '#666666' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '+1SD', value: 5, color: '#666666' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+3SD', value: 7, color: '#ff0000' }
  ],
  markLines: [
    { label: '+3SD', value: 7, color: '#ff0000' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+1SD', value: 5, color: '#999999' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '-1SD', value: 3, color: '#999999' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-3SD', value: 1, color: '#ff0000' }
  ],
  series: [
    {
      name: '质控物1',
      data: [2, 3.5, 5, 3, 4.2],
      color: '#333333',
      symbol: 'circle'
    }
  ]
})

// 限值图数据
const limitData = ref({
  title: '限值图示例',
  limitUp: 6.8,
  limitDown: 3.8,
  yAxisData: [
    { label: 'A+', value: 2.5 },
    { label: 'A', value: 3 },
    { label: 'B', value: 3.5 },
    // ...
  ],
  series: [
    {
      name: '检验项目势一 钙',
      color: '#5470c6',
      data: [
        { date: '2025-10-10', value: 6.2, yqName: '仪器名称9528', count: 88 },
        { date: '2025-10-08', value: 6.6, yqName: '仪器名称4564', count: 77 }
      ]
    }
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
import { ref, nextTick } from 'vue'
import LJ_Demo from './LJ_echarts/index.vue'
import Bar_Demo from './Bar_echarts/index.vue'
import Z_Demo from './Z_echarts/index.vue'
import Line_Demo from './Line_echarts/index.vue'
import Limit_Demo from './Limit_echart.vue/index.vue'

// 当前激活的Tab
const activeTab = ref('lj')

/**
 * Tab切换事件处理
 * 解决 ECharts 在隐藏 tab 中初始化导致的尺寸塌陷问题
 */
const handleTabChange = () => {
  nextTick(() => {
    // 触发 window resize 事件，让所有 ECharts 实例重新计算尺寸
    window.dispatchEvent(new Event('resize'))
  })
}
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
