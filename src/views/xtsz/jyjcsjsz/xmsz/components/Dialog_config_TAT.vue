<template>
  <el-dialog v-model="visible" width="1000px" :close-on-click-modal="false" title="超时类型配置">
    <div class="flex gap-4">
      <div class="flex-1 min-w-0">
        <ShowTable ref="tblRef" :columns="columns" :get-list-api="getListApi" :is-show-selection="false" :pagination-is-show="false" row-key="value" />
      </div>
      <div class="w-[360px] bg-white p-4 rounded">
        <!-- <el-form :model="form" label-width="90px">
          <el-form-item label="类型名称">
            <el-input v-model="form.label" disabled />
          </el-form-item>
          <el-form-item label="开始节点">
            <el-select v-model="form.startNode" placeholder="请选择">
              <el-option v-for="opt in nodeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="结束节点">
            <el-select v-model="form.endNode" placeholder="请选择">
              <el-option v-for="opt in nodeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="是否启用">
            <el-switch v-model="form.enabled" />
          </el-form-item>
        </el-form> -->
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig"></CustomForm>
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, onMounted, computed } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { xmsz_tatcsjg_config_getTableList, xmsz_tatcsjg_config_save } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import CustomForm from "@/components/CustomForm/index.vue";
const props = defineProps({ selectedId: { type: [String, Number], default: null } });
const emits = defineEmits(["save"]);

const visible = ref(false);
const list = ref([]);
const tblRef = ref(null);
const columns = [
  { prop: "tname", label: "类型名称", minWidth: 140 },
  { prop: "startType", label: "开始节点", minWidth: 120 },
  { prop: "endType", label: "结束节点", minWidth: 120 },
  { prop: "status", label: "是否启用", width: 100 }
];

const nodeOptions = [
  { label: "采样时间", value: "collect" },
  { label: "接收时间", value: "receive" },
  { label: "核收时间", value: "check" },
  { label: "上机时间", value: "onmachine" },
  { label: "审核时间", value: "audit" }
];

const form = reactive({
  id: "",
  itemId: props.selectedId,
  tname: "",
  startNode: "",
  endType: null,
  staus: false
});
const formConfig = computed(() => [
  { type: "input", label: "类型名称", span: 24, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "select", label: "开始节点", span: 24, prop: "startNode", options: nodeOptions },
  { type: "select", label: "结束节点", span: 24, prop: "endType", options: nodeOptions },
  { type: "switch", label: "是否启用", span: 24, prop: "staus" }
]);
const open = () => {
  visible.value = true;
  form.value = {
    id: "",
    itemId: props.selectedId,
    tname: "",
    startNode: "",
    endType: '',
    staus: true
  };
  tblRef.value?.getList({ id: props.selectedId }, true);
};
const getListApi = (data) => {
  return xmsz_tatcsjg_config_getTableList({ itemId: props.selectedId });
};
const save = () => {
  //调保存接口
  xmsz_tatcsjg_config_save({ ...form.value, itemId: props.selectedId }).then(() => {
    ElMessage.success("保存成功");
    tblRef.value?.getList({ id: props.selectedId }, true);
    visible.value = false;
    emits("save");
  });
};
onMounted(() => {});
defineExpose({ open });
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
