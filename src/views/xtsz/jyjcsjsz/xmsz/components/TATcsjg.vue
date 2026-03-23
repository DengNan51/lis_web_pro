<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-start items-center gap-2">
      <el-button type="primary" @click="addRow" :icon="Plus">新增</el-button>
      <el-button plain @click="openConfig">超时类型配置</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" :columns="columns" :is-show-selection="false" :pagination-is-show="true" :page-size="10" :get-list-api="getListApi">
        <template #configId="{ row }">
          <template v-if="row.__editing">
            <searchSelectVal
              v-model="row.configId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="xmsz_tatcsjg_config_getTableList"
              :sendData="{ itemId: props.selectedId, status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="
                (val, data) => {
                  console.log(val, data);
                  if (val && data) {
                    row.configName = data.tname;
                  }
                }
              "
              :defaults="[{ id: row.configId, tname: row.configName }]"
            />
          </template>
          <template v-else>
            <div>{{ row.configName }}</div>
          </template>
        </template>

        <template #timeoutPeriod="{ row }">
          <template v-if="row.__editing">
            <el-input v-model="row.timeoutPeriod" />
          </template>
          <template v-else>
            {{ row.timeoutPeriod ?? "" }}
          </template>
        </template>

        <template #timeoutUnit="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.timeoutUnit">
              <el-option v-for="opt in fixedDicts.ItemTatTypeTimeEnum" :key="opt.value" :label="opt.name" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ fixedDicts.ItemTatTypeTimeEnum.find((o) => o.value === row.timeoutUnit)?.name || "" }}
          </template>
        </template>

        <template #sampleType="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.sampleType">
              <el-option v-for="opt in dicts.sample_type" :key="opt.value" :label="opt.name" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ dicts.sample_type.find((o) => o.value === row.sampleType)?.name || "" }}
          </template>
        </template>
         <template #testGroupId="{ row }">
          <template v-if="row.__editing">
            <searchSelectVal
              v-model="row.testGroupId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="jyzsz_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="
                (val, data) => {
                  console.log(val, data);
                  if (val && data) {
                    row.testGroupName = data.tname;
                  }
                }
              "
              :defaults="[{ id: row.testGroupId, tname: row.testGroupName }]"
            />
          </template>
          <template v-else>
            <div>{{ row.testGroupName }}</div>
          </template>
        </template>
           <template #visitType="{ row }">
          <template v-if="row.__editing">
            <searchSelectVal
              v-model="row.visitType"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="getDictList"
              :sendData="{ type: 'visitType' }"
              label="name"
              value="code"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              @change="
                (val, data) => {
                  console.log(val, data);
                  if (val && data) {
                    row.visitTypeName = data.name;
                  }
                }
              "
              :defaults="[{ id: row.visitType, name: row.visitTypeName }]"
            />
          </template>
          <template v-else>
            <div>{{ row.visitTypeName }}</div>
          </template>
        </template>
        <template #status="{ row }">
          <template v-if="row.__editing">
            <el-switch v-model="row.status" :active-value="1" :inactive-value="0" />
          </template>
          <template v-else>
            {{ row.status == 1 ? "启用" : "停用" }}
          </template>
        </template>

        <template #action="{ row }">
          <template v-if="row.__editing">
            <zy-button link type="primary" @click="saveRow(row)">保存</zy-button>
            <el-button link type="danger" @click="cancelEdit(row)">取消</el-button>
          </template>
          <template v-else>
            <el-button link type="primary" @click="startEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </template>
      </ShowTable>
    </div>

    <DialogConfigTAT ref="dlgRef" @save="onConfigSaved" :selectedId="props.selectedId" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogConfigTAT from "./Dialog_config_TAT.vue";
import { Plus } from "@element-plus/icons-vue";
import { xmsz_tatcsjg_getTableList, xmsz_tatcsjg_save, xmsz_tatcsjg_del, xmsz_tatcsjg_config_getTableList,jyzsz_getTableList,} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
const { fixedDicts } = useFixedDicts([
  "ItemProcessNodeEnum", //超时类型
  "ItemTatTypeTimeEnum" //单位
]);
const { dicts } = useDicts([
  "sample_type" //样本类型
]);
const props = defineProps({ selectedId: { type: [String, Number], default: null } });
const tblRef = ref(null);
const dlgRef = ref(null);

let autoId = 0;

const columns = [
  { prop: "configId", label: "超时类型", minWidth: 160, slot: true },
  { prop: "timeoutPeriod", label: "超时时间", minWidth: 140, slot: true },
  { prop: "timeoutUnit", label: "单位", width: 120, slot: true },
  { prop: "sampleType", label: "样本类型", minWidth: 140, slot: true },
  { prop: "testGroupId", label: "检验组", minWidth: 140, slot: true },
  { prop: "visitType", label: "就诊类型", minWidth: 140, slot: true },
  { prop: "status", label: "是否启用", width: 100, slot: true },
  { prop: "action", label: "操作", width: 120, fixed: "right", slot: true }
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const itemId = props.selectedId;
  const keyword = "";
  const res = await xmsz_tatcsjg_getTableList({ pageNum, pageSize, keyword, itemId });
  return res;
};

const refresh = (reset = false) => tblRef.value?.getList({}, reset);

const addRow = () => {
  // 仅允许一行处于编辑
  const hasEditing = (tblRef.value?.tableData || []).some((r) => r.__editing);
  if (hasEditing) return ElMessage.warning("存在未保存行数据，请先保存");
  const newRow = {
    id: null,
    configId: null,
    timeoutPeriod: null,
    timeoutUnit: null,
    sampleType: null,
    testGroupId: null,
    visitType: null,
    status: 1,
    __editing: true,
    __isNew: true
  };
  // 插到当前页首行
  tblRef.value.tableData = [newRow, ...(tblRef.value.tableData || [])];
};

const cancelEdit = (row) => {
  if (row.__isNew) {
    const list = tblRef.value.tableData || [];
    const idx = list.findIndex((r) => r.id === row.id);
    if (idx > -1) list.splice(idx, 1);
    tblRef.value.tableData = [...list];
    return;
  }
  // 恢复原始数据
  if (row.__originalData) {
    Object.assign(row, row.__originalData);
    delete row.__originalData;
  }
  row.__editing = false;
};

const saveRow = async (row) => {
  if (!row.configId) return ElMessage.warning("请选择超时类型");
  if (!row.timeoutPeriod) return ElMessage.warning("请输入超时时间");
  if (!row.timeoutUnit) return ElMessage.warning("请选择单位");
  // if (!row.sampleType) return ElMessage.warning("请选择样本类型");

  // 过滤掉临时字段
  const { __editing, __isNew, __originalData, ...saveData } = row;
  const res = await xmsz_tatcsjg_save({
    ...saveData,
    itemId: props.selectedId
  });
  ElMessage.success("保存成功");
  refresh(true);
};

const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该行记录吗？", "提示", {
      type: "warning",
      confirmButtonText: "确认", // 确认按钮文字
      cancelButtonText: "取消" // 取消按钮文字
    });
    // 如果是新增未保存的行，直接从列表移除
    if (row.__isNew) {
      const list = tblRef.value.tableData || [];
      const idx = list.findIndex((r) => r.id === row.id);
      if (idx > -1) list.splice(idx, 1);
      tblRef.value.tableData = [...list];
      return;
    }
    // 已保存的行，调用删除接口
    const ids = [row.id];
    const res = await xmsz_tatcsjg_del({ ids });
    ElMessage.success("删除成功");
    refresh();
  } catch (e) {}
};

const startEdit = (row) => {
  const hasEditing = (tblRef.value?.tableData || []).some((r) => r.__editing);
  if (hasEditing) return ElMessage.warning("存在未保存行数据，请先保存");
  // 保存原始数据，用于取消时恢复
  row.__originalData = {
    configId: row.configId,
    timeoutPeriod: row.timeoutPeriod,
    timeoutUnit: row.timeoutUnit,
    sampleType: row.sampleType,
    testGroupId: row.testGroupId,
    visitType: row.visitType,
    status: row.status
  };
  row.__editing = true;
};

const openConfig = () => dlgRef.value?.open();
const onConfigSaved = () => {
  refresh();
};

onMounted(async () => {
  if (!props.selectedId) return;
  refresh(true);
});
watch(
  () => props.selectedId,
  () => {
    if (!props.selectedId) return;
    refresh(true);
  }
);
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
