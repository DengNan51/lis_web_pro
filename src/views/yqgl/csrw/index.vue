<template>
  <div class="box-border flex flex-col overflow-hidden gap-[8px]">
    <div class="flex flex-wrap gap-[8px] bg-[#f7f8fa] py-[8px] px-[16px]">
      <div class="flex items-center">
        <el-text>任务名称：</el-text>
        <el-input class="w-[240px]" clearable placeholder="请输入" v-model="dateil.match.taskName" @change="getList()" />
      </div>
      <div class="flex items-center">
        <el-text>任务状态：</el-text>
        <el-select class="w-[120px]" clearable v-model="dateil.match.taskStatus" @change="getList()">
          <el-option value="1" label="排队中" />
          <el-option value="2" label="进行中" />
          <el-option value="3" label="已完成" />
          <el-option value="4" label="已中断" />
          <el-option value="5" label="任务失败" />
        </el-select>
      </div>
      <div class="flex items-center">
        <el-text>结束日期：</el-text>
        <el-date-picker type="datetimerange" start-placeholder="开始日期" end-placeholder="结束日期"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 2, 1, 23, 59, 59)]"
          value-format="YYYY-MM-DD HH:mm:ss" date-format="YYYY-MM-DD" time-format="HH:mm:ss" v-model="dateil.match.time"
          @change="getList()" />
      </div>
      <div class="mr-auto">
        <el-button type="primary" @click="getList()">查询</el-button>
        <el-button @click="getList(true)">重置</el-button>
      </div>
      <el-button type="primary" @click="add()">新增</el-button>
    </div>
    <div class="flex-1 overflow-hidden px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :getListApi="testExecutionPage">
        <template #detectionRate="{ row }">
          {{ row.detectionRate ? row.detectionRate + "%" : null }}
        </template>
        <template #operate="{ row }">
          <el-button link size="small" type="primary" @click="details(row)">详情</el-button>
          <el-button link size="small" type="primary" @click="copy(row)">复制</el-button>
          <el-button link size="small" type="danger" :disabled="row.status === '已完成'"
            @click="discontinue(row)">中止</el-button>
        </template>
      </ShowTable>
    </div>

    <el-dialog v-model="dateil.dialogVisible" title="测试任务" width="80vw" align-center @close="close" destroy-on-close>
      <div class="h-[80vh] min-h-[800px] flex flex-col overflow-hidden gap-[8px] w-full">
        <div class="flex-1 overflow-hidden flex flex-col">
          <!-- <el-steps :active="dateil.active" finish-status="finish" align-center>
            <el-step title="选择数据" />
            <el-step title="选择规则" />
            <el-step title="执行任务" />
          </el-steps> -->
          <StepsComp v-if="!dateil.isEditDialog" v-model:bzIndex="dateil.active" :isBtn="false" :bzList="[
            { index: 1, name: '选择数据', disabled: false, stepNum: '1' },
            { index: 2, name: '选择规则', disabled: false, stepNum: '2' },
            { index: 3, name: '执行任务', disabled: false, stepNum: '3' }
          ]" />
          <div class="flex-1 overflow-hidden mt-[30px]">
            <keep-alive class="h-full">
              <component :is="comp[dateil.active]" :threeData="threeData" />
            </keep-alive>
          </div>
        </div>
        <div class="footer flex items-center justify-center">
          <el-button v-if="dateil.active === 0" type="primary" @click="steps('下一步')">下一步</el-button>
          <el-button v-if="dateil.active === 1" @click="steps('上一步')">上一步</el-button>
          <el-button v-if="dateil.active === 1" type="primary" @click="steps('执行')">执行</el-button>
          <!-- <el-button v-if="dateil.active === 2" @click="steps('返回')">返回</el-button> -->
          <!-- <el-button v-if="dateil.active === 2" type="danger" @click="steps('再次分析')">再次分析</el-button> -->
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from "vue";
// import Pagination from "@/components/pagination/index.vue";
import One from "@/views/yqgl/csrw/components/one.vue";
import Two from "@/views/yqgl/csrw/components/two.vue";
import Three from "@/views/yqgl/csrw/components/three.vue";
import ShowTable from "@/components/showTable/index.vue";
import { testExecutionPage, testExecute, testData } from "@/api/server/yqgl/csrw.js";
import { executeData, resetData } from "@/views/yqgl/csrw/components/execute.js";
import { ElMessage, ElMessageBox } from "element-plus";
import { useRoute } from "vue-router";
import { testJobeDatail } from "@/api/server/yqgl/rwxq.js";
import StepsComp from "@/views/gzgl/gzgl/components/StepsComp.vue";
import { isEdit } from "./components/execute";

const $useRoute = useRoute();

const comp = {
  0: One,
  1: Two,
  2: Three
};

// tablie 列设置
const columns = [
  { prop: "id", label: "任务编码", minWidth: "100" },
  { prop: "taskName", label: "任务名称", minWidth: "100" },
  { prop: "memo", label: "说明", minWidth: "120" },
  { prop: "status", label: "任务状态", minWidth: "80" },
  { prop: "startTime", label: "开始时间", minWidth: "160" },
  { prop: "endTime", label: "结束时间", minWidth: "160" },
  { prop: "detectedDoubtCount", label: "疑点数量", minWidth: "80" },
  { prop: "detectedVisitCount", label: "检出就诊数量", minWidth: "80" },
  { prop: "detectionRate", label: "检出率", minWidth: "100" },
  { prop: "operate", label: "操作", width: "160px", fixed: "right", align: "center" }
];

const MATCH = () => {
  return {
    taskName: null, //任务名称
    taskStatus: null, //任务状态
    time: null //结束日期
  };
};

const dateil = reactive({
  match: MATCH(),
  dialogVisible: false,
  isEditDialog:false,
  active: 0 //步骤
  // dialogVisible: false,
  // active: 0 //步骤
});
const tableRef = ref();
const threeData = ref();

// table查询
const getList = (reset = false) => {
  if (reset) dateil.match = MATCH();
  let { time, ...seach } = JSON.parse(JSON.stringify(dateil.match));
  if (time && time.length !== 0) {
    seach.startTime = time[0];
    seach.endTime = time[1];
  }

  tableRef.value.getList(seach, reset);
};
// 详情
const details = async (row) => {
  // console.log("详情", row, row.id);
  dateil.isEditDialog = true
  let data = await testJobeDatailApi(row.id);
  threeData.value = data;
  dateil.active = 2;
  dateil.dialogVisible = true;
};
// 复制
const copy = async (row) => {
  let json = {};
  if (row.dataContent) json = JSON.parse(row.dataContent);
  let obj = {};
  switch (row.dataSource) {
    case "1": //录入数据
      obj.jsonData = json.jsonData || [];
      break;
    case "2": //导入数据
      obj.excelIds = json.excelIds || [];
      break;
    case "3": //选择已诊断数据
      obj.mdtrtIds = json.mdtrtIds || []; // 'MZ0000001'
      break;
  }
  Object.assign(executeData, {
    dataSource: row.dataSource, //选中数据
    taskName: row.taskName,
    dataSourceName: json.dataSourceName,
    jsonId: json.jsonId,
    ...obj
    // jsonData: json.jsonData || [], //json id
    // excelIds: json.excelIds || [], //excel id
    // mdtrtIds: json.mdtrtIds || ["MZ0000001"] //mdtrt id 'MZ0000001'
    // ruleIds: json.ruleIds //规则标识
  });
  dateil.active = 0;
  dateil.dialogVisible = true;
  // console.log("row", row);
  // console.log("executeData", executeData);
};
// 中止
const discontinue = (row) => {
  alert("二期做");
};

// 弹窗步骤
const steps = async (val) => {
  if (!executeData.dataSource && dateil.active == 0) {
    return ElMessage.warning("您还未选择导入方式");
  }

  if (executeData.dataSource === "1" && executeData.jsonData.length === 0 && dateil.active == 0) {
    return ElMessage.warning("您还未选择json数据");
  }

  let state = null;
  if (isEdit.value) {
    await ElMessageBox.confirm("当前json已被修改，暂未保存，是否继续?", "注意", {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning"
    })
      .then(() => {
        state = true;
        isEdit.value = false;
      })
      .catch(() => {
        state = false;
      });
    if (!state) return;
  }

  if (executeData.dataSource === "2" && dateil.active == 0) {
    await window.$ob.emit("scSeavFun"); // 等待事件处理完成
  }

  if (executeData.dataSource === "3" && executeData.mdtrtIds.length === 0 && dateil.active == 0) {
    return ElMessage.warning("您还未选择已有诊断");
  }

  switch (val) {
    case "下一步":
      dateil.active += 1;
      break;
    case "上一步":
      dateil.active -= 1;
      break;
    case "执行":
      try {
        if (executeData.ruleIds.length === 0 && dateil.active == 1) {
          return ElMessage.warning("你还未选择规则");
        }
        // 开始执行
        testExecuteApi();
      } catch (error) {
        console.error(error);
      }
      break;
    // case "返回":
    //   dateil.dialogVisible = false;
    //   break;
    // case "再次分析":
    //   alert("再次分析");
    //   break;
  }
};
const add = () => {
  dateil.dialogVisible = true;
};
const close = () => {
  dateil.dialogVisible = false;
  dateil.isEditDialog = false
  dateil.active = 0;
  resetData();
  getList();
};

// 执行测试任务
async function testExecuteApi() {
  try {
    let res = await testExecute(executeData);
    if (res.code === 0) {
      // 获取展示数据;
      let list = await testJobeDatailApi(res.data.jobId);
      if (!list) return ElMessage.warning("获取结果数据失败！");
      // let csRes = await testJobeDatail({ jobId: "ad2752f508c94d1399fb16285e403c80" });
      threeData.value = list;
      dateil.active += 1;
      ElMessage.success("成功");
    }
  } catch (error) {
    console.error(error);
  }
}
// 查询任务详情数据
async function testJobeDatailApi(id) {
  try {
    let res = await testJobeDatail({ jobId: id });
    if (res.code === 0) {
      return res.data;
    }
    return false;
  } catch (error) {
    console.error(error);
    return false;
  }
}

onMounted(() => {
  getList();
  // 若路由有传参数id 则使用id查询数据，并且打开弹窗展示执行任务
  if ($useRoute.query.id) {
    // console.log("$useRoute.query.id", $useRoute.query.id);
    // 打开弹窗，开始处理数据
    // console.log("$useRoute.query", $useRoute.query);
    // testJobeDatail({ jobId: $useRoute.query.id }).then((res) => {
    //   console.log("res", res);
    // });
    dateil.dialogVisible = true;
  }
});
onBeforeUnmount(() => {
  // 销毁函数
  window.$ob.remove("scSeavFun");
});
</script>

<style lang="" scoped></style>
