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
      <div class=" flex items-center  bg-[#E1E7FC] p-[12px] rounded-[4px] mt-[8px]">
        <div><span class="font-semibold">字典名称：</span>{{currentData.dicName || ''}}</div>
        <div class="ml-[30px]"><span class="font-semibold">标识符：</span>{{currentData.dicCode || ''}}</div>
      </div>
      <BasicTable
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
      >
        <template #searchBox>
          <div class=" search-box items-center flex  justify-between">

            <div class=" items-center flex my-[12px]">
              <div class="mr-[12px] font-semibold">字典值配置</div>
              <el-button type="primary" icon="plus" @click="handleAdd">新增</el-button>
            </div>
            <div class="flex items-center">
<!--              <span class="text-[#666] mr-[4px]">搜索</span>-->
              <el-input v-model="state.keyword" class="w-[250px]" suffix-icon="search" clearable placeholder="搜索字典值编码/名称" @change="getList"/>
            </div>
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
      <el-form-item label="编码" prop="code" required :rules="rules.notNull_Change_blur">
        <el-input  v-model="form.code" v-trimAll placeholder="请输入" show-word-limit maxlength="40"/>
      </el-form-item>
      <el-form-item label="名称" prop="label" required :rules="rules.notNull_Change_blur">
        <el-input  v-model="form.label" v-trimAll  placeholder="请输入" show-word-limit maxlength="40"/>
      </el-form-item>
      <el-form-item label="说明" prop="valMemo" >
        <el-input  v-model="form.valMemo" type="textarea" placeholder="请输入" :rows="4"  show-word-limit maxlength="200"/>
      </el-form-item>

    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" v-thort="() => {handleSave(formRef) }">保存 </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import {ref, onMounted, reactive, nextTick, toRefs, watch, toRaw, computed} from "vue";
import rules from "@/utils/validatorRules.js";
import {ElMessage, ElMessageBox} from "element-plus";
import {
  queryListValByCondition,
  addValCode,
  updtValCode,
  delValCode,
} from '@/api/jcxx/ywzd/index.js'
import {cloneDeep} from "lodash";
const props = defineProps({
  width: {
    type: String,
    default: "55vw",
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
  keyword:"",
  tableData: [],
  pageNum: 1,
  pageSize: 20,
  total: 0,
})
const {form,total,tableData} = toRefs(state)
const tableColumn = [
  {
    label: "编码",
    prop: "code",
    minWidth: "120",
  },
  {
    label: "名称",
    prop: "label",
    minWidth: "120",
  },
  {
    label: "说明",
    prop: "valMemo",
    minWidth: "240",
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
          dialogTitle.value = "字典值编辑";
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
                delValCode({
                  code: row.code,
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
// 打开弹窗
const show = (data = {}) => {
  visible.value = true
  title.value = '配置'
  currentData.value = cloneDeep(data)
  getList()
}

const handleAdd = () =>{
  form.value = {}
  dialogTitle.value = "字典值新增";
  dialogVisible.value = true;
}
// 查询条件更新触发getList
const handleSearchUpdate = (data) => {
  console.log(data);
  state.pageNum = data.pageNum;
  state.pageSize = data.pageSize;
  // formData.keyword = data.keyword;
  getList(data);
};
// 查询
const getList = (data = {}) => {
  const params = {
    currentPage: data.pageNum ? data.pageNum : state.pageNum,
    pageSize: data.pageSize ? data.pageSize : state.pageSize,
    code: state.keyword,
    dicCode:currentData.value.dicCode
  };
  queryListValByCondition(params).then((res) => {
    state.tableData = res.data.list || [];
    state.total = Number(res.data.total);
  });

};
// 保存
const handleSave = (formRef = null) => {
  if (!formRef) return;
  formRef.validate((valid, fields) => {
    if (valid) {
      const params = {
        ...state.form,
        dicCode:currentData.value.dicCode,
        dicName:currentData.value.dicName,
      };
      if(dialogTitle.value == '字典值编辑'){
        updtValCode(params).then((res) => {
          //提示
          ElMessage({
            message: "保存成功",
            type: "success",
          });
          dialogVisible.value = false;
          getList();
        });
      }else {
        addValCode(params).then((res) => {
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
defineExpose({
  show,
});
</script>
<style lang="scss" scoped>
.configuration-box{

}
</style>