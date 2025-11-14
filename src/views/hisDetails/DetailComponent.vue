<template>
  <div class="flex-1 flex flex-col h-full">
    <!-- <div class="px-[16px] py-[8px] bg-[#f7f8fa] flex-shrink-0">
      <el-button type="primary" @click="handleBack">返回</el-button>
    </div> -->
    <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
      <div class="flex-shrink-0">
        <el-tabs v-model="activeName">
          <el-tab-pane label="违规详情" name="ViolationDetail" />
          <el-tab-pane label="诊断信息" name="DiagnosisInfo" />
          <el-tab-pane label="全量明细" name="FullDetail" />
        </el-tabs>
      </div>
      <div class="flex-1 overflow-hidden mb-[10px]">
        <component :is="comp[activeName]" :detail-data="detailData" @refresh-data="handleRefreshData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import ViolationDetail from "./ViolationDetail.vue";
import DiagnosisInfo from "./DiagnosisInfo.vue";
import FullDetail from "./FullDetail.vue";
import { useRoute, useRouter } from "vue-router";
const route = useRoute();

import {
 getAuditDetailByMdtrtIdAndTaskId
} from '@/api/hisDetails/index.js'; 
const props = defineProps({
  // detailData: {
  //   type: Object,
  //   required: true,
  //   default: () => ({
  //     patientInfo: {},
  //     visitInfo: {},
  //     feeInfo: {},
  //     doubtData: [],
  //     processData: [],
  //     logData: []
  //   })
  // }
});

const emit = defineEmits(["back", "refresh-data"]);

const activeName = ref("ViolationDetail");
const comp = {
  ViolationDetail, //违规详情
  DiagnosisInfo, //诊断信息
  FullDetail //全量明细
};

// 返回按钮事件
const handleBack = () => {
  emit("back");
};

// 处理刷新数据事件
const handleRefreshData = () => {
  emit("refresh-data");
};

const detailData = ref({})
const getDetailsData = () => {
  getAuditDetailByMdtrtIdAndTaskId({
    currentPage:1,
    pageSize:999,
    // mdtrt_id和task_id之后从路由中获取
    mdtrt_id:route.query.mdtrt_id,//就诊id
    task_id:route.query.task_id,//任务id
  }).then((res) => {
    if (res.code == 0) {
      detailData.value = res.data || {}
    }
  })
}

onMounted(() => {
console.log(route.query,'queryqueryquery');
getDetailsData()
})
</script>

<style lang="scss" scoped></style>
