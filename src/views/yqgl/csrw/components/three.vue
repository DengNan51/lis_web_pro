<template>
  <div class="flex flex-col gap-[8px]">
    <!-- <h3 class="font-bold">样本量</h3>
    <div class="flex items-center gap-[8px] indent_2">
      <el-text>就诊数量：{{ props.threeData.visitCount }}</el-text>
      <el-text>明细数：{{ props.threeData.adviceCount }}</el-text>
      <el-text>诊断：{{ props.threeData.diagnCount }}</el-text>
    </div>
    <h3 class="font-bold">检出疑点</h3>
    <div class="flex-1 flex flex-col overflow-y-auto table1">
      <el-table class="flex-1" :data="props.threeData?.audits">
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column show-overflow-tooltip prop="jobId" label="任务ID" min-width="140" />
        <el-table-column show-overflow-tooltip prop="ruleCode" label="规则编码" min-width="140" />
        <el-table-column show-overflow-tooltip prop="ruleName" label="规则名称" min-width="160" />
        <el-table-column show-overflow-tooltip prop="visitId" label="就诊ID" min-width="200" />
        <el-table-column show-overflow-tooltip prop="violContent" label="违规内容" min-width="180" />
        <el-table-column show-overflow-tooltip prop="detectedCode" label="疑点编码" min-width="180" />
        <el-table-column show-overflow-tooltip prop="detectedAmount" label="疑点金额（元）" min-width="100" />
        <el-table-column show-overflow-tooltip prop="sevDeg" label="严重程度" min-width="140" />
        <el-table-column show-overflow-tooltip prop="detectedDate" label="检出日期" min-width="160" />
        <el-table-column label="操作" align="center" width="80px" fixed="right">
          <template #default="{ row }">
            <el-button link size="small" type="primary" @click.stop="xq(row)">详情</el-button>
          </template>
</el-table-column>
</el-table> -->
    <!-- <Pagination :total="dateil.total" :page="dateil.page" :size="dateil.size" @onChange="onChange" /> -->
    <!-- </div>
    <div class="flex gap-[16px]">
      <h3 class="font-bold">运行日志</h3>
      <el-text type="primary" v-if="props.threeData.status === '进行中'">{{ props.threeData.status }}</el-text>
      <el-text type="success" v-if="props.threeData.status === '已完成'">{{ props.threeData.status }}</el-text>
      <el-text type="danger" v-if="props.threeData.status === '任务失败'">{{ props.threeData.status }}</el-text>
      <el-text type="danger" v-if="props.threeData.status === '超时'">{{ props.threeData.status }}</el-text>
    </div>
    <div class="flex-1 flex flex-col overflow-y-auto">
      <el-table class="flex-1" :data="props.threeData.logs">
        <el-table-column prop="taskPhase" label="运行项目" />
        <el-table-column prop="taskStatus" label="当前状态" />
        <el-table-column prop="startTime" label="开始时间" />
        <el-table-column prop="endTime" label="结束时间" />
        <template #empty>
          <el-empty description="暂无数据" />
        </template>
      </el-table>
    </div> -->
    <!-- {{ props.threeData.jobId }} -->
    <div class="h-[200px] flex gap-[8px]">
      <div class="flex-1 overflow-hidden flex flex-col gap-[4px] overflow-y-auto">
        <TitleShaw title="任务信息" class="h-[32px]" />
        <div class="flex-1 overflow-hidden overflow-y-auto">
          <table class="border-table h-full" border="1">
            <tr>
              <td class="w-[66%] truncate" colspan="2">任务编码：{{ props.threeData.jobId }}</td>
              <td class="w-[33%] truncate">就诊ID：{{ props.threeData.mdtrtIds }}</td>
            </tr>
            <tr>
              <td>任务状态：{{ props.threeData.status }}</td>
              <td>开始时间：{{ props.threeData.startTime }}</td>
              <td>分析时长：{{ props.threeData.analysisDuration }}</td>
            </tr>
            <tr>
              <td>分析就诊数量：{{ props.threeData.visitCount }}</td>
              <td>分析医嘱数量：{{ props.threeData.adviceCount }}</td>
              <td>分析诊断数量：{{ props.threeData.diagnCount }}</td>
            </tr>
          </table>
        </div>
      </div>
      <div class="flex-1 overflow-hidden flex flex-col gap-[4px]">
        <div class="flex gap-[8px]">
          <TitleShaw title="规则信息" class="mr-[4px]" />
          <el-text class="mr-auto">分析规则数量：{{ props.threeData.ruleCount }}</el-text>
          <el-input class="max-w-[240px] min-w-[100px]" placeholder="搜索规则名称" clearable v-model.trim="dateil.gzxxKeyword" />
        </div>
        <el-table class="flex-1" border :data="rulesFun()">
          <el-table-column show-overflow-tooltip prop="ruleCode" label="规则编码" />
          <el-table-column show-overflow-tooltip prop="ruleId" label="规则ID" />
          <el-table-column show-overflow-tooltip prop="ruleName" label="规则名称" />
          <el-table-column show-overflow-tooltip prop="version" label="版本号" width="120" />
        </el-table>
      </div>
    </div>
    <div class="flex-[4] overflow-hidden flex flex-col gap-[8px]">
      <TitleShaw title="检出疑点" />
      <div class="flex gap-[16px]">
        <el-text>疑点数量：{{ props.threeData.detectedDoubtCount }}</el-text>
        <el-text>疑点总额：{{ props.threeData.detectedDoubtAmount }}</el-text>
      </div>
      <el-table class="flex-1" :data="dateil.list">
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column show-overflow-tooltip prop="task_id" label="任务ID" min-width="140" />
        <el-table-column show-overflow-tooltip prop="rule_code" label="规则编码" min-width="140" />
        <el-table-column show-overflow-tooltip prop="rule_name" label="规则名称" min-width="160" />
        <el-table-column show-overflow-tooltip prop="mdtrt_id" label="就诊ID" min-width="140" />
        <el-table-column show-overflow-tooltip prop="vola_cont" label="违规内容" min-width="180" />
        <el-table-column show-overflow-tooltip prop="jrd_id" label="疑点编码" min-width="180" />
        <el-table-column show-overflow-tooltip prop="vola_amt" label="疑点金额（元）" min-width="120" />
        <el-table-column show-overflow-tooltip prop="sev_deg_name" label="严重程度" min-width="140" />
        <el-table-column show-overflow-tooltip prop="crte_time" label="检出日期" min-width="160" />
        <el-table-column label="操作" align="center" width="80px" fixed="right">
          <template #default="{ row }">
            <el-button link size="small" type="primary" @click.stop="xq(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination :small="true" :total="dateil.total" :page="dateil.page" :size="dateil.size" @onChange="onChange" />
    </div>
    <div class="flex-[3] overflow-hidden flex flex-col gap-[8px]">
      <div class="flex gap-[16px]">
        <TitleShaw title="运行日志" />
        <el-text>分析时长：{{ props.threeData.analysisDuration }}</el-text>
      </div>
      <el-table class="flex-1" :data="props.threeData.logs">
        <el-table-column prop="taskPhase" label="运行项目" />
        <el-table-column prop="taskStatus" label="当前状态" />
        <el-table-column prop="startTime" label="开始时间" />
        <el-table-column prop="endTime" label="结束时间" />
        <template #empty>
          <el-empty description="暂无数据" />
        </template>
      </el-table>
    </div>
        <!-- 疑点详情弹框 -->
    <el-dialog
      class="left_dialog"
      v-model="dialogVisibleDetails"
      width="90%"
      style="padding: 0"
      title="疑点详情"
      destroy-on-close
      align-center
    >
      <div class="h-[85vh] overflow-y-auto py-2 px-4">
            <DetailComponent :detail-data="detailData" :source="sourceQuery" @refresh-data="handleRefreshDetailData" />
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
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { onMounted, reactive, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import DetailComponent from "@/views/shgl/sqtx/DetailComponent.vue";
import { useRouter } from "vue-router";
import { testPageDoubtPointDetail } from "@/api/server/yqgl/rwxq";
import { queryDoubtPointDetailTest} from "@/api/shgl/sqtx/index.js";
const $useRouter = useRouter();

const props = defineProps({
  threeData: {
    type: Object,
    default: {}
  }
});

const dateil = reactive({
  total: 0,
  page: 1,
  size: 20,
  list: [],
  // 规则信息
  gzxxKeyword: null,
});
const rulesFun = () => {
  let arr = JSON.parse(JSON.stringify(props.threeData.rules))
  if (!dateil.gzxxKeyword) return arr
  return arr.filter(item => item.ruleName.includes(dateil.gzxxKeyword))
}

// 分页器
const onChange = ({ page, size }) => {
  dateil.page = page
  dateil.size = size
  testPageDoubtPointDetailApi()
};
const dialogVisibleDetails = ref(false)
const sourceQuery = ref('csrw')
// 当前查看详情的行数据
const currentDetailRow = ref(null);
// 详情数据 - 只保留基本的空数据结构
const detailData = ref({
  auditBeforeDO: null,
  seltInfoDO: null,
  doubtList: []
});
// 详情
const xq = (row) => {

 // 保存当前查看详情的行数据
  currentDetailRow.value = row;
  // 构建详情查询参数
  const detailParams = {
    init_link: "1", // 场景参数，固定值
    mdtrt_id: row.mdtrt_id, // 就诊ID
    task_id: row.task_id
  };
  queryDoubtPointDetailTest(detailParams)
    .then((response) => {
      console.log("详情查询结果:", response);
      if (response.code === 0 && response.data?.data) {
        // 直接传递原始API数据给组件
        detailData.value = response.data.data;
        console.log("原始API数据:", response.data.data);

        // 切换到详情视图
        dialogVisibleDetails.value = true;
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


  // $useRouter.push({
  //   path: "/shgl/sqtx",
  //   query: {
  //     visitId: row.mdtrt_id,
  //     jobId: row.task_id,
  //     source: "csrw" // 添加来源标识，用于区分是否使用测试接口
  //   }
  // });
};

// 查询疑点信息
async function testPageDoubtPointDetailApi() {
  try {
    let res = await testPageDoubtPointDetail({ task_id: props.threeData.jobId, currentPage: dateil.page, pageSize: dateil.size })
    if (res.code === 0) {
      dateil.total = res.data.total
      dateil.list = res.data.list
    }
  } catch (error) {
    console.error(error);
  }
}
// 处理详情数据刷新
const handleRefreshDetailData = () => {
  if (currentDetailRow.value) {
    // 重新获取详情数据
    xq(currentDetailRow.value);
  } else if (detailData.value.auditBeforeDO?.mdtrt_id) {
    // 从当前详情数据中构建查询参数
    const rowData = {
      mdtrt_id: detailData.value.auditBeforeDO.mdtrt_id
    };
    handleViewDetail(rowData);
  }
};
onMounted(() => {
  testPageDoubtPointDetailApi()
})
</script>

<style lang="scss" scoped>
.indent_2 {
  text-indent: 2em;
}

.border-table {
  border-collapse: collapse;
  width: 100%;
  border: #d6dce7;
  color: #333333;
  font-size: 14px;
  font-weight: 400;

  td {
    padding: 10px 12px;
    word-wrap: break-word;
    white-space: normal;
  }
}
::v-deep .left_dialog .el-dialog__header {
  padding: 15px 0 0 20px !important;
}
</style>
