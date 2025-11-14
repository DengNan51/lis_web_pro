<template>
  <div class="flex flex-col">
    <!-- 列表视图 -->
    <div class="flex-1 overflow-hidden flex flex-col box-border">
      <div class="bg-[#f9fafb] px-[16px] py-[8px] rounded-[4px]">
        <el-form :model="dateil.searchForm" class="search-form">
          <el-form-item label="就诊ID">
            <el-input v-model="dateil.searchForm.visitId" placeholder="请输入就诊ID" clearable class="w-[180px]" />
          </el-form-item>
          <el-form-item label="患者姓名">
            <el-input v-model="dateil.searchForm.patientName" placeholder="请输入患者姓名" clearable class="w-[180px]" />
          </el-form-item>
          <el-form-item label="提醒日期">
            <el-date-picker
              v-model="dateil.searchForm.reminderDateRange"
              type="daterange"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              clearable
              class="w-[200px]"
              @change="handleDateRangeChange"
            />
          </el-form-item>
          <el-form-item label="涉及科室">
            <searchSelectVal
              v-model="dateil.searchForm.department"
              placeholder="请选择科室"
              clearable
              class="w-[240px]"
              :httpFn="listDepts"
              :sendData="{}"
              label="adm_dept_name"
              value="adm_dept_codg"
              listName="list"
              pageSizeKey="pageSize"
              pageKey="currentPage"
              :includeKeyword="false"
              multiple
              :collapse-tags="true"
              :collapse-tags-tooltip="true"
            />
          </el-form-item>
          <el-form-item label="状态">
            <searchSelectVal
              v-model="dateil.searchForm.status"
              placeholder="请选择状态"
              clearable
              class="w-[240px]"
              :httpFn="listValByCondition"
              :sendData="{ dicCode: 'OPT_STATUS' }"
              label="label"
              value="code"
              listName="list"
              pageSizeKey="pageSize"
              pageKey="currentPage"
              :includeKeyword="false"
              multiple
              :collapse-tags="true"
              :collapse-tags-tooltip="true"
              :defaults="[{ code: '6', label: '待处理' }]"
            />
          </el-form-item>
          <el-form-item label="医疗类别">
            <searchSelectVal
              v-model="dateil.searchForm.medicalCategory"
              placeholder="请选择医疗类别"
              clearable
              class="w-[240px]"
              :httpFn="listValByCondition"
              :sendData="{ dicCode: 'MED_TYPE' }"
              label="label"
              value="code"
              listName="list"
              pageSizeKey="pageSize"
              pageKey="currentPage"
              :includeKeyword="false"
              multiple
              :collapse-tags="true"
              :collapse-tags-tooltip="true"
              :defaults="medicalCategoryDefaults"
            />
          </el-form-item>
            <!--仅超级管理员显示-->
            <el-form-item label="机构" v-if="ssoStore.ssoData.data.is_admin">
             <el-select v-model="dateil.searchForm.medins_id" class="w-[200px]" clearable>
               <el-option v-for="i in medinsOpstions" :label="i.medinsName" :value="i.medinsCode" :key="i.medinsCode"></el-option>
             </el-select>
          </el-form-item>
          <el-form-item>
            <el-space>
              <hisButton text="查询" type="primary" :plain="false" @click="seach()" />
              <hisButton text="重置" :plain="true" @click="seach(true)" />
            </el-space>
          </el-form-item>
        </el-form>
      </div>
      <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
        <div class="py-[8px] text-[#333] text-base font-semibold">疑点列表</div>
        <el-table class="flex-1" :data="dateil.tableData" border>
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column show-overflow-tooltip prop="mdtrt_id" label="就诊ID" min-width="120" />
          <el-table-column show-overflow-tooltip prop="med_type_name" label="医疗类别" min-width="100" />
          <el-table-column show-overflow-tooltip prop="medins_name" label="医疗机构" min-width="180" />
          <el-table-column show-overflow-tooltip prop="curr_dept_name" label="涉及科室" min-width="120" />
          <el-table-column show-overflow-tooltip prop="patn_name" label="患者姓名" min-width="100" />
          <el-table-column show-overflow-tooltip prop="insutype_name" label="参保类型" min-width="100" />
          <el-table-column show-overflow-tooltip prop="gend_name" label="性别" width="80" />
          <el-table-column show-overflow-tooltip prop="age" label="年龄" width="80" />
          <el-table-column show-overflow-tooltip prop="setl_time" label="结算日期" width="120" />
          <el-table-column show-overflow-tooltip prop="warn_date" label="提醒日期" min-width="120">
            <template #default="{ row }">
              {{ row.warn_date ? row.warn_date.substring(0, 19) : "" }}
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="doubt_num" label="疑点数量" width="100" />
          <el-table-column show-overflow-tooltip prop="vola_amt" label="违规总金额" width="120" />
          <el-table-column show-overflow-tooltip prop="poolarea_name" label="参保地" min-width="120" />
          <el-table-column show-overflow-tooltip prop="opt_status_name" label="状态" min-width="100" />
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="handleViewDetail(row)">详情</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty class="h-full" description="暂无数据" />
          </template>
        </el-table>
        <Pagination :total="dateil.total" :page="dateil.searchForm.page" :size="dateil.searchForm.size" @onChange="onChange" />
      </div>
    </div>
    <!-- 详情弹框 -->
    <el-dialog
      class="left_dialog"
      v-model="dialogVisible"
      width="90%"
      style="padding: 0"
      title="疑点详情"
      destroy-on-close
      align-center
    >
      <div class="h-[85vh] overflow-y-auto py-2 px-4">
            <DetailComponent :detail-data="detailData" :source="sourceQuery" @back="handleBack" @refresh-data="handleRefreshDetailData" />
      </div>
      <template #footer>
        <div class="dialog-footer pb-4 pr-5">
          <!-- <el-button
            type="primary"
            @click="HandleShtg"
            v-if="detailsInfo.status == '0'"
            >审核通过</el-button
          > -->
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import hisButton from "@/components/hisButton/index.vue";
import DetailComponent from "./DetailComponent.vue";
import Pagination from "@/components/pagination/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { basic_baseOrg_getOptionByJobNo } from "@/api/api.js";
import { listValByCondition, listDepts, listDoubtfulPoints, queryDoubtPointDetail, queryDoubtPointDetailTest } from "@/api/shgl/sqtx/index.js";
import { ElMessage } from "element-plus";
import { useSso } from "@/stores/sso.js";

const ssoStore = useSso();
const route = useRoute();
const router = useRouter();

const sourceQuery = ref("ssrw");

const SEARCHFORM = () => {
  return {
    visitId: null, //就诊ID
    patientName: null, //患者姓名
    reminderDateRange: null, //提醒日期范围
    start_time: null, //开始时间
    end_time: null, //结束时间
    department: [], //涉及科室 - 多选
    status: ["6"], //状态 - 默认选中"待处理"
    medicalCategory: [], //医疗类别 - 默认全选
    medins_id:'',//机构
    page: 1,
    size: 20
  };
};
const showDetail = ref(false); // 视图切换状态
const dateil = reactive({
  // 搜索条件
  searchForm: SEARCHFORM(),
  tableData: [],
  total: 0
});
const dialogVisible = ref(false)
// 医疗类别默认选项数据
const medicalCategoryDefaults = [];

// 处理日期范围变化
const handleDateRangeChange = (dates) => {
  if (dates && dates.length === 2) {
    dateil.searchForm.start_time = dates[0];
    dateil.searchForm.end_time = dates[1];
  } else {
    dateil.searchForm.start_time = null;
    dateil.searchForm.end_time = null;
  }
  console.log("日期范围变化:", {
    start_time: dateil.searchForm.start_time,
    end_time: dateil.searchForm.end_time
  });
};

// 分页器
const onChange = ({ page, size }) => {
  console.log("page-size", page, size);
  dateil.searchForm.page = page;
  dateil.searchForm.size = size;
  getTableData();
};

// 构建查询参数
const buildQueryParams = () => {
  const params = {
    currentPage: dateil.searchForm.page,
    pageSize: dateil.searchForm.size,
    vola_data_type:'2',//检出违规数据类型 1.正常检出违规数据 2.灰度测试违规数据 
    init_link: "1" // 事前
  };

  // 可选参数
  if (dateil.searchForm.visitId) {
    params.mdtrt_id = dateil.searchForm.visitId;
  }
  if (dateil.searchForm.patientName) {
    params.patn_name = dateil.searchForm.patientName;
  }
  // 数组类型参数 - 直接传递数组
  if (dateil.searchForm.department && dateil.searchForm.department.length > 0) {
    params.adm_dept_codg_list = dateil.searchForm.department;
  }
  if (dateil.searchForm.status && dateil.searchForm.status.length > 0) {
    params.opt_status_list = dateil.searchForm.status;
  }
  if (dateil.searchForm.medicalCategory && dateil.searchForm.medicalCategory.length > 0) {
    params.med_type_list = dateil.searchForm.medicalCategory;
  }
  if (dateil.searchForm.start_time) {
    params.start_time = dateil.searchForm.start_time;
  }
  if (dateil.searchForm.end_time) {
    params.end_time = dateil.searchForm.end_time;
  }
 if (dateil.searchForm.medins_id) {
    params.medins_id = dateil.searchForm.medins_id;
  }
  return params;
};

// 获取表格数据
const getTableData = () => {
  const params = buildQueryParams();
  console.log("查询参数:", params);

  console.log("使用接口: listDoubtfulPoints");

  listDoubtfulPoints(params)
    .then((response) => {
      console.log("查询结果:", response);
      if (response.code === 0) {
        dateil.tableData = response.data.list || [];
        dateil.total = response.data.total || 0;
      }
    })
    .catch((error) => {
      console.error("查询失败:", error);
      dateil.tableData = [];
      dateil.total = 0;
    });
};

// 查询
const seach = (isReset = false) => {
  if (isReset) {
    // 重置查询条件
    dateil.searchForm = SEARCHFORM();
  }
  // 重置到第一页
  dateil.searchForm.page = 1;
  // 开始查询
  getTableData();
};

// 详情
const handleViewDetail = (row, apiSever = queryDoubtPointDetail) => {
  // 保存当前查看详情的行数据
  currentDetailRow.value = row;

  // 构建详情查询参数
  const detailParams = {
    init_link: "1", // 场景参数，固定值
    mdtrt_id: row.mdtrt_id, // 就诊ID
    task_id: row.task_id
  };
  console.log("查询详情参数:", detailParams);

  // 根据来源判断使用哪个接口
  // const isFromCsrw = route.query.source === "csrw";
  // const apiFunction = isFromCsrw ? queryDoubtPointDetailTest : queryDoubtPointDetail;
  // console.log("使用接口:", isFromCsrw ? "queryDoubtPointDetailTest" : "queryDoubtPointDetail");

  // 调用详情查询接口
  // apiFunction(detailParams)
  apiSever(detailParams)
    .then((response) => {
      console.log("详情查询结果:", response);
      if (response.code === 0 && response.data?.data) {
        // 直接传递原始API数据给组件
        detailData.value = response.data.data;
        console.log("原始API数据:", response.data.data);

        // 切换到详情视图
        dialogVisible.value = true;
      } else {
        console.error("详情查询失败:", response.message);
        // 设置空的数据结构以避免组件渲染错误
        detailData.value = {
          auditBeforeDO: null,
          seltInfoDO: null,
          doubtList: []
        };
      }
    })
    .catch((error) => {
      console.error("详情查询接口调用失败:", error);
      // 设置空的数据结构以避免组件渲染错误
      detailData.value = {
        auditBeforeDO: null,
        seltInfoDO: null,
        doubtList: []
      };
    });
};

// 页面初始化
onMounted(async() => {
  await nextTick()
  // 没有正常加载数据
  if (!route.query.source) {
    getTableData();
    return;
  }
  console.log('--------------123',route.query);
  
  // 检查路由是否有数据来源 有的话，进行展示处理-- source: ssrw实时任务 csrw测试任务
  const visitIdFromQuery = route.query.visitId;
  const jobIdFromQuery = route.query.jobId;
  let apiSever = queryDoubtPointDetail; //查询详情的接口，默认实时任务
  console.log("检测到visitId参数，自动进入详情页:", visitIdFromQuery, jobIdFromQuery);
  switch (route.query.source) {
    case "ssrw": //自实时任务跳转来
    case "hisly": //从his调过来，调用使用实时任务的接口跟页面
      sourceQuery.value = "ssrw";
      if (visitIdFromQuery && jobIdFromQuery) {
        // 构造假的row对象，用于调用详情接口
        const rowData = {
          mdtrt_id: visitIdFromQuery,
          task_id: jobIdFromQuery
        };
        handleViewDetail(rowData, apiSever);
      }

      break;
    case "csrw": //自测试任务跳转来
      sourceQuery.value = "csrw";
      if (visitIdFromQuery && jobIdFromQuery) {
        // 构造假的row对象，用于调用详情接口
        const rowData = {
          mdtrt_id: visitIdFromQuery,
          task_id: jobIdFromQuery
        };
        apiSever = queryDoubtPointDetailTest;
        handleViewDetail(rowData, apiSever);
      }

      break;

    default:
      break;
  }

  // // 检查路由参数中是否有visitId，如果有则直接进入详情页
  // const visitIdFromQuery = route.query.visitId;
  // const jobIdFromQuery = route.query.jobId;
  // if (visitIdFromQuery && jobIdFromQuery) {
  //   console.log("检测到visitId参数，自动进入详情页:", visitIdFromQuery, jobIdFromQuery);
  //   // 构造假的row对象，用于调用详情接口
  //   const rowData = {
  //     mdtrt_id: visitIdFromQuery,
  //     task_id: jobIdFromQuery
  //   };
  //   handleViewDetail(rowData);
  // } else {
  //   // 正常加载列表数据
  //   getTableData();
  // }
});

// 详情数据 - 只保留基本的空数据结构
const detailData = ref({
  auditBeforeDO: null,
  seltInfoDO: null,
  doubtList: []
});

// 当前查看详情的行数据
const currentDetailRow = ref(null);

// 处理详情数据刷新
const handleRefreshDetailData = () => {
  if (currentDetailRow.value) {
    // 重新获取详情数据
    handleViewDetail(currentDetailRow.value);
  } else if (detailData.value.auditBeforeDO?.mdtrt_id) {
    // 从当前详情数据中构建查询参数
    const rowData = {
      mdtrt_id: detailData.value.auditBeforeDO.mdtrt_id
    };
    handleViewDetail(rowData);
  }
};

const medinsOpstions = ref([]);
onMounted(() => {
  if (ssoStore?.ssoData?.data?.is_admin) {
    basic_baseOrg_getOptionByJobNo().then((res) => {
      medinsOpstions.value = res.data;
    });
  }
});
</script>

<style lang="scss" scoped>
.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;

  :deep(.el-form-item) {
    margin-bottom: 0;
    flex-shrink: 0;

    &.visit-type-item {
      margin-right: 0;

      .el-radio-group {
        white-space: nowrap;
      }
    }

    .el-form-item__label {
      white-space: nowrap;
    }

    .el-form-item__content {
      display: flex;
      align-items: center;
    }
  }
}
::v-deep .left_dialog .el-dialog__header {
  padding: 15px 0 0 20px;
}
// :deep(.el-scrollbar__view){
//   height: 100%;
// }
</style>