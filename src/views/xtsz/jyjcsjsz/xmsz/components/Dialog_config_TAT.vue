<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-01 18:00:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-09 18:39:14
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Dialog_config_TAT.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" width="1000px" :close-on-click-modal="false" title="超时类型配置">
    <div class="flex gap-4">
      <div class="flex-1 min-w-0 flex flex-col">
        <div class="mb-3">
          <el-button type="primary" :disabled="!isCurrentRowSelected" @click="handleAdd">新增</el-button>
        </div>
        <ShowTable ref="tblRef" :columns="columns" :get-list-api="getListApi" :is-show-selection="false" :pagination-is-show="false" :highlight-current-row="true" row-key="value" @handleCurrentChange="onRowClick">
          <template #status="{ row }">
            <el-tag :type="row.status == 1 ? 'success' : 'danger'">{{ row.status == 1 ? "启用" : "停用" }}</el-tag>
          </template>
        </ShowTable>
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
const formRef = ref(null);
// 是否已点击表格当前行（点击后进入编辑态，禁用新增按钮）
const isCurrentRowSelected = ref(false);
const columns = [
  { prop: "tname", label: "类型名称", minWidth: 140 },
  { prop: "startTypeName", label: "开始节点", minWidth: 120 },
  { prop: "endTypeName", label: "结束节点", minWidth: 120 },
  { prop: "status", label: "是否启用", width: 100 }
];
const form = ref({
  id: "",
  itemId: props.selectedId,
  tname: null,
  startType: null,
  endType: null,
  status: 1
});
const formConfig = computed(() => [
  { 
    type: "input", 
    label: "类型名称", 
    span: 24, 
    prop: "tname", 
    rules: [{ required: true, message: "请输入类型名称", trigger: "blur" }], 
    attrs: { placeholder: "请输入类型名称", disabled: !!form.value.id } 
  },
  { 
    type: "select", 
    label: "开始节点", 
    span: 24, 
    prop: "startType", 
    options: fixedDicts.value.ItemProcessNodeEnum, 
    rules: [{ required: true, message: "请选择开始节点", trigger: "blur" }],
    attrs: { valueKey: "value", labelKey: "name", placeholder: "请选择开始节点" } 
  },
  { 
    type: "select", 
    label: "结束节点", 
    span: 24, 
    prop: "endType", 
    options: fixedDicts.value.ItemProcessNodeEnum, 
    rules: [{ required: true, message: "请选择结束节点", trigger: "blur" }],
    attrs: { valueKey: "value", labelKey: "name", placeholder: "请选择结束节点" } 
  },
  { type: "switch", label: "是否启用", span: 24, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);
const open = async () => {
  visible.value = true;
  isCurrentRowSelected.value = false;
  form.value = {
    id: null,
    itemId: props.selectedId,
    tname: null,
    startType: null,
    endType: "",
    status: 1
  };
  // 等待 DOM 更新后再调用 getList
  await nextTick();
  tblRef.value?.getList({ itemId: props.selectedId }, true);
};
const getListApi = async (data) => {
  const res = await xmsz_tatcsjg_config_getTableList({ itemId: props.selectedId });
  return res;
};
// 新增：清空右侧表单并取消左侧当前选中行
const handleAdd = async () => {
  await resetForm();
  tblRef.value?.elTableRef?.setCurrentRow?.(null);
  isCurrentRowSelected.value = false;
};
const save = async () => {
  try {
    // 表单验证
    await formRef.value?.validate?.();
    await xmsz_tatcsjg_config_save({ ...form.value, itemId: props.selectedId });
    ElMessage.success("保存成功");
    // 刷新表格
    tblRef.value?.getList({ itemId: props.selectedId }, true);
    // 清空表单
    resetForm();
    emits("save");
  } catch (e) {
    console.error("保存失败", e);
  }
};

// 点击表格行回显数据
const onRowClick = async (row) => {
  if (row) {
    isCurrentRowSelected.value = true;
    form.value = {
      id: row.id,
      itemId: props.selectedId,
      tname: row.tname,
      startType: row.startType,
      endType: row.endType,
      status: row.status
    };
    // 等待表单数据更新后清除验证
    await nextTick();
    formRef.value?.clearValidate?.();
  }
};

// 重置表单
const resetForm = async () => {
  isCurrentRowSelected.value = false;
  form.value = {
    id: "",
    itemId: props.selectedId,
    tname: null,
    startType: null,
    endType: null,
    status: 1
  };
  // 等待表单数据更新后清除验证
  await nextTick();
  formRef.value?.clearValidate?.();
};
defineExpose({ open });
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
