<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] whitespace-nowrap">
        <div class="flex justify-between items-center gap-2 mb-[12px]">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <el-input class="w-[180px]" v-model="query.keyword" placeholder="微生物名称/简称/简码" clearable @change="refreshTable(true)" :suffix-icon="Search" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="Number(row.status) === 1 ? 'success' : 'danger'" size="small">{{ Number(row.status) === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-3 pb-[30px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex flex-col pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold mb-3">试管架详情</div>
          <div class="flex gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
            <el-button plain @click="resetQuery">重置</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
              <template #ccsj>
                <div class="w-full flex jtzz">
                  <el-input v-model="form.ccsj" placeholder="请输入" clearable class="mr-3" />
                  <span class="mr-3">天</span>
                </div>
              </template>
              <template #zdxhsj>
                <div class="w-full flex jtzz">
                  <span class="w-[85px]">存入时间超过</span>
                  <el-input v-model="form.zdxhsj" placeholder="请输入" clearable class="flex-1" />
                  <span class="w-[100px]">天自动销毁</span>
                </div>
              </template>
            </CustomForm>
          </el-scrollbar>
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { wswwh_getTableList, wswwh_save, wswwh_changeStatus, wswwh_del, wswwh_importData } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "bacterial_attr" //菌属
]);
// 可由父级传入当前树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: ""});
const tableRef = ref();
const tableData = ref([]);
const pager = reactive({ page: 1, pageSize: 20, total: 0 });
const selectedRow = ref(null);
const isAdding = ref(false);

const formRef = ref();
const emptyForm = {
  id: "",
  tname: "",
  ccsj: "",
  zdxhsj: "",
  status: 1
};
const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  { type: "input", label: "试管架名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "编码", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "简码", span: 12, prop: "tname",attrs: { placeholder: "自动生成",disabled:true }, },
  { type: "select", label: "架子类型", span: 12, prop: "tname", options: drugGroupOptions.value, attrs: { placeholder: "请选择", valueKey: "id", labelKey: "tname" }, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "select", label: "选择冰箱", span: 12, prop: "tname", options: drugGroupOptions.value, attrs: { placeholder: "请选择", valueKey: "id", labelKey: "tname" }, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "slot", label: "存储时间", span: 12, prop: "ccsj", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "switch", label: "启用自动销毁", span: 12, prop: "status" },
  { type: "slot", label: "自动销毁时间", span: 12, prop: "zdxhsj" },
  { type: "switch", label: "启用", span: 12, prop: "status" },
]);

// 表格列
const columns = [
  { prop: "tname", label: "编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "nameShort", label: "试管架名称", minWidth: 100, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "enName", label: "架子类型", minWidth: 140, showOverflowTooltip: true },
  { prop: "quickCode", label: "存储时间", width: 100 },
  { prop: "quickCode", label: "自动销毁时间", width: 100 },
  { prop: "userCode", label: "所属冰箱", minWidth: 110 },
  { prop: "status", label: "是否启用", width: 100 }
];

// Mock数据
const mockTableData = [
  { id: 1, tname: "SGJ-001", nameShort: "冷藏架A", enName: "普通架", quickCode: "15天", userCode: "冰箱1号", status: 1 },
  { id: 2, tname: "SGJ-002", nameShort: "冷冻架B", enName: "多层架", quickCode: "30天", userCode: "冰箱2号", status: 1 },
  { id: 3, tname: "SGJ-003", nameShort: "常温架C", enName: "旋转架", quickCode: "7天", userCode: "冰箱3号", status: 0 },
  { id: 4, tname: "SGJ-004", nameShort: "样品架D", enName: "抽屉式", quickCode: "20天", userCode: "冰箱4号", status: 1 },
  { id: 5, tname: "SGJ-005", nameShort: "备用架E", enName: "推车式", quickCode: "60天", userCode: "冰箱5号", status: 1 },
  { id: 6, tname: "SGJ-006", nameShort: "实验架F", enName: "普通架", quickCode: "10天", userCode: "冰箱1号", status: 0 },
  { id: 7, tname: "SGJ-007", nameShort: "培养架G", enName: "多层架", quickCode: "25天", userCode: "冰箱3号", status: 1 },
  { id: 8, tname: "SGJ-008", nameShort: "试剂架H", enName: "旋转架", quickCode: "45天", userCode: "冰箱2号", status: 1 },
  { id: 9, tname: "SGJ-009", nameShort: "检测架I", enName: "普通架", quickCode: "15天", userCode: "冰箱4号", status: 1 },
  { id: 10, tname: "SGJ-010", nameShort: "分析架J", enName: "抽屉式", quickCode: "30天", userCode: "冰箱5号", status: 0 },
  { id: 11, tname: "SGJ-011", nameShort: "存储架K", enName: "推车式", quickCode: "90天", userCode: "冰箱1号", status: 1 },
  { id: 12, tname: "SGJ-012", nameShort: "运输架L", enName: "旋转架", quickCode: "5天", userCode: "冰箱2号", status: 1 },
  { id: 13, tname: "SGJ-013", nameShort: "展示架M", enName: "普通架", quickCode: "15天", userCode: "冰箱3号", status: 0 },
  { id: 14, tname: "SGJ-014", nameShort: "实验架N", enName: "多层架", quickCode: "20天", userCode: "冰箱4号", status: 1 },
  { id: 15, tname: "SGJ-015", nameShort: "备用架O", enName: "抽屉式", quickCode: "30天", userCode: "冰箱5号", status: 1 }
];

// 数据源（ShowTable）- 使用mock数据
const getListApi = async (params) => {
  const pageNum = params?.pageNum || params?.currentPage || pager.page || 1;
  const pageSize = params?.pageSize || pager.pageSize || 20;
  
  // 使用mock数据
  let filteredData = [...mockTableData];
  
  // 搜索过滤
  if (query.keyword) {
    const keyword = query.keyword.toLowerCase();
    filteredData = mockTableData.filter(item => 
      (item.tname && item.tname.toLowerCase().includes(keyword)) ||
      (item.nameShort && item.nameShort.toLowerCase().includes(keyword)) ||
      (item.enName && item.enName.toLowerCase().includes(keyword))
    );
  }
  
  // 分页处理
  const startIndex = (pageNum - 1) * pageSize;
  const endIndex = pageNum * pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);
  
  // 更新数据
  tableData.value = paginatedData;
  pager.total = filteredData.length;
  pager.page = pageNum;
  pager.pageSize = pageSize;
  
  // 返回与API相同的格式
  return { 
    code: 200, 
    data: { 
      records: paginatedData, 
      total: filteredData.length 
    } 
  };
};

//刷新
const refreshTable = (reset = false) => {
  tableRef.value?.getList(
    {
      keyword: query.keyword,
    },
    reset
  );
  selectedRow.value = null;
};

const resetQuery = () => {
  query.keyword = "";
  refreshTable(true);
};

const onRowClick = async (row) => {
  if (row) {
    selectedRow.value = row;
    isAdding.value = false;
    // 使用接口字段填充表单，且将行内 status(1/0) 转换为表单可编辑的 1/0 或布尔
    Object.assign(form, {
      ...emptyForm,
      ...row,
      status: Number(row.status) === 1 ? true : false
    });
  }
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    const payload = {
      id: "",
      tname: "",
      ccsj: "",
      zdxhsj: "",
      status: 1
    };
    if (!payload.id) {
      delete payload.id;
    }
    // 注意：这里还是调用原来的API，如果您想让新增也使用mock，请告诉我
    const res = await wswwh_save(payload);
    if ((res?.code ?? 1) === 200) {
      ElMessage.success("保存成功");
      refreshTable(true);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    // 注意：这里还是调用原来的API，如果您想让删除也使用mock，请告诉我
    const res = await wswwh_del({ ids: [selectedRow.value.id] });
    if ((res?.code ?? 1) === 200) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      handleAdd();
      refreshTable(true);
    }
  } catch (e) {}
};

// 允许父级更新树 id
watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val;
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    Object.assign(form, emptyForm);
  }
);
// 药敏组
const drugGroupOptions = ref([{ id: "1", tname: "普通架" }, { id: "2", tname: "多层架" }, { id: "3", tname: "旋转架" }, { id: "4", tname: "抽屉式" }, { id: "5", tname: "推车式" }]);

onMounted(() => {
  // 加载时显示mock数据
  refreshTable(true);
});
</script>

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>