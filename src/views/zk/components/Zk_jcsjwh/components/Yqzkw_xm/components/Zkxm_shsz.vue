<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 10:00:00
 * @Description: 仪器质控物-项目 质控项目审核设置
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex-1 min-h-0">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="true" :get-list-api="getListApi">
        <!-- 质控日期间隔 -->
        <template #qcDayInterval-header="{ row }">
          <div class="flex items-center">
            <span class="mr-[6px]">质控日期间隔</span>
            <el-tooltip content="<p>质控日期间隔:不设置默认[1]</p><p>0:质控不是必须的</p><p>1:当日必须做质控</p><p>N:n天内必须做质控</p>" raw-content>
              <el-icon color="#3562ec"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>

        <template #qcDayInterval="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.qcDayInterval" type="number" :min="0" placeholder="请输入" @input="() => clampNonNegative(row, 'qcDayInterval')" />
          <span v-else>{{ row.qcDayInterval }}</span>
        </template>

        <!-- 多次失控处理 -->
        <template #multiOutControlHandle-header="{ row }">
          <div class="flex items-center">
            <span class="mr-[6px]">多次失控处理</span>
            <el-tooltip content="<p>多次失控处理:不设置默认[O]</p><p>0:即使当日没有在控数据，允许检验结果审核</p><p>1:当日必须有在控数据，才能检验结果审核</p><p>2-n:如果项目当日2次或者多次质控后，仍然失控，进行质控审核后，允许检验结果的审核</p>" raw-content>
              <el-icon color="#3562ec"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <template #multiOutControlHandle="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.multiOutControlHandle" type="number" :min="0" placeholder="请输入" @input="() => clampNonNegative(row, 'multiOutControlHandle')" />
          <span v-else>{{ row.multiOutControlHandle }}</span>
        </template>

        <!-- 是否启用 -->
        <template #status="{ row }">
          <el-select v-if="!row.editFlag" v-model="row.status" placeholder="请选择" class="w-full">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
          <span v-else>{{ row.status === 1 ? "启用" : "禁用" }}</span>
        </template>

        <!-- 操作 -->
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="handleEdit(row)" v-if="row.editFlag">编辑</el-button>
          <el-button link size="small" type="primary" @click="handleSave(row)" v-else>保存</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 日质控审核设置 -->
    <div class="border-t pt-3 mb-[80px]">
      <div class="text-sm font-semibold mb-3">日质控审核设置</div>
      <div class="flex items-center">
        <span class="text-sm text-gray-600">日质控值班时间点：</span>
        <el-time-picker v-model="form.timeRange" is-range range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间" placeholder="选择时间范围" format="HH:mm:ss" value-format="HH:mm:ss" class="!w-[120px] mr-[12px]" @change="handleSaveFormSettings" />
        <el-radio-group v-model="form.dailyAuditMode" @change="handleSaveFormSettings">
          <el-radio :value="0">不判断日审核</el-radio>
          <el-radio :value="1">采用头一天日审核设置</el-radio>
        </el-radio-group>
        <div class="flex-1"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage } from "element-plus";
import { QuestionFilled } from "@element-plus/icons-vue";
import {
  yqzkw_getProjectList, //质控项目/检验方法/质控项目审核设置/质控项目质控规则---根据仪器质控物id分页查询项目
  yqzkw_editProject,
  yqzkw_deleteProject,
  yqzkw_edit
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tableRef = ref(null);

// 日质控审核设置表单
const form = reactive({
  timeRange: ["00:00:00", "08:00:00"], // 默认时间范围
  dailyAuditMode: 0 // 0-不判断日审核，1-采用头一天日审核设置
});

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 120 },
  { prop: "qcDayInterval", label: "质控日期间隔", minWidth: 160 },
  { prop: "multiOutControlHandle", label: "多次失控处理", minWidth: 160 },
  { prop: "operate", label: "操作", width: 100, fixed: "right" }
];

const clampNonNegative = (row, field) => {
  const raw = row?.[field];
  if (raw === "" || raw === null || raw === undefined) return;
  const num = Number(raw);
  if (!Number.isFinite(num)) return;
  if (num < 0) row[field] = 0;
};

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

    // 第一条赋值给表单
    if (res.data.records.length > 0) {
      form.dailyAuditMode = res.data.records[0].dailyAuditMode || 0;
      form.timeRange = [res.data.records[0].dutyStartTime || "00:00:00", res.data.records[0].dutyEndTime || "08:00:00"];
    }
  }

  return res;
};

/**
 * 编辑行
 */
const handleEdit = (row) => {
  // 如果存在未保存的数据，提示先保存
  if (tableRef.value.tableData.some((item) => !item.editFlag)) {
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
    // 构造保存数据
    const payload = [
      {
        id: row.id,
        qcDayInterval: row.qcDayInterval,
        multiOutControlHandle: row.multiOutControlHandle,
        status: row.status
      }
    ];

    const res = await yqzkw_editProject(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      row.editFlag = true; // 返回只读模式
    }
  } catch (e) {
    console.error(e);
    ElMessage.error("保存失败");
  }
};

/**
 * 保存日质控审核设置
 */
const handleSaveFormSettings = async () => {
  try {
    // 验证时间范围
    if (!form.timeRange || form.timeRange.length !== 2) {
      ElMessage.warning("请选择时间范围");
      return;
    }

    if (!props.selectedRow || !props.selectedRow.id) {
      ElMessage.warning("请先选择仪器质控物");
      return;
    }

    const res = await yqzkw_edit({
      ...props.selectedRow,
      dutyStartTime: form.timeRange[0],
      dutyEndTime: form.timeRange[1],
      dailyAuditMode: form.dailyAuditMode
    });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("日质控审核设置保存成功");
    }
  } catch (e) {
    console.error(e);
    // ElMessage.error("保存失败");
  }
};

/**
 * 刷新列表
 */
const refreshTable = () => {
  tableRef.value?.getList({ id: props.selectedId }, true);
};

/**
 * 加载日质控审核设置（Mock）
 */
const loadFormSettings = async () => {
  try {
    // TODO: 调用接口加载设置
    // const res = await api.getSettings({ zkwId: props.selectedId });
    // form.timeRange = [res.data.startTime, res.data.endTime];
    // form.dailyAuditMode = res.data.dailyAuditMode;

    // Mock 数据
    form.timeRange = ["00:00:00", "08:00:00"];
    form.dailyAuditMode = 0;
  } catch (e) {
    console.error(e);
  }
};

/**
 * 监听 selectedId 变化
 */
watch(
  () => props.selectedId,
  (newId) => {
    if (newId) {
      refreshTable();
      loadFormSettings();
    }
  },
  { immediate: false }
);
watch(
  () => props.selectedRow,
  (newForm) => {
    if (newForm) {
      form.dailyAuditMode = newForm.dailyAuditMode;
      form.timeRange = [newForm.dutyStartTime, newForm.dutyEndTime];
    }
  },
  { deep: true }
);
onMounted(() => {
  if (props.selectedId) {
    refreshTable();
    loadFormSettings();
  }
});
</script>

<style scoped></style>
