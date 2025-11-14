<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="70vw" :title="dialogTitle" :before-close="handleClose" destroy-on-close>
    <div class="h-[65vh]">
      <el-scrollbar>
        <div class="text-[#333] text-[14px] font-[600] mb-[20px]">{{ allData.ruleName }}_V{{ allData.version }}</div>
        <div class="flex">
          <div class="left-box flex-1 mr-[10px]">
            <TitleShaw title="规则信息" class="mb-[20px]" />
            <table class="border-table" border="1">
              <tr>
                <td class="w-[33%]">规则名称：{{ allData.ruleName }}</td>
                <td class="w-[33%]">严重程度：{{ allData.sevDegName }}</td>
                <td>应用类型：{{ allData.applicationTypeName }}</td>
              </tr>
              <tr>
                <td class="w-[33%]">规则分类：{{ allData.categoryName }}</td>
                <td class="w-[33%]">适用范围：{{ allData.medinsName }}</td>
                <td>规则来源：{{ allData.source }}</td>
              </tr>
              <tr>
                <td colspan="3">说明：{{ allData.remark }}</td>
              </tr>
            </table>
          </div>
          <div class="right-box flex-1 ml-[10px]">
            <TitleShaw title="数据处理" class="mb-[20px]" />
            <table class="border-table" border="1">
              <tr v-for="(item, index) in allData?.analysisTarget?.slice(0, -1)" :key="index">
                <td colspan="2">{{ item.targetName }}：{{ item.items.map((i) => i.value)?.join(",") }}</td>
              </tr>
              <tr>
                <td class="w-[50%]" v-if="allData?.analysisTarget.length >= 2">
                  {{ allData?.analysisTarget?.at(-1).targetName }}：{{
                    allData?.analysisTarget
                      ?.at(-1)
                      .items.map((i) => i.value)
                      ?.join(",")
                  }}
                </td>
                <td>分析维度：{{ allData.diagnosisTypeName }}</td>
              </tr>
            </table>
          </div>
        </div>
        <div>
          <TitleShaw title="阈值参数" class="mb-[20px]" />
          <table class="border-table" border="1">
            <tr>
              <td class="w-[33%]">是否排除自费：{{ allData.excludeSelfPay === "0" ? "否" : "是" }}</td>
              <td class="w-[33%]">违规内容：{{ allData.illegalContent }}</td>
              <td>违规金额：{{ allData.illegalAmount }}</td>
            </tr>
          </table>
        </div>
        <!-- 如果"机构用户"打开“内置规则"详情时，隐藏自定义知识模块 -->
        <div v-if="userType === '2' && allData.categoryCode === '1' ? false : true">
          <TitleShaw title="自定义知识" class="mb-[20px]" />
          <div class="flex flex-col gap-3">
            <TableCommon v-for="(i, index) in templateDict.tables" :key="index" :showTableSelection="false" :showBtn="false" :title="i.tableDescription" :columns="i.children" :item="i" :ruleId="allData.ruleId"></TableCommon>
          </div>
          <!--<TableYp ref="tableYpRef" :showBtn="false" :showTableSelection="false" :ruleId="allData.ruleId" class="mb-[9px]" />-->
          <!--<TablePd ref="tablePdRef" :showBtn="false" :showTableSelection="false" :ruleId="allData.ruleId" class="mb-[23px]" />-->
        </div>
        <TitleShaw title="日志" class="mb-[20px]" />
        <StepsDown :data="stepsData" />
      </el-scrollbar>
    </div>

    <template #footer>
      <div class="dialog-footer flex justify-center gap-[12px]">
        <el-button @click="dialogVisible = false">返 回</el-button>
        <span v-permission="['main:rule:insert']">
          <el-button type="primary" v-if="btnType === 'config'" @click="handleConfig" :disabled="isDisabledToConfig(rowData)">配 置</el-button>
        </span>
        <el-button type="primary" v-if="btnType === 'publish'" @click="handelPublish" v-permission="['main:rule:publish']">发 布</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, markRaw, computed } from "vue";
import TitleShaw from "./TitleShaw.vue";
import TablePd from "./TablePd.vue";
import TableYp from "./TableYp.vue";
import StepsDown from "./StepsDown.vue";
import TableCommon from "@/views/gzgl/gzgl-v2/components/TableCommon.vue";
import _ from "lodash";
import { gzgl_getDetails, gzgl_fbRules, gzgl_getLog } from "@/api/gzgl/gzgl.js";
import { mbgl_getDynamicKnowledgePage } from "@/api/gzgl/gzgl_v2.js";
import { mbgl_getTemplateDetail } from "@/api/gzgl/mbgl.js";
import { serviceToLocal } from "@/views/gzgl/mbgl/components/index.js";

const emits = defineEmits(["close", "success", "refresh", "handleConfig"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => ({})
  }
});
const dialogVisible = ref(false);
const dialogTitle = ref("规则详情");
const rowData = ref({});
const btnType = ref(""); // 配置 、 发布
const stepsData = ref([]);
const allData = ref({
  ruleId: "", //规则id
  //基础信息
  ruleName: "", //规则名称
  sevDegCode: "", //严重程度
  categoryCode: "", //规则分类
  medinsId: "", //适用范围
  source: "", //规则来源
  applicationTypeCode: "", //  应用类型
  remark: "", //说明
  sceneCode: [], //场景
  grayScale: "0", //灰度测试
  //数据处理
  medTypeCode: [], //医疗类别
  medinsLvCode: [], //机构等级
  insutypeCode: [], //保险类别
  diagnosisTypeCode: "2", //分析维度 单次/单日
  diagnosisDate: "1", //单日 日期选择
  diagnosisDimensionCode: ["1"], //单日 就诊维度
  //阈值参数
  excludeSelfPay: "", //排除自费
  illegalContent: "", //违规内容
  illegalAmount: "" //违规金额
});
//0超管 1平台 2机构
const userType = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data?.user_type || "";
});
const isDisabledToConfig = (row) => {
  //row.categoryCode 1内置规则 2 自定义规则
  let isDisabled = false;
  //机构用户"无法对“内置规则"点击配置按钮
  if (userType.value == "2" && row.categoryCode == "1") {
    return true;
  }
  return isDisabled;
};
//打开弹框 type add/edit/copy
const openDialog = async (type = "", row = {}) => {
  btnType.value = type;
  rowData.value = row;
  await getDetalisData(row.ruleId);
  await getDetailsLogData(row.ruleId);
  getTemplateData(row.templateId);
  dialogVisible.value = true;
};
//获取详情数据
const getDetalisData = async (val) => {
  let res = await gzgl_getDetails(val);
  allData.value = res.data;
};
//获取日志
const getDetailsLogData = async (val) => {
  let res = await gzgl_getLog(val);
  stepsData.value = res.data;
};

//配置
const handleConfig = () => {
  emits("handleConfig", "config", rowData.value);
  dialogVisible.value = false;
};
//发布
const handelPublish = async () => {
  // 发布
  await gzgl_fbRules({ ruleIds: [rowData.value.ruleId] });
  dialogVisible.value = false;
  emits("refresh");
};
// 关闭弹框
const handleClose = (done) => {
  emits("refresh");
  done();
};

const templateDict = ref({});

const getTemplateData = async (templateId) => {
  await mbgl_getTemplateDetail({
    templateId: templateId
  }).then((res) => {
    templateDict.value = {
      ...serviceToLocal(res.data)
    };
  });
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
.border-table {
  border-collapse: collapse;
  width: 100%;
  border: #d6dce7;
  color: #333333;
  font-size: 14px;
  font-weight: 400;
  margin-bottom: 23px;

  td {
    padding: 10px 12px;
  }
}
</style>
