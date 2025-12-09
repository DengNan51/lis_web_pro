<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-01 18:00:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-04 17:17:27
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Dialog_config_TAT.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" width="1000px" :close-on-click-modal="false" title="超时类型配置">
    <div class="flex gap-4">
      <div class="flex-1 min-w-0">
        <ShowTable ref="tblRef" :columns="columns" :get-list-api="getListApi" :is-show-selection="false" :pagination-is-show="false" row-key="value" />
      </div>
      <div class="w-[360px] bg-white p-4 rounded">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig"></CustomForm>
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <zy-button type="primary" @click="save">保存</zy-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmsz_tatcsjg_config_getTableList, xmsz_tatcsjg_config_save } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useFixedDicts } from "@/hooks/useDicts";

const { fixedDicts } = useFixedDicts([
  "ItemProcessNodeEnum" //超时类型
]);
const props = defineProps({ selectedId: { type: [String, Number], default: null } });
const emits = defineEmits(["save"]);

const visible = ref(false);
const tblRef = ref(null);
const columns = [
  { prop: "tname", label: "类型名称", minWidth: 140 },
  { prop: "startTypeName", label: "开始节点", minWidth: 120 },
  { prop: "endTypeName", label: "结束节点", minWidth: 120 },
  { prop: "status", label: "是否启用", width: 100, formatter: (row) => (row.status == 1 ? "启用" : "停用") }
];
const form = ref({
  id: "",
  itemId: props.selectedId,
  tname: null,
  startType: null,
  endType: null,
  staus: 0
});
const formConfig = computed(() => [
  { type: "input", label: "类型名称", span: 24, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "select", label: "开始节点", span: 24, prop: "startType", options: fixedDicts.value.ItemProcessNodeEnum, attrs: { valueKey: "value", labelKey: "name" } },
  { type: "select", label: "结束节点", span: 24, prop: "endType", options: fixedDicts.value.ItemProcessNodeEnum, attrs: { valueKey: "value", labelKey: "name" } },
  { type: "switch", label: "是否启用", span: 24, prop: "staus", attrs: { activeValue: 1, inactiveValue: 0 } }
]);
const open = async () => {
  visible.value = true;
  form.value = {
    id: null,
    itemId: props.selectedId,
    tname: null,
    startType: null,
    endType: "",
    staus: 0
  };
  // 等待 DOM 更新后再调用 getList
  await nextTick();
  tblRef.value?.getList({ itemId: props.selectedId }, true);
};
const getListApi = async (data) => {
  const res = await xmsz_tatcsjg_config_getTableList({ itemId: props.selectedId });
  return res;
};
const save = async () => {
  try {
    await xmsz_tatcsjg_config_save({ ...form.value, itemId: props.selectedId });
    ElMessage.success("保存成功");
    tblRef.value?.getList({ itemId: props.selectedId }, true);
    visible.value = false;
    emits("save");
  } catch (e) {
    console.error("保存失败", e);
  }
};
defineExpose({ open });
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
