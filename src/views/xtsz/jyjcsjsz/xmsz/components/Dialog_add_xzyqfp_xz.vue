<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-09 14:24:45
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-28 16:44:40
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Dialog_add_xzyqfp_xz.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" width="520px" :close-on-click-modal="false" title="分配小组">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px">
      <!-- 选择小组 -->
      <template #groupId>
        <searchSelectVal
          v-model="form.groupId"
          placeholder="请选择"
          clearable
          class="w-[240px]"
          :httpFn="jyzsz_getTableList"
          :defaults="[{ tname: form.groupName, id: form.groupId }]"
          :sendData="{ status: 1 }"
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
import { xmsz_fpxz_save, jyzsz_getTableList, jyzgl_update, jyzgl_allot } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const emits = defineEmits(["success"]);
const props = defineProps({
  selectedId: {
    type: [String, Number],
    default: null
  }
});
const visible = ref(false);
const formRef = ref(null);

const yesNoOptions = [
  { label: "是", value: 1 },
  { label: "否", value: 0 }
];

const emptyForm = { id: null, itemId: null, groupId: null, defaultFlag: 0, defaultValue: "" };
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "slot", label: "选择小组", span: 24, prop: "groupId", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "select", label: "是否缺省", span: 24, prop: "defaultFlag", options: yesNoOptions },
  { type: "input", label: "缺省值", span: 24, prop: "defaultValue", attrs: { placeholder: "请输入" } }
]);

const open = (row) => {
  Object.assign(form, emptyForm, row);
  visible.value = true;
};

const handleSave = async () => {
  await formRef.value?.validate?.();

  // 编辑/新增单独接口，data格式不同
  // 编辑：[{ ...form, itemIds: [props.selectedId] }]
  // 新增：{ ...form, itemIds: [props.selectedId] }

  const httpApi = form.id ? jyzgl_update : jyzgl_allot;
  const data = form.id ? [{ ...form, itemIds: [props.selectedId] }] : { ...form, itemIds: [props.selectedId] };
  await httpApi(data);
  ElMessage.success("保存成功");
  visible.value = false;
  emits("success");
};

defineExpose({ open });
</script>

<style scoped></style>
