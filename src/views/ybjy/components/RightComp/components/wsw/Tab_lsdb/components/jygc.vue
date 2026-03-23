<template>
  <div class="jygc h-full flex overflow-hidden">
    <div class="left-panel w-[55%] flex flex-col">
      <div class="flex items-center gap-2 px-3 py-2 overflow-hidden">
        <div class="text-sm text-[#666] flex-shrink-0">检验过程</div>
        <el-select v-model="query.group" class="w-[140px]" placeholder="请选择" @change="handleGroupChange">
          <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
        <div class="text-sm text-[#666] flex-shrink-0">检验日期</div>
        <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" class="w-[240px]" />
        <el-button type="primary" @click="refreshLeft(true)">查询</el-button>
      </div>
      <div class="flex-1 px-3">
        <ShowTable ref="leftTableRef" class="h-full" :columns="leftColumns" :pagination-is-show="true" :index-type="true" :highlight-current-row="true" :get-list-api="getLeftListApi" @handleCurrentChange="handleLeftCurrentChange" />
      </div>
    </div>

    <div class="right-panel flex flex-col w-[45%]">
      <div class="px-3 py-2">
        <div class="text-sm font-semibold">结果列表</div>
      </div>
      <div class="flex-1">
        <ShowTable ref="rightTableRef" class="h-full" :columns="rightColumns" :pagination-is-show="false" :index-type="false" :get-list-api="getRightListApi" :empty-description="selectedLeftRow ? '暂无数据' : '请先选择左侧一行'" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
  import {
    lsdb_left_list, // 检验过程-查询历史样本（左侧列表）
    tab_column_property, // 查询 table 下的列表的列属性
    tp_list, // 涂片-列表
    jz_list, // 接种-列表
    pygc_list, // 培养观察-列表
    jd_list // 鉴定-列表
  } from "@/api/server/ybjy/ybjy_right_wsw.js";
const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
   groupId: {
    type: [String, Number],
    default: ""
  }, //检验组id
});

const leftTableRef = ref();
const rightTableRef = ref();

const query = reactive({
  group: "TP",
  dateRange: [dayjs().add(-30, "day").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]
});

const groupOptions = [
  { label: "涂片", value: "TP" },
  { label: "接种", value: "JZ" },
  { label: "培养观察", value: "PYGC" },
  { label: "鉴定", value: "JD" },
];

const selectedLeftRow = ref(null);

const leftColumns = [
  { prop: "testGroup", label: "小组", minWidth: 80 },
  { prop: "inspectionTime", label: "检验日期", minWidth: 140 },
  { prop: "sampleNo", label: "样本号", minWidth: 90 },
  { prop: "barCode", label: "条码号", minWidth: 90 },
];

const rightColumns = ref([]);

const getLeftListApi = async (params) => {
  const page = Number(params?.page ?? params?.pageNum ?? params?.currentPage ?? params?.pageIndex ?? 1);
  const size = Number(params?.size ?? params?.pageSize ?? 10);

  try {
    const res = await lsdb_left_list({
      sampleId: props.sampleData?.id || null,
      startTime: query.dateRange?.[0] || "",
      endTime: query.dateRange?.[1] || "",
      pageNum: page,
      pageSize: size
    });
    
    if (res?.code === 0 || res?.code === 200) {
      const data = res.data || {};
      const records = data.records || [];    
      return {
        code: 200,
        data: {
          records: records,
          total: data.total || records.length,
        }
      };
    } else {
      return {
        code: 200,
        data: {
          records:[],
          total: 0,
        }
      };
    }
  } catch (error) {
    return {
      code: 200,
      data: {
        records:[],
        total: 0,
      }
    };
  }
};

const getRightListApi = async (params) => {
  // 必须同时有检验过程和选中行才能查询
  if (!selectedLeftRow.value || !query.group) {
    rightColumns.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  try {
    // 获取动态列
    const tableType = query.group; // 必传的检验过程
    const columnRes = await tab_column_property({
      tableType: tableType,
      sampleId: selectedLeftRow.value.id || null // 必传的选中行sampleId
    });

    let columns = [];
    if (columnRes?.code === 0 || columnRes?.code === 200) {
      const columnData = columnRes.data || [];
      if (columnData.length > 0) {
        // 只取列名和属性
        columns = columnData.map(col => ({
          prop: col.property,
          label: col.columnName,
          minWidth: 100
        }));
      }
    }

    // 如果接口返回空数据，使用mock数据
    if (columns.length === 0) {
      console.log("动态列接口返回空数据，使用mock数据");
      columns = []
    }

    // 更新右侧表格列配置
    rightColumns.value = columns;

    // 根据检验过程调用不同的数据接口
    let dataRes;
    const sampleId = selectedLeftRow.value.id || null;
    const groupId = props.groupId || null;

    switch (tableType) {
      case "TP":
        dataRes = await tp_list({ sampleId, groupId });
        break;
      case "JZ":
        dataRes = await jz_list({ sampleId, groupId });
        break;
      case "PYGC":
        dataRes = await pygc_list({ sampleId, groupId });
        break;
      case "JD":
        dataRes = await jd_list({ sampleId, groupId });
        break;
      default:
        throw new Error(`未知的检验过程类型: ${tableType}`);
    }

    // 处理数据接口返回结果
    if (dataRes?.code === 0 || dataRes?.code === 200) {
      const list = dataRes.data || [];
      return {
        code: 200,
        data: {
          records: list,
          total: list.length
        }
      };
    } else {
      console.error("获取数据列表失败:", dataRes?.message);
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }

  } catch (error) {
    console.error("获取右侧数据失败:", error);
    rightColumns.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

const refreshLeft = (reset = false) => {
  leftTableRef.value?.getList({}, reset);
};

const refreshRight = (reset = false) => {
  rightTableRef.value?.getList({}, reset);
};

const handleLeftCurrentChange = (row) => {
  selectedLeftRow.value = row || null;
  refreshRight(true);
};

const handleGroupChange = () => {
  // 检验过程变化时，如果已有选中行，刷新右侧表格
  if (selectedLeftRow.value) {
    refreshRight(true);
  }
};

onMounted(() => {
  refreshLeft(true);
});
</script>

<style scoped lang="scss">
.jygc {
  gap: 12px;
}
.left-panel {
  border-right: 1px solid #e5e6eb;
}
</style>