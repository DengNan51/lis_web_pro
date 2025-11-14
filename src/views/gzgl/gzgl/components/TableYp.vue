<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-09-02 14:18:41
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->


<template>
  <div class="w-[100%]">
    <!-- 顶部按钮区 -->
    <div class="flex items-center mb-[16px]">
      <span class="text-[#333333] text-[14px] whitespace-nowrap">药品限制性知识</span>
      <div v-if="showBtn" class="flex align-center ml-[16px]">
        <el-button class="ml-[14px]" type="primary" icon="plus" @click="handle('新增')" size="default" v-permission="['main:medicine:save']">新增</el-button>
        <ZYButton class="ml-[6px]" color="#529B2E" :plain="false" size="default" @click="handle('上传')" text="上传"  v-permission="['main:medicine:import']"/>
        <ZYButton class="ml-[6px]" size="default" @click="handle('模板下载')" text="模板下载" v-permission="['main:medicine:importTemplate']"/>
        <ZYButton class="ml-[6px]" size="default" @click="handle('导出')" text="导出"v-permission="['main:medicine:export']"/>
        <ZYButton class="ml-[6px]" size="default" color="#C45656" @click="handle('批量删除')" text="批量删除" v-permission="['main:medicine:delete']"/>
        <ZYButton class="ml-[6px]" size="default" color="#C45656" @click="handle('清空')" text="清空" v-permission="['main:medicine:removeAll']"/>
        <el-button class="ml-[6px]" size="default" link type="danger" @click="handleErrorLog" v-if="errorCount>0">错误日志({{ errorCount
        }})</el-button>
      </div>
      <el-input v-model="searchData.keyword" :prefix-icon="Search" placeholder="搜索项目代码/名称" class="w-[340px] ml-auto"
        @change="getList" clearable />
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" border style="width: 100%" @selection-change="handleSelectionChange" ref="tableRef"
      height="23vh">
      <el-table-column type="selection" width="50" v-if='showTableSelection' />
      <el-table-column type="index" label="序号" width="60" />
      <el-table-column prop="itemCode" label="项目代码" show-overflow-tooltip/>
      <el-table-column prop="itemName" label="项目名称" show-overflow-tooltip/>
      <el-table-column prop="formula" label="判断公式" show-overflow-tooltip/>
      <el-table-column prop="type" label="逻辑类型" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.type=='1'?'限制条件':scope.row.type=='2'?'禁忌类型':scope.row.type }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="effectiveDate" label="生效日期" show-overflow-tooltip/>
      <el-table-column prop="expirationDate" label="失效日期" show-overflow-tooltip/>
      <el-table-column prop="remark" label="说明" show-overflow-tooltip/>
      <el-table-column prop="updtTime" label="更新日期" show-overflow-tooltip/>
      <el-table-column label="状态">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="1" inactive-value="0" :disabled="!showTableSelection"
            :before-change="(val) => changeStatus(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120"  v-if="showTableSelection">
        <template #default="scope">
          <el-link type="primary" @click="handleEdit(scope.row)">编辑</el-link>
          <el-link type="danger" style="margin-left: 8px;" @click="handleDelete([scope.row.medicineId])">删除</el-link>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-border">
      <el-pagination background layout="prev, pager, next, sizes, jumper" :total="pageData.total"
        :page-size="pageData.pageSize" :current-page="pageData.pageIndex" @size-change="handleSizeChange"
        @current-change="handlePageChange" :page-sizes="[5, 10, 20]" />
    </div>
    <DialogAddYp ref="dialogAddYpRef" @refresh="getList" :ruleId="ruleId"></DialogAddYp>
    <DialogErrLog ref="dialogErrLogRef" :ruleId="ruleId" :errorTable="errorTable"></DialogErrLog>
    <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="上传" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search } from '@element-plus/icons-vue'
import DialogAddYp from './DialogAddYp.vue';
import DialogErrLog from './DialogErrLog.vue';
import DictImport from "@/views/zsgl/pdys/dictImport.vue";
import {
  gzgl_getTable_yp,
  gzgl_yp_delete,
  gzgl_yp_clear,
  gzgl_zsgl_yp_exportExcel,
  gzgl_yp_update,
  gzgl_yp_save,
  gzgl_importExcel_yp,
  gzgl_zsgl_yp_downTemp,
} from "@/api/gzgl/gzgl.js"

const emits = defineEmits(['nextStep', 'prevStep']);
const props = defineProps({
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
    default: ''
  },
})
const dialogAddYpRef = ref(null)
const dialogErrLogRef = ref(null)

const tableData = ref([]);
const selectedRows = ref([]);//选中行
const searchData = ref({
  keyword: '',//项目代码或名称
});
const errorCount = ref(0);
const errorTable = ref([]);
const pageData = ref({
  total: 0,
  pageSize: 5,
  pageIndex: 1,
})

const showImportDialog = ref(false)//
const handleDialogImport = async (file) => {
  try {
    // 创建FormData对象
    const formData2 = new FormData();
    formData2.append("file", file);
    formData2.append("ruleId", props.ruleId);
    // 调用导入接口
    let res = await gzgl_importExcel_yp(formData2);
    errorTable.value= res.data.errorList ||[]
    errorCount.value = res.data?.errorList.length || 0
    getList()
    if(errorTable.value.length>0)return ElMessage.error('存在导入失败数据，请查看错误日志！')
  } catch (error) {
    // console.error("导入出错：", error);
    // ElMessage.error(error.message || "导入失败，请检查文件格式是否正确");
  }
};
const save = () => {
  //校验必填
  formRef.value.validate((valid) => {
    if (valid) {
      emits('nextStep')
    } else {
      return false;
    }
  })
};
// 按钮点击事件
const handle = (type = '') => {
  switch (type) {
    case "新增":
      handleAdd()
      break;
    case "上传":
      handleImport()
      break;
    case "模板下载":
      handleDownloadTemplate()
      break;
    case "导出":
      handleExport()
      break;
    case "批量删除":
      handleBatchDelete()
      break;
    case "清空":
      handleClear()
      break;
  }
}


//新增
const handleAdd = () => {
  dialogAddYpRef?.value.openDialog('add', {})
};
//上传
const handleImport = () => {
  showImportDialog.value = true;
};
//模板下载
const handleDownloadTemplate =async () => {
  await gzgl_zsgl_yp_downTemp()
};
//导出
const handleExport = async () => {
  await gzgl_zsgl_yp_exportExcel({ ruleIds: [props.ruleId] })
  ElMessage.success('导出成功');
  getList()
};
//批量删除
const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要删除的数据');
    return;
  }
  let ids = selectedRows.value.map((item) => item.medicineId);
  handleDelete(ids)
};
//清空
const handleClear = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有数据吗？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
    await gzgl_yp_clear({ruleId:props.ruleId})
    tableData.value = [];
    ElMessage.success('已清空');
    getList()
  } catch { }
};
//错误日志
const handleErrorLog = () => {
  dialogErrLogRef?.value.openDialog()
};
//编辑
const handleEdit = (row) => {
  dialogAddYpRef?.value.openDialog('edit', row)
};
//删除
const handleDelete = async (ids) => {
  try {
    await ElMessageBox.confirm('确定要删除该条数据吗？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
    await gzgl_yp_delete(ids)
    ElMessage.success('删除成功');
    getList()
  } catch { }
};
//选中
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};
//搜索
const getList = () => {
  gzgl_getTable_yp({ ...pageData.value, ...searchData.value, ruleId: props.ruleId }).then((res) => {
    pageData.value.total = res.data.total;
    tableData.value = res.data.records;
    selectedRows.value = [];
  })

};
//页码大小改变
const handleSizeChange = (size) => {
  pageData.value.pageSize = size;
  pageData.value.pageIndex = 1;
  getList()
};
//页码改变
const handlePageChange = (page) => {
  pageData.value.pageIndex = page;
  getList()
};
const changeStatus = (row) => {
  return new Promise((resolve, reject) => {
    gzgl_yp_update({ medicineId: row.medicineId, ruleId: row.ruleId, status: row.status === '1' ? '0' : '1' })
      .then((res) => {
        ElMessage.success('操作成功')
        resolve(true)
        getList()
      })
      .catch((err) => {
        reject(false)
      })
  })



}
onMounted(() => {
  if (props.ruleId)
    getList()
})
defineExpose({
  save,
  getList
})
</script>
<style scoped lang="scss">
.pagination-border {
  border: 1px solid #dcdfe6;
  border-top: none;
  padding: 8px 12px;
}
</style>
