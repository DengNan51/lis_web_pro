<template>
    <!-- 页面整体：左侧类型（或分类）列表 + 右侧该类型下的业务字典记录列表与操作 -->
      <div class="h-full w-full flex flex-col overflow-hidden bg-white">
        <div class="flex-1 flex overflow-hidden p-3 gap-3">
          <!-- 左侧：类型/分类 列表，用于切换右侧数据的筛选范围 -->
          <div class="w-[260px] h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
            <div class="p-3 border-b border-[#f2f3f5]">
              <el-input v-model="leftQuery" placeholder="请输入名称/拼音码" clearable @change="getLeftList" />
            </div>
            <div class="flex-1 overflow-auto">
              <el-menu :default-active="String(currentTypeId)" class="w-full left-menu px-2.5" @select="onSelectLeft">
                <el-menu-item v-for="item in leftList" :key="item.id" :index="String(item.id)">{{ item.name }}</el-menu-item>
              </el-menu>
            </div>
            <div class="p-3 text-[#999] text-xs">共 {{ leftList.length }} 项数据</div>
          </div>

          <!-- 右侧：工具栏 + 列表（ShowTable） 显示字典项，并可进行新增/编辑/删除/启停用 -->
          <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
            <div class="toolbar border-b border-[#e5e6eb]">
              <div class="flex gap-2">
                <!-- 新增：依赖当前左侧选中的类型（currentTypeId） -->
                <el-button type="primary" :icon="Plus" @click="handleAdd" :disabled="!currentTypeId">新增</el-button>
                <!-- 启用/停用：基于当前表格选中行（selectedRow）的 enabled 状态 -->
                <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
                <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
              </div>
              <div class="ml-auto flex gap-2 items-center">
                <!-- 右侧列表的关键词过滤，仅作用于右侧数据 -->
                <el-input class="w-[280px]" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
              </div>
            </div>

            <div class="flex-1 min-h-0">
              <!-- ShowTable：通用表格组件，传入列结构与数据获取方法 getListApi -->
              <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
                <!-- 列：状态（启用/停用） -->
                <template #enabled="{ row }">
                  <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '停用' }}</el-tag>
                </template>
                <!-- 列：操作（编辑/删除） -->
                <template #operation="{ row }">
                  <el-button link type="primary" class="op-link" @click.stop="handleEdit(row)">编辑</el-button>
                  <el-button link type="danger" class="op-link" @click.stop="handleDelete(row)">删除</el-button>
                </template>
              </ShowTable>
            </div>
          </div>
        </div>

        <!-- 弹窗：新增/编辑 字典项表单 -->
        <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body destroy-on-close>
          <!-- CustomForm：统一的表单渲染组件，通过 form + formConfig 驱动 -->
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="dialog.visible = false">取消</el-button>
              <el-button type="primary" @click="handleSave">保存</el-button>
            </span>
          </template>
        </el-dialog>
      </div>
    </template>

    <script setup>
    // 说明：
    // 本页面用于“业务字典”的维护。
    // 左侧为业务类型（或分类）列表；右侧为当前类型下的字典数据表格，提供新增/编辑/删除/启停用等操作。
    // 目前使用本地 MOCK 数据模拟后端返回（USE_MOCK=true）。若接入后端，仅需替换 getLeftList 与 getListApi 的数据来源即可。
    import { ref, reactive, onMounted, computed } from 'vue'
    import { ElMessage, ElMessageBox } from 'element-plus'
    import { Plus } from '@element-plus/icons-vue'
    import ShowTable from '@/components/showTable/index.vue'
    import CustomForm from '@/components/CustomForm/index.vue'

    // 表格/表单组件引用
    const tableRef = ref()
    const formRef = ref()

    // 左侧列表搜索词、数据、当前选中类型ID（用于筛选右侧数据）
    const leftQuery = ref('')
    const leftList = ref([])
    const currentTypeId = ref('')

    // 右侧表格查询条件与当前选中行
    const query = reactive({ keyword: '' })
    const selectedRow = ref(null)

    // 弹窗状态：visible 控制显示；title 区分“新增/编辑”
    const dialog = reactive({ visible: false, title: '新增' })

    // 表单初始结构与响应式副本
    const emptyForm = {
      id: '',
      code: '',
      name: '',
      value: '',
      enabled: true
    }
    const form = reactive({ ...emptyForm })

    // 表单渲染配置：描述每个表单项的类型、校验与占位文案
    const formConfig = computed(() => [
      { type: 'input', label: '编码', span: 24, prop: 'code', attrs: { placeholder: '自动或手工填写' } },
      { type: 'input', label: '名称', span: 24, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }], attrs: { placeholder: '请输入内容' } },
      { type: 'input', label: '值', span: 24, prop: 'value', attrs: { placeholder: '请输入内容' } },
      { type: 'switch', label: '是否启用', span: 24, prop: 'enabled' }
    ])

    // 表格列定义：与 ShowTable 配合使用
    const columns = [
      { prop: 'code', label: '编码', minWidth: 120 },
      { prop: 'name', label: '名称', minWidth: 160, showOverflowTooltip: true },
      { prop: 'value', label: '值', minWidth: 120, showOverflowTooltip: true },
      { prop: 'enabled', label: '状态', width: 100 },
      { prop: 'operation', label: '操作', width: 120 }
    ]

    // 是否使用本地模拟数据
    const USE_MOCK = true

    // MOCK：左侧类型数据与右侧字典数据
    const mockLeft = Array.from({ length: 25 }).map((_, i) => ({ id: i + 1, name: ['年龄','军衔单位','性别','样本类型','民族','科室','就诊类型'][i % 7] + (i + 1) }))
    const mockRows = Array.from({ length: 53 }).map((_, i) => ({ id: i + 1, orderNo: i + 1, code: String(1000 + i), name: `名称${i + 1}`, value: `值${i + 1}`, enabled: i % 2 === 0 }))

    // 获取左侧类型列表
    // 业务：根据 leftQuery 过滤；若未选中类型则默认选中第一项；随后刷新右侧表格
    const getLeftList = async () => {
      if (USE_MOCK) {
        const kw = (leftQuery.value || '').toLowerCase()
        leftList.value = mockLeft.filter(r => !kw || r.name.toLowerCase().includes(kw))
        if (!currentTypeId.value && leftList.value.length) currentTypeId.value = leftList.value[0].id
        refreshTable(true)
        return
      }
    }

    // ShowTable 数据源：按关键词与当前类型ID过滤，并进行分页
    // 返回结构需包含 { code: 200, data: { records, total } }
    const getListApi = async (params) => {
      const keyword = (params?.keyword || query.keyword || '').toLowerCase()
      const typeId = params?.typeId || currentTypeId.value
      if (USE_MOCK) {
        const filtered = mockRows.filter(r => !keyword || r.name.toLowerCase().includes(keyword) || String(r.code).includes(keyword))
        const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
        const end = start + (params?.pageSize || 20)
        const records = filtered.slice(start, end).map(r => ({ ...r, typeId }))
        return { code: 200, data: { records, total: filtered.length } }
      }
    }

    // 触发表格刷新；reset=true 时重置分页
    const refreshTable = (reset = false) => {
      tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset)
    }

    // 表格选中行变化：用于启用/停用、编辑、删除等操作的目标记录
    const onRowClick = (row) => {
      selectedRow.value = row
    }

    // 新增：清空表单并打开弹窗
    const handleAdd = () => {
      Object.assign(form, emptyForm)
      dialog.title = '新增'
      dialog.visible = true
    }

    // 编辑：将选中行数据填充到表单，打开弹窗
    const handleEdit = (row) => {
      selectedRow.value = row
      Object.assign(form, row)
      dialog.title = '编辑'
      dialog.visible = true
    }

    // 启用/停用：直接修改选中行的 enabled 状态（MOCK 场景），并提示
    const handleEnable = async (enabled) => {
      if (!selectedRow.value || !selectedRow.value.id) return
      selectedRow.value.enabled = enabled
      ElMessage.success('状态已更新')
      refreshTable()
    }

    // 删除：二次确认后删除（MOCK 场景仅做提示与刷新）
    const handleDelete = async (row) => {
      try {
        await ElMessageBox.confirm('确认删除当前数据？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
        ElMessage.success('删除成功')
        refreshTable(true)
      } catch (e) {}
    }

    // 保存：校验表单，组装 payload（包含当前类型ID），模拟保存成功并刷新
    const handleSave = async () => {
      try {
        await formRef.value?.validate?.()
        const payload = { ...form, typeId: currentTypeId.value }
        console.log(payload,);
        
        ElMessage.success('保存成功')
        dialog.visible = false
        refreshTable()
      } catch (e) {}
    }

    // 左侧切换类型：更新当前类型、清空选中行并重置刷新表格
    const onSelectLeft = (idx) => {
      console.log(idx,'idx');
      currentTypeId.value = idx
      selectedRow.value = null
      refreshTable(true)
    }

    // 页面初始化：加载左侧类型列表
    onMounted(() => {
      getLeftList()
    })
    </script>

    <style scoped>
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 0px;
      border-bottom: 1px solid #e5e6eb;
      background: transparent;
    }
    .left-menu :deep(.el-menu-item) {
      height: 36px;
      line-height: 36px;
      padding: 0 12px;
    }
    .left-menu :deep(.el-menu-item.is-active) {
      border-radius: 8px;
      background: #D7E0FB;
      color: #333333;
    }
    .left-menu :deep(.el-menu-item:hover) {
     border-radius: 8px;
    }
    .op-link {
      margin-right: 8px;
    }
    </style>