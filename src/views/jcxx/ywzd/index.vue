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
        @updateStatus="handleStatus"
        @searchUpdate="handleSearchUpdate"
        @switchChange="handleSwitchChangeEvent"
    >
      <template #searchBox>
          <div class="search-box-left flex items-center bg-[#F7F8FA] px-[16px] py-[8px]">
            <div class="flex items-center">
              <span class="text-[#666] mr-[4px]">字典名称</span>
              <el-input v-model="formData.keyword" class="w-[250px]" suffix-icon="search" clearable @change="getList"/>
            </div>
            <div class="flex items-center ml-[12px]">
              <span class="text-[#666] mr-[4px]">更新日期</span>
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
          <div class="title mr-[12px] font-semibold">字典列表</div>
          <el-button type="primary" icon="plus" @click="handleAdd">新增</el-button>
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
        <el-form-item label="字典" prop="dicName" required :rules="rules.notNull_Change_blur">
          <el-input  v-model="form.dicName" v-trimAll placeholder="请输入" show-word-limit maxlength="40"/>
        </el-form-item>
        <el-form-item label="字典标识符" prop="dicCode" required :rules="rules.notNull_Change_blur">
          <el-input :disabled="dialogTitle == '字典编辑'" v-model="form.dicCode" v-trimAll  placeholder="请输入" show-word-limit maxlength="40"/>
        </el-form-item>
        <el-form-item label="说明" prop="memo" >
          <el-input  v-model="form.memo" type="textarea" placeholder="请输入" :rows="4"  show-word-limit maxlength="200"/>
        </el-form-item>
        <el-form-item label="过滤条件" v-if="dialogTitle == '字典新增'">
          <el-switch
              v-model="form.valiFlag"
              active-value="1"
              inactive-value="0"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" v-thort="() => {handleSave(formRef) }">保存 </el-button>
        </div>
      </template>
    </el-dialog>
    <Dialog ref="DialogRef"/>
  </div>
</template>
<script setup>
import {ref, onMounted, reactive, nextTick, toRefs, watch,toRaw,computed} from "vue";
import rules from "@/utils/validatorRules.js";
import { ElMessage, ElMessageBox } from "element-plus";
import Dialog from './dialog.vue'
import { cloneDeep } from "lodash";
import dayjs from "dayjs";
const formRef = ref(null);
const DialogRef = ref(null);
const dialogVisible = ref(false);
const dialogTitle = ref("");
const startOfDay = dayjs().subtract(7, 'day').format('YYYY-MM-DD');  // 最近七天的开始日期
const endOfDay = dayjs().format('YYYY-MM-DD');  // 今天的日期
import {
  queryBaseDictionary,
  addCode,
  updtCode,
  delCode,
} from '@/api/jcxx/ywzd/index.js'
const formData = reactive({
  form: {
    valiFlag: "1",
  },
  keyword:"",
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
    updtCode(params).then(res => {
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
    label: "字典",
    prop: "dicName",
    minWidth: "140",
  },
  {
    label: "字典标识符",
    prop: "dicCode",
    minWidth: "140",
  },
  {
    label: "说明",
    prop: "memo",
    minWidth: "140",
  },
  // {
  //   label: "过滤条件",
  //   prop: "valiFlag",
  //   isSwitch: true,
  //   activeValue:'1',
  //   inactiveValue:'0',
  //   func: handleSwitchChange,
  //   minWidth: "100",
  // },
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
        handle: (row) => {
          console.log(row);
          formData.form = cloneDeep(row);
          dialogVisible.value = true;
          dialogTitle.value = "字典编辑";
        },
      },
      {
        name: "配置",
        type: "primary",
        icon: "el-icon-edit",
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
        handle: (row) => {
          console.log(row);
          //二次确认
          ElMessageBox.confirm("确认删除该条数据？", "提示", {
            confirmButtonText: "确认",
            cancelButtonText: "取消",
            type: "warning",
          })
              .then(() => {
                delCode({
                  dicCode:row.dicCode,
                }).then((res) => {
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
  form.value = {
    valiFlag: '1',
  };
  dialogTitle.value = "字典新增";
  dialogVisible.value = true;
};
const handleStatus = (data) => {
  let ids = [];
  //循环data.multipleSelection，返回数组里每一项的id,装到ids里面
  data.multipleSelection.forEach((item) => {
    ids.push(item.id);
  });
  const params = {
    ids,
    status: data.status,
  };
  // updateStatusData(params).then((res) => {
  //   //提示成功
  //   if (res.code == 0) {
  //     ElMessage({
  //       message: "操作成功",
  //       type: "success",
  //     });
  //     getList();
  //   }
  // });
};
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
      if(dialogTitle.value == '字典编辑'){
        updtCode(params).then((res) => {
          //提示
          ElMessage({
            message: "保存成功",
            type: "success",
          });
          dialogVisible.value = false;
          getList();
        });
      }else {
        addCode(params).then((res) => {
          //提示
          ElMessage({
            message: "保存成功",
            type: "success",
          });
          dialogVisible.value = false;
          getList();
        });
      }
    }
  });
};
// 重置
const handleReset = () =>{
  formData.timeRange = []
  formData.pageNum = 1
  formData.pageSize = 20
  formData.keyword = ''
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
    startTime: formData.timeRange && formData.timeRange[0]  ||  '',
    endTime:formData.timeRange && formData.timeRange[1]  ||  '',
    dicName: formData.keyword,
  };
  queryBaseDictionary(params).then((res) => {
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
:deep(.el-popper) {
  max-width: 50vw !important;
}
</style>