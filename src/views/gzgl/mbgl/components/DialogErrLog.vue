<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-03 17:59:38
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-08 17:18:36
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\DialogErrLog.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<!--机构管理-->
<template>
  <el-dialog v-model="dialogVisible" width="70vw" :title="dialogTitle" :before-close="handleClose" destroy-on-close>
    <div class="h-[65vh] flex flex-col">
      <div class="flex-1 overflow-hidden">
        <el-table :data="errorTable" border style="width: 100%" height="100%">
          <!-- <el-table-column prop="index" label="序号" width="60" />
          <el-table-column prop="code" label="上传ID" />
          <el-table-column prop="name" label="知识序号" /> -->
          <el-table-column prop="errMsg" label="错误内容" />
          <el-table-column prop="errDatetime" label="报错时间" />
        </el-table>
      </div>
      <!-- <div style="margin-top: 16px; text-align: right;">
        <el-pagination background layout="prev, pager, next, sizes, jumper" :total="pageData.total"
          :page-size="pageData.pageSize" :current-page="pageData.pageNumber" @size-change="handleSizeChange"
          @current-change="handlePageChange" :page-sizes="[5, 10, 20]" />
      </div> -->
    </div>
    <template #footer>
      <div class="dialog-footer flex justify-center">
        <el-button type="primary" @click="dialogVisible = false">返 回</el-button>
      </div>
    </template>
  </el-dialog>

</template>

<script setup>

import { ref, reactive } from 'vue';
import _ from 'lodash';
const emits = defineEmits(['refresh']);
const props = defineProps({
  errorTable:{
    type:Array,
    default:()=>[]
  }
})
const dialogVisible = ref(false);
const dialogTitle = ref('错误日志');
const rowData = ref({});


const tableData= ref([])
const pageData = reactive({
  pageNumber: 1,
  pageSize: 10,
  total: 0,
});
//打开弹框
const openDialog = () => {
  dialogVisible.value = true;
  // pageData.pageNumber = 1
  // pageData.pageSize = 10
  // getList()

};
// 关闭弹框
const handleClose = (done) => {
  done()
}
const getList = () => {
  // const params = {
  //   pageNumber: pageData.pageNumber,
  //   pageSize: pageData.pageSize,
  // };
  // getErrorLogList(params).then((res) => {
  //   if (res.code === 200) {
  //     pageData.total = res.data.total;
  //     tableData.value = res.data.list;
  //   }
  // });
};
const handlePageChange = (pageNumber) => {
  pageData.pageNumber = pageNumber;
  getList();
};
const handleSizeChange = (pageSize) => {
  pageData.pageSize = pageSize;
  getList();
};

defineExpose({
  openDialog,
});
</script>

<style scoped lang="scss">
.el-dialog {
  display: flex;
  flex-direction: column;

  .el-dialog__body {
    flex: 1;
  }
}
</style>
