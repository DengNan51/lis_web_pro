<template>
  <el-dialog :model-value="visible" title="计算公式" width="" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex flex-col gap-3 min-w-0 overflow-hidden">
      <div class="text-[#666] mb-2">请在计算符号前后填写项目编码</div>
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <template #calcExpr>
          <div class="p-[10px] w-full" style="border: 1px solid #cccccc">
            <template v-if="form.calcExpr == 100420">
              (EXP(2.38*ln([
              <el-input class="w-[100px]" v-model="inputArr[0]"></el-input>
              ])+0.0626*ln([
              <el-input class="w-[100px]" v-model="inputArr[1]"></el-input>
              ])-12)*100)/(1+EXP(2.38*ln([
              <el-input class="w-[100px]" v-model="inputArr[2]"></el-input>
              ])+0.0626*ln([
              <el-input class="w-[100px]" v-model="inputArr[3]"></el-input>
              ])-12))
            </template>
            <template v-else-if="form.calcExpr == 100430">
              (EXP(1.04*ln([
              <el-input class="w-[100px]" v-model="inputArr[0]"></el-input>
              ])+0.732*ln([
              <el-input class="w-[100px]" v-model="inputArr[1]"></el-input>
              ])-8.09)*100)/(1+EXP(1.04*ln([
              <el-input class="w-[100px]" v-model="inputArr[2]"></el-input>
              ])+0.732*ln([
              <el-input class="w-[100px]" v-model="inputArr[3]"></el-input>
              ])-8.09))
            </template>
            <template v-else>
              <div class="flex gap-[12px]">
                <search-select-val v-model="inputArr[0]" class="!w-[200px]" :httpFn="xmsz_getTableList" listName="records" pageKey="pageNum" pageSizeKey="pageSize" label="tname" value="code"></search-select-val>
                <el-select v-model="inputArr[1]" class="w-[80px]"></el-select>
                <search-select-val v-model="inputArr[2]" class="!w-[200px]" :httpFn="xmsz_getTableList" listName="records" pageKey="pageNum" pageSizeKey="pageSize" label="tname" value="code"></search-select-val>
              </div>
            </template>
          </div>
        </template>
      </CustomForm>
      <div class="mt-3">
        <div class="text-[#666] mb-2">快捷公式</div>
        <div class="flex gap-2 flex-wrap">
          <el-button v-for="q in quickList" :key="q.value" @click="applyQuick(q.value)" :class="{ active: q.value == form.calcExpr }">{{ q.name }}</el-button>
        </div>
      </div>
      <div class="mt-auto pt-3 text-right">
        <zy-button type="primary" @click="handleConfirm">保存</zy-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import SearchSelectVal from "@/components/searchSelectVal/index.vue";

const emits = defineEmits(["save"]);

const visible = ref(false);
const formRef = ref();

const inputArr = ref([]);

const form = reactive({ calcExpr: "" });
const formConfig = computed(() => [{ type: "slot", label: "公式", prop: "calcExpr", span: 24 }]);

const quickList = ref([
  {
    name: "绝经前ROMA",
    value: "100420"
  },
  {
    name: "绝经后ROMA",
    value: "100430"
  }
]);

const applyQuick = (expr) => {
  form.calcExpr = expr == form.calcExpr ? "" : expr;
};

const handleConfirm = () => {
  emits("save", form.calcExpr);
  ElMessage.success("已填入计算公式");
  visible.value = false;
};

const open = (initialExpr = "") => {
  form.calcExpr = initialExpr || "";
  visible.value = true;
};
const onClose = () => {
  visible.value = false;
};

onMounted(() => {});
defineExpose({ open });
</script>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  overflow: hidden;
}
.el-button {
  &.active {
    background-color: var(--el-button-active-bg-color);
    border-color: var(--el-button-active-border-color);
    color: var(--el-button-active-text-color);
    outline: none;
  }
}
</style>
