<template>
  <div class="flex-1 overflow-hidden flex flex-col gap-[8px] box-border">
    <div class="pt-[8px] px-[16px] bg-[#f7f8fa] seach">
      <el-form :model="match" label-width="auto">
        <el-row>
          <el-col :span="4">
            <el-form-item label="就诊ID">
              <el-input clearable placeholder="请输入" v-model="match.mdtrtId" />
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="任务编码">
              <el-input clearable placeholder="请输入" v-model="match.taskId" />
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="触发科室">
              <el-tree-select
                style="width: 240px"
                v-model="match.triggerDept"
                :data="options.kszzList"
                :props="{ label: 'deptName', children: 'children' }"
                node-key="deptId"
                placeholder="请选择"
                :render-after-expand="false"
                clearable
                default-expand-all
                check-strictly
                show-checkbox
                filterable
              />
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="触发用户">
              <el-select v-model="match.triggerUser" filterable clearable>
                <el-option v-for="(item,index) in options.cfyhList" :key="index" :label="item.triggerUser" :value="item.triggerUser" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="触发场景">
              <el-select v-model="match.sceneType" filterable clearable>
                <el-option v-for="item in options.cfcjList" :key="item.code" :label="item.label" :value="item.code" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="是否违规">
              <el-select v-model="match.violation" filterable clearable>
                <el-option v-for="item in options.violationList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="开始日期">
              <el-date-picker style="width: 360px" v-model="match.time" type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="4" :offset="1">
            <el-form-item label="任务状态">
              <el-select v-model="match.status" filterable clearable>
                <el-option v-for="item in options.status" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8" :offset="1">
            <el-form-item>
              <el-button @click="getList(true)">重置</el-button>
              <el-button type="primary" @click="getList()">查询</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="flex-1 overflow-hidden px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :getListApi="testJobePage" pageOrgin='ssrwxq'>
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="xq(row)">详情</el-button>
          <el-button link size="small" type="primary" @click="rgsh(row)">人工审核</el-button>
        </template>
      </ShowTable>
    </div>
    <Rwbg ref="rwbgRef" :data="xqData" />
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
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import Pagination from "@/components/pagination/index.vue";
import Rwbg from "./components/rwbg.vue";
import ShowTable from "@/components/showTable/index.vue";
import { testJobePage, testresultJobeDatail,getSelectUserList,getManualtAudit } from "@/api/server/yqgl/rwxq.js";
import { webSysDeptTreeList } from "@/api/server/xtsz/kszz.js";
import { dictList } from "@/api/jcxx/ywzd";
import DetailComponent from "@/views/yqgl/ssrwjl/DetailComponent.vue";

const columns = [
  { prop: "taskId", label: "任务编码", minWidth: "120" },
  { prop: "mdtrtIds", label: "就诊ID", minWidth: "120" },
  { prop: "triggerScene", label: "触发场景", minWidth: "160" },
  { prop: "sceneType", label: "场景类型", minWidth: "120" },
  { prop: "triggerDept", label: "触发科室", minWidth: "160" },
  { prop: "triggerUser", label: "触发用户", minWidth: "160" },
  { prop: "startTime", label: "开始时间", minWidth: "160" },
  { prop: "analysisDuration", label: "分析时长(秒)", minWidth: "160" },
  { prop: "ruleCount", label: "分析规则数量", minWidth: "100" },
  { prop: "violationName", label: "是否违规", minWidth: "100" },
  { prop: "detectedDoubtCount", label: "疑点数量", minWidth: "100" },
  { prop: "detectedDoubtAmount", label: "疑点总额", minWidth: "100" },
  { prop: "status", label: "任务状态", minWidth: "100" },
  { prop: "operate", label: "操作", width: "150px", fixed: "right", align: "center" }
];

const MATCH = () => {
  return {
    mdtrtId: null, //就诊ID
    taskId: null, //任务编码
    triggerDept: null, //触发可是
    triggerUser: null, //触发用户
    sceneType: null, //触发场景
    violation: null, //是否违规
    time: [], //开始日期
    status: null //任务状态
  };
};
const match = ref(MATCH());
const tableRef = ref();
const rwbgRef = ref();
const xqData = ref({});
const options = reactive({
  ssjgList: [], //所属机构
  status: [
    { label: "排队中", value: "1" },
    { label: "执行中", value: "2" },
    { label: "已完成", value: "3" },
    { label: "已中止", value: "4" },
    { label: "已超时", value: "5" },
    { label: "任务失败", value: "6" },
  ], //任务状态
  violationList: [
    { label: "是", value: "1" },
    { label: "否", value: "0" }
  ], //是否违规
  cfyhList:[],//触发用户
  cfcjList: [] //触发场景
});

// 详情
const xq = async (row) => {
  await testresultJobeDatailApi(row.jobId);
  rwbgRef.value.open();
};

// 人工审核 - 只保留基本的空数据结构
const detailData = ref({
  auditBeforeDO: null,
  seltInfoDO: null,
  doubtList: []
});

const dialogVisibleDetails = ref(false)
const sourceQuery = ref('ssrw')

//人工审核
const rgsh = async (row) => {
  getManualtAudit({jobId: row.jobId})
    .then((response) => {
      if (response.code === 0 && response.data) {
        // 直接传递原始API数据给组件
        detailData.value = response.data;
        console.log(detailData.value,"detailData.value:");

        // 切换到详情视图
        dialogVisibleDetails.value = true;
      } else {
        // 设置空的数据结构以避免组件渲染错误
        detailData.value = {
          auditBeforeDO: null,
          seltInfoDO: null,
          doubtList: []
        };
      }
    })
    .catch((error) => {
      // 设置空的数据结构以避免组件渲染错误
      detailData.value = {
        auditBeforeDO: null,
        seltInfoDO: null,
        doubtList: []
      };
    });
};


// table查询
const getList = (reset = false) => {
  if (reset) match.value = MATCH();
  let { time, ...obj } = JSON.parse(JSON.stringify(match.value));
  if (time && time.length !== 0) {
    obj.startTime = time[0];
    obj.endTime = time[1];
  }
  tableRef.value.getList(obj, reset);
};
// 查询详情
async function testresultJobeDatailApi(jobId) {
  try {
    let res = await testresultJobeDatail({ jobId });
    if (res.code === 0) {
      xqData.value = res.data;
      console.log(res.data);
      
    }
  } catch (error) {
    console.error(error);
  }
}

// 获取科室树列表
async function webSysDeptTreeListApi() {
  try {
    let obj = { status: "1" };
    // 获取用户登录数据
    let userInfo = JSON.parse(localStorage.getItem("user-info"));
    // 若是超管则需要传入机构id
    if (userInfo.data.is_admin) {
      obj.medinsId = userInfo.data.medinsId;
    }
    let res = await webSysDeptTreeList(obj);
    if (res.code === 0) {
      options.kszzList = res.data;
    }
  } catch (error) {
    console.error(error);
  }
}
// 获取字典数据
async function dictListApi(params) {
  try {
    let res = await dictList({ dictType: params });
    console.log(res);
    if (res.code === 0) {
      return res.data;
    }
    return [];
  } catch (error) {
    console.error(error);
  }
}


// 获取触发用户下拉框数据
async function handleSelectUserList() {
  try {
    let res = await getSelectUserList({});
    if (res.code === 0) {
      options.cfyhList = res.data || [];
      console.log(options.cfyhList,'options.cfyhList');
    }
  } catch (error) {
    console.error(error);
  }
}

onMounted(async () => {
  // handleSelectUserList()
  options.cfcjList = await dictListApi("TRIG_SCEN"); //获取字典，触发场景
  await webSysDeptTreeListApi();
  await handleSelectUserList();
  console.log(options.cfyhList,'options.cfyhListoptions.cfyhList');
  getList();
});
</script>

<style lang="scss" scoped>
.seach {
  :deep(.el-form-item) {
    margin-bottom: 8px;
  }
}
::v-deep .left_dialog .el-dialog__header {
  padding: 15px 0 0 20px !important;
}
</style>
