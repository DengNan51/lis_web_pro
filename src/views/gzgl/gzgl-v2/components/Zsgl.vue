<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-08-15 10:12:15
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <div class="flex gzgl-v2">
    <div class="flex-1 overflow-hidden">
      <el-scrollbar>
        <div class="flex flex-col gap-3">
          <TableCommon v-for="(i, index) in dictsData.tables" :key="index" :title="i.tableDescription" :columns="i.children" :item="i" :ruleId="allData.ruleId"></TableCommon>
        </div>
      </el-scrollbar>
    </div>
    <div class="flex-shrink-0">
      <DialogSave ref="dialogSaveRef" @save="saveZsgl" :dictsData="dictsData" v-model:allData="allData" v-model:chooseTempData="chooseTempData" :openType="openType" />
    </div>
  </div>
</template>

<script setup>
import _ from "lodash";
import { ref, computed, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import DialogSave from "./DialogSave.vue";
import { gzgl_save } from "@/api/gzgl/gzgl";
import { useRouter } from "vue-router";
import TableCommon from "@/views/gzgl/gzgl-v2/components/TableCommon.vue";
import { mbgl_saveRuleLog } from "@/api/gzgl/gzgl_v2.js";
const router = useRouter();

const allData = defineModel("allData");
const chooseTempData = defineModel("chooseTempData");
const emits = defineEmits(["nextStep", "prevStep", "handleSave", "refresh"]);
const props = defineProps({
  openType: {
    type: String,
    default: "" //新增、复制、编辑
  },
  dictsData: {
    type: Object,
    default: () => {}
  }
});

const tableYpRef = ref(null);
const tablePdRef = ref(null);
const dialogSaveRef = ref(null);
const saveData = ref({
  type: "",
  content: "",
  ruleId: ""
});

const getFieldDetail = (data) => {
  return {
    ...data,
    items: data?.options?.map((item) => ({ itemName: item.label, itemCode: item.value, description: item.description })) || []
  };
};

const save = async () => {
  //根据状态判断，如果是新增-、复制、就直接调保存接口；如果不是就打开弹框
  if (props.openType == "config") {
    dialogSaveRef.value?.openDialog();
    return;
  } else {
    saveZsgl({
      type: "5",
      content: ""
    });
  }
};
const saveZsgl = (params) => {
  mbgl_saveRuleLog({
    ...params,
    ruleId: allData.value.ruleId,
    ...allData.value
  }).then((res) => {
    emits("handleSave", "zsgl");
    ElMessage({
      type: "success",
      message: "保存成功"
    });
  });
};
const test = () => {
  //跳转传参
  router.push({
    path: "/yqgl/csrw",
    query: {
      id: allData.value.ruleId
    }
  });
};

const getStep4Data = () => {
  tableYpRef.value?.getList();
  tablePdRef.value?.getList();
};
onMounted(() => {
  getStep4Data();
});

defineExpose({
  save,
  test,
  getStep4Data
});
</script>
<style scoped lang="scss">
.my-require:before {
  color: var(--el-color-danger);
  content: "*";
  margin-right: 4px;
}
</style>

<style lang="scss">
.gzgl-v2 {
  .el-tree {
    display: flex;
    flex-direction: column;
    //gap: 12px;
  }
  .el-tree-node__content {
    height: auto;
    background-color: unset !important;
    align-items: start;
    margin-top: 12px;
  }
  .el-icon.el-tree-node__expand-icon {
    padding: 10px 6px;
  }
}
</style>
