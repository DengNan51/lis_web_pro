<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-04
 * @Description: ECharts 通用配置弹框
-->
<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="600px" :close-on-click-modal="false">
    <el-scrollbar>
      <div class="config-container">
        <!-- LJ质控图专有配置 -->
        <template v-if="isQcConfig">
          <!-- X轴显示方式 -->
          <div class="config-item">
            <label class="config-label">X轴显示方式</label>
            <el-radio-group v-model="formData.xAxisType">
              <el-radio label="batch">批次</el-radio>
              <el-radio label="date">日期</el-radio>
            </el-radio-group>
          </div>

          <!-- 质控点显示--质控日期 -->
          <div class="config-item">
            <label class="config-label">质控点显示--质控日期</label>
            <el-checkbox v-model="formData.showDate" />
          </div>

          <!-- 质控点显示--质控状态 -->
          <div class="config-item">
            <label class="config-label">质控点显示--质控状态</label>
            <el-checkbox v-model="formData.showStatus" />
          </div>

          <!-- 质控点显示--质控结果 -->
          <div class="config-item">
            <label class="config-label">质控点显示--质控结果</label>
            <el-checkbox v-model="formData.showResult" />
          </div>

          <!-- 质控点显示--操作者 -->
          <div class="config-item">
            <label class="config-label">质控点显示--操作者</label>
            <el-checkbox v-model="formData.showOperator" />
          </div>

          <!-- 质控点显示--质控竖线 -->
          <div class="config-item">
            <label class="config-label">质控点显示--质控竖线</label>
            <el-checkbox v-model="formData.showVerticalLine" />
          </div>

          <!-- 显示质控靶值分隔线（LJ图不显示） -->
          <div v-if="props.configType != 'lj'" class="config-item">
            <label class="config-label">显示质控靶值分隔线</label>
            <el-checkbox v-model="formData.showSplitLine" />
          </div>

          <!-- 显示质控图 -->
          <div class="config-item">
            <label class="config-label">显示质控图</label>
            <el-checkbox v-model="formData.showLine" />
          </div>

          <!-- 显示质控点（叉叉标记） -->
          <div class="config-item">
            <label class="config-label">显示不使用质控点</label>
            <el-checkbox v-model="formData.showPoints" />
          </div>

          <!-- 隐藏封顶线 -->
          <!-- <div class="config-item">
            <label class="config-label">隐藏封顶线</label>
            <el-checkbox v-model="formData.hiddenTopLine" />
          </div> -->

          <!-- 质控数据精度不够是否补0 -->
          <!-- <div class="config-item">
            <label class="config-label">质控数据精度不够是否补0</label>
            <el-checkbox v-model="formData.padZero" />
          </div> -->

          <!-- 警告线颜色 -->
          <div v-if="showLimitLineColorConfig" class="config-item">
            <label class="config-label">警告线颜色</label>
            <div class="color-picker-wrapper">
              <el-color-picker v-model="formData.warningColor" />
              <span class="color-text">{{ formData.warningColor }}</span>
            </div>
          </div>

          <!-- 失控线颜色 -->
          <div v-if="showLimitLineColorConfig" class="config-item">
            <label class="config-label">失控线颜色</label>
            <div class="color-picker-wrapper">
              <el-color-picker v-model="formData.outOfControlColor" />
              <span class="color-text">{{ formData.outOfControlColor }}</span>
            </div>
          </div>

          <!-- 质控竖线颜色 -->
          <!-- <div class="config-item">
            <label class="config-label">质控竖线颜色</label>
            <div class="color-picker-wrapper">
              <el-color-picker v-model="formData.verticalLineColor" />
              <span class="color-text">{{ formData.verticalLineColor }}</span>
            </div>
          </div> -->

          <!-- 实时分割线颜色 -->
          <!-- <div class="config-item">
            <label class="config-label">实时分割线颜色</label>
            <div class="color-picker-wrapper">
              <el-color-picker v-model="formData.splitLineColor" />
              <span class="color-text">{{ formData.splitLineColor }}</span>
            </div>
          </div> -->
        </template>

        <!-- 通用折线图配置 (Line图) -->
        <template v-else>
          <!-- 显示图例 -->
          <div class="config-item">
            <label class="config-label">显示图例</label>
            <el-checkbox v-model="formData.showLegend" />
          </div>

          <!-- 显示分割线 -->
          <div class="config-item">
            <label class="config-label">显示分割线</label>
            <el-checkbox v-model="formData.showSplitLine" />
          </div>

          <!-- 平滑折线 -->
          <div class="config-item">
            <label class="config-label">平滑折线</label>
            <el-checkbox v-model="formData.smooth" />
          </div>

          <!-- 显示数据点 -->
          <div class="config-item">
            <label class="config-label">显示数据点</label>
            <el-checkbox v-model="formData.showSymbol" />
          </div>

          <!-- 显示面积 -->
          <div class="config-item">
            <label class="config-label">显示面积</label>
            <el-checkbox v-model="formData.showArea" />
          </div>

          <!-- 十字准星辅助线 -->
          <div class="config-item">
            <label class="config-label">十字准星辅助线</label>
            <el-checkbox v-model="formData.showCrossLine" />
          </div>

          <!-- 连接空数据点 -->
          <div class="config-item">
            <label class="config-label">连接空数据点</label>
            <el-checkbox v-model="formData.connectNulls" />
          </div>

          <!-- 分割线颜色 -->
          <div class="config-item">
            <label class="config-label">分割线颜色</label>
            <div class="color-picker-wrapper">
              <el-color-picker v-model="formData.splitLineColor" />
              <span class="color-text">{{ formData.splitLineColor }}</span>
            </div>
          </div>
        </template>
      </div>
    </el-scrollbar>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";

const props = defineProps({
  // 配置类型：'lj' = LJ质控图, 'line' = 通用折线图(Z图和Line图)
  configType: {
    type: String,
    default: "line",
    validator: (value) => ["lj", "z", "line", "qualitative"].includes(value)
  },
  // 弹框标题（可选，不传则根据类型自动生成）
  title: {
    type: String,
    default: ""
  }
});

const visible = ref(false);
const runtimeTitle = ref("");
const isQcConfig = computed(() => ["lj", "z", "qualitative"].includes(props.configType));
const showLimitLineColorConfig = computed(() => ["lj", "z"].includes(props.configType));

// 表单数据
const formData = reactive({
  // LJ质控图配置
  xAxisType: "date",
  showDate: false,
  showStatus: false,
  showResult: true,
  showOperator: false,
  showVerticalLine: false,
  showSplitLine: true,
  showLine: true,
  showPoints: true,
  padZero: false,
  warningColor: "#FF9933", //警告线颜色
  outOfControlColor: "#E53935", //失控线颜色
  verticalLineColor: "#cccccc", //质控竖线颜色
  // splitLineColor: "#2E7D32", //分割线颜色
  hiddenTopLine: true, //隐藏封顶线

  // 通用折线图配置
  showLegend: true,
  smooth: true,
  showSymbol: true,
  showArea: false,
  showCrossLine: true,
  connectNulls: false,
  splitLineColor: "#e0e0e0"
});

// 弹框标题
const dialogTitle = computed(() => {
  if (runtimeTitle.value) return runtimeTitle.value;
  if (props.title) return props.title;

  if (props.configType == "lj") return "LJ图配置";
  if (props.configType == "z") return "Z值图配置";
  if (props.configType == "qualitative") return "定性图配置";
  return "定性图配置";
});

// 定义 emits
const emit = defineEmits(["save"]);

/**
 * 打开弹框
 * @param {Object} config - 当前配置
 * @param {String} title - 运行时标题
 */
const open = (config = {}, title = "") => {
  runtimeTitle.value = title;

  // 合并配置到表单
  if (isQcConfig.value) {
    // Z图和定性图共用这组基础配置
    Object.assign(formData, {
      xAxisType: config.xAxisType || "date",
      showDate: config.showDate !== undefined ? config.showDate : false,
      showStatus: config.showStatus !== undefined ? config.showStatus : false,
      showResult: config.showResult !== undefined ? config.showResult : true,
      showOperator: config.showOperator !== undefined ? config.showOperator : false,
      showVerticalLine: config.showVerticalLine !== undefined ? config.showVerticalLine : false,
      showSplitLine: config.showSplitLine !== undefined ? config.showSplitLine : true,
      showLine: config.showLine !== undefined ? config.showLine : true,
      showPoints: config.showPoints !== undefined ? config.showPoints : true,
      padZero: config.padZero !== undefined ? config.padZero : false,
      verticalLineColor: config.verticalLineColor || "#CCCCCC",
      splitLineColor: config.splitLineColor || "#2E7D32",
      hiddenTopLine: config.hiddenTopLine !== undefined ? config.hiddenTopLine : false
    });
    // 只有 LJ / Z 图才需要警告线、失控线颜色
    if (showLimitLineColorConfig.value) {
      Object.assign(formData, {
        warningColor: config.warningColor || "#FF9933",
        outOfControlColor: config.outOfControlColor || "#E53935"
      });
    }
  } else {
    // 通用折线图配置
    Object.assign(formData, {
      showLegend: config.showLegend !== undefined ? config.showLegend : true,
      showSplitLine: config.showSplitLine !== undefined ? config.showSplitLine : props.configType === "line" ? true : false,
      smooth: config.smooth !== undefined ? config.smooth : true,
      showSymbol: config.showSymbol !== undefined ? config.showSymbol : true,
      showArea: config.showArea !== undefined ? config.showArea : false,
      showCrossLine: config.showCrossLine !== undefined ? config.showCrossLine : true,
      connectNulls: config.connectNulls !== undefined ? config.connectNulls : false,
      splitLineColor: config.splitLineColor || "#e0e0e0"
    });
  }

  visible.value = true;
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  visible.value = false;
  runtimeTitle.value = "";
};

/**
 * 保存配置
 */
const handleSave = () => {
  // 根据类型返回对应的配置
  const config = {};

  if (isQcConfig.value) {
    config.xAxisType = formData.xAxisType;
    config.showDate = formData.showDate;
    config.showStatus = formData.showStatus;
    config.showResult = formData.showResult;
    config.showOperator = formData.showOperator;
    config.showVerticalLine = formData.showVerticalLine;
    config.showSplitLine = formData.showSplitLine;
    config.showLine = formData.showLine;
    config.showPoints = formData.showPoints;
    config.padZero = formData.padZero;
    config.verticalLineColor = formData.verticalLineColor;
    config.splitLineColor = formData.splitLineColor;
    config.hiddenTopLine = formData.hiddenTopLine;
    // 定性图不保存警告线、失控线颜色
    if (showLimitLineColorConfig.value) {
      config.warningColor = formData.warningColor;
      config.outOfControlColor = formData.outOfControlColor;
    }
  } else {
    config.showLegend = formData.showLegend;
    config.showSplitLine = formData.showSplitLine;
    config.smooth = formData.smooth;
    config.showSymbol = formData.showSymbol;
    config.showArea = formData.showArea;
    config.showCrossLine = formData.showCrossLine;
    config.connectNulls = formData.connectNulls;
    config.splitLineColor = formData.splitLineColor;
  }

  emit("save", config);
  visible.value = false;
};

// 暴露方法给父组件
defineExpose({
  open
});
</script>

<style scoped>
.config-container {
  padding: 20px 10px;
}

.config-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.config-item:last-child {
  border-bottom: none;
}

.config-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  min-width: 150px;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-text {
  font-family: "Consolas", "Monaco", "Courier New", monospace;
  font-size: 14px;
  color: #606266;
  min-width: 80px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
