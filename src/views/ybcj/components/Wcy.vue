<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样页面
 * 
 * 【MOCK 数据使用说明】
 * 1. 当前使用 MOCK 数据进行开发测试
 * 2. 切换到真实接口方法：
 *    - 将 useMock 变量改为 false（第 90 行）
 *    - 删除所有带 "MOCK 数据开始/结束" 注释的代码块
 *    - 删除所有带 "MOCK 模式 - 后期删除" 注释的代码块
 * 3. MOCK 数据支持关键字搜索和分页功能
-->
<template>
  <div 
    class="h-full w-full flex flex-col overflow-hidden relative"
    :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }"
  >
    <!-- 顶部搜索区域 - 居中布局 -->
    <div class="flex items-center justify-center gap-[12px] pt-[70px] pb-[58px]">
      <el-date-picker
        v-model="query.date"
        type="date"
        placeholder="2022/10/24"
        value-format="YYYY-MM-DD"
        class="w-[140px] !h-[50px]"
        @change="handleSearch"
        size="large"
      />
      <el-input
        v-model="query.keyword"
        placeholder="请输入关键字号/扫码查询"
        clearable
        class="w-[450px] h-[50px]"
        @change="handleSearch"
        size="large"
      >
      <template #prefix>
        <el-icon>
          <Search />
        </el-icon>
      </template>
      <template #append>
        <el-button type="primary" @click="handleSearch">查询</el-button>
      </template>
    </el-input>
      <el-button type="primary" size="large" @click="handleConfirmCollect" class="h-[50px]">确认条码</el-button>
      <el-button type="primary" size="large" @click="handleEditData" class="h-[50px]">重打条码</el-button>
      <el-button type="primary" size="large" @click="handleSampleCollect" class="h-[50px]">样本采集</el-button>
    </div>

    <!-- 表格区域 - 白色卡片 -->
    <div class="h-[540px] overflow-hidden w-[1272px] ml-auto mr-auto pb-10">
      <div class="h-full bg-white/80 rounded-2xl overflow-hidden shadow-lg p-[16px]">
        <ShowTable
          ref="tableRef"
          :columns="columns"
          :highlight-current-row="false"
          :pagination-is-show="true"
          :get-list-api="getListApi"
          :is-show-selection="true"
          :index-type="true"
          @selection-change="handleSelectionChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import ShowTable from '@/components/showTable/index.vue';
import { ybcj_wcy_getTableList, ybcj_wcy_confirm, ybcj_wcy_updateInfo } from '@/api/server/ybcj/ybcj.js';
import bgImage from '@/assets/image/ybcj_view/ybcj_bg.png';

const tableRef = ref();
const selectedRows = ref([]);

const query = reactive({
  date: '',
  keyword: ''
});

const columns = [
  { prop: 'barcode', label: '条码编号', minWidth: 140 },
  { prop: 'bedNo', label: '床号', minWidth: 60 },
  { prop: 'inpatientNo', label: '住院', minWidth: 80 },
  { prop: 'patientName', label: '姓名', minWidth: 100 },
  { prop: 'tubeType', label: '分别管类型', minWidth: 100 },
  { prop: 'barcodeLocation', label: '条形码所', minWidth: 100 },
  { prop: 'sampleType', label: '样本类型', minWidth: 100 },
  { prop: 'applyTime', label: '申请项目', minWidth: 100 }
];

// ==================== MOCK 数据开始 - 后期删除 ====================
const useMock = true; // 改为 false 使用真实接口

const mockData = {
  total: 50,
  list: [
    { id: 1, barcode: '2022102400001', bedNo: '101', inpatientNo: 'ZY20221024001', patientName: '张三', tubeType: '红管', barcodeLocation: '采血台A', sampleType: '静脉血', applyTime: '血常规' },
    { id: 2, barcode: '2022102400002', bedNo: '102', inpatientNo: 'ZY20221024002', patientName: '李四', tubeType: '紫管', barcodeLocation: '采血台B', sampleType: '静脉血', applyTime: '生化检验' },
    { id: 3, barcode: '2022102400003', bedNo: '103', inpatientNo: 'ZY20221024003', patientName: '王五', tubeType: '黄管', barcodeLocation: '采血台A', sampleType: '静脉血', applyTime: '肝功能' },
    { id: 4, barcode: '2022102400004', bedNo: '104', inpatientNo: 'ZY20221024004', patientName: '赵六', tubeType: '蓝管', barcodeLocation: '采血台C', sampleType: '静脉血', applyTime: '凝血功能' },
    { id: 5, barcode: '2022102400005', bedNo: '105', inpatientNo: 'ZY20221024005', patientName: '刘七', tubeType: '绿管', barcodeLocation: '采血台B', sampleType: '静脉血', applyTime: '肾功能' },
    { id: 6, barcode: '2022102400006', bedNo: '106', inpatientNo: 'ZY20221024006', patientName: '陈八', tubeType: '红管', barcodeLocation: '采血台A', sampleType: '静脉血', applyTime: '血常规' },
    { id: 7, barcode: '2022102400007', bedNo: '107', inpatientNo: 'ZY20221024007', patientName: '杨九', tubeType: '紫管', barcodeLocation: '采血台C', sampleType: '静脉血', applyTime: '血型鉴定' },
    { id: 8, barcode: '2022102400008', bedNo: '108', inpatientNo: 'ZY20221024008', patientName: '周十', tubeType: '黄管', barcodeLocation: '采血台B', sampleType: '静脉血', applyTime: '生化检验' },
    { id: 9, barcode: '2022102400009', bedNo: '109', inpatientNo: 'ZY20221024009', patientName: '吴十一', tubeType: '红管', barcodeLocation: '采血台A', sampleType: '静脉血', applyTime: '血常规' },
    { id: 10, barcode: '2022102400010', bedNo: '110', inpatientNo: 'ZY20221024010', patientName: '郑十二', tubeType: '蓝管', barcodeLocation: '采血台C', sampleType: '静脉血', applyTime: '凝血功能' }
  ]
};

const getMockData = (pageNum, pageSize, keyword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = mockData.list;
      
      // 关键字过滤
      if (keyword) {
        filteredList = filteredList.filter(item => 
          item.barcode.includes(keyword) || 
          item.patientName.includes(keyword) ||
          item.inpatientNo.includes(keyword)
        );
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
    }, 300); // 模拟网络延迟
  });
};
// ==================== MOCK 数据结束 - 后期删除 ====================

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const keyword = query.keyword;
  const date = query.date;
  
  // MOCK 数据模式 - 后期删除这个判断，直接使用真实接口
  if (useMock) {
    return await getMockData(pageNum, pageSize, keyword);
  }
  
  // 真实接口
  const res = await ybcj_wcy_getTableList({ 
    pageNum, 
    pageSize, 
    keyword,
    date
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

const handleConfirmCollect = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning('请选择要确认采集的记录');
    return;
  }
  
  try {
    const ids = selectedRows.value.map(row => row.id);
    
    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise(resolve => setTimeout(resolve, 500));
      ElMessage.success(`已确认 ${ids.length} 条记录的条码`);
      handleSearch();
      return;
    }
    
    // 真实接口
    await ybcj_wcy_confirm({ ids });
    ElMessage.success('确认采集成功');
    handleSearch();
  } catch (error) {
    console.error('确认采集失败:', error);
    ElMessage.error(error?.message || '确认采集失败');
  }
};

const handleEditData = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning('请选择要操作的记录');
    return;
  }
  if (selectedRows.value.length > 1) {
    ElMessage.warning('只能选择一条记录进行操作');
    return;
  }
  
  try {
    const row = selectedRows.value[0];
    
    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise(resolve => setTimeout(resolve, 500));
      ElMessage.success(`已重打条码: ${row.barcode}`);
      return;
    }
    
    // 真实接口
    await ybcj_wcy_updateInfo({ id: row.id });
    ElMessage.success('操作成功');
    handleSearch();
  } catch (error) {
    console.error('操作失败:', error);
    ElMessage.error(error?.message || '操作失败');
  }
};

const handleSampleCollect = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning('请选择要采集的记录');
    return;
  }
  
  try {
    const ids = selectedRows.value.map(row => row.id);
    
    // MOCK 模式 - 后期删除
    if (useMock) {
      await new Promise(resolve => setTimeout(resolve, 500));
      ElMessage.success(`已完成 ${ids.length} 条记录的样本采集`);
      handleSearch();
      return;
    }
    
    // 真实接口
    ElMessage.success('样本采集成功');
    handleSearch();
  } catch (error) {
    console.error('样本采集失败:', error);
    ElMessage.error(error?.message || '样本采集失败');
  }
};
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
