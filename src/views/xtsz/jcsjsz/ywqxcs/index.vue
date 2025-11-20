<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar">
          <div class="flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
            <el-select class="w-[180px]" v-model="query.type" placeholder="全部类型" :teleported="false" @change="refreshTable(true)">
              <el-option v-for="opt in typeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-button type="primary" :disabled="isEdit" @click="isEdit = true">编辑</el-button>
            <el-button type="primary" :disabled="!isEdit" @click="handleSave">保存</el-button>
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi">
            <!-- 授权情况列：编辑态展示下拉，浏览态展示文字 -->
            <template #authStatus="{ row }">
              {{row}}
              <template v-if="isEdit">
                <el-select v-model="editBuffer[row.id]" class="w-full" :teleported="true">
                  <el-option v-for="opt in getOptions(row)" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </template>
              <template v-else>
                {{ renderLabel(row) }}
              </template>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import { ElMessage } from 'element-plus'

// 固定的类型与业务权限名称（可按需继续补充）
const typeOptions = [
  { label: '全部类型', value: '' },
  { label: '前处理', value: '前处理' },
  { label: '微生物检验', value: '微生物检验' },
  { label: '凝血', value: '凝血' },
  { label: '血库', value: '血库' }
]

// 生成静态数据
const RAW = [
  { id: 1, orderNo: 1, code: '001', type: '前处理', name: '采集前需确认条码', opts: 'qrtm', value: '1' },
  { id: 2, orderNo: 2, code: '003', type: '前处理', name: '报告审核', opts: 'bgsh', value: '1' },
  { id: 3, orderNo: 3, code: '004', type: '全局', name: 'CA签名权限', opts: 'otherAll', value: '1' },
  { id: 4, orderNo: 4, code: '005', type: '常规检验', name: '开启危急值发送', opts: 'otherAll', value: '0' },
  { id: 5, orderNo: 5, code: '006', type: '质控', name: '需质控后审核报告', opts: 'otherAll', value: '1' },
  { id: 6, orderNo: 6, code: '007', type: '微生物检验', name: '抗生素排序按照仪器结果排序', opts: 'otherAll', value: '1' },
  { id: 7, orderNo: 7, code: '008', type: '微生物检验', name: '抗生素报告状态', opts: 'kssbg', value: '1' },
  { id: 8, orderNo: 8, code: '008', type: '微生物检验', name: '药敏结果精度', opts: 'ymjgjd', value: '1' },
  { id: 9, orderNo: 9, code: '008', type: '微生物检验', name: '药敏录入自动计算参考范围', opts: 'otherAll', value: '1' },
  { id: 10, orderNo: 10, code: '008', type: '微生物检验', name: '保存时自动删除空结果抗生素', opts: 'otherAll', value: '1' },
  { id: 11, orderNo: 11, code: '008', type: '微生物检验', name: '手工核收自动选择培养基', opts: 'otherAll', value: '1' },
  { id: 12, orderNo: 12, code: '008', type: '微生物检验', name: '微生物鉴定只要有微生物就报阳性', opts: 'otherAll', value: '1' },
  { id: 13, orderNo: 13, code: '008', type: '常规检验', name: '常规样本自动核收', opts: 'otherAll', value: '1' },
  { id: 14, orderNo: 14, code: '008', type: '微生物检验', name: '微生物自动核收', opts: 'otherAll', value: '1' },
  { id: 15, orderNo: 15, code: '008', type: '前处理', name: '计费节点', opts: 'jfjd', value: '1' },
  { id: 16, orderNo: 16, code: '008', type: '前处理', name: '未采集模式选择', opts: 'wcjmsxz', value: '1' },
  { id: 17, orderNo: 17, code: '008', type: '前处理', name: '是否启用打印回执单功能', opts: 'otherAll', value: '1' },
  { id: 18, orderNo: 18, code: '008', type: '前处理', name: '是否启用分发功能', opts: 'otherAll', value: '1' },
  { id: 19, orderNo: 19, code: '008', type: '前处理', name: '外送功能启用模块', opts: 'wsgnqymk', value: '1' },
  { id: 20, orderNo: 20, code: '008', type: '前处理', name: '是否跳过送检功能', opts: 'otherAll', value: '1' },
  { id: 21, orderNo: 21, code: '008', type: '前处理', name: '是否允许退回样本二次送检', opts: 'otherAll', value: '1' },
  { id: 22, orderNo: 22, code: '008', type: '质控', name: '是否允许删除仪器质控数据', opts: 'otherAll', value: '1' },
]

// 下拉选项字典
const OPTIONS_DICT = {
  // 通用 0/1（与截图“1-开启/0-关闭”）
  otherAll: [
    { label: '0-关闭', value: '0' },
    { label: '1-开启', value: '1' }
  ],
  // 其它下拉（示例值，后续你可自行替换/补充）
  qrtm: [
    { label: '0-不启用', value: '0' },
    { label: '1-扫码自动确认', value: '1' },
    { label: '2-手动确认', value: '2' },
  ],
  bgsh: [
    { label: '1-初审开启', value: '1' },
    { label: '2-复审开启', value: '2' }
  ],
    kssbg: [
    { label: '1-不采用仪器结果状态根据参考范围计算', value: '1' },
    { label: '2-全部采用仪器结果状态', value: '2' },
    { label: '3-未设置参考范围时采用仪器结果状态', value: '3' },
  ],
    ymjgjd: [
    { label: '1-一位小数', value: '1' },
    { label: '2-两位小数', value: '2' },
    { label: '3-三位小数', value: '3' },
    { label: '4-四位小数', value: '4' },
    { label: '5-五位小数', value: '5' },
  ],
   jfjd: [
    { label: '1-签收', value: '1' },  
    { label: '2-核收', value: '2' },
    { label: '3-检验', value: '3' },
  ],
  wcjmsxz: [
    { label: '1-模式1扫码获取待采数据', value: '1' },  
    { label: '2-模式2展示全部待采数据', value: '2' },
  ],
    wsgnqymk: [
    { label: '1-样本送检', value: '1' },  
    { label: '2-样本签收', value: '2' },
  ],
  
  
}

const query = reactive({ keyword: '', type: '' })
const tableRef = ref()
const isEdit = ref(false)
// 行 -> 当前选择值
const editBuffer = reactive({})

const columns = [
  { prop: 'code', label: '编码', width: 100 },
  { prop: 'type', label: '类型', minWidth: 100 },
  { prop: 'name', label: '业务权限名称', minWidth: 220, showOverflowTooltip: true },
  { prop: 'authStatus', label: '授权情况', minWidth: 200, showOverflowTooltip: false }
]

const getOptions = (row) => OPTIONS_DICT[row.opts] || []
const renderLabel = (row) => {
  const val = editBuffer[row.id] ?? row.value
  const opts = getOptions(row)
  const hit = opts.find(o => o.value === val)
  return hit ? hit.label : val
}

const getListApi = async (params) => {
  const keyword = (params?.keyword ?? query.keyword ?? '').toLowerCase()
  const type = params?.type ?? query.type
  let list = RAW
  if (type) list = list.filter(r => r.type === type)
  if (keyword) list = list.filter(r => r.name.toLowerCase().includes(keyword) || r.code.includes(keyword))
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
  const end = start + (params?.pageSize || 20)
  const records = list.slice(start, end)
  // 初始化编辑缓存
  records.forEach(r => {
    if (editBuffer[r.id] === undefined) editBuffer[r.id] = r.value
  })
  return { code: 200, data: { records, total: list.length } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, type: query.type }, reset)
}

const handleReset = () => {
  query.keyword = ''
  query.type = ''
  refreshTable(true)
}

const handleSave = async () => {
  // 将 editBuffer 写回 RAW.value 字段（模拟保存）
  RAW.forEach(r => {
    if (editBuffer[r.id] !== undefined) r.value = editBuffer[r.id]
  })
  isEdit.value = false
  ElMessage.success('保存成功（本地）')
  refreshTable()
}

onMounted(() => {
  refreshTable(true)
})
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0px;
  border-bottom: 1px solid #e5e6eb;
}
</style>