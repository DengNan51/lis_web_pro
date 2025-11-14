<template>
  <el-dialog v-model="dialogVisible" class="mbgl" width="70vw" :title="title" :before-close="handleClose" destroy-on-close style="min-width: 1000px">
    <div class="h-[65vh] flex flex-col min-w-[500px]">
      <StepsComp :bzList="bzList" v-if="bzIndex !== 0" v-model:bzIndex="bzIndex" />
      <div class="flex-1 h-[1px] overflow-hidden">
        <keep-alive>
          <component
            class="h-full my-component"
            ref="compRef"
            :is="compList[bzIndex].comp"
            v-model:formData="formData"
            v-model:allData="allData"
            v-model:chooseTempData="chooseTempData"
            @nextStep="nextStep"
            @prevStep="prevStep"
            @handleSave="handleSave"
            :dictsData="dictsData"
            :openType="openType"
            @refresh="
              () => {
                dialogVisible = false;
                emits('refresh');
              }
            "
          >
            <template #default>
              <div class="dialog-footer flex justify-center">
                <el-button
                  @click="
                    () => {
                      dialogVisible = false;
                      emits('refresh');
                    }
                  "
                >
                  取消
                </el-button>
                <el-button @click="prevStep" v-if="bzIndex > 1">上一步</el-button>
                <el-button type="primary" @click="nextStep" v-if="bzIndex < 4">下一步</el-button>
                <el-button type="primary" @click="endSaveAdd" v-if="bzIndex === 4">保存</el-button>
              </div>
            </template>
          </component>
        </keep-alive>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, markRaw, computed } from "vue";
import ChooseTemp from "./ChooseTemp.vue";
import StepsComp from "./StepsComp.vue";
import Jcxx from "./Jcxx.vue";
import Sjcl from "./Sjcl.vue";
import Yzcs from "./Yzcs.vue";
import Zsgl from "./Zsgl.vue";
import { mbgl_getTemplateDetail } from "@/api/gzgl/mbgl.js";
import { ElMessage } from "element-plus";
import { serviceToLocal } from "@/views/gzgl/mbgl/components/index.js";
const emits = defineEmits(["close", "success", "refresh"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => ({})
  }
});
const dialogVisible = ref(false);
const rowData = ref({});

const title = computed(() => `母版名称：${formData.value.templateName || "请输入母版名称"}`);

const compList = [
  { index: 0, name: "选择模板", comp: markRaw(ChooseTemp) },
  { index: 1, name: "基础信息", comp: markRaw(Jcxx) },
  { index: 2, name: "数据处理", comp: markRaw(Sjcl) },
  { index: 3, name: "阈值参数", comp: markRaw(Yzcs) },
  { index: 4, name: "知识管理", comp: markRaw(Zsgl) }
];
const bzIndex = ref(0); //步骤索引
const bzList = ref([
  { index: 0, name: "选择模板", disabled: true, hiddenStep: true },
  { index: 1, name: "基础信息", disabled: false, stepNum: "1" },
  { index: 2, name: "数据处理", disabled: true, stepNum: "2" },
  { index: 3, name: "阈值参数", disabled: true, stepNum: "3" },
  { index: 3, name: "知识管理", disabled: true, stepNum: "4" }
]); //步骤列表

const chooseTempData = ref({
  categoryCode: "", //规则类型
  ruleId: "", //规则模板
  copyNotice: "0" //是否复制通知
}); //选择模板数据
const formData = ref({
  scene: [], // 适用场景
  analysisTarget: [], // 分析对象
  analysisDimensions: [], // 分析维度
  thresholdParam: [], // 阈值参数
  violationContent: [], // 输出设置-违规内容
  violationAmount: [], // 输出设置-违规金额
  tables: [] // 知识管理-表结构
});
const allData = ref({
  // ruleId: "", //规则id
  // //基础信息
  // ruleName: "", //规则名称
  // sevDegCode: "", //严重程度
  // category: "", //规则分类
  // categoryCode: "", //规则分类
  // medinsId: "", //适用范围
  // source: "", //规则来源
  // applicationType: "", //  应用类型
  // remark: "", //说明
  // sceneCode: [], //场景
  // grayScale: "0", //灰度测试
  //数据处理
  // medType: [], //医疗类别
  // medinsLv: [], //机构等级
  // insutype: [], //保险类别
  // diagnosisTypeCode: "2", //分析维度 单次/单日
  // diagnosisDate: "1", //单日 日期选择
  // diagnosisDimension: [], //单日 就诊维度
  // detailDimensionCode: [] // 明细维度
  //阈值参数
  // excludeSelfPay: "", //排除自费
  // illegalContent: "", //违规内容
  // illegalAmount: "" //违规金额
});
const testDisabled = ref(true);
const compRef = ref(null);
const openType = ref("add");
//0超管 1平台 2机构
const userType = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data?.user_type || "";
});
//打开弹框 type add/copy/config
const openDialog = async (type = "add", row = {}) => {
  testDisabled.value = true;
  bzIndex.value = 0;
  openType.value = type;
  rowData.value = row;

  formData.value = {
    scene: [], // 适用场景
    analysisTarget: [], // 分析对象
    analysisDimensions: [], // 分析维度
    thresholdParam: [], // 阈值参数
    violationContent: [], // 输出设置-违规内容
    violationAmount: [], // 输出设置-违规金额
    tables: [] // 知识管理-表结构
  };

  if (type === "add") {
    initData();
  } else if (type === "config") {
    rowData.value = row;
    //发起请求
    await getTemplateData(row.templateId);

    bzIndex.value = 1;
    console.log(type === "config", allData.value.statusCode === "2");
    bzList.value = [
      { index: 0, name: "选择模板", disabled: true, hiddenStep: true },
      { index: 1, name: "基础信息", disabled: false, stepNum: "1" },
      { index: 2, name: "数据处理", disabled: false, stepNum: "2" },
      { index: 3, name: "阈值参数", disabled: false, stepNum: "3" },
      //如果是配置并且是已发布状态 就禁止第四步点击，需要点暂存后才能点击
      { index: 4, name: "知识管理", disabled: type === "config" && allData.value.statusCode === "3" ? true : false, stepNum: "4" }
    ];
  } else if (type === "copy") {
    rowData.value = row;
    //发起请求
    console.log("row----", row, row.ruleId);
    await getTemplateData(row.templateId);
    // 清除 templateId， configId
    formData.value.templateId = undefined;
    formData.value?.tables.forEach((item) => {
      item.configId = undefined;
    });
    bzIndex.value = 1;
    bzList.value = [
      { index: 0, name: "选择模板", disabled: true, hiddenStep: true },
      { index: 1, name: "基础信息", disabled: false, stepNum: "1" },
      { index: 2, name: "数据处理", disabled: true, stepNum: "2" },
      { index: 3, name: "阈值参数", disabled: true, stepNum: "3" },
      { index: 3, name: "知识管理", disabled: true, stepNum: "4" }
    ];
  }
  //需求：如果是copy  进来要重新自己选一次适用范围
  allData.value.medinsId = "";
  dialogVisible.value = true;
};
//初始化数据
const initData = () => {
  (chooseTempData.value = {
    categoryCode: "", //规则类型
    ruleId: "", //规则模板
    copyNotice: "0" //是否复制通知
  }),
    (allData.value = {
      ruleId: "", //规则id

      // 基础信息
      ruleName: "", //规则名称
      sevDegCode: "", //严重程度
      category: "", //规则分类
      categoryCode: "", //规则分类
      medinsId: "", //适用范围
      source: "", //规则来源
      applicationType: "", //  应用类型
      remark: "", //说明
      sceneCode: [], //场景
      grayScale: "0", //灰度测试
      //数据处理
      medType: [], //医疗类别
      medinsLv: [], //机构等级
      insutype: [], //保险类别
      diagnosisTypeCode: "2", //分析维度 单次/单日
      diagnosisDate: "1", //单日 日期选择
      diagnosisDimension: ["1"], //单日 就诊维度
      detailDimensionCode: [], // 明细维度
      //阈值参数
      excludeSelfPay: "", //排除自费
      illegalContent: "", //违规内容
      illegalAmount: "" //违规金额
    });
  bzIndex.value = 1;
  bzList.value = [
    { index: 0, name: "选择模板", disabled: true, hiddenStep: true },
    { index: 1, name: "基础信息", disabled: false, stepNum: "1" },
    { index: 2, name: "数据处理", disabled: true, stepNum: "2" },
    { index: 3, name: "阈值参数", disabled: true, stepNum: "3" },
    { index: 3, name: "知识管理", disabled: true, stepNum: "4" }
  ];
};
// 关闭弹框
const handleClose = (done) => {
  emits("refresh");
  done();
};
const handleSave = async (type = "") => {
  try {
    if (type === "zsgl") {
      testDisabled.value = false;
    }
    console.log("成功");
  } catch (e) {
    console.log("校验失败", e);
  }
};
//下一步
const nextStep = async () => {
  const valid = await compRef.value?.save();
  if (!valid) return;

  //  判断是否是最后一步
  if (bzIndex.value === compList.length - 1) {
    ElMessage.success("已经到最后一步，不能再继续了");
    return;
  }
  bzList.value[bzIndex.value].disabled = false;
  bzIndex.value++;
  //并设置下一步的按钮为禁用
  bzList.value[bzIndex.value].disabled = false;
};
//上一步
const prevStep = () => {
  //  如果在最一步，则不能再上一步
  if (bzIndex.value === 0) {
    ElMessage.success("已经到第一步，不能再继续了");
    return;
  }
  bzIndex.value--;
};
//最后一步保存
const endSaveAdd = () => {
  compRef.value?.save();
};

const getTemplateData = async (templateId) => {
  const res = await mbgl_getTemplateDetail({
    templateId: templateId
  });

  formData.value = {
    ...serviceToLocal(res.data)
  };
};
defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
.el-dialog {
  display: flex;
  flex-direction: column;

  .el-dialog__body {
    flex: 1;
  }
}
.my-component {
  border-top: 1px solid #dcdfe6;
}
</style>

<style lang="scss">
.mbgl {
  &.el-dialog {
    padding: 0 !important;

    .el-dialog__header {
      padding: 13px 20px;
    }
  }
}
</style>
