<script setup>
import { ref, watch } from "vue";
import { getLogBySampleId } from "@/api/server/bgsz/bgsz.js";

const props = defineProps({
  id: {
    type: String,
    default: ""
  },
  reportId: {
    type: String,
    default: ""
  }
});

const steps = ref([]);

const loading = ref(false);

const getList = () => {
  loading.value = true;
  getLogBySampleId({ labApplyId: props.id, reportId: props.reportId }) // 测试传入137
    .then((res) => {
      steps.value = res.data?.map((item) => {
        return {
          ...item,
          stepStyle: { color: item.isRed ? "rgba(0, 0, 0, 0.40)" : "#2BA471" }
        };
      });
    })
    .finally(() => {
      loading.value = false;
    });
};

watch(
  () => [props.id, props.reportId],
  ([newVal]) => {
    if (newVal) {
      steps.value = [];
      getList();
    }
  }
);

defineExpose({
  getList
});
</script>

<template>
  <el-scrollbar class="h-auto bg m-[12px] mb-[0px]">
    <template v-if="steps?.length > 0">
      <div class="flex px-[12px] pt-[20px] pb-[12px] min-h-[136px]">
        <div v-for="(i, index) in steps" :key="`${i.action}-${i.createTime}-${index}`" class="flex flex-col items-center step">
          <div class="text-3 text-[#2BA471]" :style="i.stepStyle">{{ i.action }}</div>
          <div class="flex items-center mt-[12px]">
            <div class="w-[86px] h-[2px] bg-[#0052D9] left-w"></div>
            <div class="w-[8px] h-[8px] left-0 right-0 m-auto bg-[#0052D9] rounded-[4px]"></div>
            <div class="w-[86px] h-[2px] bg-[#0052D9] right-w"></div>
          </div>
          <div class="mt-[12px] text-1">{{ i.createByName }}</div>
          <div class="mt-[4px] text-2">{{ i.createTime }}</div>
        </div>
      </div>
    </template>
    <template v-else>
      <div v-loading="loading" class="flex px-[12px] pt-[20px] pb-[12px] min-h-[136px] items-center justify-center">
        <div class="text-[#909399] text-[14px]">暂无操作记录</div>
      </div>
    </template>
  </el-scrollbar>
</template>

<style scoped lang="scss">
.bg {
  border-radius: 12px;
  border: 1px solid #fff;
  background: linear-gradient(180deg, #dceaff 0.37%, #f4f8ff 18.22%);
  box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.08);
}
.step:first-child {
  .left-w {
    visibility: hidden;
  }
}
.step:last-child {
  .right-w {
    visibility: hidden;
  }
}
.text-1 {
  color: var(--text-icon-font-gy-190-primary, rgba(0, 0, 0, 0.9));
  text-align: center;
  font-family: "PingFang SC";
  font-size: 16px;
  font-style: normal;
  font-weight: 400;
  line-height: 24px; /* 150% */
}
.text-2 {
  color: var(--text-icon-font-gy-260-secondary, rgba(0, 0, 0, 0.6));
  text-align: center;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px; /* 157.143% */
}
.text-3 {
  color: var(--Success-Success5-Normal, #2ba471);
  text-align: center;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  line-height: 22px; /* 157.143% */
}
</style>
