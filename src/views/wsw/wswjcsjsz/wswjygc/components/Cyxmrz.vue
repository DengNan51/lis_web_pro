<template>
  <div class="h-full w-full flex overflow-hidden gap-3">
    <!-- 左侧：默认项列表 -->
    <div class="w-[420px] flex-shrink-0 h-full border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-3">
      <div class="flex items-center gap-2 mb-3">
        <el-input v-model="leftQuery.keyword" placeholder="搜索默认项" clearable @change="refreshLeft(true)" class="flex-1" />
        <el-button type="primary" @click="refreshLeft(true)">查询</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <ShowTable ref="leftRef" :columns="leftColumns" :get-list-api="getLeftList" :pagination-is-show="true" :highlight-current-row="true" @handleCurrentChange="onLeftRowClick" />
      </div>
    </div>

    <!-- 右侧：常用项详情表格 -->
    <div class="flex-1 min-w-0 h-full border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-3">
      <div class="flex items-center justify-between mb-3">
        <div class="font-bold text-[16px]">{{ selectedLeftRow?.showName || "请选择默认项" }}</div>
        <div class="flex gap-2">
          <el-button type="primary" @click="addRightRow" :disabled="!selectedLeftRow">新增</el-button>
          <el-button type="danger" plain @click="deleteRightRows" :disabled="!selectedRightRows.length">删除</el-button>
          <el-button type="primary" @click="saveRight" :disabled="!selectedLeftRow">保存</el-button>
        </div>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <template v-if="selectedLeftRow">
          <ShowTable ref="rightRef" :columns="rightColumns" :get-list-api="getRightList" :pagination-is-show="false" :is-show-selection="true" @handleSelectionChange="onRightSelection">
            <template #result="{ row }">
              <el-input v-model="row.result" size="small" />
            </template>
            <template #warnLevel="{ row }">
              <el-select v-model="row.warnLevel" size="small" style="width: 100%" :empty-values="[null, undefined]" :value-on-clear="null">
                <el-option v-for="item in fixedDicts.AuditRuleWarningLevelEnum" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </template>
            <template #positiveType="{ row }">
              <el-select v-model="row.positiveType" size="small" style="width: 100%" :empty-values="[null, undefined]" :value-on-clear="null">
                <el-option v-for="item in selectOptions.yxyxOptions" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </template>
            <template #specificItem="{ row }">
              <el-select v-model="row.specificItem" size="small" style="width: 100%" :empty-values="[null, undefined]" :value-on-clear="null">
                <el-option v-for="item in selectOptions.specItemOptions" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </template>
            <template #specificSampleType="{ row }">
              <el-select v-model="row.specificSampleType" size="small" style="width: 100%" :empty-values="[null, undefined]" :value-on-clear="null">
                <el-option v-for="item in dicts.sample_type" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </template>
          </ShowTable>
        </template>
        <template v-else>
          <el-empty description="请选择左侧默认项" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, nextTick ,onMounted} from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { wswjygc_getDefaultList, wswjygc_getDefaultList_item, wswjygc_updateDefault_item, wswjygc_delDefault_item } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "AuditRuleWarningLevelEnum" //采样管-试管类型
]);
const { dicts } = useDicts([
  "sample_type" //样本类型字典类型
]);
const props = defineProps({
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: "" }
});
const emit = defineEmits(["save"]);
const selectOptions = reactive({
  // jgjbOptions: [
  //   { id: "", name: "正常" },
  //   { id: "1", name: "警示" },
  //   { id: "2", name: "警告" },
  //   { id: "3", name: "严重警告" },
  //   { id: "4", name: "危及" }
  // ], //级别
  yxyxOptions: [
    { id: "", name: "全部报阳类型" },
    { id: "0", name: "阴性" },
    { id: "1", name: "阳性" }
  ], //报阳类型
  // yblxOptions: [
  //   { id: "", name: "全部样本类型" },
  //   { id: "0", name: "未指定" },
  //   { id: "1", name: "已指定" },
  //   { id: "2", name: "血清" },
  //   { id: "3", name: "全血" },
  //   { id: "4", name: "尿液" },
  //   { id: "5", name: "胸水" },
  //   { id: "6", name: "腹水" },
  //   { id: "7", name: "脑脊液" }
  // ], //样本类型
  specItemOptions: [
    { id: "", name: "全部" },
    { id: 0, name: "未指定微生物" },
    { id: 1, name: "已指定微生物" },
    { id: 2, name: "当前选中微生物" }
  ], //特定项目
  specSampleTypeOptions: []
});

// 左侧列配置
const leftColumns = [
  { prop: "tname", label: "默认项", minWidth: 140 },
  { prop: "showName", label: "默认项显示名称", minWidth: 160 }
];

// 右侧列配置
const rightColumns = [
  { prop: "result", label: "结果值", minWidth: 120 },
  { prop: "warnLevel", label: "警示级别", width: 120 },
  { prop: "positiveType", label: "报阳类型", width: 120 },
  { prop: "specificItem", label: "特定项目", width: 140 },
  { prop: "specificSampleType", label: "特定样本类型", width: 160 }
];

// 状态
const leftQuery = reactive({ keyword: "" });
const leftRef = ref();
const rightRef = ref();
const selectedLeftRow = ref(null);
const selectedRightRows = ref([]);

// 左侧数据加载（获取默认项，commonFlag=1）
const getLeftList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } }
  }
  const res = await wswjygc_getDefaultList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: params?.keyword || leftQuery.keyword || "",
    id: props.selectedId,
    commonFlag: 1
  })
  return res
}

// 右侧数据加载（获取常用项详情）
const getRightList = async (params) => {
  if (!selectedLeftRow.value || !selectedLeftRow.value.id) {
    return { code: 0, data: { records: [], total: 0 } }
  }
  const res = await wswjygc_getDefaultList_item({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 9999,
    keyword: params?.keyword || "",
    id: selectedLeftRow.value.id
  })
  return res
}

// 左侧行点击事件
const onLeftRowClick = (row) => {
  selectedLeftRow.value = row
  selectedRightRows.value = []
  nextTick(() => {
    rightRef.value?.getList({}, true)
  })
}

// 右侧勾选事件
const onRightSelection = (rows) => {
  selectedRightRows.value = rows || []
}

// 刷新左侧
const refreshLeft = (reset = false) => {
  leftRef.value?.getList({ keyword: leftQuery.keyword }, reset)
}

// 新增右侧行（本地新增，保存时一起提交）
const addRightRow = () => {
  if (!selectedLeftRow.value) {
    ElMessage.warning("请先选择左侧默认项");
    return;
  }
  const currentData = rightRef.value?.tableData || [];
  const newRow = {
    id: null,
    defaultId: selectedLeftRow.value.id,
    result: "",
    warnLevel: "",
    positiveType: "",
    specificItem: 0,
    specificSampleType: ""
  };
  currentData.push(newRow);
};

// 删除右侧行
const deleteRightRows = async () => {
  if (!selectedRightRows.value.length) {
    ElMessage.warning("请选择要删除的行");
    return;
  }
  try {
    await ElMessageBox.confirm(`确认删除选中的 ${selectedRightRows.value.length} 条数据？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const deleteIds = selectedRightRows.value.filter((r) => r.id && r.id > 0).map((r) => r.id);
    if (deleteIds.length > 0) {
      const res = await wswjygc_delDefault_item({ ids: deleteIds });

      ElMessage.success("删除成功");
      selectedRightRows.value = [];
      rightRef.value?.getList({}, true);
    } else {
      ElMessage.success("删除成功");
      selectedRightRows.value = [];
      rightRef.value?.getList({}, true);
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败", e);
    }
  }
};

// 保存右侧表格
const saveRight = async () => {
  if (!selectedLeftRow.value) {
    ElMessage.warning("请先选择左侧默认项");
    return;
  }
  try {
    const tableData = rightRef.value?.tableData || [];
    if (!tableData.length) {
      ElMessage.warning("没有数据可保存");
      return;
    }
    const payload = tableData.map((item) => ({
      id: item.id || 0,
      defaultId: selectedLeftRow.value.id,
      result: item.result,
      warnLevel: item.warnLevel,
      positiveType: item.positiveType,
      specificItem: item.specificItem,
      specificSampleType: item.specificSampleType
    }));
    const res = await wswjygc_updateDefault_item(payload);

    ElMessage.success("保存成功");
    emit("save");
    rightRef.value?.getList({}, true);
  } catch (e) {
    console.error("保存失败", e);
  }
};

// 监听外部 props 变化
watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      leftQuery.keyword = ""
      selectedLeftRow.value = null
      selectedRightRows.value = []
      refreshLeft(true)
    }
  }
)

onMounted(() => {
  if (props.selectedId) {
    refreshLeft(true)
  }
})
</script>

<style scoped></style>
