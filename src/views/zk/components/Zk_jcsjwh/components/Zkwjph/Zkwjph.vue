<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:38:51
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-29 10:36:16
 * @FilePath: \lis_web\src\views\zk\components\Zk_jcsjwh\components\Zkwjph\Zkwjph.vue
 * @Description: 质控物及批号管理
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：质控物列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAddZkw" :icon="Plus">新增</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="zkwQuery.keyword" placeholder="名称/厂家/简称" clearable @change="refreshZkwTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="zkwTableRef" class="flex-1" :columns="zkwColumns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="zkw_getTableList" @handleCurrentChange="onZkwRowClick">
            <template #isUsed="{ row }">
              <el-tag :type="row.isUsed === 1 ? 'success' : 'danger'" size="small">
                {{ row.isUsed === 1 ? "是" : "否" }}
              </el-tag>
            </template>
            <template #operate="{ row }">
              <el-button link size="small" type="primary" @click="handleEditZkw(row)">编辑</el-button>
              <el-button link size="small" type="danger" @click="handleDeleteZkw(row)">删除</el-button>
            </template>
            <template #detailedInfo-header="{ row }">
              <div class="flex items-center gap-2">
                <span>浓度水平123div</span>
              </div>
            </template>
            <template #concentrationLevel-header="{ row }">
              <div class="flex items-center gap-2">
                <span>123</span>
              </div>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：批号列表 -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] border-l-[2px] border-l-[#f2f3f5] flex flex-col">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">质控物批号</div>
        </div>
        <div class="flex items-center justify-between mb-[12px]">
          <el-button type="primary" :icon="Plus" @click="handleAddPh" :disabled="!selectedZkw || !selectedZkw.id">新增</el-button>
          <el-input class="w-[300px]" v-model="phQuery.keyword" placeholder="批号名称" clearable @change="refreshPhTable(true)" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="phTableRef" class="flex-1" :columns="phColumns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="ph_getTableList">
            <template #operate="{ row }">
              <el-button link size="small" type="primary" @click="handleEditPh(row)">编辑</el-button>
              <el-button link size="small" type="danger" @click="handleDeletePh(row)">删除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- 新增/编辑质控物弹框 -->
    <Dialog_add_zkw ref="dialogZkwRef" @success="onZkwSaveSuccess" />

    <!-- 新增/编辑批号弹框 -->
    <Dialog_add_zkw_ph ref="dialogPhRef" @success="onPhSaveSuccess" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_add_zkw from "./components/Dialog_add_zkw.vue";
import Dialog_add_zkw_ph from "./components/Dialog_add_zkw_ph.vue";

// ============== 质控物相关 ==============
const zkwQuery = reactive({ keyword: "" });
const zkwTableRef = ref();
const selectedZkw = ref(null);

// 质控物列表列配置
const zkwColumns = computed(() => {
  let fixedHeader = [
    { prop: "zkwName", label: "质控物名称", minWidth: 140, showOverflowTooltip: true },
    { prop: "standardCode", label: "标准编码", minWidth: 120, showOverflowTooltip: true },
    { prop: "shortName", label: "简称", minWidth: 100, showOverflowTooltip: true },
    { prop: "manufacturer", label: "厂家", minWidth: 120, showOverflowTooltip: true }
  ];
  //动态内容 后端返回
  let headerList = [
    {
      YIQI: "仪器1",
      YIQI_PROPS: "batch1",
      ID: 1,
      PH: "批号1",
      CONCENTRATION_LEVEL: "浓度水平1",
      CHILDREN: [
        { prop: `reportValue_1`, label: "报告值", width: 100 },
        { prop: `targetValue_1`, label: "靶值", width: 100 }
      ]
    },
    {
      YIQI: "仪器2",
      YIQI_PROPS: "batch2",
      ID: 2,
      PH: "批号2",
      CONCENTRATION_LEVEL: "浓度水平2",
      CHILDREN: [
        { prop: `reportValue_2`, label: "报告值", width: 100 },
        { prop: `targetValue_2`, label: "靶值", width: 100 }
      ]
    },
    {
      YIQI: "仪器3",
      YIQI_PROPS: "batch3",
      ID: 3,
      PH: "批号3",
      CONCENTRATION_LEVEL: "浓度水平3",
      CHILDREN: [
        { prop: `reportValue_3`, label: "报告值", width: 100 },
        { prop: `targetValue_3`, label: "靶值", width: 100 }
      ]
    }
  ];
  let dynamicHeader = headerList.map((item, index) => {
    return {
      prop: item.YIQI_PROPS,
      headerClassName: `batch-header-batch${item.ID}`,
      label: `${item.YIQI}-${item.PH}-${item.CONCENTRATION_LEVEL}`,
      width: 100,
      children: item.CHILDREN
    };
  });
  return [
    // 多级表头：将相关字段分组到"详细信息"下
    ...fixedHeader,
    ...dynamicHeader,
    { prop: "operate", label: "操作", width: 140, fixed: "right" }
  ];
});

// 质控物列表查询接口
const zkw_getTableList = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时删除此区域 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟搜索过滤
      const keyword = zkwQuery.keyword?.toLowerCase() || "";
      const allData = [
        {
          id: 3,
          zkwName: "伯乐质控物",
          standardCode: "BR-7600",
          shortName: "伯乐7600",
          manufacturer: "伯乐生命",
          batch1: "H",
          isUsed: 1
        },
        {
          id: 4,
          zkwName: "罗氏质控品Level1",
          standardCode: "RC-QC-L1",
          shortName: "罗氏L1",
          manufacturer: "罗氏诊断",

          batch1: "L",
          reportValue_1: "36",
          targetValue_1: "35.002",

          batch2: "L",
          reportValue_2: "18",
          targetValue_2: "17",
          
          batch3: "L",
          reportValue_3: "18",
          targetValue_3: "17",
          isUsed: 0
        }
      ];

      // 搜索过滤
      const filteredData = keyword ? allData.filter((item) => item.zkwName.toLowerCase().includes(keyword) || item.manufacturer.toLowerCase().includes(keyword) || item.shortName.toLowerCase().includes(keyword)) : allData;

      // 分页（useTable 传递的是 pageNum/pageIndex 和 pageSize）
      const page = params?.pageNum || params?.pageIndex || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginatedData = filteredData.slice(start, end);

      resolve({
        code: 200,
        data: {
          records: paginatedData,
          total: filteredData.length,
          size: pageSize,
          current: page,
          pages: Math.ceil(filteredData.length / pageSize)
        }
      });
    }, 300);
  });
  // ========== 📌 MOCK 数据结束 ==========

  // 🔥 真实接口调用（联调时取消注释）
  // return await api.zkw_getList({ ...params, ...zkwQuery });
};

// 刷新质控物列表
const refreshZkwTable = async (reset = false) => {
  await zkwTableRef.value?.getList({ keyword: zkwQuery.keyword }, reset);
  //默认选中第一行
  if (zkwTableRef.value?.tableData?.length > 0) {
    zkwTableRef.value?.elTableRef?.setCurrentRow(zkwTableRef.value?.tableData?.[0]);
    selectedZkw.value = zkwTableRef.value?.tableData?.[0];
  }
};

// 质控物行点击事件
const onZkwRowClick = (row) => {
  selectedZkw.value = row;
  // 选中质控物后，刷新批号列表
  refreshPhTable(true);
};

// 新增质控物
const handleAddZkw = () => {
  dialogZkwRef.value?.open();
};

// 编辑质控物
const handleEditZkw = (row) => {
  dialogZkwRef.value?.open(row);
};

// 删除质控物
const handleDeleteZkw = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前质控物？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // const res = await api.zkw_delete({ id: row.id });
    // if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("删除成功");
    refreshZkwTable();
    if (selectedZkw.value?.id === row.id) {
      selectedZkw.value = null;
      refreshPhTable(true);
    }
    // }
  } catch (e) {
    // 用户取消
  }
};

// 质控物保存成功回调
const onZkwSaveSuccess = () => {
  refreshZkwTable();
};

const dialogZkwRef = ref();

// ============== 批号相关 ==============
const phQuery = reactive({ keyword: "" });
const phTableRef = ref();

// 批号列表列配置
const phColumns = [
  { prop: "phName", label: "批号名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "validDate", label: "有效日期", minWidth: 120 },
  { prop: "startUseDate", label: "开始使用日期", minWidth: 130 },
  { prop: "endDate", label: "截至日期", minWidth: 120 },
  { prop: "operate", label: "操作", width: 140, fixed: "right" }
];

// 批号列表查询接口
const ph_getTableList = async (params) => {
  if (!selectedZkw.value || !selectedZkw.value.id) {
    return { code: 200, data: { list: [], total: 0 } };
  }

  // ========== 📌 MOCK 数据开始 - 联调时删除此区域 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const keyword = phQuery.keyword?.toLowerCase() || "";
      const zkwId = selectedZkw.value.id;

      // 模拟不同质控物的批号数据
      const mockDataMap = {
        1: [
          // 朗道质控血清L1
          {
            id: 101,
            zkwId: 1,
            phName: "20250811",
            validDate: "2025/12/31",
            startUseDate: "2025/08/11",
            endDate: "2025/12/31"
          },
          {
            id: 102,
            zkwId: 1,
            phName: "20250615",
            validDate: "2025/10/15",
            startUseDate: "2025/06/15",
            endDate: "2025/10/15"
          },
          {
            id: 103,
            zkwId: 1,
            phName: "20250320",
            validDate: "2025/08/20",
            startUseDate: "2025/03/20",
            endDate: "2025/08/20"
          }
        ],
        2: [
          // 朗道质控血清L2
          {
            id: 201,
            zkwId: 2,
            phName: "20250901",
            validDate: "2026/01/01",
            startUseDate: "2025/09/01",
            endDate: "2026/01/01"
          },
          {
            id: 202,
            zkwId: 2,
            phName: "20250701",
            validDate: "2025/11/01",
            startUseDate: "2025/07/01",
            endDate: "2025/11/01"
          }
        ],
        3: [
          // 伯乐质控物
          {
            id: 301,
            zkwId: 3,
            phName: "BR2024120",
            validDate: "2025/12/01",
            startUseDate: "2024/12/01",
            endDate: "2025/12/01"
          },
          {
            id: 302,
            zkwId: 3,
            phName: "BR2024080",
            validDate: "2025/08/01",
            startUseDate: "2024/08/01",
            endDate: "2025/08/01"
          },
          {
            id: 303,
            zkwId: 3,
            phName: "BR2024050",
            validDate: "2025/05/01",
            startUseDate: "2024/05/01",
            endDate: "2025/05/01"
          }
        ],
        4: [
          // 罗氏质控品Level1
          {
            id: 401,
            zkwId: 4,
            phName: "RC20250715",
            validDate: "2026/01/15",
            startUseDate: "2025/07/15",
            endDate: "2026/01/15"
          }
        ],
        5: [
          // 西门子质控物高值
          {
            id: 501,
            zkwId: 5,
            phName: "SM2024H001",
            validDate: "2025/10/01",
            startUseDate: "2024/10/01",
            endDate: "2025/10/01"
          },
          {
            id: 502,
            zkwId: 5,
            phName: "SM2024H002",
            validDate: "2025/11/15",
            startUseDate: "2024/11/15",
            endDate: "2025/11/15"
          }
        ]
      };

      const allData = mockDataMap[zkwId] || [];

      // 搜索过滤
      const filteredData = keyword ? allData.filter((item) => item.phName.toLowerCase().includes(keyword)) : allData;

      // 分页（useTable 传递的是 pageNum/pageIndex 和 pageSize）
      const page = params?.pageNum || params?.pageIndex || params?.currentPage || 1;
      const pageSize = params?.pageSize || 10;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginatedData = filteredData.slice(start, end);

      resolve({
        code: 200,
        data: {
          records: paginatedData,
          total: filteredData.length,
          size: pageSize,
          current: page,
          pages: Math.ceil(filteredData.length / pageSize)
        }
      });
    }, 200);
  });
  // ========== 📌 MOCK 数据结束 ==========

  // 🔥 真实接口调用（联调时取消注释）
  // return await api.ph_getList({
  //   ...params,
  //   ...phQuery,
  //   zkwId: selectedZkw.value.id
  // });
};

// 刷新批号列表
const refreshPhTable = (reset = false) => {
  phTableRef.value?.getList(
    {
      keyword: phQuery.keyword,
      zkwId: selectedZkw.value?.id
    },
    reset
  );
};

// 新增批号
const handleAddPh = () => {
  if (!selectedZkw.value || !selectedZkw.value.id) {
    ElMessage.warning("请先选择质控物");
    return;
  }
  dialogPhRef.value?.open(null, selectedZkw.value.id);
};

// 编辑批号
const handleEditPh = (row) => {
  dialogPhRef.value?.open(row, selectedZkw.value?.id);
};

// 删除批号
const handleDeletePh = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除当前批号？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用删除接口
    // const res = await api.ph_delete({ id: row.id });
    // if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("删除成功");
    refreshPhTable();
    // }
  } catch (e) {
    // 用户取消
  }
};

// 批号保存成功回调
const onPhSaveSuccess = () => {
  refreshPhTable();
};
onMounted(() => {
  refreshZkwTable(true);
});
const dialogPhRef = ref();
</script>

<style scoped lang="scss"></style>
