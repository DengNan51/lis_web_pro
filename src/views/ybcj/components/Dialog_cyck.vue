<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 13:40:00
 * @Description: 采样窗口弹窗组件
 * 
 * 【MOCK 数据使用说明】
 * 1. 当前使用 MOCK 数据进行开发测试
 * 2. 切换到真实接口方法：
 *    - 将 useMock 变量改为 false
 *    - 删除所有带 "MOCK 数据开始/结束" 注释的代码块
 *    - 删除所有带 "MOCK 模式 - 后期删除" 注释的代码块
-->
<template>
  <el-dialog v-model="visible" title="采样" width="90%" :close-on-click-modal="false" destroy-on-close>
    <!-- 顶部筛选区域 -->
    <div class="flex items-center justify-center gap-3 mb-4 bg-[#fff] px-4 py-3 rounded">
      <div class="flex items-center gap-3">
        <el-date-picker v-model="query.date" type="date" placeholder="2025-10-10" value-format="YYYY-MM-DD" class="w-[140px] !h-[40px]" size="default" />
        <el-input v-model="query.keyword" placeholder="请输入入条码号" clearable class="w-[280px] h-[40px]" size="default" @keyup.enter="handleSearch">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="handleSearch" class="h-[40px]">查询</el-button>
          </template>
        </el-input>
      </div>

      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handleConfirmBarcode" class="h-[40px]">确认条码</el-button>
        <el-button type="primary" @click="handleConfirmSample" class="h-[40px]">确认采样</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="h-[500px] overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" @selection-change="handleSelectionChange" />
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const tableRef = ref();
const selectedRows = ref([]);
const currentIds = ref([]);

const query = reactive({
  date: "",
  keyword: ""
});

const columns = [
  { prop: "barcode", label: "条号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "tubeType", label: "分管类型", minWidth: 100 },
  { prop: "sampleSource", label: "样板来源", minWidth: 120 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "testItem", label: "申请项目", minWidth: 140, showOverflowTooltip: true }
];

// ==================== MOCK 数据开始 - 后期删除 ====================
const useMock = true; // 改为 false 使用真实接口

const mockData = {
  total: 15,
  list: [
    {
      id: 1,
      barcode: "MYZ2506180424",
      patientName: "张三",
      gender: "男",
      age: 20,
      tubeType: "黄管",
      sampleSource: "住院",
      sampleType: "尿液",
      testItem: "尿常规"
    },
    {
      id: 2,
      barcode: "MYZ2506180425",
      patientName: "李四",
      gender: "男",
      age: 88,
      tubeType: "紫管",
      sampleSource: "门诊",
      sampleType: "血液",
      testItem: "血常规"
    },
    {
      id: 3,
      barcode: "MYZ2506180426",
      patientName: "王五",
      gender: "男",
      age: 20,
      tubeType: "红管",
      sampleSource: "住院",
      sampleType: "血液",
      testItem: "肝功能"
    },
    {
      id: 4,
      barcode: "MYZ2506180427",
      patientName: "赵六",
      gender: "男",
      age: 20,
      tubeType: "绿管",
      sampleSource: "急诊",
      sampleType: "血液",
      testItem: "肾功能"
    },
    {
      id: 5,
      barcode: "MYZ2506180428",
      patientName: "钱七",
      gender: "男",
      age: 40,
      tubeType: "红管",
      sampleSource: "住院",
      sampleType: "血液",
      testItem: "血常规,凝血功能"
    }
  ]
};

const getMockData = (pageNum, pageSize, keyword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = mockData.list;

      // 关键字过滤
      if (keyword) {
        filteredList = filteredList.filter((item) => item.patientName.includes(keyword) || item.barcode.includes(keyword));
      }

      // 分页
      const start = (pageNum - 1) * pageSize;
      const end = start + pageSize;
      const pagedList = filteredList.slice(start, end);

      resolve({
        code: 200,
        data: {
          total: filteredList.length,
          list: pagedList
        }
      });
    }, 300);
  });
};
// ==================== MOCK 数据结束 - 后期删除 ====================

const emits = defineEmits(["success"]);

// 打开弹窗
const openDialog = (ids) => {
  currentIds.value = ids || [];
  visible.value = true;

  // 重置查询条件
  query.date = "";
  query.keyword = "";

  // 延迟加载表格数据，确保弹窗已打开
  setTimeout(() => {
    tableRef.value?.getList({}, true);
  }, 100);
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const keyword = query.keyword;

  // MOCK 数据模式 - 后期删除这个判断
  if (useMock) {
    return await getMockData(pageNum, pageSize, keyword);
  }

  // 真实接口 - 根据实际接口调整
  // const res = await ybcj_cyck_getTableList({
  //   pageNum,
  //   pageSize,
  //   ...query,
  //   ids: currentIds.value
  // });
  // return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

const handleConfirmBarcode = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要确认的记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);

    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      ElMessage.success(`已确认 ${ids.length} 条记录的单号`);
      handleSearch();
      return;
    }

    // 真实接口
    // await ybcj_cyck_confirmBarcode({ ids });
    ElMessage.success("确认单号成功");
    handleSearch();
  } catch (error) {
    console.error("确认单号失败:", error);
    ElMessage.error(error?.message || "确认单号失败");
  }
};

const handleConfirmSample = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要确认的记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);

    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      ElMessage.success(`已确认 ${ids.length} 条记录的送样`);
      visible.value = false;
      emits("success");
      return;
    }

    // 真实接口
    // await ybcj_cyck_confirmSample({ ids });
    ElMessage.success("确认送样成功");
    visible.value = false;
    emits("success");
  } catch (error) {
    console.error("确认送样失败:", error);
    ElMessage.error(error?.message || "确认送样失败");
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  padding: 12px 20px;
  border-bottom: 1px solid #e5e7eb;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* 搜索框样式 */
:deep(.el-input__wrapper) {
  background-color: #fff;
//   box-shadow: none;
//   border-radius: 10px 0 0 10px;
  border: none;
  padding-left: 20px;
}

:deep(.el-input__inner) {
  color: #333;
  font-size: 15px;
}

:deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
  font-size: 15px;
}

:deep(.el-input__prefix) {
  color: #999;
  font-size: 18px;
  margin-right: 8px;
}

/* 搜索框右侧按钮组 */
:deep(.el-input-group__append) {
  background-color: #4361ee;
  border: none;
  border-radius: 0 10px 10px 0;
  padding: 0;
  box-shadow: none;
}

:deep(.el-input-group__append .el-button) {
  background-color: #4361ee;
  border: none;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  margin: 0;
//   padding: 0 30px;
  height: 100%;
}

:deep(.el-input-group__append .el-button:hover) {
  background-color: #5771f0;
}

/* 整个搜索框容器阴影 */
:deep(.el-input--large) {
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}
</style>
