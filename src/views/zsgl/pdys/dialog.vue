<template>
  <el-dialog
      destroy-on-close
      class="!overflow-hidden !pb-[0px] flex flex-1 flex-col "
      v-model="visible"
      :title="title"
      :width="props.width"
      :close-on-click-modal="false"
  >
    <div class="configuration-box h-[50vh] flex flex-1 flex-col !overflow-auto">
      <div class=" flex items-center bg-[#E1E7FC] p-[12px] rounded-[4px] mt-[8px]">
        <div><span class="font-semibold">元素名称：</span>{{currentData.knowledgeName || ''}}</div>
      </div>
      <BasicTable
          :showReset="false"
          :showEditStatus="false"
          :showSearchBtn="false"
          :showInput="false"
          :showSelect="true"
          :handleSelectTableCell="false"
          :is-show-add-button="false"
          :tableColumn="tableColumn"
          :tableData="tableData"
          :tstatus2Disable="false"
          :total="total"
          @tableSelectChange="tableSelectChange"
          @searchUpdate="handleSearchUpdate"
          @switchChange="handleSwitchChangeEvent"
      >
        <template #searchBox>
          <div class=" search-box items-center flex mt-[12px] ">
            <div class="flex items-center ">
              <span class="text-[#666] mr-[4px] flex-shrink-0">知识搜索</span>
              <el-input v-model="state.keyword" class="w-[200px]" suffix-icon="search" clearable placeholder="搜索判断对象、值、说明" @change="getList"/>
            </div>
            <div class="flex items-center ml-[12px]">
              <span class="text-[#666] mr-[4px] flex-shrink-0">状态</span>
              <el-select v-model="state.statusList" multiple placeholder="请选择" clearable filterable class="min-w-[160px]">
                <el-option label="启用" value="1"/>
                <el-option label="停用" value="0"/>
              </el-select>
            </div>
            <div class="flex items-center ml-[12px]">
              <span class="text-[#666] mr-[4px] flex-shrink-0">更新日期</span>
              <el-date-picker
                  class="!w-[230px]"
                  v-model="state.timeRange"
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
          <div class=" items-center flex my-[12px]">
            <div class="mr-[12px] font-semibold">知识</div>
            <ZYButton  :plain="false" type="primary" icon="plus" text="新增" @click="handle('新增')"/>
            <ZYButton class="ml-[6px]" color="#529B2E" :plain="false" @click="handle('上传')" text="上传" />
            <ZYButton class="ml-[6px]" @click="handle('模板下载')" text="模板下载"/>
            <ZYButton class="ml-[6px]" @click="handle('导出')" text="导出"/>
            <ZYButton class="ml-[6px]" color="#C45656"  @click="handle('批量删除')" text="批量删除" :disabled="!state.selectData.length"/>
            <ZYButton class="ml-[6px]" color="#C45656" @click="handle('清空')" text="清空" :disabled="!state.tableData.length"/>
          </div>

        </template>
      </BasicTable>
    </div>
    <template #footer>
      <div class="dialog-footer text-right pb-[16px]">
        <el-button @click="visible = false">返回</el-button>
      </div>
    </template>

  </el-dialog>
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
      <el-form-item label="判断对象" prop="judgmentObject" required :rules="rules.notNull_Change_blur">
        <el-select  v-model="form.judgmentObject"  placeholder="诊断代码" clearable  >
          <el-option :label="item[1]" :value="item[0]"  v-for="item in Object.entries(objectObj)" :key="item[0]" />
        </el-select>
      </el-form-item>
      <el-form-item label="判断方式" prop="judgmentMethod" required :rules="rules.notNull_Change_blur">
        <el-select  v-model="form.judgmentMethod"  placeholder="匹配值" clearable  >
          <el-option :label="item[1]" :value="item[0]"  v-for="item in Object.entries(methodObj)" :key="item[0]" />
        </el-select>
      </el-form-item>
      <el-form-item label="值" prop="judgmentValue" required :rules="rules.notNull_Change_blur">
        <el-input  v-model="form.judgmentValue" v-trimAll  placeholder="请输入" show-word-limit maxlength="100"/>
      </el-form-item>
      <el-form-item label="说明" prop="remark" >
        <el-input  v-model="form.remark" type="textarea" placeholder="请输入" :rows="4"  show-word-limit maxlength="500"/>
      </el-form-item>

    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" v-thort="() => {handleSave(formRef) }">保存 </el-button>
      </div>
    </template>
  </el-dialog>
  <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="上传"/>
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
</template>
<script setup>
import {ref, onMounted, reactive, nextTick, toRefs, watch, toRaw, computed} from "vue";
import rules from "@/utils/validatorRules.js";
import {ElMessage, ElMessageBox} from "element-plus";
import {cloneDeep} from "lodash";
import DictImport from "./dictImport.vue";
import dayjs from "dayjs";
import {
  queryPageDetail,
  saveOrUpdateDetail,
  deleteDataDetail,
  exportDataDetail,
  importDataDetail,
  exportDetailTemplate,
  deleteDataAll,
  getTasksProgress,//获取任务进度
  getTaskResult,//获取上传任务结果
} from '@/api/zsgl/pdys/index.js'
const startOfDay = dayjs().subtract(7, 'day').format('YYYY-MM-DD');  // 最近七天的开始日期
const endOfDay = dayjs().format('YYYY-MM-DD');  // 今天的日期
const props = defineProps({
  width: {
    type: String,
    default: "60vw",
  },
  currentData: {
    //患者信息
    type: Object,
    default: {},
  },
})
const formRef = ref()
const title = ref('')
const visible = ref(false)
const dialogVisible = ref(false);
const dialogTitle = ref("");
const currentData = ref({})
const state = reactive({
  form: {},
  timeRange: [],
  selectData: [],
  keyword:"",
  statusList:['1','0'],
  tableData: [],
  pageNum: 1,
  pageSize: 20,
  total: 0,
})
const {form,total,tableData} = toRefs(state)
// Switch状态变更接口函数 - 这个函数会被表格组件调用
const handleSwitchChange = ({ row, prop, currentValue, newValue }) => {
  return new Promise((resolve, reject) => {
    // 构建接口参数
    const params = {
      ...row,
      [prop]: newValue,
    };
    // 调用实际的API接口（这是唯一的接口调用）
    saveOrUpdateDetail(params).then(res => {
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
    label: "判断对象",
    prop: "judgmentObject",
    minWidth: "120",
    render: (row) =>{
      return objectObj[row.judgmentObject]
    }
  },
  {
    label: "判断方式",
    prop: "judgmentMethod",
    minWidth: "120",
    render: (row) =>{
      return methodObj[row.judgmentMethod]
    }
  },
  {
    label: "值",
    prop: "judgmentValue",
    minWidth: "120",
  },
  {
    label: "说明",
    prop: "remark",
    minWidth: "180",
  },
  {
    label: "更新日期",
    prop: "updtTime",
    minWidth: "120",
  },
  {
    label: "状态",
    prop: "status",
    isSwitch:true,
    func:handleSwitchChange,
    activeValue:'1',
    inactiveValue:'0',
    minWidth: "120",
  },
  {
    label: "操作",
    prop: "cz",
    width: "100",
    btnlist: [
      {
        name: "编辑",
        type: "primary",
        icon: "el-icon-edit",
        handle: (row) => {
          console.log(row);
          state.form = cloneDeep(row);
          dialogVisible.value = true;
          dialogTitle.value = "编辑";
        },
      },

      {
        name: "删除",
        type: "danger",
        icon: "el-icon-delete",
        handle: (row) => {
          console.log(row);
          //二次确认
          ElMessageBox.confirm("是否确认删除该知识？", "提示", {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning",
          })
              .then(() => {
                deleteDataDetail([row.detailId]).then((res) => {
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
const objectObj = {
  '0':'诊断代码',
  '1':'诊断名称',
  // '2':'手术代码',
  // '3':'手术名称',
  '4':'年龄(按年)',
  '5':'年龄(按月)',
  '6':'年龄(按日)',
  '7':'项目代码',
  '8':'项目名称',
  '9':'机构等级',
  // '10':'病种编码',
  // '11':'病种名称',
  '12':'入院科室名称',
  '13':'出院科室名称',
  // '14':'开单科室名称',
  '15':'医疗类别',
  '16':'就诊类型',
  '17':'性别',
}
const methodObj = {
  '0':'匹配值',
  '1':'不匹配值',
  '2':'>',
  '3':'>=',
  '4':'<',
  '5':'<=',
  '6':'=',
  '7':'!=',
  '8':'在区间内',
  '9':'不在区间内',
}
// 打开弹窗
const show = (data = {}) => {
  visible.value = true
  title.value = '配置'
  currentData.value = cloneDeep(data)
  getList()
}
const showImportDialog = ref(false)
// 导入处理
const handleImport = () => {
  showImportDialog.value = true;
};
// 重置
const handleReset = () =>{
  state.timeRange = []
  state.pageNum = 1
  state.pageSize = 20
  state.keyword = ''
  state.statusList = ['1','0']
  getList()
}
// 查询条件更新触发getList
const handleSearchUpdate = (data) => {
  state.pageNum = data.pageNum;
  state.pageSize = data.pageSize;
  getList(data);
};
// 查询
const getList = (data = {}) => {
  const params = {
    currentPage: data.pageNum ? data.pageNum : state.pageNum,
    pageSize: data.pageSize ? data.pageSize : state.pageSize,
    queryStr: state.keyword,
    statusList:state.statusList,
    startDate: state.timeRange && state.timeRange[0]  ||  '',
    endDate:state.timeRange && state.timeRange[1]  ||  '',
    knowledgeId:currentData.value.knowledgeId
  };
  console.log('123',Object.entries(objectObj))
  state.selectData = []
  queryPageDetail(params).then((res) => {
    state.tableData = res.data.list || [];
    state.total = Number(res.data.total);
  });

};
// 表格选中项改变
const tableSelectChange = (data) => {
  state.selectData = data;
};
const handleAdd = () =>{
  form.value = {}
  dialogTitle.value = "新增";
  dialogVisible.value = true;
}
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
//进度条弹框显隐
const dialogVisibleJdt = ref(false)
//导入成功返回的数据
const dialogImportSucData = ref({})
//调导入数据接口
const handleDialogImport =  (file) => {
  console.log("导入文件:", file);
   //置空上传接口返回值
    dialogImportSucData.value = {}
    // 创建FormData对象
    const formData2 = new FormData();
    formData2.append("file", file);

    // 调用导入接口
    importDataDetail(formData2).then((res) => {
    if (res.code == "0" && res.data.taskId) {
     console.log(res,'resaaa');
      dialogVisibleJdt.value = true
      dialogImportSucData.value = res.data

      //调查询上传进度接口
      checkUploadProgress(res.data.taskId)
      // ElMessage.success("导入成功！");
      // getList()
    } else {
      ElMessage.error("导入失败");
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


// 模板下载
const handleDownLoadTemplate = async () =>{
   await exportDetailTemplate()
}
// 导出
const handleDownLoad = async () =>{
    await exportDataDetail({knowledgeId:currentData.value.knowledgeId})
}
// 批量删除
const handleBatchDelete = () =>{
  //二次确认
  ElMessageBox.confirm(`是否确认删除选中的${state.selectData.length}条知识`, "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
    dangerouslyUseHTMLString:true,
  })
      .then(() => {
        const params = state.selectData.map(el=>el.detailId).filter(Boolean)
        deleteDataDetail(params).then((res) => {
          if (res.code == 0) {
            ElMessage({
              message: "操作成功",
              type: "success",
            });
            getList();
          }
        })
      })
      .catch(() => {

      });

}
// 清空全部数据
const handleClearData = () =>{
  //二次确认
  ElMessageBox.confirm("是否确认删除所有知识？", "提示", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning",
    dangerouslyUseHTMLString:true,
  })
      .then(() => {
        console.log('{ knowledgeId:currentData.value.knowledgeId}',{ knowledgeId:currentData.value.knowledgeId})
        deleteDataAll({ knowledgeId:currentData.value.knowledgeId}).then(res =>{
          if (res.code == 0) {
            ElMessage({
              message: "操作成功",
              type: "success",
            });
            getList();
          }
        })
      })
      .catch(() => {

      });

}
const handle = (type = '') =>{
  switch (type) {
    case "新增":
      handleAdd()
      break;
    case "上传":
      handleImport()
      break;
    case "模板下载":
      handleDownLoadTemplate()
      break;
    case "导出":
      handleDownLoad()
      break;
    case "批量删除":
      handleBatchDelete()
      break;
    case "清空":
      handleClearData()
      break;
  }
}
// 保存
const handleSave = (formRef = null) => {
  if (!formRef) return;
  formRef.validate((valid, fields) => {
    if (valid) {
      const params = {
        ...state.form,
        knowledgeId:currentData.value.knowledgeId
      };
      saveOrUpdateDetail(params).then((res) => {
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
defineExpose({
  show,
});
</script>
<style lang="scss" scoped>
.configuration-box{

}
</style>