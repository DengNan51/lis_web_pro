<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-26 18:13:24
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 09:27:52
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Dialog_add_xzyqfp_yq.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" width="520px" :close-on-click-modal="false" title="分配仪器" @close="handleClose">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px">
      <template #instrumentId>
        <searchSelectVal
          v-model="form.instrumentId"
          :defaults="[{ tname: form.instrumentName, id: form.instrumentId }]"
          placeholder="请选择"
          clearable
          class="w-[240px]"
          :httpFn="yqsz_getTableList"
          :sendData="{ status: 1, groupId: props.groupId }"
          label="tname"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
        />
      </template>
    </CustomForm>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <zy-button type="primary" @click="handleSave">保存</zy-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmsz_fpyq_save, yqsz_getTableList, yqsz_yqxm_saveTableItem, yqsz_yqxm_updateTableItem } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const emits = defineEmits(["success"]);
const props = defineProps({
  selectedId: {
    type: [String, Number],
    default: null
  },
  groupId: {
    type: [String, Number],
    default: null
  }
});
const visible = ref(false);
const formRef = ref(null);

const emptyForm = { id: null, itemId: null, groupId: null, instrumentId: null, channelNo: "" };
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "slot", label: "选择仪器", span: 24, prop: "instrumentId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "input", label: "仪器通道号", span: 24, prop: "channelNo", attrs: { placeholder: "请输入" } }
]);

const open = (row) => {
  Object.assign(form, emptyForm, row);
  visible.value = true;
};

const handleSave = async () => {
  await formRef.value?.validate?.();

  // 编辑/新增单独接口，data格式不同
  // 编辑：[{ ...form, itemIds: [props.selectedId], groupId: props.groupId }]
  // 新增：{ ...form, itemIds: [props.selectedId], groupId: props.groupId }

  const httpApi = form.id ? yqsz_yqxm_updateTableItem : yqsz_yqxm_saveTableItem;
  const data = form.id ? [{ ...form, itemIds: [props.selectedId], groupId: props.groupId }] : { ...form, itemIds: [props.selectedId], groupId: props.groupId };

  await httpApi(data);
  ElMessage.success("保存成功");
  visible.value = false;
  emits("success");
};

const handleClose = () => {
  Object.assign(form, emptyForm);
  visible.value = false;
  emits("success");
};
defineExpose({ open });
</script>

<style scoped></style>
