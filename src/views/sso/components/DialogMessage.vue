<template>
  <el-dialog v-model="visible" :title="title" width="80%" :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape" @close="handleClose">

    <div class="dialog-content">
      <el-tabs v-model="activeTab" class="mb-2" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="Cxjg" />
        <el-tab-pane label="危急值" name="Tj" />
        <el-tab-pane label="质控异常" name="Tj1" />
      </el-tabs>

      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap py-[8px] flex-shrink-0">
          <div class="flex items-center gap-[12px] flex-wrap">
            <el-date-picker 
              v-model="query.date" 
              type="date" 
              placeholder="选择日期"
              format="YYYY-MM-DD" 
              value-format="YYYY-MM-DD"
              style="width: 200px;" 
            />

            <el-radio-group v-model="query.status">
              <el-radio label="0">未处理</el-radio>
              <el-radio label="1">已处理</el-radio>
            </el-radio-group>
          </div>
        </div>

        <!-- 表格区域 -->
        <div class="flex-1 overflow-hidden">
          <ShowTable ref="tableRef" class="w-full h-full" :data="mockData" :columns="columns" :pagination-is-show="true"
            :indexType="false">
            <template #operation="{ row }">
              <el-button type="primary" link @click="handleProcess(row)">去处理</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </span>
    </template> -->
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

import dayjs from "dayjs"
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: '提示'
  },
  width: {
    type: String,
    default: '500px'
  },
  closeOnClickModal: {
    type: Boolean,
    default: true
  },
  closeOnPressEscape: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel', 'close'])

// 表格列配置
const columns = [
  // { prop: "tname", label: "送检单位", align: 'center' },
  { prop: "tname", label: "消息类型", align: 'center' },
  { prop: "样本信息", label: "仪器样本信息", align: 'center' },
  { prop: "tname", label: "消息内容", align: 'center' },
  { prop: "tname", label: "消息时间", align: 'center' },
  { prop: "tname", label: "状态", align: 'center' },
  { 
    prop: "operation", 
    label: "操作", 
    align: 'center',
    width: 120,
    slot: 'operation' // 使用插槽渲染按钮
  },
];

// Mock 数据
const mockData = [
  { id: 1, name: "张三", age: 25, tname: "采样组", tnameType: 1 },
  { id: 2, name: "李四", age: 30, tname: "采样组", tnameType: 1 },
  { id: 3, name: "王五", age: 28, tname: "采样组", tnameType: 1 },
  { id: 3, name: "王五", age: 28, tname: "采样组", tnameType: 1 },
  { id: 4, name: "赵六", age: 35, tname: "采样组", tnameType: 1 },
  { id: 5, name: "孙七", age: 22, tname: "采样组", tnameType: 1 },
  { id: 6, name: "周八", age: 27, tname: "采样组", tnameType: 1 }
];

const visible = ref(props.modelValue)
const activeTab = ref("Cxjg")

// 查询条件
const query = ref({
  date: dayjs().format("YYYY-MM-DD"), // 日期
  status: '0' // 处理状态：0-未处理，1-已处理
})

const handleTabChange = (val) => {
  activeTab.value = val
  // TODO: 重新请求数据，activeTab当查询条件传入表格
}

// 去处理按钮点击事件
const handleProcess = (row) => {
  console.log('去处理', row)
  // TODO: 处理逻辑
}

const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  visible.value = false
  emit('cancel')
}

const handleClose = () => {
  emit('close')
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
  }
)

watch(visible, (val) => {
  emit('update:modelValue', val)
})
</script>

<style scoped>
.dialog-content {
  height: 70vh;
  display: flex;
  flex-direction: column;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs) {
  border-bottom: 1px solid #E7E7E7;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

/* 确保表格容器占满剩余空间 */
:deep(.el-table) {
  height: 100% !important;
}

:deep(.el-table__body-wrapper) {
  overflow-y: auto;
}
</style>
