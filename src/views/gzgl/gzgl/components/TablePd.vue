<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-04 16:42:15
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <div class="w-[100%]">
    <!-- 顶部按钮区 -->
    <div class="flex items-center mb-[16px]">
      <span class="text-[#333333] text-[14px] whitespace-nowrap">判断元素配置</span>
      <div v-if="showBtn" class="flex align-center ml-[16px]">
        <el-button class="ml-[14px]" type="primary" icon="plus" @click="handle('新增')" size="default" v-permission="['main:ruleKnowledge:save']">新增</el-button>
        <ZYButton class="ml-[6px]" color="#529B2E" :plain="false" size="default" @click="handle('上传')" text="上传" v-permission="['main:ruleKnowledge:upload']" />
        <ZYButton class="ml-[6px]" size="default" @click="handle('模板下载')" text="模板下载" v-permission="['main:ruleKnowledge:exportTemplate']" />
        <ZYButton class="ml-[6px]" size="default" @click="handle('导出')" text="导出" v-permission="['main:ruleKnowledge:export']"/>
        <ZYButton class="ml-[6px]" size="default" color="#C45656" @click="handle('批量删除')" text="批量删除" v-permission="['main:ruleKnowledge:delete']" />
        <ZYButton class="ml-[6px]" size="default" color="#C45656" @click="handle('清空')" text="清空" v-permission="['main:ruleKnowledge:removeAll']" />
        <el-button class="ml-[6px]" size="default" link type="danger" @click="handleErrorLog" v-if="errorCount>0">错误日志({{ errorCount
        }})</el-button>
      </div>
      <el-input v-model="searchData.keyword" :prefix-icon="Search" placeholder="搜索判断元素、值、说明" class="w-[340px] ml-auto"
        @change="getList" clearable />
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" border style="width: 100%" @selection-change="handleSelectionChange" ref="tableRef"
      height="23vh">
      <el-table-column type="selection" width="50" v-if="showTableSelection" />
      <el-table-column type="index" label="序号" width="60" />
       <el-table-column prop="judgeElement" label="判断元素" show-overflow-tooltip/>
      <el-table-column prop="judgeObject" label="判断对象" show-overflow-tooltip>
        <template #default="scope">
          {{ objectObj[scope.row.judgeObject] }}
        </template>
      </el-table-column>
      <el-table-column prop="judgeWay" label="判断方式" show-overflow-tooltip>
        <template #default="scope">
          {{ methodObj[scope.row.judgeWay] }}
        </template>
      </el-table-column>
      <el-table-column prop="value" label="值" show-overflow-tooltip/>
      <el-table-column prop="remark" label="说明" show-overflow-tooltip/>
      <!-- <el-table-column prop="status" label="更新日期" /> -->
      <el-table-column label="状态">
        <template #default="scope">
          <el-switch v-model="scope.row.status" active-value="1" inactive-value="0" :disabled="!showTableSelection"
            :before-change="(val) => changeStatus(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" v-if="showTableSelection">
        <template #default="scope">
          <el-link type="primary" @click="handleEdit(scope.row)">编辑</el-link>
          <el-link type="danger" style="margin-left: 8px" @click="handleDelete([scope.row.elementId])">删除</el-link>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-border">
      <el-pagination background layout="prev, pager, next, sizes, jumper" :total="pageData.total"
        :page-size="pageData.pageSize" :current-page="pageData.pageIndex" @size-change="handleSizeChange"
        @current-change="handlePageChange" :page-sizes="[5, 10, 20]" />
    </div>
    <DialogAddPd ref="dialogAddPdRef" @refresh="getList" :ruleId="ruleId"></DialogAddPd>
    <DialogErrLog ref="dialogErrLogRef" :errorTable="errorTable"></DialogErrLog>
    <DictImport v-model="showImportDialog" @import="handleDialogImport" modelName="上传" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import DialogAddPd from './DialogAddPd.vue';
import DialogErrLog from './DialogErrLog.vue';
import DictImport from "@/views/zsgl/pdys/dictImport.vue";
import {
  gzgl_getTable_pd,
  gzgl_pd_delete,
  gzgl_pd_clear,
  gzgl_zsgl_pd_exportExcel,
  gzgl_pd_update,
  gzgl_importExcel_pd,
  gzgl_zsgl_pd_downTemp
} from "@/api/gzgl/gzgl.js"
import { get } from 'lodash';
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
});
const emits = defineEmits(['nextStep', 'prevStep']);

const dialogAddPdRef = ref(null);
const dialogErrLogRef = ref(null);

const tableData = ref([]);
const selectedRows = ref([]);
const searchData = ref({
  keyword: '',//项目代码或名称
});
const errorCount = ref();
const errorTable = ref([]);
const pageData = ref({
  total: 0,
  pageSize: 5,
  pageIndex: 1
});
const showImportDialog = ref(false)//
const objectObj = {
  '0':'诊断代码',
  '1':'诊断名称',
  '2':'手术代码',
  '3':'手术名称',
  '4':'年龄(按年)',
  '5':'年龄(按月)',
  '6':'年龄(按日)',
  '7':'项目代码',
  '8':'项目名称',
  '9':'机构等级',
  '10':'病种编码',
  '11':'病种名称',
  '12':'入院科室名称',
  '13':'出院科室名称',
  '14':'开单科室名称',
  '15':'医疗类别',
  '16':'就诊类型',
  '17':'性别',
}//判断对象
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
}//判断方式
const handleDialogImport = async (file) => {
  try {
    // 创建FormData对象
    const formData2 = new FormData();
    formData2.append("file", file);
    formData2.append("ruleId", props.ruleId);
    // 调用导入接口
    let res = await gzgl_importExcel_pd(formData2);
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
      emits('nextStep');
    } else {
      return false;
    }
  });
};
// 按钮点击事件
const handle = (type = '') => {
  switch (type) {
    case '新增':
      handleAdd();
      break;
    case '上传':
      handleImport()
      break;
    case '模板下载':
      handleDownloadTemplate();
      break;
    case '导出':
      handleExport();
      break;
    case '批量删除':
      handleBatchDelete();
      break;
    case '清空':
      handleClear();
      break;
  }
};

//新增
const handleAdd = () => {
  dialogAddPdRef?.value.openDialog('add', {});
};
//上传
const handleImport = () => {
  showImportDialog.value = true;
};
//模板下载
const handleDownloadTemplate =async () => {
    await gzgl_zsgl_pd_downTemp()
};
//导出
const handleExport = async () => {
  await gzgl_zsgl_pd_exportExcel({ ruleId: props.ruleId })
  ElMessage.success('导出成功');
  getList();
};
//批量删除
const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要删除的数据');
    return;
  }
  let ids = selectedRows.value.map((item) => item.elementId);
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
    await gzgl_pd_clear({ruleId:props.ruleId})
    tableData.value = [];
    ElMessage.success('已清空');
    getList()
  } catch { }
};
//错误日志
const handleErrorLog = () => {
  dialogErrLogRef?.value.openDialog();
};
//编辑
const handleEdit = (row) => {
  dialogAddPdRef?.value.openDialog('edit', row);
};
//删除
const handleDelete = async (ids) => {
  try {
    await ElMessageBox.confirm('确定要删除该条数据吗？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
    await gzgl_pd_delete(ids)
    ElMessage.success('删除成功');
    getList();
  } catch { }
};
//选中
const handleSelectionChange = (val) => {
  selectedRows.value = val;
};
//搜索
const getList = () => {
  gzgl_getTable_pd({ ...pageData.value, ...searchData.value, ruleId: props.ruleId }).then((res) => {
    pageData.value.total = res.data.total;
    tableData.value = res.data.records;
    selectedRows.value = [];
  })
};
//页码大小改变
const handleSizeChange = (size) => {
  pageData.value.pageSize = size;
  pageData.value.pageIndex = 1;
  getList();
};
//页码改变
const handlePageChange = (page) => {
  pageData.value.pageIndex = page;
  getList();
};
onMounted(() => {
  if (props.ruleId)
    getList()
})
const changeStatus = (row) => {
  return new Promise((resolve, reject) => {
    gzgl_pd_update({ elementId: row.elementId, ruleId: row.ruleId, status: row.status === '1' ? '0' : '1' })
      .then((res) => {
        ElMessage.success('操作成功')
        getList()
        resolve(true)
      })
      .catch((err) => {
        reject(false)
      })
  })
}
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
