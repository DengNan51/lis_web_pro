<template>
  <div class="flex-1 flex flex-col h-full">
    <!-- <div class="px-[16px] py-[8px] bg-[#f7f8fa] flex-shrink-0">
      <el-button type="primary" @click="handleBack">返回</el-button>
    </div> -->
    <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
      <div class="flex-shrink-0">
        <el-tabs v-model="activeName">
          <el-tab-pane label="违规详情" name="1" />
          <el-tab-pane label="诊断信息" name="2" />
          <el-tab-pane label="全量明细" name="3" />
        </el-tabs>
      </div>
      <div class="flex-1 overflow-hidden mb-[10px]">
        <component :is="comps[props.source][activeName]" :detail-data="detailData" :source="source" @refresh-data="handleRefreshData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
// 测试任务
import ViolationDetailCsrw from "./csrwcomp/ViolationDetailCsrw.vue";
import DiagnosisInfoCsrw from "./csrwcomp/DiagnosisInfoCsrw.vue";
import FullDetailCsrw from "./csrwcomp/FullDetailCsrw.vue";

// 实时任务
import ViolationDetailSsrw from "./ssrwcomp/ViolationDetailSsrw.vue";
import DiagnosisInfoSsrw from "./ssrwcomp/DiagnosisInfoSsrw.vue";
import FullDetailssrw from "./ssrwcomp/FullDetailssrw.vue";

const props = defineProps({
  detailData: {
    type: Object,
    required: true,
    default: () => ({
      patientInfo: {},
      visitInfo: {},
      feeInfo: {},
      doubtData: [],
      processData: [],
      logData: []
    })
  },
  source: {
    type: String,
    default: "ssrw",//ssrw实时任务 csrw测试任务
  }
});
// 测试任务
const csrwComp = {
  1: ViolationDetailCsrw, //违规详情
  2: DiagnosisInfoCsrw, //诊断信息
  3: FullDetailCsrw //全量明细
};
// 实时任务
const ssrwComp = {
  1: ViolationDetailSsrw, //违规详情
  2: DiagnosisInfoSsrw, //诊断信息
  3: FullDetailssrw //全量明细
};

const comps = {
  ssrw: ssrwComp, //实时任务
  csrw: csrwComp //测试任务
};

console.log("------------", props.detailData);

const emit = defineEmits(["back", "refresh-data"]);

const activeName = ref("1");

// 返回按钮事件
const handleBack = () => {
  emit("back");
};

// 处理刷新数据事件
const handleRefreshData = () => {
  emit("refresh-data");
};
</script>

<style lang="scss" scoped></style>
