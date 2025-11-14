<template>
  <div class="info-box flex flex-1 flex-col overflow-hidden ">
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
        :total="total"
        @searchUpdate="handleSearchUpdate"
        @switchChange="handleSwitchChangeEvent"
    >
      <template #searchBox>
          <div class="search-box-left flex items-center bg-[#F7F8FA] px-[16px] py-[8px]">
            <div class="flex items-center">
              <span class="text-[#666] mr-[4px] flex-shrink-0">知识搜索</span>
              <el-input v-model="formData.keyword" class="w-[250px]" placeholder="搜索判断元素、元素名称" suffix-icon="search" clearable @change="getList"/>
            </div>
            <div class="flex items-center ml-[12px]">
              <span class="text-[#666] mr-[4px] flex-shrink-0">知识状态</span>
              <el-select v-model="formData.statusList" multiple placeholder="请选择" clearable filterable class="min-w-[160px]">
                <el-option label="启用" value="1"/>
                <el-option label="停用" value="0"/>
              </el-select>
            </div>
            <div class="flex items-center ml-[12px]">
              <span class="text-[#666] mr-[4px] flex-shrink-0">更新日期</span>
              <el-date-picker
                  class="!w-[250px]"
                  v-model="formData.timeRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  unlink-panels
              />
            </div>
            <div class="flex items-center ml-[12px]">
              <el-button type="primary" @click="getList">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </div>
          </div>
        <div class="table-tag bg-[#FFFFFF] flex items-center px-[16px] py-[12px] ">
          <div class="title mr-[12px] font-semibold">知识列表</div>
          <ZYButton v-permission="[]" :plain="false" type="primary" icon="plus" text="新增" @click="handle('新增')"/>
          <ZYButton v-permission="[]" class="ml-[6px]" @click="handle('导入')" text="导入"/>
          <ZYButton v-permission="[]" class="ml-[6px]" @click="handle('导出')" text="导出"/>
        </div>
      </template>
    </BasicTable>
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="500px"
        destroy-on-close
        align-center
        :close-on-click-modal="false"
    >
      <el-form
          v-if="dialogVisible"
          ref="formRef"
          :model="form"
          label-width="auto"
          class="w-[100%]"
      >
        <el-form-item label="判断元素" prop="knowledgeCode" required :rules="rules.notNull_Blur">
          <el-input  v-model="form.knowledgeCode" v-trimAll placeholder="请输入" show-word-limit maxlength="100"/>
        </el-form-item>
        <el-form-item label="元素名称" prop="knowledgeName" required :rules="rules.notNull_Blur">
          <el-input  v-model="form.knowledgeName" v-trimAll  placeholder="请输入" show-word-limit maxlength="100"/>
        </el-form-item>
        <el-form-item label="说明" prop="remark" >
          <el-input  v-model="form.remark" type="textarea" placeholder="请输入" :rows="5"  show-word-limit maxlength="500"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" v-thort="() => {handleSave(formRef) }">保存 </el-button>
        </div>
      </template>
    </el-dialog>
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
      <div class="flex">
        <div class="mr-[80px]">上传状态：{{UploadResultData.statusName}}</div>
        <div>错误数据量：{{UploadResultData.failNum}}</div>
      </div>
    </div>
    </el-dialog>
    <Dialog ref="DialogRef"/>
    <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="导入"/>
  </div>
</template>
<script setup>
import {ref, onMounted, reactive, nextTick, toRefs, watch,toRaw,computed} from "vue";
import rules from "@/utils/validatorRules.js";
import { ElMessage, ElMessageBox } from "element-plus";
import Dialog from './dialog.vue'
import { cloneDeep } from "lodash";
import dayjs from "dayjs";
import DictImport from "./dictImport.vue";
import { downloadFile } from "@/utils/auth.js";
import {
  queryPage,
  saveOrUpdate,
  deleteData,
  importData,
  exportData,
  getTasksProgress,//获取任务进度
  getTaskResult,//获取上传任务结果
} from '@/api/zsgl/pdys/index.js'
const formRef = ref(null);
const DialogRef = ref(null);
const dialogVisible = ref(false);
const dialogTitle = ref("");
const startOfDay = dayjs().subtract(7, 'day').format('YYYY-MM-DD');  // 最近七天的开始日期
const endOfDay = dayjs().format('YYYY-MM-DD');  // 今天的日期
const formData = reactive({
  form: {},
  keyword:"",
  statusList:['1','0'],
  timeRange: [],
  tableData: [],
  pageNum: 1,
  pageSize: 20,
  total: 0,
});
// Switch状态变更接口函数 - 这个函数会被表格组件调用
const handleSwitchChange = ({ row, prop, currentValue, newValue }) => {
  return new Promise((resolve, reject) => {
    // 构建接口参数
    const params = {
      ...row,
      [prop]: newValue,
    };
    // 调用实际的API接口（这是唯一的接口调用）
    saveOrUpdate(params).then(res => {
      if (res.code === 0) {
        resolve(res);
      } else {
        reject(new Error(res.message || '操作失败'));
      }
    }).catch(err => {
      reject(err);
    });
  });
};
const tableColumn = [
  {
    label: "启停",
    prop: "status",
    isSwitch:true,
    func:handleSwitchChange,
    activeValue:'1',
    inactiveValue:'0',
    minWidth: "65",
    permission: []
  },
  {
    label: "判断元素",
    prop: "knowledgeCode",
    minWidth: "140",
  },
  {
    label: "元素名称",
    prop: "knowledgeName",
    minWidth: "140",
  },
  {
    label: "说明",
    prop: "remark",
    minWidth: "240",
  },
  {
    label: "更新日期",
    prop: "updtTime",
    minWidth: "140",
  },
  {
    label: "操作",
    prop: "cz",
    width: "200",
    btnlist: [
      {
        name: "编辑",
        type: "primary",
        icon: "el-icon-edit",
        permission: [],
        handle: (row) => {
          console.log(row);
          formData.form = cloneDeep(row);
          dialogVisible.value = true;
          dialogTitle.value = "知识编辑";
        },
      },
      {
        name: "配置",
        type: "primary",
        icon: "el-icon-edit",
        permission: [],
        handle: (row) => {
          // console.log(row);
          // formData.form = cloneDeep(row);
          // dialogVisible.value = true;
          // dialogTitle.value = "编辑";
          handleConfiguration(row)
        },
      },
      {
        name: "删除",
        type: "danger",
        icon: "el-icon-delete",
        permission: [],
        handle: (row) => {
          console.log(row);
          //二次确认
          ElMessageBox.confirm("" +
              "<span>1.删除后将影响相关规则的运行</span><br/>" +
              "<span>2.将同步删除元素内含的知识明细</span>", "是否确定删除该元素？", {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning",
            dangerouslyUseHTMLString:true,
          })
              .then(() => {
                deleteData([row.knowledgeId]).then((res) => {
                  if (res.code == 0) {
                    ElMessage({
                      message: "操作成功",
                      type: "success",
                    });
                    getList();
                  }
                });
              })
              .catch(() => {

              });
        },
      },
    ],
  },
];
const { form, tableData, pageNum, pageSize, total } = toRefs(formData);

const handleAdd = () => {
  form.value = {}
  dialogTitle.value = "知识新增";
  dialogVisible.value = true;
};
const showImportDialog = ref(false)
// 导入处理
const handleImport = () => {
  showImportDialog.value = true;
};
// 导出
const handleExport = async () =>{
  const response =  await exportData()
  console.log('response',response)
  // downloadFile(response,'1','2')
}

//进度条弹框显隐
const dialogVisibleJdt = ref(false)
//导入成功返回的数据
const dialogImportSucData = ref({})
//调导入数据接口
const handleDialogImport =  (file) => {
  console.log("导入文件:", file);
  //置空上传进度条进度值，上传状态
    percentage.value = 0
    UploadStatus.value = ''
    //置空上传接口返回值
    dialogImportSucData.value = {}
    // 创建FormData对象
    const formData2 = new FormData();
    formData2.append("file", file);

    // 调用导入接口
    importData(formData2).then((res) => {
    if (res.code == "0" && res.data.taskId) {
      // ElMessage.success("导入成功！");
      dialogVisibleJdt.value = true
      dialogImportSucData.value = res.data

      //调查询上传进度接口
      checkUploadProgress(res.data.taskId)
    } else {
      ElMessage.error(res.message || "导入失败");
    }
    });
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

// 查询条件更新触发getList
const handleSearchUpdate = (data) => {
  console.log(data);
  formData.pageNum = data.pageNum;
  formData.pageSize = data.pageSize;
  // formData.keyword = data.keyword;
  getList(data);
};
// 保存
const handleSave = (formRef = null) => {
  if (!formRef) return;
  formRef.validate((valid, fields) => {
    if (valid) {
      const params = {
        ...formData.form,
      };
     saveOrUpdate(params).then((res) => {
        //提示
        ElMessage({
          message: "保存成功",
          type: "success",
        });
        dialogVisible.value = false;
        getList();
      });
    }
  });
};
// 重置
const handleReset = () =>{
  formData.timeRange = []
  formData.pageNum = 1
  formData.pageSize = 20
  formData.keyword = ''
  formData.statusList = ['1','0']
  getList()
}
const handleConfiguration = (row) =>{
  console.log('row',row)
  DialogRef?.value?.show(row)
}
// 查询
const getList = (data = {}) => {
  const params = {
    currentPage: data.pageNum ? data.pageNum : formData.pageNum,
    pageSize: data.pageSize ? data.pageSize : formData.pageSize,
    knowledgeName: formData.keyword,
    statusList:formData.statusList,
    startDate: formData.timeRange && formData.timeRange[0]  ||  '',
    endDate:formData.timeRange && formData.timeRange[1]  ||  '',
  };
  queryPage(params).then((res) => {
    formData.tableData = res.data.list || [];
    formData.total = Number(res.data.total);
  });

};

// Switch变更结果事件处理 - 这里只是接收通知，不调用接口
const handleSwitchChangeEvent = (eventData) => {
  console.log('eventData',eventData)
  if (eventData.success) {
    getList()
    // 接口调用成功，Switch已经切换到新状态
    console.log(`✅ ${eventData.prop} 状态更新成功: ${eventData.oldValue} → ${eventData.newValue}`);
    // 如果需要，可以刷新列表数据
    // getList();
  } else {
    // 接口调用失败，Switch已经回滚到原状态，错误提示已在组件内显示
    console.error('❌ Switch状态更新失败:', eventData.error?.message);
  }
};
const handle = (type = '') =>{
  switch (type) {
    case "新增":
      handleAdd()
      break;
    case "导入":
      handleImport()
      break;
    case "导出":
      handleExport()
      break;
  }
}


onMounted(() => {
  getList()
});

</script>
<style lang="scss" scoped>
.info-box{
  .hiddenText {
    overflow: hidden; /* 隐藏超出的内容 */
    white-space: nowrap; /* 不允许文本换行 */
    text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
    word-break: break-all;
  }
}
</style>