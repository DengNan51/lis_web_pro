<template>
  <el-dialog v-model="visible" title="智能审核设置" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- 复选框选项 - 微生物（groupType=2）简化版 -->
      <div v-if="props.groupType === '2'" class="flex flex-col gap-[12px] mb-[24px]">
        <el-checkbox v-model="rules.APPLY_REPORT_BASIC_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">对应的申请单信息（样本类型，样本号，就诊类型）</el-checkbox>
        <el-checkbox v-model="rules.PATIENT_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">对应的人员信息（姓名；性别，年龄）</el-checkbox>
        <el-checkbox v-model="rules.ITEM_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">有项目信息</el-checkbox>
        <el-checkbox v-model="rules.SAMPLE_TIME_NOT_NULL.isCheck" :true-value="1" :false-value="0">采样时间</el-checkbox>
        <el-checkbox v-model="rules.SIGN_TIME_NOT_NULL.isCheck" :true-value="1" :false-value="0">签收时间</el-checkbox>
      </div>

      <!-- 复选框选项 - 常规/临检（groupType=1）完整版 - 两列布局 -->
      <div v-else class="grid grid-cols-2 gap-x-8 gap-y-4 mb-[24px]">
        <!-- 左列 -->
        <div class="flex flex-col gap-[12px]">
          <el-checkbox v-model="rules.APPLY_REPORT_BASIC_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">对应的申请单信息（样本类型，样本号，就诊类型）</el-checkbox>
          <el-checkbox v-model="rules.PATIENT_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">对应的人员信息（姓名；性别，年龄）</el-checkbox>
          <el-checkbox v-model="rules.ITEM_INFO_NOT_NULL.isCheck" :true-value="1" :false-value="0">有项目信息</el-checkbox>
          <el-checkbox v-model="rules.ORIGINAL_VALUE_NOT_NULL.isCheck" :true-value="1" :false-value="0">有结果信息</el-checkbox>
          <el-checkbox v-model="rules.RESULT_VALUE_NON_NEGATIVE.isCheck" :true-value="1" :false-value="0">结果值非负</el-checkbox>
          <el-checkbox v-model="rules.RESULT_NO_POSITIVE_KEYWORDS.isCheck" :true-value="1" :false-value="0">结果阳性（包含阳性；弱阳性；阳+）</el-checkbox>
          <div class="flex items-center gap-[12px]">
            <el-checkbox v-model="rules.RESULT_NOT_ABNORMAL.isCheck" :true-value="1" :false-value="0">结果异常高低</el-checkbox>
            <el-select v-model="rules.RESULT_NOT_ABNORMAL.checkValue" placeholder="请选择" class="w-[260px]" multiple :disabled="rules.RESULT_NOT_ABNORMAL.isCheck === 0">
              <el-option label="异常" value="1" />
              <el-option label="警告" value="2" />
              <el-option label="危急" value="3" />
            </el-select>
          </div>
        </div>

        <!-- 右列 -->
        <div class="flex flex-col gap-[12px]">
          <el-checkbox v-model="rules.SAMPLE_TIME_NOT_NULL.isCheck" :true-value="1" :false-value="0">采样时间</el-checkbox>
          <el-checkbox v-model="rules.SIGN_TIME_NOT_NULL.isCheck" :true-value="1" :false-value="0">签收时间</el-checkbox>
          <el-checkbox v-model="rules.EXPERT_RULE_CHECK.isCheck" :true-value="1" :false-value="0">专家规则判断</el-checkbox>
          <el-checkbox v-model="rules.INSTRUMENT_QC_CHECK.isCheck" :true-value="1" :false-value="0">仪器质控判断</el-checkbox>
        </div>
      </div>

      <!-- 智能审核开关 -->
      <div class="flex items-center gap-[12px] border-t pt-4">
        <span class="text-gray-700">智能审核开启</span>
        <el-switch v-model="intelligentReviewEnabled" :active-value="1" :inactive-value="0" size="large" />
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
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import { ybjy_left_getZnshszRules, ybjy_left_batchSave_znshsz } from "@/api/server/ybjy/ybjy_left_yb.js";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String],
    default: "" // 1 常规、临检   2 微生物
  }
});
const visible = ref(false);
const loading = ref(false);

// 智能审核开关
const intelligentReviewEnabled = ref(0);

/**
 * 常规/临检规则数据结构（基于后端常量）
 * 对应后端 IntelligentReviewRuleConstant 类
 */
const rulesGeneral = reactive({
  // 申请单基本信息 - 样本类型、样本号、就诊类型不能为空
  APPLY_REPORT_BASIC_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "APPLY_REPORT_BASIC_INFO_NOT_NULL",
    isCheck: 0, // 前端勾选状态
    isEnabled: 0, // 后端返回的启用状态
    checkValue: ""
  },
  // 患者信息 - 患者姓名、性别、年龄不能为空
  PATIENT_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "PATIENT_INFO_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 检验项目信息 - 检验项目ID、编码、名称不能为空
  ITEM_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "ITEM_INFO_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 结果信息 - 原始值不能为空
  ORIGINAL_VALUE_NOT_NULL: {
    id: null,
    ruleConstant: "ORIGINAL_VALUE_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 结果信息 - 结果值非负（如果是数字）
  RESULT_VALUE_NON_NEGATIVE: {
    id: null,
    ruleConstant: "RESULT_VALUE_NON_NEGATIVE",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 结果信息 - 结果不包含阳性关键词
  RESULT_NO_POSITIVE_KEYWORDS: {
    id: null,
    ruleConstant: "RESULT_NO_POSITIVE_KEYWORDS",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 结果异常 - 结果不能异常高或异常低（checkValue: 1-异常, 2-警告, 3-危急，多选）
  RESULT_NOT_ABNORMAL: {
    id: null,
    ruleConstant: "RESULT_NOT_ABNORMAL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: [] // 多选，数组格式
  },
  // 申请单基本信息 - 采样时间不能为空
  SAMPLE_TIME_NOT_NULL: {
    id: null,
    ruleConstant: "SAMPLE_TIME_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 申请单基本信息 - 签收时间不能为空
  SIGN_TIME_NOT_NULL: {
    id: null,
    ruleConstant: "SIGN_TIME_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 专家规则 - 通过专家规则判断
  EXPERT_RULE_CHECK: {
    id: null,
    ruleConstant: "EXPERT_RULE_CHECK",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 仪器质控 - 仪器质控判断通过
  INSTRUMENT_QC_CHECK: {
    id: null,
    ruleConstant: "INSTRUMENT_QC_CHECK",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  }
});

/**
 * 微生物规则数据结构（只包含微生物需要的5个规则）
 */
const rulesMicrobe = reactive({
  // 申请单基本信息 - 样本类型、样本号、就诊类型不能为空
  APPLY_REPORT_BASIC_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "APPLY_REPORT_BASIC_INFO_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 患者信息 - 患者姓名、性别、年龄不能为空
  PATIENT_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "PATIENT_INFO_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 检验项目信息 - 检验项目ID、编码、名称不能为空
  ITEM_INFO_NOT_NULL: {
    id: null,
    ruleConstant: "ITEM_INFO_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 申请单基本信息 - 采样时间不能为空
  SAMPLE_TIME_NOT_NULL: {
    id: null,
    ruleConstant: "SAMPLE_TIME_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  },
  // 申请单基本信息 - 签收时间不能为空
  SIGN_TIME_NOT_NULL: {
    id: null,
    ruleConstant: "SIGN_TIME_NOT_NULL",
    isCheck: 0,
    isEnabled: 0,
    checkValue: ""
  }
});

/**
 * 当前使用的 rules（根据 groupType 动态赋值）
 */
const rules = ref({});

/**
 * 打开弹窗
 */
const open = async () => {
  if (!props.groupId) {
    ElMessage.error("检验组ID不能为空");
    return;
  }
  
  // 根据 groupType 选择对应的 rules
  rules.value = props.groupType === "2" ? rulesMicrobe : rulesGeneral;
  
  visible.value = true;
  await loadSettings();
};

/**
 * 加载智能审核设置
 */
const loadSettings = async () => {
  try {
    const res = await ybjy_left_getZnshszRules({ testGroupId: props.groupId });

    if (res?.code === 0 || res?.code === 200) {
      const ruleList = res.data || []; // 返回的list可能为空数组，也可能有数据

      // 根据 groupType 直接选择要操作的 rules 对象
      const currentRules = props.groupType === "2" ? rulesMicrobe : rulesGeneral;

      // 重置所有规则为禁用状态
      Object.keys(currentRules).forEach((key) => {
        currentRules[key].isCheck = 0;
        currentRules[key].isEnabled = null;
        // RESULT_NOT_ABNORMAL 是数组，其他是字符串
        currentRules[key].checkValue = key === "RESULT_NOT_ABNORMAL" ? [] : "";
        currentRules[key].id = null;
      });

      // 填充后端返回的规则数据（list中存在的ruleConstant就打勾）
      ruleList.forEach((rule) => {
        if (rule?.ruleConstant && currentRules[rule.ruleConstant]) {
          currentRules[rule.ruleConstant].id = rule.id;
          currentRules[rule.ruleConstant].isCheck = 1; // 返回的就是已配置的规则，前端打勾
          currentRules[rule.ruleConstant].isEnabled = rule.isEnabled; // 保留后端的启用状态

          // 特殊处理 RESULT_NOT_ABNORMAL 的 checkValue（后端返回逗号分隔字符串，前端需要数组）
          if (rule.ruleConstant === "RESULT_NOT_ABNORMAL" && rule.checkValue) {
            currentRules[rule.ruleConstant].checkValue = rule.checkValue.split(",");
          } else {
            currentRules[rule.ruleConstant].checkValue = rule.checkValue || "";
          }
        }
      });

      // 智能审核开关：取list第一个的isEnabled判断（如果list为空则默认禁用）
      if (ruleList.length > 0 && ruleList[0].isEnabled !== undefined) {
        intelligentReviewEnabled.value = ruleList[0].isEnabled;
      } else {
        intelligentReviewEnabled.value = 0;
      }
    } else {
      ElMessage.error(res?.message || "加载失败");
    }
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
    // 根据 groupType 直接选择要操作的 rules 对象
    const currentRules = props.groupType === "2" ? rulesMicrobe : rulesGeneral;

    // 只保存已勾选的规则到数组（带上ruleConstant）
    const ruleList = Object.keys(currentRules)
      .filter((key) => currentRules[key].isCheck === 1) // 只保存勾选的规则
      .map((key) => {
        const rule = currentRules[key];

        // 特殊处理 RESULT_NOT_ABNORMAL 的 checkValue（前端数组需要转为后端逗号分隔字符串）
        let checkValue = rule.checkValue;
        if (rule.ruleConstant === "RESULT_NOT_ABNORMAL" && rule.checkValue) {
          checkValue = Array.isArray(rule.checkValue) ? rule.checkValue.join(",") : rule.checkValue;
        } else {
          checkValue = rule.checkValue || "";
        }

        return {
          id: rule.id,
          testGroupId: props.groupId,
          ruleConstant: rule.ruleConstant, // 带上ruleConstant规则常量名称
          isEnabled: intelligentReviewEnabled.value, // 使用智能审核开关的值作为isEnabled
          checkValue: checkValue
        };
      });

    const params = {
      testGroupId: props.groupId,
      rules: ruleList // 只包含已启用的规则
    };

    const res = await ybjy_left_batchSave_znshsz(params);

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      visible.value = false;
      // emits("refresh");
    } else {
      // ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    // ElMessage.error(error?.message || "保存失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  // 根据 groupType 直接选择要操作的 rules 对象
  const currentRules = props.groupType === "2" ? rulesMicrobe : rulesGeneral;

  // 重置所有规则
  Object.keys(currentRules).forEach((key) => {
    currentRules[key].isCheck = 0;
    currentRules[key].isEnabled = 0;
    // RESULT_NOT_ABNORMAL 是数组，其他是字符串
    currentRules[key].checkValue = key === "RESULT_NOT_ABNORMAL" ? [] : "";
    currentRules[key].id = null;
  });
  intelligentReviewEnabled.value = 0;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 400px;
  padding: 20px 0;
}
</style>
