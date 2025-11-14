<template>
  <div class="info-box flex flex-1 flex-col overflow-hidden">
    <BasicTable
      tableClass="px-[16px]"
      :showReset="false"
      :showEditStatus="false"
      :showSearchBtn="false"
      :showInput="false"
      :showSelect="false"
      :is-show-add-button="false"
      :tableColumn="tableColumn"
      :tableData="tableData"
      :tstatus2Disable="false"
      :total="formData.total"
      @searchUpdate="handleSearchUpdate"
    >
      <template #searchBox>
        <div class="search-box-left flex items-center bg-[#F7F8FA] px-[16px] py-[8px] pb-0">
          <div class="flex items-center mr-[12px]">
            <span class="text-[#666] mr-[4px]">操作日期</span>
            <el-date-picker
              class="!w-[360px]"
              v-model="formData.timeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD HH:mm:ss"
              format="YYYY-MM-DD HH:mm:ss"
              unlink-panels
              :default-time="[new Date(2000, 1, 1, 0, 0.0, 0), new Date(2000, 2, 1, 23, 59, 59)]"
              @change="getList()"
            />
          </div>
          <div class="flex items-center mr-[12px]">
            <span class="text-[#666] mr-[4px]">规则名称</span>
            <el-input v-model="formData.ruleName" class="w-[250px]" suffix-icon="search" clearable @change="getList()" placeholder="请输入规则名称" />
          </div>
          <div class="flex items-center">
            <span class="text-[#666] mr-[4px]">操作类型</span>
            <el-select v-model="formData.types" placeholder="请选择" class="w-[250px]" multiple collapse-tags clearable @change="getList()">
              <el-option v-for="(item, index) in insruleList" :key="index" :label="item.value" :value="item.key" />
            </el-select>
          </div>
          <div class="flex items-center ml-[12px]">
            <el-button @click="handleReset">重置</el-button>
            <el-button type="primary" @click="getList">查询</el-button>
          </div>
        </div>
        <div class="table-tag bg-[#FFFFFF] flex items-center px-[16px] py-[12px]">
          <div class="title mr-[12px] font-semibold">日志列表</div>
        </div>
      </template>
    </BasicTable>
    <DialogAdd ref="dialogAddRef" @refresh="getList" :dictsData="dictsData"></DialogAdd>
    <DialogDetails ref="dialogDetailsRef" @refresh="getList" @handleConfig="handleConfig" :dictsData="dictsData"></DialogDetails>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick, toRefs, watch, toRaw, computed } from "vue";
import rules from "@/utils/validatorRules.js";
import { ElMessage, ElMessageBox } from "element-plus";
import { cloneDeep } from "lodash";
import dayjs from "dayjs";
import DialogDetails from "@/views/gzgl/gzgl/components/DialogDetails.vue";
import DialogAdd from "@/views/gzgl/gzgl/components/DialogAdd.vue";
import {
  getInsruleLog, //操作类型下拉框
  getInsruleLogPageQuery, //查询table
  getInsruleLogPageQueryList //查询规则日志详情
} from "@/api/server/xtsz/gzrz.js";
import { gzgl_dicts } from "@/api/gzgl/gzgl";
import {
  basic_baseOrg_getOptionByJobNo //机构
} from "@/api/api";
const startOfDay = dayjs().subtract(7, "day").format("YYYY-MM-DD HH:mm:ss"); // 最近七天的开始日期
const endOfDay = dayjs().format("YYYY-MM-DD HH:mm:ss"); // 今天的日期
const formData = reactive({
  form: {},
  timeRange: [startOfDay, endOfDay],
  ruleName: "",
  types: ["6", "5", "7", "8", "3", "4"],
  tableData: [],
  pageNum: 1,
  pageSize: 20,
  total: 0
});
const tableColumn = [
  {
    label: "操作时间",
    prop: "crteTime",
    width: "160"
  },
  {
    label: "操作类型",
    prop: "type",
    width: "100"
  },
  {
    label: "操作人",
    prop: "crterName",
    width: "200"
  },
  {
    label: "规则分类",
    prop: "categoryName",
    width: "140"
  },
  {
    label: "规则编码",
    prop: "ruleCode",
    minWidth: "140"
  },
  {
    label: "规则名称",
    prop: "ruleName",
    minWidth: "140"
  },
  {
    label: "调整内容",
    prop: "content",
    width: "140"
  },
  {
    label: "操作",
    prop: "cz",
    width: "80",
    btnlist: [
      {
        name: "详情",
        type: "primary",
        icon: "el-icon-edit",
        handle: (row) => {
          dialogDetailsRef.value.openDialog("config", row);
        }
      }
    ]
  }
];
const { form, tableData, pageNum, pageSize, total } = toRefs(formData);
// 查询条件更新触发getList
const handleSearchUpdate = (data) => {
  console.log(data);
  formData.pageNum = data.pageNum;
  formData.pageSize = data.pageSize;
  // formData.ruleName = data.ruleName;
  getList(data);
};
// 重置
const handleReset = () => {
  formData.timeRange = [startOfDay, endOfDay];
  formData.pageNum = 1;
  formData.pageSize = 20;
  formData.ruleName = "";
  formData.types = ["6", "5", "7", "8", "3", "4"];
  getList();
};
// 查询
const getList = (data = {}) => {
  const params = {
    currentPage: data.pageNum ? data.pageNum : formData.pageNum,
    pageSize: data.pageSize ? data.pageSize : formData.pageSize,
    startTime: (formData.timeRange && formData.timeRange[0]) || "",
    stopTime: (formData.timeRange && formData.timeRange[1]) || "",
    ruleName: formData.ruleName,
    types: formData.types.join(",")
  };
  console.log(params, "params");
  getInsruleLogPageQuery(params).then((res) => {
    formData.tableData = res.data.records || [];
    formData.total = Number(res.data.total);
  });
};
const insruleList = ref([]);
const getInsruleList = () => {
  getInsruleLog({}).then((res) => {
    if (res.code == 0) {
      insruleList.value = res.data.type || [];
      console.log(insruleList.value, "insruleList.value");
    }
  });
};
const dialogAddRef = ref();
const dialogDetailsRef = ref();
const dictsData = ref({
  category: [], //规则分类
  sevDeg: [], //严重程度
  applicationType: [], //应用类型
  scene: [], //适用场景
  medType: [], //医疗类别 字典
  medinsLv: [], //机构等级 字典
  insutype: [], //险种 字典
  diagnosisType: [], //就诊类型 单次/单日 常量或枚举
  status: [], //状态 常量 待发布 已发布 知识上传中 知识错误 知识暂存
  enable: [], //是否启用 常量 1:启用 0:停用
  grayScale: [], //是否开启灰度测试 常量 1:是 0:否
  excludeSelfPay: [], //是否排除自费 常量 1:是 0:否
  diagnosisDimension: [], //就诊维度
  logType: [], //操作类型
  orgList: [] //机构列表
});
const getGzglDicts = async () => {
  let res = await gzgl_dicts();
  dictsData.value = res.data;
  let data = await basic_baseOrg_getOptionByJobNo();
  dictsData.value.orgList = data.data || [];
  dictsData.value.analysisTarget = dictsData.value?.analysisTarget || [];
};
// 处理 add / edit / copy
const handleConfig = (type = "add", row = {}) => {
  dialogAddRef.value?.openDialog(type, row);
};
onMounted(() => {
  getGzglDicts();
  getInsruleList();
  getList();
});
</script>

<style lang="scss" scoped>
.info-box {
  .hiddenText {
    overflow: hidden; /* 隐藏超出的内容 */
    white-space: nowrap; /* 不允许文本换行 */
    text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
    word-break: break-all;
  }
}
</style>