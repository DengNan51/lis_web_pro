<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 质控项目
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 pb-2">
      <div class="ml-auto flex gap-2">
        <el-button type="primary" @click="openDialog_ckphbzbzc">查看批号靶值标准差</el-button>
        <el-button type="primary" @click="openDialog_glxm">关联项目</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" class="flex-1" :columns="columns" :pagination-is-show="true" :is-show-selection="false" :get-list-api="getListApi" :highlight-current-row="true" @handleCurrentChange="handelClickRow_Zkw">
        <!-- 质控类型 -->
        <template #qcType="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.qcType" placeholder="请选择" class="w-full" @change="handleQcTypeChange(row)">
            <el-option v-for="item in qcTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <span v-else>{{ qcTypeOptions.find(item => item.value === row.qcType)?.label }}</span>
        </template>

        <!-- 设定CV值 -->
        <template #setCvValue="{ row }">
          <el-input v-model="row.setCvValue" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.setCvValue}}</span>
        </template>

        <!-- 允许CV值 -->
        <template #allowCvValue="{ row }">
          <el-input v-model="row.allowCvValue" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.allowCvValue }}</span>
        </template>

        <!-- 均值偏移达标率 -->
        <template #meanShiftPassRate="{ row }">
          <el-input v-model="row.meanShiftPassRate" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row?.meanShiftPassRate }}</span>
        </template>

        <!-- 是否使用 -->
        <template #status="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.status" placeholder="请选择" class="w-full">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
          <span v-else>{{ row.status === 1 ? "是" : "否" }}</span>
        </template>

        <!-- 允许TEa值 -->
        <template #allowTeaValue="{ row }">
          <el-input v-model="row.allowTeaValue" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.allowTeaValue ? "±" + row.allowTeaValue : "" }}</span>
        </template>

        <!-- 操作 -->
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click.stop="handleEdit(row)" v-if="row.editFlag">编辑</el-button>
          <el-button link size="small" type="primary" @click.stop="handleSave(row)" v-else>保存</el-button>
          <el-button link size="small" type="danger" @click.stop="handleDelete(row)">删除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 关联项目弹框 -->
    <Dialog_glxm ref="dialogRef_glxm" :zkw-id="props.selectedId" :selected-row="props.selectedRow" @success="refreshTable" />

    <!-- 查看批号靶值标准差弹框 -->
    <Dialog_ckphbzbzc ref="dialogRef_ckphbzbzc" :item-id="tableRowItem?.itemId" :selected-id="props.selectedId" :selected-row="props.selectedRow" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glxm from "./Dialog_glxm.vue";
import Dialog_ckphbzbzc from "./Dialog_ckphbzbzc.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import {
  yqzkw_getProjectList, //质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物id分页查询项目
  yqzkw_editProject,
  yqzkw_deleteProject
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tbl = ref(null);
const dialogRef_glxm = ref(null);
const dialogRef_ckphbzbzc = ref(null);
const tableRowItem = ref({});
// 质控类型选项
const qcTypeOptions = ref([
  { label: "靶值标准差", value: "0" },
  { label: "定性", value: "1" }
]);

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 120, showOverflowTooltip: true },
  { prop: "qcType", label: "质控类型", width: 140 },
  { prop: "setCvValue", label: "设定CV值(%)", width: 120 },
  { prop: "allowCvValue", label: "允许CV值(%)", width: 120 },
  { prop: "meanShiftPassRate", label: "均值偏移达标率(%)", width: 160 },
  { prop: "status", label: "是否使用", width: 120 },
  { prop: "allowTeaValue", label: "允许TEa值", width: 120 },
  { prop: "operate", label: "操作", width: 140, fixed: "right" }
];

/**
 * 获取列表数据
 * editFlag: true-只读模式（显示“编辑”按钮），false-编辑模式（显示“保存”按钮）
 */
const getListApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const res = await yqzkw_getProjectList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    instQcMatId: props.selectedId
  });

  // 添加 editFlag 字段
  if (res?.data?.records) {
    res.data.records = res.data.records.map((item) => ({
      ...item,
      editFlag: true
    }));
  }

  return res;
};

/**
 * 刷新列表
 * @param {boolean} reset - 是否重置分页（默认false，保持当前页码）
 */
const refreshTable = (reset = false) => {
  tbl.value?.getList({}, reset);
};

/**
 * 打开关联项目弹框
 */
const openDialog_glxm = () => {
  if (!props.selectedId) {
    ElMessage.warning("请先选择质控物");
    return;
  }
  dialogRef_glxm.value?.open();
};

/**
 * 打开查看批号靶值标准差弹框
 */
const openDialog_ckphbzbzc = () => {
  if (!props.selectedId) {
    ElMessage.warning("请先选择质控物");
    return;
  }
  if (!tableRowItem.value.id) {
    ElMessage.warning("请先选择项目");
    return;
  }
  dialogRef_ckphbzbzc.value?.open();
};

/**
 * 质控类型变化
 */
const handleQcTypeChange = (row) => {
  const selectedOption = qcTypeOptions.value.find((item) => item.value === row.qcType);
  if (selectedOption) {
    row.qcTypeName = selectedOption.label;
  }
};

/**
 * 编辑行
 */
const handleEdit = (row) => {
  //如果存在未保存的提示先保存
  if (tbl.value.tableData.some((item) => !item.editFlag)) {
    ElMessage.warning("请先保存未保存的数据");
    return;
  }
  row.editFlag = false; // 进入编辑模式
};

/**
 * 保存行
 */
const handleSave = async (row) => {
  try {
    // 构造保存数据（只保存可编辑的字段）
    const payload = [
      {
        id: row.id,
        qcType: row.qcType,
        setCvValue: row.setCvValue,
        allowCvValue: row.allowCvValue,
        meanShiftPassRate: row.meanShiftPassRate,
        status: row.status,
        allowTeaValue: row.allowTeaValue
      }
    ];

    const res = await yqzkw_editProject(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      row.editFlag = true; // 返回只读模式
    }
  } catch (e) {
    console.error(e);
  }
};

/**
 * 删除行
 */
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除项目"${row.itemName}"吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await yqzkw_deleteProject({ ids: [row.id] });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
    }
  } catch (e) {
    // 用户取消
  }
};

const handelClickRow_Zkw = (row) => {
  tableRowItem.value = row;
};
/**
 * 监听 selectedId 变化，刷新列表
 */
watch(
  () => props.selectedId,
  (newId) => {
    if (newId) {
      refreshTable(true); // 切换质控物时重置分页
    }
  },
  { immediate: false }
);
onMounted(() => {
  if (props.selectedId) {
    refreshTable(true); // 初始加载时重置分页
  }
});
</script>

<style scoped></style>
