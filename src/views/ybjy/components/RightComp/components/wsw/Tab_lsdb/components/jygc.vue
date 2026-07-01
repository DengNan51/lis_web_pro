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
        <!-- JZ_PYGC 选项显示两个表格 -->
        <template v-if="query.group === 'JZ_PYGC'">
          <div class="flex flex-col h-full gap-2">
            <!-- 接种表格 -->
            <div class="flex-1 min-h-[200px]">
              <div class="px-3 py-1 bg-gray-50">
                <div class="text-sm font-medium">接种</div>
              </div>
              <div class="h-[calc(100%-32px)]">
                <ShowTable ref="inoculationTableRef" class="h-full" :columns="inoculationColumns" :pagination-is-show="false" :highlight-current-row="true" :index-type="false" :get-list-api="getInoculationListApi" :empty-description="selectedLeftRow ? '暂无数据' : '请先选择左侧一行'" @handleCurrentChange="handleInoculationCurrentChange" />
              </div>
            </div>
            <!-- 培养观察表格 -->
            <div class="flex-1 min-h-[200px]">
              <div class="px-3 py-1 bg-gray-50">
                <div class="text-sm font-medium">培养观察</div>
              </div>
              <div class="h-[calc(100%-32px)]">
                <ShowTable ref="cultureTableRef" class="h-full" :columns="cultureColumns" :pagination-is-show="false" :index-type="false" :get-list-api="getCultureListApi" :empty-description="selectedInoculationRow ? '暂无数据' : '请先选择接种行'" />
              </div>
            </div>
          </div>
        </template>
        <!-- 其他选项显示单个表格 -->
        <template v-else>
          <ShowTable ref="rightTableRef" class="h-full" :columns="rightColumns" :pagination-is-show="false" :index-type="false" :get-list-api="getRightListApi" :empty-description="selectedLeftRow ? '暂无数据' : '请先选择左侧一行'" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
  import {
    lsdb_left_list, // 检验过程-查询历史样本（左侧列表）
    tab_column_property_historical, // 查询 table 下的列表的列属性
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
const inoculationTableRef = ref();
const cultureTableRef = ref();

const query = reactive({
  group: "TP",
  dateRange: [dayjs().add(-30, "day").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]
});

const groupOptions = [
  { label: "涂片", value: "TP" },
  { label: "接种/培养观察", value: "JZ_PYGC" },
  { label: "鉴定", value: "JD" },
];

const selectedLeftRow = ref(null);
const selectedInoculationRow = ref(null);

const leftColumns = [
  { prop: "testGroup", label: "小组", minWidth: 80 },
  { prop: "inspectionTime", label: "检验日期", minWidth: 140 },
  { prop: "sampleNo", label: "样本号", minWidth: 90 },
  { prop: "barCode", label: "条码号", minWidth: 90 },
];

const rightColumns = ref([]);
const inoculationColumns = ref([]);
const cultureColumns = ref([]);

// 查询左边表格数据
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

// 查询右边非接种/培养观察动态列和表格数据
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
    const columnRes = await tab_column_property_historical({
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

//获取接种表格的动态列和表格数据
const getInoculationListApi = async (params) => {
  if (!selectedLeftRow.value) {
    inoculationColumns.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  try {
    // 获取接种动态列
    const columnRes = await tab_column_property_historical({
      tableType: "JZ",
      sampleId: selectedLeftRow.value.id || null
    });

    let columns = [];
    if (columnRes?.code === 0 || columnRes?.code === 200) {
      const columnData = columnRes.data || [];
      if (columnData.length > 0) {
        columns = columnData.map(col => ({
          prop: col.property,
          label: col.columnName,
          minWidth: 100
        }));
      }
    }

    inoculationColumns.value = columns;

    // 获取接种数据
    const sampleId = selectedLeftRow.value.id || null;
    const groupId = props.groupId || null;
    const dataRes = await jz_list({ sampleId, groupId });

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
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
  } catch (error) {
    console.error("获取接种数据失败:", error);
    inoculationColumns.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

// 获取培养观察表格的动态列和表格数据
const getCultureListApi = async (params) => {
  if (!selectedInoculationRow.value) {
    cultureColumns.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  try {
    // 获取培养观察动态列
    const columnRes = await tab_column_property_historical({
      tableType: "PY",
      sampleId: selectedLeftRow.value?.id || null
    });

    let columns = [];
    if (columnRes?.code === 0 || columnRes?.code === 200) {
      const columnData = columnRes.data || [];
      if (columnData.length > 0) {
        columns = columnData.map(col => ({
          prop: col.property,
          label: col.columnName,
          minWidth: 100
        }));
      }
    }

    cultureColumns.value = columns;

    // 获取培养观察数据，需要传入接种行ID
    const inoculationId = selectedInoculationRow.value.id || null;
    const groupId = props.groupId || null;
    const sampleId = selectedLeftRow.value?.id || null;
    const dataRes = await pygc_list({ inoculationId, groupId, sampleId });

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
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
  } catch (error) {
    console.error("获取培养观察数据失败:", error);
    cultureColumns.value = [];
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

// 接种表格刷新后，默认选中首行并驱动培养观察列表刷新
const autoSelectFirstInoculationRow = async () => {
  await nextTick();
  const firstRow = inoculationTableRef.value?.tableData?.[0] || null;
  selectedInoculationRow.value = firstRow;
  inoculationTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  refreshCulture(true);
};

const refreshInoculation = async (reset = false, autoSelectFirst = false) => {
  await inoculationTableRef.value?.getList({}, reset);
  if (autoSelectFirst) {
    await autoSelectFirstInoculationRow();
  }
};

const refreshCulture = (reset = false) => {
  cultureTableRef.value?.getList({}, reset);
};

const handleLeftCurrentChange = async (row) => {
  selectedLeftRow.value = row || null;
  selectedInoculationRow.value = null; // 清空接种选中行
  
  if (query.group === 'JZ_PYGC') {
    // JZ_PYGC 选项刷新接种表格后，默认选中第一行
    await refreshInoculation(true, true);
  } else {
    // 其他选项刷新单个表格
    refreshRight(true);
  }
};

const handleInoculationCurrentChange = (row) => {
  console.log(row,'rowwwww');
  
  selectedInoculationRow.value = row || null;
  refreshCulture(true);
};

const handleGroupChange = async () => {
  // 检验过程变化时，如果已有选中行，刷新右侧表格
  if (selectedLeftRow.value) {
    if (query.group === 'JZ_PYGC') {
      // JZ_PYGC 需要刷新接种并默认选中第一行
      selectedInoculationRow.value = null;
      await refreshInoculation(true, true);
    } else {
      // 其他选项刷新单个表格
      refreshRight(true);
    }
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
