<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getEnabledWarehouseList, saveOrUpdateWarehouse } from "@/api/server/sjgl/reagentBaseData";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl";

const props = defineProps({
  levelOptions: { type: Array, required: true },
  storageOptions: { type: Array, required: true }
});
const emit = defineEmits(["saved"]);
const visible = ref(false);
const saving = ref(false);
const formRef = ref();
const form = ref({});
const parentOptions = ref([]);
const userOptions = ref([]);

// 一级库房没有上级，二级、三级只能选上一层级的仓库。
const formConfig = computed(() => [
  { type: "input", prop: "warehouseName", label: "仓库名称", span: 12, labelPosition: "right", attrs: { placeholder: "请输入仓库名称", maxlength: 100 } },
  { type: "input", prop: "warehouseCode", label: "仓库编码", span: 12, labelPosition: "right", attrs: { placeholder: "请输入仓库编码", maxlength: 50 } },
  { type: "select", prop: "level", label: "层级", span: 12, labelPosition: "right", options: props.levelOptions, attrs: { placeholder: "请选择层级" }, events: { change: changeLevel } },
  { type: "select", prop: "storageCondition", label: "存储条件", span: 12, labelPosition: "right", options: props.storageOptions, attrs: { placeholder: "请选择存储条件" } },
  { type: "select", prop: "managerId", label: "负责人", span: 12, labelPosition: "right", options: userOptions.value, attrs: { placeholder: "请选择负责人", filterable: true }, events: { change: changeManager } },
  { type: "input", prop: "phone", label: "联系方式", span: 12, labelPosition: "right", attrs: { placeholder: "请输入联系方式", maxlength: 30 } },
  { type: "select", prop: "parentId", label: "上级库房", span: 12, labelPosition: "right", hidden: !form.value.level || form.value.level == "1", options: parentOptions.value, attrs: { placeholder: "请选择上级库房", clearable: true, filterable: true } }
]);
const formRules = computed(() => ({
  warehouseName: [{ required: true, message: "请输入仓库名称", trigger: "blur" }],
  warehouseCode: [{ required: true, message: "请输入仓库编码", trigger: "blur" }],
  level: [{ required: true, message: "请选择层级", trigger: "change" }],
  storageCondition: [{ required: true, message: "请选择存储条件", trigger: "change" }],
  managerId: [{ required: true, message: "请选择负责人", trigger: "change" }],
  parentId: [{ required: !!form.value.level && form.value.level != "1", message: "请选择上级库房", trigger: "change" }]
}));

// 按层级加载可选的上级库房：上一层级、已启用、排除自身。
const loadParentOptions = async () => {
  parentOptions.value = [];
  const level = Number(form.value.level);
  if (!level || level == 1) return;
  const res = await getEnabledWarehouseList(String(level - 1));
  parentOptions.value = (res.data || []).filter((item) => item.id != form.value.id).map((item) => ({ label: item.warehouseName, value: item.id }));
};

// 层级改变后清空上级库房，按三级库体系重新选择。
const changeLevel = () => {
  form.value.parentId = undefined;
  loadParentOptions();
};

// 负责人同时保存名称，列表直接展示。
const changeManager = (value) => {
  form.value.managerName = userOptions.value.find((item) => item.value == value)?.label || "";
};

// 负责人从系统用户中选择，首次打开时加载。
const loadUsers = async () => {
  if (userOptions.value.length) return;
  const res = await getUserPage({ pageNum: 1, pageSize: 1000, status: 1 });
  userOptions.value = (res.data?.records || []).map((item) => ({ label: item.name, value: item.id }));
};

// 每次打开复制独立表单，关闭或取消时不改变列表数据。
const open = async (row) => {
  form.value = row
    ? { id: row.id, warehouseName: row.warehouseName, warehouseCode: row.warehouseCode, level: row.level, storageCondition: row.storageCondition, managerId: row.managerId, managerName: row.managerName, phone: row.phone, parentId: row.parentId }
    : { id: undefined, warehouseName: "", warehouseCode: "", level: "", storageCondition: "", managerId: undefined, managerName: "", phone: "", parentId: undefined };
  visible.value = true;
  await Promise.all([loadUsers(), loadParentOptions()]);
  // 原上级已停用时，用接口返回的名称回显，禁用选项避免重新选择。
  if (row?.parentId && !parentOptions.value.some((item) => item.value == row.parentId)) {
    parentOptions.value.push({ label: row.parentName, value: row.parentId, disabled: true });
  }
  // 原负责人已不在启用用户中时，补一个选项保证能正常回显。
  if (form.value.managerId && !userOptions.value.some((item) => item.value == form.value.managerId)) {
    userOptions.value = [...userOptions.value, { label: form.value.managerName, value: form.value.managerId }];
  }
};

// 名称、编码唯一性及层级规则由后端校验，保存失败时保留弹窗。
const save = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      await saveOrUpdateWarehouse({ ...form.value, parentId: form.value.level == "1" ? undefined : form.value.parentId });
      ElMessage.success("保存成功");
      visible.value = false;
      emit("saved");
    } finally {
      saving.value = false;
    }
  });
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="form.id ? '编辑仓库' : '新建仓库'" width="700px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24" />
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>
