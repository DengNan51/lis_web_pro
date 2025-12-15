<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样页面
 * 
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden relative" :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
    <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center pt-[70px] pb-[58px]">
      <el-date-picker v-model="query.date" type="date" placeholder="2022/10/24" value-format="YYYY-MM-DD" class="w-[140px] !h-[50px]" @change="handleSearch" size="large" />
      <el-input v-model="query.keyword" placeholder="请输入关键字号/扫码查询" clearable class="w-[450px] h-[50px] ml-[12px] mr-[12px]" @change="handleSearch" size="large">
        <template #prefix>
          <el-icon>
            <Search />
          </el-icon>
        </template>
        <template #append>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </template>
      </el-input>
      <el-button type="primary" size="large" @click="handle_qrtm" class="h-[50px]">确认条码</el-button>
      <el-button type="primary" size="large" @click="handle_zdzb" class="h-[50px]">重打条码</el-button>
      <el-button type="primary" size="large" @click="handle_qrcc" class="h-[50px]">确认采集</el-button>
    </div>

    <!-- 表格区域 - 白色卡片 -->
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto p-[16px] bg-white/80 flex flex-col rounded-[12px]">
      <!-- 统计信息 -->
      <div class="flex items-center justify-between mb-[14px]">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2" v-for="(item,index) in tagCount" :key="index">
            <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
            <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
          </div>
        </div>
      </div>

      <!-- 表格区域 -->
      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="true" :index-type="true" @selection-change="handleSelectionChange">
          <template #sampleType="{ row }">
            <el-tag :color="row.sampleTypeColor" style="color: #fff" :hit="false">{{ row.sampleTypeName }}</el-tag>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_wcy_getTableList, ybcj_wcy_confirm, ybcj_wcy_updateInfo, public_tagColorAndCount } from "@/api/server/ybcj/ybcj.js";
import bgImage from "@/assets/image/ybcj_view/ybcj_bg.png";

const tableRef = ref();
const selectedRows = ref([]);

const query = reactive({
  date: "",
  keyword: ""
});

const columns = [
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "patientName", label: "姓名", minWidth: 140 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "tubeType", label: "分管类型", minWidth: 100 },
  { prop: "barcodeLocation", label: "采样量提示", minWidth: 100 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "applyTime", label: "申请项目", minWidth: 100 }
];
const tagCount = ref([]);

// 开发环境可切换为true使用Mock数据测试
const USE_MOCK = true;

// Mock数据
const mockData = {
  total: 50,
  list: [
    { id: 1, barcode: "2022102400001", patientName: "张三", gender: "男", age: "45", sampleType:1,sampleTypeColor:'#FCD34D',sampleTypeName: "红管", barcodeLocation: "采血台A", sampleType: "静脉血", applyTime: "血常规" },
    { id: 2, barcode: "2022102400002", patientName: "李四", gender: "女", age: "32", sampleType:2,sampleTypeColor:'#9CA3AF',sampleTypeName: "紫管", barcodeLocation: "采血台B", sampleType: "静脉血", applyTime: "生化检验" },
    { id: 3, barcode: "2022102400003", patientName: "王五", gender: "男", age: "58", sampleType:3,sampleTypeColor:'#FCA5A5',sampleTypeName: "黄管", barcodeLocation: "采血台A", sampleType: "静脉血", applyTime: "肝功能" },
    { id: 4, barcode: "2022102400004", patientName: "赵六", gender: "男", age: "67", sampleType:4,sampleTypeColor:'#F97316',sampleTypeName: "蓝管", barcodeLocation: "采血台C", sampleType: "静脉血", applyTime: "凝血功能" },
    { id: 5, barcode: "2022102400005", patientName: "刘七", gender: "女", age: "41", sampleType:5,sampleTypeColor:'#F97316',sampleTypeName: "绿管", barcodeLocation: "采血台B", sampleType: "静脉血", applyTime: "肾功能" },
    { id: 6, barcode: "2022102400006", patientName: "陈八", gender: "男", age: "29", sampleType:6,sampleTypeColor:'#FCD34D',sampleTypeName: "红管", barcodeLocation: "采血台A", sampleType: "静脉血", applyTime: "血常规" },
    { id: 7, barcode: "2022102400007", patientName: "杨九", gender: "女", age: "54", sampleType:7,sampleTypeColor:'#9CA3AF',sampleTypeName: "紫管", barcodeLocation: "采血台C", sampleType: "静脉血", applyTime: "血型鉴定" },
    { id: 8, barcode: "2022102400008", patientName: "周十", gender: "男", age: "36", sampleType:8,sampleTypeColor:'#FCA5A5',sampleTypeName: "黄管", barcodeLocation: "采血台B", sampleType: "静脉血", applyTime: "生化检验" },
    { id: 9, barcode: "2022102400009", patientName: "吴十一", gender: "女", age: "48", sampleType:9,sampleTypeColor:'#F97316',sampleTypeName: "红管", barcodeLocation: "采血台A", sampleType: "静脉血", applyTime: "血常规" },
    { id: 10, barcode: "2022102400010", patientName: "郑十二", gender: "男", age: "63", sampleType:10,sampleTypeColor:'#FCD34D',sampleTypeName: "蓝管", barcodeLocation: "采血台C", sampleType: "静脉血", applyTime: "凝血功能" }
  ]
};

const getMockData = (pageNum, pageSize, keyword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = mockData.list;

      if (keyword) {
        filteredList = filteredList.filter((item) => item.barcode.includes(keyword) || item.patientName.includes(keyword));
      }

      const start = (pageNum - 1) * pageSize;
      const end = start + pageSize;
      const pagedList = filteredList.slice(start, end);

      resolve({
        code: 200,
        data: {
          total: filteredList.length,
          records: pagedList
        }
      });
    }, 300);
  });
};

// 获取列表数据
const getListApi = async (params) => {
  if (USE_MOCK) {
    return await getMockData(params?.currentPage || 1, params?.pageSize || 20, query.keyword);
  }

  return await ybcj_wcy_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: query.keyword,
    date: query.date
  });
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  if (USE_MOCK) {
    tagCount.value = [
      { name: "粪便", color: "#FCD34D", count: 210 },
      { name: "尿液", color: "#9CA3AF", count: 100 },
      { name: "血液", color: "#FCA5A5", count: 420 },
      { name: "痰液", color: "#F97316", count: 10 },
      { name: "呕吐物", color: "#F97316", count: 5 }
    ];
    return;
  }

  const res = await public_tagColorAndCount({});
  tagCount.value = res.data;
};
// 查询
const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 通用操作处理（抽取公共逻辑）
const handleOperation = async (operationName, apiFunction, options = {}) => {
  const { requireSingle = false, successMessage = "操作成功" } = options;

  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要操作的记录");
    return;
  }

  if (requireSingle && selectedRows.value.length > 1) {
    ElMessage.warning("只能选择一条记录进行操作");
    return;
  }

  try {
    if (USE_MOCK) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      ElMessage.success(successMessage);
      handleSearch();
      return;
    }

    const ids = selectedRows.value.map((row) => row.id);
    const params = requireSingle ? { id: ids[0] } : { ids };
    await apiFunction(params);

    ElMessage.success(successMessage);
    handleSearch();
  } catch (error) {
    console.error(`${operationName}失败:`, error);
    ElMessage.error(error?.message || `${operationName}失败`);
  }
};

// 确认条码
const handle_qrtm = () => {
  handleOperation("确认条码", ybcj_wcy_confirm, {
    successMessage: "确认条码成功"
  });
};

// 重打条码
const handle_zdzb = () => {
  handleOperation("重打条码", ybcj_wcy_updateInfo, {
    requireSingle: true,
    successMessage: "重打条码成功"
  });
};

// 确认采集
const handle_qrcc = () => {
  handleOperation("确认采集", ybcj_wcy_confirm, {
    successMessage: "确认采集成功"
  });
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped lang="scss">
/* 表格样式优化 */
:deep(.el-table) {
  background: #fff;
  border: 1px solid #e5e6eb;
}

:deep(.el-table__header-wrapper) {
  background: #f9fafb;
}

:deep(.el-table th) {
  background-color: #f9fafb;
  color: #333;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid #e5e6eb;
}

:deep(.el-table td) {
  border-bottom: 1px solid #f2f3f5;
  color: #606266;
  font-size: 14px;
}

:deep(.el-table__body tr:hover > td) {
  background-color: #f9fafb;
}

/* 按钮样式 */
:deep(.el-button--primary) {
  background-color: #4361ee;
  border-color: #4361ee;
  font-weight: 500;
  padding: 0 28px;
  border-radius: 10px;
  box-shadow: 0 2px 8px 0 rgba(67, 97, 238, 0.2);
  font-size: 16px;
  border: none;
}

:deep(.el-button--primary:hover) {
  background-color: #5771f0;
  border-color: #5771f0;
  box-shadow: 0 4px 12px 0 rgba(67, 97, 238, 0.3);
}

/* 日期选择器样式 */
:deep(.el-date-editor) {
  background-color: #fff;
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  border: none;
}

:deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none;
  border-radius: 10px;
}

/* 搜索框样式 */
:deep(.el-input__wrapper) {
  background-color: #fff;
  box-shadow: none;
  border-radius: 10px 0 0 10px;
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
  padding: 0 30px;
  height: 100%;
  border-radius: 0 10px 10px 0;
}

:deep(.el-input-group__append .el-button:hover) {
  background-color: #5771f0;
}

/* 整个搜索框容器阴影 */
:deep(.el-input--large) {
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}

/* 分页样式 */
:deep(.el-pagination) {
  margin-top: 16px;
  justify-content: center;
}
</style>
