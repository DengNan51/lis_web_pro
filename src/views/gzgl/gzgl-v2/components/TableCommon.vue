<template>
  <div class="w-[100%]">
    <!-- 顶部按钮区 -->
    <div class="flex items-center mb-[16px]">
      <span class="text-[#333333] text-[14px] whitespace-nowrap">{{ title }}</span>
      <div v-if="showBtn" class="flex align-center ml-[16px]">
        <el-button :disabled="disabled" class="ml-[14px]" type="primary" icon="plus" @click="handle('新增')" size="default" v-permission="[]">新增</el-button>
        <ZYButton :disabled="disabled" class="ml-[6px]" color="#529B2E" :plain="false" size="default" @click="handle('上传')" text="上传" v-permission="[]" />
        <ZYButton :disabled="disabled" class="ml-[6px]" size="default" @click="handle('模板下载')" text="模板下载" v-permission="[]" />
        <ZYButton :disabled="disabled" class="ml-[6px]" size="default" @click="handle('导出')" text="导出" v-permission="[]" />
        <ZYButton :disabled="disabled" class="ml-[6px]" size="default" color="#C45656" @click="handle('批量删除')" text="批量删除" v-permission="[]" />
        <ZYButton :disabled="disabled" class="ml-[6px]" size="default" color="#C45656" @click="handle('清空')" text="清空" v-permission="[]" />
        <!-- <el-button :disabled="disabled" class="ml-[6px]" size="default" link type="danger" @click="handleErrorLog" v-if="errorCount > 0">错误日志({{ errorCount }})</el-button> -->
      </div>
      <el-input v-model="searchData.keyword" :prefix-icon="Search" placeholder="搜索判断元素、值、说明" class="w-[340px] ml-auto" @change="getList" clearable :disabled="disabled" />
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" border style="width: 100%" @selection-change="handleSelectionChange" ref="tableRef" height="23vh">
      <el-table-column type="selection" width="50" v-if="showTableSelection" />
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column min-width="100" v-for="i in getColumns" :key="i.label" :prop="i.prop" :label="i.label" show-overflow-tooltip />
      <el-table-column label="说明" prop="description"></el-table-column>
      <el-table-column label="状态">
        <template #default="{ row }">
          <CustomSwitch v-model="row.status" :disabled="!showTableSelection" :httpRequest="mbgl_updateDynamicKnowledgeStatus" :params="{ id: row.id, ruleId: props.ruleId, tableId: props.item?.configId }" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" v-if="showTableSelection">
        <template #default="scope">
          <el-link type="primary" @click="handleAdd(scope.row)">编辑</el-link>
          <el-link type="danger" style="margin-left: 8px" @click="handleDelete([scope.row.id])">删除</el-link>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-border">
      <el-pagination background layout="prev, pager, next, sizes, jumper" :total="pageData.total" :page-size="pageData.pageSize" :current-page="pageData.currentPage" @size-change="handleSizeChange" @current-change="handlePageChange" :page-sizes="[5, 10, 20]" />
    </div>
    <DialogAddCommon ref="dialogAddCommonRef" @refresh="getList"></DialogAddCommon>
    <!-- <DialogErrLog ref="dialogErrLogRef" :errorTable="errorTable"></DialogErrLog> -->
    <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="上传" />
     <el-dialog
        v-model="dialogVisibleJdt"
        title="上传进度"
        width="500px"
        destroy-on-close
        align-center
        :close-on-click-modal="false"
    >
    <div class="flex flex-col justify-center items-center">
      <el-progress type="circle" :width="200" :percentage="percentage" :status="UploadStatus" />
      <div class="flex flex-col">
        <div class="flex">
          <div class="mr-[80px]">上传状态：{{UploadResultData.statusName}}</div>
          <div>错误数据量：{{UploadResultData.failNum}}</div>
        </div> 
        <div class="text-[#F56C6C]" v-if="UploadResultData.statusCode == 'failed'">查看错误日志，请前往：系统设置 > 文件管理</div>
      </div>
    </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import DialogErrLog from "./DialogErrLog.vue";
import DictImport from "@/views/zsgl/pdys/dictImport.vue";
import { gzgl_getTable_pd, gzgl_pd_delete, gzgl_pd_clear, gzgl_zsgl_pd_exportExcel, gzgl_pd_update, gzgl_importExcel_pd, gzgl_zsgl_pd_downTemp } from "@/api/gzgl/gzgl.js";
import { get } from "lodash";
import DialogAddCommon from "@/views/gzgl/gzgl-v2/components/DialogAddCommon.vue";
import {
  mbgl_clearDynamicKnowledge,
  mbgl_deleteDynamicKnowledge, mbgl_downloadTemplate, mbgl_export,
  mbgl_getDynamicKnowledgePage, mbgl_import,
  mbgl_updateDynamicKnowledge, mbgl_updateDynamicKnowledgeStatus
} from "@/api/gzgl/gzgl_v2.js";
import {
  getTasksProgress,//获取任务进度
  getTaskResult,//获取上传任务结果
} from '@/api/zsgl/pdys/index.js'
import CustomSwitch from "./CustomSwitch.vue";

const props = defineProps({
  title: {
    type: String,
    default: ""
  },
  columns: {
    type: Array,
    default: () => []
  },
  showBtn: {
    type: Boolean,
    default: true
  },
  showTableSelection: {
    type: Boolean,
    default: true
  },
  ruleId: {
    type: String,
    default: ""
  },
  disabled: {
    type: Boolean,
    default: false
  },
  item: {
    // 所有数据
    type: Object,
    default: () => {}
  }
});
const emits = defineEmits(["nextStep", "prevStep"]);

const dialogAddCommonRef = ref();
const dialogAddPdRef = ref();
const dialogErrLogRef = ref();

const tableData = ref([]);
const selectedRows = ref([]);
const searchData = ref({
  keyword: "" //项目代码或名称
});
const errorCount = ref();
const errorTable = ref([]);
const pageData = ref({
  // total: 0,
  pageSize: 5,
  currentPage: 1
});
const showImportDialog = ref(false); //
const objectObj = {
  0: "诊断代码",
  1: "诊断名称",
  2: "手术代码",
  3: "手术名称",
  4: "年龄(按年)",
  5: "年龄(按月)",
  6: "年龄(按日)",
  7: "项目代码",
  8: "项目名称",
  9: "机构等级",
  10: "病种编码",
  11: "病种名称",
  12: "入院科室名称",
  13: "出院科室名称",
  14: "开单科室名称",
  15: "医疗类别",
  16: "就诊类型",
  17: "性别"
}; //判断对象
const methodObj = {
  0: "匹配值",
  1: "不匹配值",
  2: ">",
  3: ">=",
  4: "<",
  5: "<=",
  6: "=",
  7: "!=",
  8: "在区间内",
  9: "不在区间内"
}; //判断方式

//进度条弹框显隐
const dialogVisibleJdt = ref(false)
//上传成功返回的数据
const dialogImportSucData = ref({})
//调上传接口
const handleDialogImport = (file) => {
    console.log(file,'file');
    //置空上传进度条进度值，上传状态
    percentage.value = 0
    UploadStatus.value = ''
        //置空上传接口返回值
    dialogImportSucData.value = {}
    // 创建FormData对象
    const formData2 = new FormData();
    formData2.append("file", file);
    // 调用导入接口
    // 传入的三个参数为：ruleId，tableId和file
    mbgl_import(props.ruleId,props.item?.configId,formData2).then((res) => {
      if (res.code == 0 && res.data.taskId) {
      dialogVisibleJdt.value = true
      dialogImportSucData.value = res.data
      //调查询上传进度接口
      checkUploadProgress(res.data.taskId)
       if (errorTable.value.length > 0) return ElMessage.error("存在导入失败数据，请查看错误日志！");
      }
    }
    )
};

//上传进度值
const percentage = ref(0)
//上传进度状态
const UploadStatus = ref('')
//上传任务结果数据
const UploadResultData = ref({})

// 查询上传进度
    const checkUploadProgress = async (taskId) => {
      const res = await getTasksProgress({taskId:taskId});
      if (res.code == 0) {
      percentage.value =Number(res.data.progress.replace('%', ''));
          // 判断是否完成，如果未完成继续查询
      if (percentage.value < 100) {
        setTimeout(() => {
          checkUploadProgress(dialogImportSucData.value.taskId)
        },1000)
      } else if(percentage.value == 100) {
        UploadStatus.value = 'success'
        //查询进度返回100之后调查询上传结果
        getTaskResultData(taskId)
        getList()
      } 
      }else{
        UploadStatus.value = 'warning'
      }
    };

//查询进度返回100之后调查询上传结果
const getTaskResultData = (taskId) => {
 getTaskResult({taskId:taskId}).then((res) => {
           if (res.code == 0) {
            UploadResultData.value = res.data || {}
           }
        })
}


const save = () => {
  //校验必填
  formRef.value.validate((valid) => {
    if (valid) {
      emits("nextStep");
    } else {
      return false;
    }
  });
};
// 按钮点击事件
const handle = (type = "") => {
  switch (type) {
    case "新增":
      handleAdd();
      break;
    case "上传":
      handleImport();
      break;
    case "模板下载":
      handleDownloadTemplate();
      break;
    case "导出":
      handleExport();
      break;
    case "批量删除":
      handleBatchDelete();
      break;
    case "清空":
      handleClear();
      break;
  }
};

//新增、编辑
const handleAdd = (row) => {
  dialogAddCommonRef?.value.setConfig(props.columns);
  dialogAddCommonRef?.value.openDialog({
    ...row,
    ruleId: row?.ruleId || props.ruleId, // 编辑 || 新增
    tableId: row?.configId || props.item?.configId
  });
};
//上传
const handleImport = () => {
  showImportDialog.value = true;
};
//模板下载
const handleDownloadTemplate = async () => {
  await mbgl_downloadTemplate({ tableId: props.item?.configId });
};
//导出
const handleExport = async () => {
  await mbgl_export({ ruleId: props.ruleId, tableId: props.item?.configId });
  ElMessage.success("导出成功");
  getList();
};
//批量删除
const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要删除的数据");
    return;
  }
  let ids = selectedRows.value.map((item) => item.id);
  handleDelete(ids);
};
//清空
const handleClear = async () => {
  try {
    await ElMessageBox.confirm("确定要清空所有数据吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    await mbgl_clearDynamicKnowledge({ ruleId: props.ruleId, tableId: props.item?.configId });
    tableData.value = [];
    ElMessage.success("已清空");
    getList();
  } catch {}
};
//错误日志
// const handleErrorLog = () => {
//   dialogErrLogRef?.value.openDialog();
// };
//删除
const handleDelete = async (ids) => {
  try {
    await ElMessageBox.confirm("确定要删除该条数据吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    await mbgl_deleteDynamicKnowledge({ id: ids, ruleId: props.ruleId, tableId: props.item?.configId });
    ElMessage.success("删除成功");
    getList();
  } catch {}
};
//选中
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};
//搜索
const getList = () => {
  mbgl_getDynamicKnowledgePage({ ...pageData.value, ...searchData.value, ruleId: props.ruleId, tableId: props.item?.configId }).then((res) => {
    pageData.value.total = res.data.total;
    tableData.value = res.data.records;
    selectedRows.value = [];
  });
};
//页码大小改变
const handleSizeChange = (size) => {
  pageData.value.pageSize = size;
  pageData.value.currentPage = 1;
  getList();
};
//页码改变
const handlePageChange = (page) => {
  pageData.value.currentPage = page;
  getList();
};
// const changeStatus = (row) => {
//   return new Promise((resolve, reject) => {
//     gzgl_pd_update({ elementId: row.elementId, ruleId: row.ruleId, status: row.status === "1" ? "0" : "1" })
//       .then((res) => {
//         ElMessage.success("操作成功");
//         getList();
//         resolve(true);
//       })
//       .catch((err) => {
//         reject(false);
//       });
//   });
// };

const getColumns = computed(() => {
  return props.columns?.map((item) => {
    return {
      label: item.label,
      prop: item.children[0].code
    };
  });
});
onMounted(() => {
  if (props.ruleId) getList();
});
defineExpose({
  save,
  getList
});
</script>
<style scoped lang="scss">
.pagination-border {
  border: 1px solid #dcdfe6;
  border-top: none;
  padding: 8px 12px;
}
</style>

<style scoped lang="scss"></style>
