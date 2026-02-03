<template>
  <el-dialog v-model="visible" title="智能审核设置" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- 复选框选项 - 两列布局 -->
      <div class="grid grid-cols-2 gap-x-8 gap-y-4 mb-[24px]">
        <!-- 左列 -->
        <div class="flex flex-col gap-[12px]">
          <el-checkbox v-model="formData.applicationInfo" :true-value="1" :false-value="0">对应的申请单信息（样本类型，样本号，就诊类型）</el-checkbox>
          <el-checkbox v-model="formData.patientInfo" :true-value="1" :false-value="0">对应的人员信息（姓名；性别，年龄）</el-checkbox>
          <el-checkbox v-model="formData.itemInfo" :true-value="1" :false-value="0">有项目信息</el-checkbox>
          <el-checkbox v-model="formData.resultInfo" :true-value="1" :false-value="0">有结果信息</el-checkbox>
          <el-checkbox v-model="formData.resultNotNegative" :true-value="1" :false-value="0">结果值非负</el-checkbox>
          <el-checkbox v-model="formData.resultPositive" :true-value="1" :false-value="0">结果阳性（包含阳性；弱阳性；阳+）</el-checkbox>
          <div class="flex items-center gap-[12px]">
            <el-checkbox v-model="formData.resultAbnormalHighLow" :true-value="1" :false-value="0">结果异常高低</el-checkbox>
            <el-select v-model="formData.abnormalHighLowLevel" placeholder="选择警示级别" class="w-[180px]" :disabled="formData.resultAbnormalHighLow === 0">
              <el-option label="H/L" value="HL" />
              <el-option label="HH/LL" value="HHLL" />
              <el-option label="HHH/LLL" value="HHHLLL" />
            </el-select>
          </div>
        </div>

        <!-- 右列 -->
        <div class="flex flex-col gap-[12px]">
          <el-checkbox v-model="formData.timeNodeCorrect" :true-value="1" :false-value="0">时间节点是否正确</el-checkbox>
          <el-checkbox v-model="formData.sampleTime" :true-value="1" :false-value="0">采样时间</el-checkbox>
          <el-checkbox v-model="formData.receiveTime" :true-value="1" :false-value="0">签收时间</el-checkbox>
          <el-checkbox v-model="formData.uploadTime" :true-value="1" :false-value="0">上机时间</el-checkbox>
          <el-checkbox v-model="formData.expertRuleJudge" :true-value="1" :false-value="0">专家规则判断</el-checkbox>
          <el-checkbox v-model="formData.instrumentQcJudge" :true-value="1" :false-value="0">仪器质控判断</el-checkbox>
          <div class="flex items-center gap-[12px]">
            <el-checkbox v-model="formData.resultDeviationHighLow" :true-value="1" :false-value="0">结果偏低偏高</el-checkbox>
            <el-select v-model="formData.deviationHighLowLevel" placeholder="选择警示级别" class="w-[180px]" :disabled="formData.resultDeviationHighLow === 0">
              <el-option label="偏低/偏高" value="deviation" />
              <el-option label="严重偏低/偏高" value="serious_deviation" />
            </el-select>
          </div>
        </div>
      </div>

      <!-- 智能审核开关 -->
      <div class="flex items-center gap-[12px] border-t">
        <span class="text-gray-700">智能审核开启</span>
        <el-switch v-model="formData.intelligentReviewEnabled" :active-value="1" :inactive-value="0" size="large" />
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">保存为小组设置</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);

// 表单数据
const formData = reactive({
  // 左列
  applicationInfo: 0, // 对应的申请单信息
  patientInfo: 0, // 对应的人员信息
  itemInfo: 0, // 有项目信息
  resultInfo: 0, // 有结果信息
  resultNotNegative: 0, // 结果值非负
  resultPositive: 0, // 结果阳性
  resultAbnormalHighLow: 0, // 结果异常高低
  abnormalHighLowLevel: "", // 异常高低级别

  // 右列
  timeNodeCorrect: 0, // 时间节点是否正确
  sampleTime: 0, // 采样时间
  receiveTime: 0, // 签收时间
  uploadTime: 0, // 上机时间
  expertRuleJudge: 0, // 专家规则判断
  instrumentQcJudge: 0, // 仪器质控判断
  resultDeviationHighLow: 0, // 结果偏低偏高
  deviationHighLowLevel: "", // 偏低偏高级别

  // 开关
  intelligentReviewEnabled: 0 // 智能审核开启
});

/**
 * 打开弹窗
 */
const open = async () => {
  visible.value = true;
  await loadSettings();
};

/**
 * 加载智能审核设置
 */
const loadSettings = async () => {
  try {
    // TODO: 调用接口获取智能审核设置
    // const res = await getIntelligentReviewSettings();

    // 模拟数据
    Object.assign(formData, {
      applicationInfo: 1,
      patientInfo: 1,
      itemInfo: 1,
      resultInfo: 1,
      resultNotNegative: 0,
      resultPositive: 1,
      resultAbnormalHighLow: 1,
      abnormalHighLowLevel: "HHLL",
      timeNodeCorrect: 1,
      sampleTime: 1,
      receiveTime: 1,
      uploadTime: 0,
      expertRuleJudge: 1,
      instrumentQcJudge: 0,
      resultDeviationHighLow: 1,
      deviationHighLowLevel: "deviation",
      intelligentReviewEnabled: 1
    });
  } catch (error) {
    console.error("加载智能审核设置失败:", error);
    ElMessage.error(error?.message || "加载失败");
  }
};

/**
 * 确认保存
 */
const handleConfirm = async () => {
  loading.value = true;
  try {
    // TODO: 调用保存智能审核设置接口
    const params = {
      ...formData,
      // 如果对应的复选框未选中，清空级别选择
      abnormalHighLowLevel: formData.resultAbnormalHighLow === 1 ? formData.abnormalHighLowLevel : "",
      deviationHighLowLevel: formData.resultDeviationHighLow === 1 ? formData.deviationHighLowLevel : ""
    };

    console.log("保存智能审核设置参数:", params);

    // 模拟接口调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success("保存成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  // 重置表单
  Object.assign(formData, {
    applicationInfo: 0,
    patientInfo: 0,
    itemInfo: 0,
    resultInfo: 0,
    resultNotNegative: 0,
    resultPositive: 0,
    resultAbnormalHighLow: 0,
    abnormalHighLowLevel: "",
    timeNodeCorrect: 0,
    sampleTime: 0,
    receiveTime: 0,
    uploadTime: 0,
    expertRuleJudge: 0,
    instrumentQcJudge: 0,
    resultDeviationHighLow: 0,
    deviationHighLowLevel: "",
    intelligentReviewEnabled: 0
  });
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 400px;
  padding: 20px 0;
}
</style>
