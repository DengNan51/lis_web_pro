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
        <template #qcDays-header="{ row }">
          <div class="flex items-center">
            <span class="mr-[6px]">质控日期间隔</span>
            <el-tooltip content="<p>质控日期间隔:不设置默认[1]</p><p>0:质控不是必须的</p><p>1:当日必须做质控</p><p>N:n天内必须做质控</p>" raw-content>
              <el-icon color="#3562ec"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>

        <template #qcDays="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.qcDays" type="number" placeholder="请输入" />
          <span v-else>{{ row.qcDays || "-" }}</span>
        </template>

        <!-- 多次失控处理 -->
        <template #maxFailCount-header="{ row }">
          <div class="flex items-center">
            <span class="mr-[6px]">多次失控处理</span>
            <el-tooltip content="<p>多次失控处理:不设置默认[O]</p><p>0:即使当日没有在控数据，允许检验结果审核</p><p>1:当日必须有在控数据，才能检验结果审核</p><p>2-n:如果项目当日2次或者多次质控后，仍然失控，进行质控审核后，允许检验结果的审核</p>" raw-content>
              <el-icon color="#3562ec"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </template>
        <template #maxFailCount="{ row }">
          <el-input v-if="!row.editFlag" v-model="row.maxFailCount" type="number" placeholder="请输入" />
          <span v-else>{{ row.maxFailCount || "-" }}</span>
        </template>

        <!-- 是否使用 -->
        <template #isUsed="{ row }">
          <el-radio-group v-if="!row.editFlag" v-model="row.isUsed" @change="handleIsUsedChange(row)">
            <el-radio :value="1">是</el-radio>
            <el-radio :value="0">否</el-radio>
          </el-radio-group>
          <span v-else>{{ row.isUsedName || "-" }}</span>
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
        <el-radio-group v-model="form.timeType" @change="handleSaveFormSettings">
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

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});

const tableRef = ref(null);

// 日质控审核设置表单
const form = reactive({
  timeRange: ["00:00:00", "08:00:00"], // 默认时间范围
  timeType: 0 // 0-不判断日审核，1-采用头一天日审核设置
});

// 列配置
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "itemShortName", label: "项目简称", minWidth: 120 },
  { prop: "qcDays", label: "质控日期间隔", minWidth: 160 },
  { prop: "maxFailCount", label: "多次失控处理", minWidth: 160 },
  { prop: "isUsed", label: "是否使用", minWidth: 120 },
  { prop: "operate", label: "操作", width: 100, fixed: "right" }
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
          itemShortName: "WBC",
          qcDays: "1",
          maxFailCount: "0",
          isUsed: 1,
          isUsedName: "是",
          editFlag: true // 默认只读模式
        },
        {
          id: 2,
          itemName: "红细胞",
          itemShortName: "RBC",
          qcDays: "1",
          maxFailCount: "0",
          isUsed: 1,
          isUsedName: "是",
          editFlag: true
        },
        {
          id: 3,
          itemName: "血红蛋白",
          itemShortName: "HGB",
          qcDays: "2",
          maxFailCount: "1",
          isUsed: 0,
          isUsedName: "否",
          editFlag: true
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========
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
    // 表单验证
    if (!row.qcDays) {
      ElMessage.warning("请输入质控日期间隔");
      return;
    }
    if (!row.maxFailCount && row.maxFailCount !== 0) {
      ElMessage.warning("请输入多次失控处理");
      return;
    }

    // TODO: 调用保存接口
    // await api.saveItem({ zkwId: props.selectedId, id: row.id, qcDays: row.qcDays, maxFailCount: row.maxFailCount, isUsed: row.isUsed });

    ElMessage.success("保存成功");
    row.editFlag = true; // 返回只读模式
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

    // TODO: 调用保存接口
    // await api.saveSettings({
    //   zkwId: props.selectedId,
    //   startTime: form.timeRange[0],
    //   endTime: form.timeRange[1],
    //   timeType: form.timeType
    // });

    ElMessage.success("日质控审核设置保存成功");
  } catch (e) {
    console.error(e);
    ElMessage.error("保存失败");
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
    // form.timeType = res.data.timeType;

    // Mock 数据
    form.timeRange = ["00:00:00", "08:00:00"];
    form.timeType = 0;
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

onMounted(() => {
  if (props.selectedId) {
    refreshTable();
    loadFormSettings();
  }
});
</script>

<style scoped></style>
