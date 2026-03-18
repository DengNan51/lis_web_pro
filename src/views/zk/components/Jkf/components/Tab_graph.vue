<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法-图形页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- Echarts 图表 -->
    <div class="h-[450px] border border-[#e5e6eb] rounded-md mb-[12px]">
      <Line_echarts ref="chartRef" :chart-data="chartData" />
    </div>

    <!-- 详细数据 -->
    <div class="flex-1 min-h-0 flex flex-col">
      <div class="mb-[12px]">
        <span class="text-[14px] text-[#333] font-semibold">详细数据</span>
      </div>
      <div class="flex items-center gap-2 mb-[12px]">
        <div class="flex mr-[12px]">
          <!-- 正常状态按钮 -->
          <template v-if="!isEditing">
            <el-button type="primary" @click="handleClickConfig('add')" :icon="Plus">新增</el-button>
            <el-button @click="handleClickConfig('edit')" :disabled="!selectedTableRow">编辑</el-button>
            <el-button plain @click="handleClickConfig('outOfControl')">失控处理</el-button>
            <el-button type="danger" plain @click="handleClickConfig('delete')" :disabled="!selectedTableRow">删除</el-button>
          </template>
          <!-- 编辑/新增状态按钮 -->
          <template v-else>
            <el-button type="primary" @click="handleClickConfig('add')" :icon="Plus">继续新增</el-button>
            <el-button type="success" @click="handleClickConfig('save')">保存</el-button>
            <el-button @click="handleClickConfig('cancel')">取消</el-button>
          </template>
        </div>
        <!-- 多选 -->
        <div class="pl-4 flex gap-4 items-center">
          <el-checkbox v-model="showUnusedData" :true-value="1" :false-value="0" @change="handleFilterChange">显示不使用质控数据</el-checkbox>
          <el-checkbox v-model="outOfIsCal" :true-value="1" :false-value="0" disabled @change="handleFilterChange">失控数据不参与计算</el-checkbox>
        </div>
      </div>
      <div class="flex-1 min-h-0">
        <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :highlight-current-row="true" @handleCurrentChange="onTableRowClick">
          <template #acceptDate="{ row }">
            <span>{{ row.acceptDate }}</span>
          </template>
          <template #acceptTime="{ row }">
            <span>{{ row.acceptTime }}</span>
          </template>
          <template #qcData="{ row }">
            <el-input v-if="row._isEditing" v-model="row.qcData" placeholder="请输入报告值" />
            <span v-else>{{ row.qcData }}</span>
          </template>
          <template #outOfControlFlagName="{ row }">
            <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row.outOfControlFlag) }">
              {{ row.outOfControlFlagName }}
            </span>
          </template>
          <template #status="{ row }">
            <el-select v-if="row._isEditing" v-model="row.status" placeholder="请选择" style="width: 100%">
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
            <span v-else>{{ row.status === 1 ? "是" : "否" }}</span>
          </template>
          <template #remark="{ row }">
            <el-input v-if="row._isEditing" v-model="row.remark" placeholder="请输入备注" />
            <span v-else>{{ row.remark }}</span>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Line_echarts from "@/views/zk/echarts/Line_echarts/Line_echarts.vue";
import {
  jkf_saveOrUpdate, //保存/修改
  jkf_delete, //删除
  jkf_chart, //查询
  jkf_getChartDetailList
} from "@/api/server/zk/Jkf.js";
import LOCAL_DICTS from "@/stores/localDicts.js";
import { useSso } from "@/stores/sso.js";
// 注入切换组件的方法
const switchZkComp = inject("switchZkComp", null);
const store_sso = useSso();

const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const chartRef = ref();
const tableRef = ref();
const selectedTableRow = ref(null);
const isEditing = ref(false); // 编辑模式状态
const editingTableData = ref([]); // 编辑前的表格数据备份
const outOfIsCal = ref(1); // 失控数据不参与计算
const showUnusedData = ref(0); // 显示不使用质控数据
// 图表数据
const chartData = ref({
  // xAxisData: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  // yAxisData: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], // 可选：不传则Y轴自动计算
  // series: [
  //   {
  //     name: "N2S",
  //     data: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4],
  //     color: "#5470c6"
  //   },
  //   {
  //     name: "N3S",
  //     data: [0.5, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9],
  //     color: "#91cc75"
  //   },
  //   {
  //     name: "上线",
  //     data: [2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0, 2.0],
  //     color: "#fac858"
  //   },
  //   {
  //     name: "下线",
  //     data: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3],
  //     color: "#ee6666"
  //   }
  // ]
});

// 表格列配置
const columns = [
  { prop: "receiveTime", label: "接收时间", minWidth: 150 },
  { prop: "qcData", label: "质控数据", minWidth: 120 },
  { prop: "siLowerLimit", label: "SI下限", minWidth: 100 },
  { prop: "siUpperLimit", label: "SI上限", minWidth: 100 },
  { prop: "deviationPercent", label: "偏离%", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "stdDev", label: "标准差", minWidth: 100 },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slot: "outOfControlFlagName" },
  { prop: "status", label: "是否使用", minWidth: 100, format: (row) => (row.status === 1 ? "是" : "否") },
  { prop: "operatorUser", label: "操作者", minWidth: 100 },
  { prop: "remark", label: "备注", minWidth: 150 }
];

/**
 * 获取表格数据
 */
const getChartData = async (params) => {
  if (!props.selectedRow || !props.selectedRow.itemId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const queryParams = {
    materialItemPeriodId: props.selectedRow.materialItemPeriodId,
    itemId: props.selectedRow.itemId,
    showUnusedData: showUnusedData.value,
    outOfIsCal: outOfIsCal.value,
    pageNum: 1,
    pageSize: 999
  };

  // 调用详细信息接口
  const res = await jkf_chart(queryParams);
  chartData.value = res.data;
};
const getTableListApi = async () => {
  console.log("获取表格数据", props.selectedRow);
  if (!props.selectedRow || !props.selectedRow.itemId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const queryParams = {
    materialItemPeriodId: props.selectedRow.materialItemPeriodId,
    itemId: props.selectedRow.itemId,
    showUnusedData: showUnusedData.value,
    outOfIsCal: outOfIsCal.value,
    pageNum: 1,
    pageSize: 999,
    startDate: props.dateRange?.[0] || "",
    endDate: props.dateRange?.[1] || ""
  };

  // 调用详细信息接口
  const res = await jkf_getChartDetailList(queryParams);

  // 添加编辑标记
  if (res && res.data && res.data.records) {
    res.data.records = res.data.records.map((item) => ({
      ...item,
      _isEditing: false
    }));
  }

  return res;
};

const refreshTable = async () => {
  await tableRef.value?.getList({}, true);
  await getChartData();
};

const handleFilterChange = () => {
  // TODO: 根据筛选条件调用接口刷新数据
  refreshTable();
};

/**
 * 更新图表数据
 */
const updateChartData = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    return;
  }

  try {
    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId,
      pageNum: 1,
      pageSize: 999
    };

    const res = await jkf_chart(params);
    if (res && res.data) {
      // 后端返回的数据格式与Line_echarts组件需要的一致
      chartData.value = res.data;
    }
  } catch (error) {
    console.error("更新图表数据失败：", error);
  }
};

/**
 * 统一按钮处理函数
 * @param {string} type - 操作类型：add/edit/save/cancel/delete/outOfControl
 */
const handleClickConfig = async (type) => {
  switch (type) {
    case "add":
      // 新增 - 支持连续新增多条
      const now = new Date();
      const newRow = {
        id: Date.now(),
        sequence: (tableRef.value?.tableData?.length || 0) + 1,
        acceptDate: null,
        acceptTime: null,
        qcData: "",
        status: 1,
        timeBelow: "",
        timeAbove: "",
        timeBlow: "",
        targetValue: "",
        standardDeviation: "",
        outOfControlFlag: "",
        operator: store_sso.ssoData?.data?.name || "",
        remark: "",
        _isEditing: true,
        _isNew: true
      };
      if (tableRef.value?.tableData) {
        // 如果不在编辑模式，先备份数据并进入编辑模式
        if (!isEditing.value) {
          editingTableData.value = JSON.parse(JSON.stringify(tableRef.value.tableData));
          isEditing.value = true;
        }
        tableRef.value.tableData.push(newRow); // 添加到表格顶部
        selectedTableRow.value = newRow;
        // ElMessage.success(`已添加第 ${tableRef.value.tableData.filter((r) => r._isNew).length} 条新记录，请继续填写或点击保存`);
      }
      break;

    case "edit":
      // 编辑 - 批量编辑模式
      if (!tableRef.value?.tableData || tableRef.value.tableData.length === 0) {
        ElMessage.warning("暂无数据可编辑");
        return;
      }
      // 备份所有表格数据
      editingTableData.value = JSON.parse(JSON.stringify(tableRef.value.tableData));
      // 将所有行设置为可编辑状态
      tableRef.value.tableData.forEach((row) => {
        row._isEditing = true;
      });
      isEditing.value = true;
      break;

    case "save":
      // 保存 - 批量保存
      if (!tableRef.value?.tableData) return;

      // 收集所有需要保存的数据
      const dataToSave = [];
      const newRows = [];

      for (const row of tableRef.value.tableData) {
        // 校验qcData必须是数字
        if (isNaN(parseFloat(row.qcData))) {
          ElMessage.warning("质控数据必须是数字");
          return;
        }
        // 校验qcData不能是负数
        if (parseFloat(row.qcData) < 0) {
          ElMessage.warning("质控数据不能是负数");
          return;
        }

        // 新增的数据验证
        if (row._isNew) {
          if (!row.qcData) {
            ElMessage.warning("请填写所有新增数据的报告值");
            return;
          }
          newRows.push({
            materialItemPeriodId: props.selectedRow.materialItemPeriodId,
            itemId: props.selectedRow.itemId,
            qcData: parseFloat(row.qcData) || 0,
            status: row.status,
            remark: row.remark || ""
          });
        } else {
          // 编辑的数据：只收集修改过的字段
          const originalRow = editingTableData.value.find((r) => r.id === row.id);
          if (originalRow) {
            const hasChanges = row.qcData !== originalRow.qcData || row.status !== originalRow.status || row.remark !== originalRow.remark;

            if (hasChanges) {
              dataToSave.push({
                id: row.id,
                materialItemPeriodId: props.selectedRow.materialItemPeriodId,
                itemId: props.selectedRow.itemId,
                qcData: parseFloat(row.qcData) || 0,
                status: row.status,
                remark: row.remark || ""
              });
            }
          }
        }
      }

      // 如果没有任何修改
      if (dataToSave.length === 0 && newRows.length === 0) {
        ElMessage.info("没有数据需要保存");
        // 退出编辑模式
        tableRef.value.tableData.forEach((row) => {
          row._isEditing = false;
        });
        isEditing.value = false;
        editingTableData.value = [];
        return;
      }

      try {
        // 合并新增和更新的数据
        const allData = [...newRows, ...dataToSave];

        // 调用批量保存接口
        await jkf_saveOrUpdate(allData);

        const successMsg = [];
        if (newRows.length > 0) successMsg.push(`新增${newRows.length}条`);
        if (dataToSave.length > 0) successMsg.push(`修改${dataToSave.length}条`);
        ElMessage.success(`保存成功${successMsg.length > 0 ? "：" + successMsg.join("，") : ""}`);

        // 退出编辑模式
        tableRef.value.tableData.forEach((row) => {
          row._isEditing = false;
          delete row._isNew;
        });
        isEditing.value = false;
        editingTableData.value = [];

        // 刷新表格数据
        refreshTable();

        // 更新图表数据
        await updateChartData();
      } catch (error) {
        console.error("保存失败:", error);
        ElMessage.error("保存失败");
      }
      break;

    case "cancel":
      // 取消 - 批量取消
      if (!tableRef.value?.tableData) return;

      // 移除所有新增的行
      tableRef.value.tableData = tableRef.value.tableData.filter((row) => !row._isNew);

      // 恢复所有编辑行的原始数据
      tableRef.value.tableData.forEach((row) => {
        const originalRow = editingTableData.value.find((r) => r.id === row.id);
        if (originalRow) {
          Object.assign(row, originalRow);
        }
        row._isEditing = false;
      });

      isEditing.value = false;
      editingTableData.value = [];
      selectedTableRow.value = null;
      break;

    case "delete":
      // 删除
      if (!selectedTableRow.value) return;
      try {
        await ElMessageBox.confirm("是否确实不再使用此条质控？", "提示", {
          type: "warning",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        });

        await jkf_delete({ id: selectedTableRow.value.id });
        ElMessage.success("删除成功");
        selectedTableRow.value = null;
        refreshTable();
        await updateChartData();
      } catch (e) {
        if (e !== "cancel") {
          console.error("删除失败:", e);
        }
      }
      break;

    case "outOfControl":
      // 失控处理 - 批量操作
      if (!tableRef.value?.tableData || tableRef.value.tableData.length === 0) {
        ElMessage.warning("暂无数据");
        return;
      }

      // 筛选出所有失控状态的数据
      const outOfControlData = tableRef.value.tableData.filter((row) => row.outOfControlFlag === 2);

      if (outOfControlData.length === 0) {
        ElMessage.info("当前没有失控数据需要处理");
        return;
      }

      try {
        await ElMessageBox.confirm(`检测到 ${outOfControlData.length} 条失控数据，是否进行批量处理？`, "失控处理确认", {
          type: "warning",
          confirmButtonText: "确定处理",
          cancelButtonText: "取消",
          distinguishCancelAndClose: true
        });

        // 提取表格数据中的 id 数组
        const insQcPeriodResultIds = outOfControlData.map((row) => row.id);
        // 跳转到失控处理页面，携带 id 数组
        if (switchZkComp) {
          switchZkComp("/skcl", { insQcPeriodResultIds });
        } else {
          ElMessage.warning("无法跳转到失控处理页面");
        }
      } catch (error) {
        if (error === "cancel" || error === "close") {
          // 用户取消操作
          return;
        }
        ElMessage.error("失控处理失败");
      }
      break;

    default:
      console.warn(`未知操作类型: ${type}`);
  }
};
const onTableRowClick = (row) => {
  // 编辑模式下阻止切换选中行
  // if (isEditing.value) {
  //   // ElMessage.warning("请先保存或取消当前操作");
  //   return;
  // }
  selectedTableRow.value = row;
};
// 获取状态颜色
const getStatusColor = (status) => {
   if (status===null || status===undefined) {
    return
  }
  const val = Number(status);
  const list = LOCAL_DICTS?.ZKZT_COLORS || [];
  const hit = list.find((x) => Number(x?.value) === val);
  return hit?.color || "#999";
};
watch(
  () => props.selectedRow,
  () => {
    refreshTable();
    isEditing.value = false;
  }
);

watch(
  () => props.dateRange,
  () => {
    refreshTable();
  }
);

onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss"></style>
