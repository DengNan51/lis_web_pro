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
      <ShowTable ref="tbl" class="flex-1" :columns="columns" :pagination-is-show="true" :is-show-selection="false" :get-list-api="getListApi">
        <!-- 质控类型 -->
        <template #qcType="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.qcType" placeholder="请选择" class="w-full" @change="handleQcTypeChange(row)">
            <el-option v-for="item in qcTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <span v-else>{{ row.qcTypeName || "-" }}</span>
        </template>

        <!-- 设定cv -->
        <template #selectedCv="{ row }">
          <el-input v-model="row.selectedCv" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.selectedCv || "-" }}</span>
        </template>

        <!-- 允许cv -->
        <template #calculatedCv="{ row }">
          <el-input v-model="row.calculatedCv" type="number" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.calculatedCv || "-" }}</span>
        </template>

        <!-- 均值偏移达标率 -->
        <template #deviationStandardRate="{ row }">
          <el-input v-model="row.deviationStandardRate" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.deviationStandardRate || "-" }}</span>
        </template>

        <!-- 是否使用 -->
        <template #isUsed="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.isUsed" placeholder="请选择" class="w-full" @change="handleIsUsedChange(row)">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
          <span v-else>{{ row.isUsedName || "-" }}</span>
        </template>

        <!-- 允许TEa -->
        <template #calculatedTEa="{ row }">
          <el-input v-model="row.calculatedTEa" placeholder="请输入" v-if="!row.editFlag" />
          <span v-else>{{ row.calculatedTEa || "-" }}</span>
        </template>

        <!-- 操作 -->
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="handleEdit(row)" v-if="row.editFlag">编辑</el-button>
          <el-button link size="small" type="primary" @click="handleSave(row)" v-else>保存</el-button>
          <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 关联项目弹框 -->
    <Dialog_glxm ref="dialogRef_glxm" :zkw-id="props.selectedId" @success="refreshTable" />

    <!-- 查看批号靶值标准差弹框 -->
    <Dialog_ckphbzbzc ref="dialogRef_ckphbzbzc" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_glxm from "./Dialog_glxm.vue";
import Dialog_ckphbzbzc from "./Dialog_ckphbzbzc.vue";
import { ElMessageBox, ElMessage } from "element-plus";

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tbl = ref(null);
const dialogRef_glxm = ref(null);
const dialogRef_ckphbzbzc = ref(null);

// 质控类型选项
const qcTypeOptions = ref([
  { label: "靶值标准差", value: "1" },
  { label: "定性", value: "2" }
]);

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "enName", label: "项目简称", minWidth: 120, showOverflowTooltip: true },
  { prop: "qcType", label: "质控类型", width: 140 },
  { prop: "selectedCv", label: "设定cv", width: 120 },
  { prop: "calculatedCv", label: "允许cv", width: 120 },
  { prop: "deviationStandardRate", label: "均值偏移达标率", width: 160 },
  { prop: "isUsed", label: "是否使用", width: 120 },
  { prop: "calculatedTEa", label: "允许TEa", width: 120 },
  { prop: "operate", label: "操作", width: 140, fixed: "right" }
];

/**
 * 获取列表数据（Mock）
 * editFlag: true-只读模式（显示"编辑"按钮），false-编辑模式（显示"保存"按钮）
 */
const getListApi = async (params) => {
  if (!props.selectedId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          itemName: "白细胞",
          enName: "WBC",
          qcType: "1",
          qcTypeName: "靶值标准差",
          selectedCv: "5",
          calculatedCv: "10",
          deviationStandardRate: "±15%",
          isUsed: 1,
          isUsedName: "是",
          calculatedTEa: "±15%",
          zkwId: props.selectedId,
          editFlag: true
        },
        {
          id: 2,
          itemName: "红细胞",
          enName: "RBC",
          qcType: "1",
          qcTypeName: "靶值标准差",
          selectedCv: "8",
          calculatedCv: "12",
          deviationStandardRate: "±10%",
          isUsed: 1,
          isUsedName: "是",
          calculatedTEa: "±20%",
          zkwId: props.selectedId,
          editFlag: true
        },
        {
          id: 3,
          itemName: "血红蛋白",
          enName: "HGB",
          qcType: "2",
          qcTypeName: "定性",
          selectedCv: "6",
          calculatedCv: "11",
          deviationStandardRate: "±12%",
          isUsed: 0,
          isUsedName: "否",
          calculatedTEa: "±18%",
          zkwId: props.selectedId,
          editFlag: true
        }
      ];

      const page = params?.pageNum || params?.currentPage || 1;
      const pageSize = params?.pageSize || 20;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      resolve({
        code: 200,
        data: {
          records: mockData.slice(start, end),
          total: mockData.length,
          size: pageSize,
          current: page
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 刷新列表
 */
const refreshTable = () => {
  tbl.value?.getList({}, true);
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
 * 是否使用变化
 */
const handleIsUsedChange = (row) => {
  row.isUsedName = row.isUsed === 1 ? "是" : "否";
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
    // 表单验证
    if (!row.qcType) {
      ElMessage.warning("请选择质控类型");
      return;
    }

    // TODO: 调用保存接口
    // await api.save({ id: row.id, ...row });

    ElMessage.success("保存成功");
    row.editFlag = true; // 返回只读模式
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

    // TODO: 调用删除接口
    // await api.delete({ id: row.id });

    ElMessage.success("删除成功");
    refreshTable();
  } catch (e) {
    // 用户取消
  }
};
/**
 * 监听 selectedId 变化，刷新列表
 */
watch(
  () => props.selectedId,
  (newId) => {
    if (newId) {
      refreshTable();
    }
  },
  { immediate: true }
);
onMounted(() => {
  if (props.selectedId) {
    refreshTable();
  }
});
</script>

<style scoped></style>
