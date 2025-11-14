<template>
  <div class="h-full flex flex-col bg-white overflow-hidden">
    <!-- 搜索区域 -->
    <div class="p-4 pb-0 bg-[#F7F8FA]">
      <el-form :model="searchForm" inline class="mb-2">
        <el-form-item label="母版名称">
          <el-input v-model="searchForm.templateName" placeholder="请输入名称" clearable @keyup.enter="getList" class="w-[180px]" />
        </el-form-item>
        <el-form-item label="更新日期" class="!mr-2">
          <div class="flex items-center">
            <el-date-picker
              v-model="searchForm.date"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              :default-time="[new Date(2000, 1, 1, 0, 0.0, 0), new Date(2000, 2, 1, 23, 59, 59)]"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              end-placeholder="结束日期"
              clearable
              class="!w-[360px]"
            />
          </div>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getList">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮区域 -->
    <div class="p-[12px] flex justify-between border-t border-b border-[#f0f0f0]">
      <div class="flex gap-2">
        <span class="font-[500] text-[#333] text-[16px]">规则列表</span>
      </div>
      <div class="flex gap-2">
        <el-button type="primary" @click="handleConfig('add')">
          <el-icon class="mr-1">
            <Plus />
          </el-icon>
          新增
        </el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden px-4">
      <el-table :data="tableData" border stripe height="100%" class="!border-t-0">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="templateName" label="母版名称" min-width="196" show-overflow-tooltip />
        <el-table-column prop="templateTypeName" label="类型" min-width="196" show-overflow-tooltip />
        <el-table-column prop="desc" label="说明" min-width="155" align="center" />
        <el-table-column prop="updtTime" label="更新日期" min-width="155" align="center" />
        <el-table-column prop="statusName" label="状态" min-width="155" align="center">
          <template #default="{ row }">
            <MySwitch :http-request="mbgl_updateTemplateStatus" :params="{ templateId: row.templateId }"></MySwitch>
          </template>
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="250" align="center">
          <template #default="{ row }">
            <!--<el-button link type="primary" @click="handleDetail(row)">详情</el-button>-->
            <el-button link type="primary" @click="handleConfigRules('add', row)">新增规则</el-button>
            <el-button link type="primary" @click="handleConfig('config', row)" :disabled="isDisabledToConfig(row)">配置</el-button>
            <el-button link type="primary" @click="handleConfig('copy', row)" :disabled="row.enable == '0'">复制</el-button>
            <el-button link type="danger" @click="handleDelete(row)" :disabled="isDisabledToConfig(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页区域 -->
    <div class="flex justify-end p-4 pt-2 border-t border-[#f0f0f0]">
      <el-pagination
        v-model:current-page="paginationData.currentPage"
        v-model:page-size="paginationData.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="paginationData.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        background
      />
    </div>
    <DialogAdd ref="dialogAddRef" @refresh="getList" :dictsData="dictsData"></DialogAdd>
    <DiaLogAddRules ref="dialogAddRulesRef" @refresh="getList" :dictsData="dictsDataRules"></DiaLogAddRules>
    <!--<DialogDetails ref="dialogDetailsRef" @refresh="getList" @handleConfig="handleConfig" :dictsData="dictsData">-->
    <!--</DialogDetails>-->
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import DialogAdd from "./components/DialogAdd.vue";
import DiaLogAddRules from "../gzgl-v2/components/DialogAdd.vue";
// import DialogDetails from "./components/DialogDetails.vue"
import {
  gzgl_dicts,
  gzgl_getTableList,
  gzgl_exportExcel, //导出
  gzgl_changeStatus, //启用 停用
  gzgl_changeHdTest, //灰度测试
  gzgl_delete //删除
} from "@/api/gzgl/gzgl";
import {
  basic_baseOrg_getOptionByJobNo //机构
} from "@/api/api";
// 顶部引入下载工具
import { downloadFile } from "@/utils/downloadFile";
import { setDateTime } from "@/utils/date";
import _ from "lodash";
import {
  mbgl_deleteTemplate,
  mbgl_getTableList,
  mbgl_getTemplateConstants,
  mbgl_updateTemplateStatus
} from "@/api/gzgl/mbgl.js";
import MySwitch from "@/views/xtsz/kszz/mySwitch.vue";
// 搜索表单数据
const searchForm = reactive({
  templateName: "", //模板名称
  sevDeg: [], //严重程度
  category: "", //规则分类
  enable: "", //是否启用 常量 0:启用 1:停用
  medinsId: [], //适用范围
  date: [], //更新日期
  createStartTime: "",
  createStopTime: ""
});
// 表格数据
const tableData = ref([]);
const dialogAddRulesRef = ref();
const dialogAddRef = ref();
// const dialogDetailsRef = ref()
// 分页数据
const paginationData = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
});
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
const isAdmin = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data?.is_admin || false;
});
//0超管 1平台 2机构
const userType = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data?.user_type || "";
});
const isDisabledToConfig = (row) => {
  //row.categoryCode 1内置规则 2 自定义规则
  let isDisabled = false;
  //机构用户"无法对“内置规则"点击配置按钮
  if (userType.value == "2" && row.categoryCode == "1") {
    return true;
  }
  return isDisabled;
};
// 处理启用 停用
const handleStatusChange = async (row = {}) => {
  return new Promise((resolve, reject) => {
    if (row.enable === "0") {
      if (row.statusCode !== "3") {
        ElMessage.warning("请先发布该版本的规则!");
        reject(false);
        return;
      }
      //若当前规则已开启“灰度测试”，则提示：请先关闭灰度测试，再启用规则
      if (row.grayScale === "1") {
        ElMessage.warning("当前规则已开启“灰度测试”，请先关闭灰度测试，再启用规则");
        reject(false);
        return;
      }
    }
    gzgl_changeStatus(row.ruleId, { status: row.enable === "0" ? "1" : "0" })
      .then((res) => {
        ElMessage.success("操作成功");
        resolve(true);
      })
      .catch((err) => {
        reject(false);
      });
  });
};

// 处理灰度测试
const handleGrayTest = async (row) => {
  return new Promise((resolve, reject) => {
    gzgl_changeHdTest(row.ruleId, { grayScale: row.grayScale === "1" ? "0" : "1" })
      .then((res) => {
        ElMessage.success("操作成功");
        resolve(true);
      })
      .catch((err) => {
        reject(false);
      });
  });
};

// 处理详情
// const handleDetail = (row) => {
//   dialogDetailsRef.value.openDialog('config', row)
// }

// 处理删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该规则吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });
    await mbgl_deleteTemplate({ templateId: row.templateId });
    await getList();
    ElMessage.success("删除成功");
  } catch {}
};

const handleConfigRules = (type = "add", row = {}) => {
  dialogAddRulesRef.value?.openDialog(type, { ...row, bzIndex: 1 });
};

// 处理 add / edit / copy
const handleConfig = (type = "add", row = {}) => {
  dialogAddRef.value?.openDialog(type, row);
};

// 处理导出
const handleExport = async () => {
  await gzgl_exportExcel();
  ElMessage.success("导出成功");
};
// 处理搜索
const getList = async () => {
  searchForm.createStartTime = setDateTime(searchForm.date, 0);
  searchForm.createStopTime = setDateTime(searchForm.date, 1);
  // let res = await gzgl_getTableList({
  //   currentPage: paginationData.currentPage,
  //   pageSize: paginationData.pageSize,
  //   ...searchForm
  // });
  let res = await mbgl_getTableList({
    currentPage: paginationData.currentPage,
    pageSize: paginationData.pageSize,
    ...searchForm
  });
  tableData.value = res.data.records?.map((item) => {
    return {
      ...item,
      statusName: { 0: "未启用", 1: "已启用" }[item.status],
      templateTypeName: dictsData.value.templateType?.find((item) => item.key === item.templateCode)?.value || ""
    };
  });
  paginationData.total = res.data.total;
};

// 处理重置
const handleReset = () => {
  // 重置表单数据
  Object.keys(searchForm).forEach((key) => {
    searchForm[key] = "";
  });
  searchForm.sevDeg = _.map(dictsData.value.sevDeg, (item) => item.key);
  searchForm.medinsId = [];
  searchForm.date = [];
  // 重置分页数据
  paginationData.currentPage = 1;
  paginationData.pageSize = 20;

  // 重新搜索数据
  getList();
};

// 处理分页大小变化
const handleSizeChange = (val) => {
  paginationData.pageSize = val;
  getList();
};

// 处理页码变化
const handleCurrentChange = (val) => {
  paginationData.currentPage = val;
  getList();
};
const dictsDataRules = ref({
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
  }
);
const getGzglDicts = async () => {
  let res = await gzgl_dicts();
  Object.assign(dictsDataRules.value, res.data);
  // let data = await basic_baseOrg_getOptionByJobNo();
  // dictsDataRules.value.orgList = data.data || [];
  // dictsDataRules.value.analysisTarget = dictsDataRules.value?.analysisTarget || [];
  // searchForm.sevDeg = _.map(dictsDataRules.value.sevDeg, (item) => item.key);
};

const getTemplateDicts = async () => {
  const res = await mbgl_getTemplateConstants();
  dictsData.value = res.data;
};

onMounted(async () => {
  await getGzglDicts();
  await getTemplateDicts();
  await getList();
});
</script>
<style scoped lang="scss">
.el-form-item {
  margin-bottom: 12px;
  margin-right: 12px;
}

:deep(.el-table__header) th {
  background-color: #eaebee !important;
  color: #333;
  font-weight: 500;
  height: 40px;
  font-size: 14px;
  // border-top: 1px solid #e6e6e6;
  // border-bottom: 1px solid #e6e6e6;
}

:deep(.el-table__row) td {
  padding: 8px 0;
}

:deep(.el-button--small) {
  padding: 5px 12px;
}

:deep(.el-pagination) {
  justify-content: flex-end;

  button:not(:disabled) {
    background-color: #fff;

    &:hover {
      color: var(--el-color-primary);
    }
  }
}
</style>
