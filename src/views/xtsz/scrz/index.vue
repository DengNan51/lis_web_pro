<template>
  <div class="info-box flex flex-1 flex-col overflow-hidden">
    <div class="search-box-left flex items-center bg-[#F7F8FA] px-[16px] py-[8px] pb-0">
      <div class="flex items-center mr-[12px]">
        <span class="text-[#666] mr-[4px]">上传日期</span>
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
      <div class="flex items-center">
        <span class="text-[#666] mr-[4px]">类型</span>
        <el-select v-model="formData.type" placeholder="请选择" class="w-[250px]" clearable @change="getList()">
          <el-option v-for="(item, index) in FileTasksLList" :key="index" :label="item.value" :value="item.key" />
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
    <div class="flex-1 overflow-hidden flex flex-col">
      <el-table class="flex-1" :data="formData.tableData" border stripe style="width: 100%; height: 100%" :highlight-current-row="false" show-overflow-tooltip>
        <el-table-column label="序号" type="index" align="center" min-width="60" />
        <el-table-column label="上传时间" prop="crteTime" align="center" min-width="100" />
        <el-table-column label="类型" prop="type" align="center" min-width="100" />
        <el-table-column label="说明" prop="remark" align="center" min-width="220" />
        <el-table-column label="操作人" prop="crterName" align="center" min-width="140" />
        <el-table-column label="状态" prop="statusName" align="center" min-width="140" />
        <el-table-column label="错误数据量" prop="failNum" align="center" min-width="140" />
        <el-table-column label="上传完成时间" prop="completeTime" align="center" min-width="140" />
        <el-table-column label="操作" align="center" min-width="150">
          <template #default="scope">
            <el-button link type="primary" class="" @click="handleDownload(scope.$index, scope.row)">文件下载</el-button>
            <el-button v-if="scope.row.failNum && scope.row.failNum > 0" link type="danger" class="" @click="handleSeeMistakes(scope.$index, scope.row)">错误日志</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination :total="formData.total" :page="formData.currentPage" :size="formData.pageSize" @onChange="onChange" />
    </div>
    <!-- 详情弹框 -->
    <el-dialog class="left_dialog" v-model="dialogVisible" width="60%" style="padding: 0" title="上传错误日志" destroy-on-close align-center>
      <div class="h-[65vh] flex flex-col overflow-y-hidden py-2 px-6">
        <el-table class="flex-1" :data="tableDataFalse" style="width: 100%;height:100%" border>
          <el-table-column prop="error" label="错误内容" min-width="" align="left" />
          <el-table-column prop="crteTime" label="报错时间" width="200" align="center" />
        </el-table>
      <Pagination :total="falsePagination.total" :page="falsePagination.currentPage" :size="falsePagination.pageSize" @onChange="onChangefalse" />
      </div>
      <template #footer>
        <div class="dialog-footer pb-4 pr-5">
          <el-button @click="handleCancel">返回</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick, toRefs, watch, toRaw, computed } from "vue";
import rules from "@/utils/validatorRules.js";
import { ElMessage, ElMessageBox } from "element-plus";
import { cloneDeep } from "lodash";
import dayjs from "dayjs";
import {
  getFileTasks, //获取文件任务常量
  getFileTasksData, //查询文件列表
  getFileLogs, //查询错误日志列表
  getDownloadFile, //下载文件
} from "@/api/server/xtsz/gzrz.js";
import Pagination from "@/components/pagination/index.vue";
const startOfDay = dayjs().subtract(7, "day").format("YYYY-MM-DD HH:mm:ss"); // 最近七天的开始日期
const endOfDay = dayjs().format("YYYY-MM-DD HH:mm:ss"); // 今天的日期
const formData = reactive({
  form: {},
  timeRange: [startOfDay, endOfDay],
  type: "",
  tableData: [],
  currentPage: 1,
  pageSize: 20,
  total: 0
});
//错误日志弹框中的分页
const falsePagination = reactive({
  currentPage:1,
  pageSize: 20,
  total: 0
})
const tableDataFalse = ref([]);
const dialogVisible = ref(false);
const falseRowData = ref({})
//点击错误日志按钮
const handleSeeMistakes = (index,row) => {
  falseRowData.value = row
  dialogVisible.value = true;
  getMistakesData(row)
  console.log("查看错误日志");
};

//下载文件
const handleDownload =(index,row) => {
getDownloadFile({taskId:row.taskId}).then((res) => {

})
}
//查询错误日志列表
const getMistakesData = (row) => {
 getFileLogs({
    currentPage:falsePagination.currentPage,
    pageSize:falsePagination.pageSize,
    taskId:row.taskId
  }).then((res) => {
    if (res.code == 0) {
      tableDataFalse.value = res.data.records || [];
       falsePagination.total = Number(res.data.total);
      console.log(tableDataFalse.value,'tableDataFalse.value');
    }
  })
}
const handleCancel = () => {
  dialogVisible.value = false;
};
// 重置
const handleReset = () => {
  formData.timeRange = [startOfDay, endOfDay];
  formData.currentPage = 1;
  formData.pageSize = 20;
  formData.type = "";
  getList();
};
// 查询
const getList = (data = {}) => {
  const params = {
    currentPage:formData.currentPage,
    pageSize: formData.pageSize,
    createStartTime: (formData.timeRange && formData.timeRange[0]) || "",
    createStopTime: (formData.timeRange && formData.timeRange[1]) || "",
    type: formData.type
  };
  console.log(params, "params");
  getFileTasksData(params).then((res) => {
    formData.tableData = res.data.records || [];
    formData.total = Number(res.data.total);
  });
};
const FileTasksLList = ref([]);
const getFileTasksLList = () => {
  getFileTasks({}).then((res) => {
    if (res.code == 0) {
      FileTasksLList.value = res.data.type || [];
      console.log(FileTasksLList.value, "FileTasksLList.value");
    }
  });
};
// 分页器
const onChange = ({ page, size }) => {
  console.log("page-size", page, size);
  formData.currentPage = page;
 formData.pageSize = size;
  getList();
};

// 错误日志弹框分页器
const onChangefalse = ({ page, size }) => {
  console.log("page-size", page, size);
  falsePagination.currentPage = page;
  falsePagination.pageSize = size;
  getMistakesData(falseRowData.value);
};
onMounted(() => {
  getFileTasksLList();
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
::v-deep .left_dialog .el-dialog__header {
  padding: 15px 0 15px 20px;
}
::v-deep .left_dialog .el-dialog__footer {
  display: flex;
  justify-content: center;
}
</style>