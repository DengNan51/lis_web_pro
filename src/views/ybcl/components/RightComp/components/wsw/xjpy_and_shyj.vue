<template>
  <div class="tab_style bg-white rounded border border-[#ebeef5]">
    <div class="">
      <el-tabs v-model="activeTab" class="tp-tabs">
        <el-tab-pane label="细菌评语" name="comment">
          <div class="py-3 px-[16px]">
            <div class="flex items-center gap-2">
              <div class="text-[#606266] w-[80px] shrink-0">细菌评语</div>
              <el-input v-model="commentText" placeholder="请输入" />
            </div>

            <div class="flex items-center gap-2 mt-2">
              <div class="text-[#606266] w-[80px] shrink-0">耐药表型</div>
              <el-select v-model="drugPhenotypeText" placeholder="请选择" class="flex-1" clearable filterable>
                <el-option v-for="opt in drugPhenotypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
              <el-button type="primary" class="ml-2" @click="emitSaveComment">保存</el-button>
            </div>

            <div class="mt-2 text-[#606266]">
              <span>操作者:{{ operatorText }}</span>
              <span class="ml-4">操作时间:{{ operateTimeText }}</span>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="审核意见" name="review">
          <div class="py-3 px-[16px]">
            <el-input v-model="reviewText" type="textarea" :rows="4" placeholder="请输入" />
            <div class="flex justify-end mt-2">
              <el-button type="primary" @click="emitSaveReview">保存</el-button>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
  import { computed, ref } from "vue";

  const props = defineProps({
    comment: { type: String, default: "" },
    drugPhenotype: { type: [String, Number], default: "" },
    review: { type: String, default: "" },
    drugPhenotypeOptions: {
      type: Array,
      default: () => [
        { label: "ESBL", value: "ESBL" },
        { label: "CRE", value: "CRE" }
      ]
    },
    operator: { type: String, default: "" },
    operateTime: { type: String, default: "" }
  });

  const emit = defineEmits([
    "update:comment",
    "update:drugPhenotype",
    "update:review",
    "save-comment",
    "save-review"
  ]);

  const activeTab = ref("comment");

  const commentText = computed({
    get: () => props.comment,
    set: (val) => emit("update:comment", val)
  });

  const drugPhenotypeText = computed({
    get: () => props.drugPhenotype,
    set: (val) => emit("update:drugPhenotype", val)
  });

  const reviewText = computed({
    get: () => props.review,
    set: (val) => emit("update:review", val)
  });

  const operatorText = computed(() => props.operator || "-");
  const operateTimeText = computed(() => props.operateTime || "-");

  const emitSaveComment = () => {
    emit("save-comment", { comment: props.comment, drugPhenotype: props.drugPhenotype });
  };

  const emitSaveReview = () => {
    emit("save-review", { review: props.review });
  };
</script>

<style scoped lang="scss">
 :deep(.tp-tabs .el-tabs__nav-wrap::after) {
   height: 1px;
 }
 .tab_style{
border-radius: 8px;
background: #F9FAFB; 
 }
</style>