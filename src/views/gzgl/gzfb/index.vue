<template>
  <div class="h-full flex flex-col bg-white overflow-hidden">
    <!-- 搜索区域 -->
    <div class="p-4 pb-0 bg-[#F7F8FA]">
        <el-form :model="searchForm" inline class="mb-2">
        <el-form-item label="规则名称">
          <el-input v-model="searchForm.ruleName" placeholder="请输入名称" clearable @keyup.enter="getList"
            class="w-[180px]" />
        </el-form-item>
        <el-form-item label="严重程度">
          <el-select v-model="searchForm.sevDeg" placeholder="请选择" class="w-[180px]" multiple collapse-tags clearable>
            <el-option :label="item.value" :value="item.key" v-for="(item, index) in dictsData.sevDeg" :key="index" />
          </el-select>
        </el-form-item>
        <el-form-item label="规则分类">
          <el-select v-model="searchForm.category" placeholder="请选择" class="w-[180px]" clearable>
            <el-option :label="item.value" :value="item.key" v-for="(item, index) in dictsData.category" :key="index" />
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="启停状态">
          <el-select v-model="searchForm.enable" placeholder="请选择" class="w-[180px]" clearable :empty-values="[null, undefined]" :value-on-clear="null">
            <el-option label="全部" value="" />
            <el-option label="启用" value="1" />
            <el-option label="停用" value="0" />
          </el-select>
        </el-form-item> -->
        <el-form-item label="适用范围">
          <el-select v-model="searchForm.medinsId" placeholder="请选择" class="w-[180px]" multiple collapse-tags clearable>
            <el-option v-for="(item, index) in dictsData.medins" :key="index" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="更新日期" class="!mr-2">
          <div class="flex items-center">
               <el-date-picker v-model="searchForm.date" type="datetimerange" range-separator="至" start-placeholder="开始日期"
            :default-time="[new Date(2000, 1, 1, 0, .0, 0),new Date(2000, 2, 1, 23, 59, 59),]"
              format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" end-placeholder="结束日期" clearable class="!w-[360px]" />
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
        <el-button type="primary" @click="fbMore">发布</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden px-4">
      <el-table :data="tableData" border stripe height="100%" class="!border-t-0"
        @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
         <el-table-column label="灰度测试" min-width="100" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.grayScale" active-value="1" inactive-value="0"
              :before-change="(val) => handleGrayTest(row)" />
          </template>
        </el-table-column>
       <el-table-column prop="ruleCode" label="规则编码" min-width="155" show-overflow-tooltip />
         <el-table-column prop="ruleName" label="规则名称" min-width="196" show-overflow-tooltip />
         <el-table-column prop="version" label="版本" min-width="80" align="center" />
        <el-table-column prop="sevDegCode" label="严重程度" min-width="120" align="center">
          <template #default="{ row }">
            <div>
             <el-tag effect="dark" round color="#FFF1E9" style="color: #E37318;border-color: #FFD9C2;"
                v-if="row.sevDegCode === '2'">
                高度可疑
              </el-tag>
              <el-tag effect="dark" round color="#FFF0ED" style="color: #D54941;border-color: #FFD8D2;"
                v-else-if="row.sevDegCode === '1'">
                明确违规
              </el-tag>
              <el-tag effect="dark" round color="#F2F3FF" style="color: #0052D9;border-color: #B5C7FF;"
                v-else-if="row.sevDegCode === '3'">
                轻度可疑
              </el-tag>
              <el-tag effect="dark" round color="#F2F3FF" style="color: #0052D9;border-color: #B5C7FF;" v-else>
                其他
              </el-tag>
            </div>
          </template>
        </el-table-column>
       <el-table-column prop="categoryName" label="规则分类" min-width="100" align="center" />
        <el-table-column prop="medinsName" label="适用范围" min-width="200" align="center" />
        <el-table-column prop="statusName" label="状态" min-width="100" align="center" />
        <el-table-column prop="updtTime" label="更新日期" min-width="155" align="center" />
        <el-table-column fixed="right" label="操作" width="194" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleClcik('info', row)">详情</el-button>
            <el-button link type="primary" @click="handleClcik('fb', row)" :disabled="isDisabledToConfig(row)">发布</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页区域 -->
    <div class="flex justify-end p-4 pt-2 border-t border-[#f0f0f0]">
      <el-pagination v-model:current-page="paginationData.currentPage" v-model:page-size="paginationData.pageSize"
        :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper" :total="paginationData.total"
        @size-change="handleSizeChange" @current-change="handleCurrentChange" background />
    </div>
    <DialogDetails ref="dialogDetailsRef" @refresh="getList"></DialogDetails>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted,computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import DialogDetails from "@/views/gzgl/gzgl/components/DialogDetails.vue"
import { setDateTime } from "@/utils/date";
// 顶部引入下载工具
import { downloadFile } from '@/utils/downloadFile'
import {
  gzgl_dicts,
  gzgl_changeHdTest,//灰度测试
  gzgl_fbRules,
} from '@/api/gzgl/gzgl'
import {
  gzfb_getTableList,
} from '@/api/gzgl/gzfb'
import {
  basic_baseOrg_getOptionByJobNo,//机构
} from "@/api/api";
import _ from 'lodash'
// 搜索表单数据
const searchForm = reactive({
  ruleName: '',//规则名称
  sevDeg: [],//严重程度
  category: '',//规则分类
  // enable: [],//是否启用 常量 0:启用 1:停用
  medinsId:[],//适用范围
  date: [],//更新日期
  createStartTime: '',
  createStopTime: ''
})
// 表格数据
const tableData = ref([])
const dialogAddRef = ref()
const dialogDetailsRef = ref()
// 分页数据
const paginationData = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})
const dictsData = ref({
 category: [],//规则分类
 sevDeg: [],//严重程度
 applicationType: [],//应用类型
 scene: [],//适用场景
 medType: [],//医疗类别 字典
 medinsLv: [],//机构等级 字典
 insutype: [],//险种 字典
 diagnosisType: [],//就诊类型 单次/单日 常量或枚举
 status: [],//状态 常量 待发布 已发布 知识上传中 知识错误 知识暂存
//  enable: [],//是否启用 常量 1:启用 0:停用
 grayScale: [],//是否开启灰度测试 常量 1:是 0:否
 excludeSelfPay: [],//是否排除自费 常量 1:是 0:否
 diagnosisDimension: [],//就诊维度
 logType:[],//操作类型
 orgList:[],//机构列表

})
const multipleSelection = ref([])//多选数据
//0超管 1平台 2机构 
const userType = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return  userInfo.data?.user_type ||''
})
const isDisabledToConfig =(row)=>{
  //row.categoryCode 1内置规则 2 自定义规则
  let isDisabled = false
  //机构用户"无法对“内置规则"点击配置按钮
  if(userType.value=='2' && row.categoryCode=='1'){
    return true
  }
  return isDisabled
}
// 处理灰度测试
const handleGrayTest = async (row) => {
  return new Promise((resolve, reject) => {
    gzgl_changeHdTest(row.ruleId, { grayScale: row.grayScale === '1' ? '0' : '1' })
      .then((res) => {
        ElMessage.success('操作成功')
        resolve(true)
      })
      .catch((err) => {
        reject(false)
      })
  })
}
const handleClcik = (type, row) => {
  switch (type) {
    case 'info':
      dialogDetailsRef.value.openDialog('publish', row)
      break;
    case 'fb':
      //调发布接口
      toFbFunc([row.ruleId])
      break;

    default:
      break;
  }
}


// 处理发布 也有可能批量发布
const toFbFunc = async (ids) => {
  if (ids.length === 0) {
    return ElMessage.warning('请选择要发布的规则！')
  }

  try {
    await ElMessageBox.confirm(
      '确认发布规则吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await gzgl_fbRules({ ruleIds: ids }) // 注意这里使用了 ids
    ElMessage.success('发布成功')
    getList()
  } catch (error) {
    ElMessage.info('已取消发布')
  }
}
const fbMore = () => {
  if(multipleSelection.value.length==0){
    return ElMessage.warning('请选择要发布的规则！')
  }
  if(multipleSelection.value.some(item=>item.ruleType==='内置规则')){
    return ElMessage.warning('内置规则不能发布，只能发布自定义规则！')
  }
  let ids = multipleSelection.value.map(item => item.ruleId)

   toFbFunc(ids)
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

// 处理搜索
const getList =async () => {
  searchForm.createStartTime = setDateTime(searchForm.date, 0)
  searchForm.createStopTime = setDateTime(searchForm.date, 1)
    let obj = _.cloneDeep(searchForm)
  //删除obj中的date
  delete obj.date
  let res = await gzfb_getTableList({
    currentPage: paginationData.currentPage,
    pageSize: paginationData.pageSize,
    ...obj,
    status:'2'
  })
  tableData.value = res.data.records
  paginationData.total = res.data.total
  multipleSelection.value = []
}

// 处理重置
const handleReset = () => {
  // 重置表单数据
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  searchForm.sevDeg=_.map(dictsData.value.sevDeg,item=>item.key)
  searchForm.medinsId = []
  searchForm.date = []
  // 重置分页数据
  paginationData.currentPage = 1
  paginationData.pageSize = 20

  // 清空表格选择
  multipleSelection.value = []

  // 重新搜索数据
  getList()
}

// 处理分页大小变化
const handleSizeChange = (val) => {
  paginationData.pageSize = val
  getList()
}

// 处理页码变化
const handleCurrentChange = (val) => {
  paginationData.currentPage = val
  getList()
}
const getGzglDicts = async () => {
  let res = await gzgl_dicts()
  dictsData.value = res.data
  let data = await basic_baseOrg_getOptionByJobNo()
  dictsData.value.orgList = data.data || [];
  searchForm.sevDeg=_.map(dictsData.value.sevDeg,item=>item.key)
}
onMounted(async() => {
  await getGzglDicts()
  await getList()
})

</script>



<style scoped lang="scss">
.el-form-item {
  margin-bottom: 12px;
  margin-right: 12px;
}

:deep(.el-table__header) th {
  background-color: #EAEBEE !important;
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
