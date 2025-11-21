<template>
  <!-- 节假日维护（基于 Element Plus el-calendar） -->
  <div class="box-border h-full flex flex-col gap-[8px]">
    <div class="flex flex-1 overflow-hidden px-[16px] pb-[8px]">
      <!-- v-model 绑定当前显示月份中的某一天（Date 对象） -->
      <el-calendar v-model="state.current" class="flex flex-col flex-1 el_calendar">
        <!-- 自定义头部：年份/月份下拉 + 上个月/今天/下个月 -->
        <template #header="{date}">
          <div class="flex items-center justify-end w-full py-[8px]">
            <div class="flex items-center gap-[8px] mr-[20px]">
              <!-- 年份切换：点击切换年份（保持当前选中天的“日期号”） -->
              <el-select v-model="ui.year" class="w-[120px]" @change="onChangeYear">
                <el-option v-for="y in yearOptions" :key="y" :label="`${y} 年`" :value="y" />
              </el-select>
              <!-- 月份切换：点击切换月份（保持当前选中天的“日期号”） -->
              <el-select v-model="ui.month" class="w-[100px]" @change="onChangeMonth">
                <el-option v-for="m in 12" :key="m" :label="`${m} 月`" :value="m" />
              </el-select>
            </div>
            <div class="flex items-center gap-[8px]">
              <!-- 上个月：切换到“选中天”的上个月（若无该天，落到当月最后一天） -->
              <el-button plain @click="goPrevMonth">上个月</el-button>
              <!-- 今天：切回今天（并作为选中天） -->
              <el-button plain @click="goToday">今天</el-button>
              <!-- 下个月：切换到“选中天”的下个月（若无该天，落到当月最后一天） -->
              <el-button plain @click="goNextMonth">下个月</el-button>
            </div>
          </div>
        </template>

        <!-- 自定义日期格子：上方显示日期（MM-DD），下方显示“设置节日”按钮 -->
        <template #date-cell="{ data }">
          <!-- data: { date: Date, day: 'YYYY-MM-DD', type, isSelected } -->
          <div class="cell-wrapper" @click.stop="setSelected(data)">
            <!-- 左上角：节假日类型（如果设置了） -->
            <span v-if="getMeta(data.day).holidayType" class="badge left">{{ getMeta(data.day).holidayType }}</span>
            <!-- 右上角：休假状态为休假时显示“休” -->
            <span v-if="getMeta(data.day).isOff === true" class="badge right">休</span>

            <!-- 日期：放在上方（MM-DD） -->
            <div class="date-text">{{ formatMd(data.date) }}</div>
            <!-- 设置节日：放在下方，今天为红色，其它天为蓝色 -->
            <div class="set-link" :class="isToday(data.date) ? 'today' : 'normal'" @click.stop="openSetting(data)">
              设置节日
            </div>
          </div>
        </template>
      </el-calendar>
    </div>

    <!-- 弹窗：设置节日（图2） -->
    <el-dialog v-model="dialog.visible" title="节假日设置" width="560px" append-to-body destroy-on-close>
      <div class="section">
        <div class="section-title">休假日状态</div>
        <el-radio-group v-model="form.isOff">
          <el-radio :label="true">休假日</el-radio>
          <el-radio :label="false">工作日</el-radio>
        </el-radio-group>
      </div>
      <div class="section">
        <div class="section-title">节假日类型</div>
        <el-select v-model="form.holidayType" class="w-full" clearable placeholder="请选择节假日类型">
          <el-option v-for="opt in holidayTypeOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="saveSetting">确定</el-button>
          <el-button type="danger" plain @click="clearSetting">清空设置</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 业务说明：
// - 使用 el-calendar 渲染月历。
// - 头部提供 年/月 切换与 上个月/今天/下个月 操作。
// - 日期格子：上方显示 MM-DD，下方显示“设置节日”（今天是红色，其它为蓝色）。
// - 设置弹窗：可设置休假状态和节假日类型，保存后在左上角显示类型，右上角为“休”。

import { reactive } from 'vue'
import { dayjs, ElMessage } from 'element-plus'

// 年份候选（向前后各 7 年）
const yearOptions = Array.from({ length: 15 }).map((_, i) => dayjs().year() - 7 + i)

// 日历当前日期与选中天（选中天用于“按选中天的日期号”跨月跳转）
const state = reactive({
  current: new Date(), // el-calendar 当前显示月份中的某一天
  selectedKey: dayjs().format('YYYY-MM-DD') // 选中天（YYYY-MM-DD）
})

// 头部下拉与 current 同步的 年/月
const ui = reactive({
  year: dayjs(state.current).year(),
  month: dayjs(state.current).month() + 1
})

// 每天的节日设置：{ [yyyy-MM-dd]: { isOff: boolean|null, holidayType: string } }
const metaMap = reactive({})

const holidayTypeOptions = ['元旦', '春节', '清明节', '劳动节', '端午节', '中秋节', '国庆节']

// 弹窗与表单
const dialog = reactive({ visible: false })
const form = reactive({ key: '', isOff: true, holidayType: '' })

// 工具方法
const isToday = (d) => dayjs(d).isSame(dayjs(), 'day')
const formatMd = (d) => dayjs(d).format('MM-DD')
const getMeta = (key) => metaMap[key] || { isOff: null, holidayType: '' }

// 将 v-model current 同步到 ui.year/ui.month
const syncUiFromCurrent = () => {
  const d = dayjs(state.current)
  ui.year = d.year()
  ui.month = d.month() + 1
}

// 选择日期（仅更新选中天，不打开弹窗）
const setSelected = (data) => {
  state.selectedKey = data.day
}

// 打开设置弹窗
const openSetting = (data) => {
  setSelected(data)
  const meta = getMeta(data.day)
  form.key = data.day
  form.isOff = meta.isOff === null ? false : meta.isOff
  form.holidayType = meta.holidayType || ''
  dialog.visible = true
}

// 保存设置
const saveSetting = () => {
  if (!form.key) return
  metaMap[form.key] = { isOff: form.isOff, holidayType: form.holidayType }
  ElMessage.success('已保存')
  dialog.visible = false
}

// 清空设置
const clearSetting = () => {
  if (!form.key) return
  delete metaMap[form.key]
  ElMessage.success('已清空设置')
  dialog.visible = false
}

// 年份切换：保持“选中天”的日期号
const onChangeYear = (y) => {
  const sel = dayjs(state.selectedKey)
  const last = dayjs(`${y}-01-01`).month(ui.month - 1).daysInMonth()
  const safe = Math.min(sel.date(), last)
  const next = dayjs(`${y}-${String(ui.month).padStart(2, '0')}-${String(safe).padStart(2, '0')}`)
  state.current = next.toDate()
  state.selectedKey = next.format('YYYY-MM-DD')
}

// 月份切换：保持“选中天”的日期号
const onChangeMonth = (m) => {
  const sel = dayjs(state.selectedKey)
  const base = sel.year(ui.year).month(m - 1)
  const last = base.daysInMonth()
  const safe = Math.min(sel.date(), last)
  const next = base.date(safe)
  state.current = next.toDate()
  state.selectedKey = next.format('YYYY-MM-DD')
}

// 上个月：按“选中天”的日期号跳转
const goPrevMonth = () => {
  const sel = dayjs(state.selectedKey).startOf('day')
  const base = sel.startOf('month').subtract(1, 'month')
  const last = base.daysInMonth()
  const safe = Math.min(sel.date(), last)
  const next = base.date(safe)
  state.current = next.toDate()
  state.selectedKey = next.format('YYYY-MM-DD')
  syncUiFromCurrent()
}

// 今天
const goToday = () => {
  const now = dayjs()
  state.current = now.toDate()
  state.selectedKey = now.format('YYYY-MM-DD')
  syncUiFromCurrent()
}

// 下个月：按“选中天”的日期号跳转
const goNextMonth = () => {
  const sel = dayjs(state.selectedKey).startOf('day')
  const base = sel.startOf('month').add(1, 'month')
  const last = base.daysInMonth()
  const safe = Math.min(sel.date(), last)
  const next = base.date(safe)
  state.current = next.toDate()
  state.selectedKey = next.format('YYYY-MM-DD')
  syncUiFromCurrent()
}
</script>

<style scoped>
/* 日期单元格布局：日期在上、设置节日在下 */
.cell-wrapper {
  position: relative;
  /* height: 90px; */
  padding: 8px 10px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}
.date-text {
  font-weight: 600;
  color: #1f2937;
}
.set-link {
  font-size: 12px;
  cursor: pointer;
}
.set-link.normal { color: #3b82f6; }
.set-link.today { color: #e11d48; }

/* 左上角 节假日类型、右上角“休” */
.badge {
  position: absolute;
  top: 6px;
  font-size: 12px;
  line-height: 18px;
  height: 18px;
  padding: 0 8px;
  border-radius: 9px;
  color: #fff;
}
.badge.left { left: 8px; background: #60a5fa; }
.badge.right {
  right: 0; top: 0;
  background: #22c55e;
  border-bottom-left-radius: 0;
  padding: 0 6px;
}

.section { padding: 8px 4px 16px; }
.section + .section { border-top: 1px solid #f2f3f5; padding-top: 16px; }
.section-title { font-size: 14px; color: #333; margin-bottom: 10px; }
:deep(.el-calendar .el-calendar__body) {
  display: flex;
  flex: 1;
}
:deep(.el-calendar-table){
  height: 100%;
  
}
:deep(.el-calendar-day){
  height: 100%;
}
</style>