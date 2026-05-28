<template>
  <!-- 节假日维护（基于 Element Plus el-calendar） -->
  <div class="box-border h-full flex flex-col gap-[8px]">
    <div class="flex flex-1 overflow-hidden px-[16px] pb-[8px]">
      <!-- v-model 绑定当前显示月份中的某一天（Date 对象） -->
      <el-calendar v-model="state.current" class="flex flex-col flex-1 el_calendar">
        <!-- 自定义头部：左侧月份 + 前后箭头，右侧分段切换（上个月/今天/下个月） -->
        <template #header="{ date }">
          <div class="flex flex-col flex-1">
            <div class="calendar-toolbar flex items-center justify-start mb-[18px]">
              <!-- 左右箭头切换 -->
              <div class="cal-left flex items-center mr-6">
                <el-button circle plain class="nav-btn" @click="onArrowPrev">
                  <el-icon><ArrowLeft /></el-icon>
                </el-button>
                <div class="cal-title mx-3 text-sm font-semibold">{{ ui.year }}年{{ ui.month }}月</div>
                <el-button circle plain class="nav-btn" @click="onArrowNext">
                  <el-icon><ArrowRight /></el-icon>
                </el-button>
              </div>
              <!-- tab切换 -->
              <div class="cal-seg">
                <button :class="['seg-item', seg.active === 'prev' && 'active']" @click="onSeg('prev')">上个月</button>
                <button :class="['seg-item', seg.active === 'today' && 'active']" @click="onSeg('today')">今天</button>
                <button :class="['seg-item', seg.active === 'next' && 'active']" @click="onSeg('next')">下个月</button>
              </div>
            </div>
            <div class="flex justify-between items-center">
              <div class="week_style flex-1" v-for="(item, index) in weeOptions" :key="index">
                {{ item }}
              </div>
            </div>
          </div>
        </template>

        <!-- 自定义日期格子：上方显示日期（MM-DD），下方显示“设置节日”按钮 -->
        <template #date-cell="{ data }">
          <!-- data: { date: Date, day: 'YYYY-MM-DD', type, isSelected } -->
          <div class="cell-wrapper" @click.stop="setSelected(data)">
            <div class="flex justify-between w-full relative">
              <!-- 左上角：节假日类型（如果设置了） -->
              <div v-if="getMeta(data.day).holidayNames" class="shou_jjr flex">
                <span
                  v-for="(item, index) in getMeta(data.day)
                    .holidayNames.split('、')
                    .map((item) => item.trim())
                    .filter((item) => item)"
                  :key="index"
                  class="badge left"
                >
                  {{ item }}
                </span>
              </div>
              <!-- 右上角：休假状态为休假时显示“休” -->
              <span v-if="getMeta(data.day).type === 0" class="badge right">休</span>
            </div>
            <!-- 日期：放在上方（DD），非当月置灰 -->
            <div class="date-text" :class="data.type !== 'current-month' ? 'out' : ''">{{ formatMd(data.date) }}</div>
            <!-- 设置节日：仅当月显示；今天为红色，其它天为蓝色 -->
            <div v-if="data.type === 'current-month'" class="set-link" :class="isToday(data.date) ? 'today' : 'normal'" @click.stop="openSetting(data)">设置节日</div>
          </div>
        </template>
      </el-calendar>
    </div>

    <!-- 弹窗：设置节日（图2） -->
    <el-dialog v-model="dialog.visible" title="节假日设置" width="560px" append-to-body destroy-on-close :close-on-click-modal="false">
      <div class="section">
        <div class="section-title">休假日状态</div>
        <el-radio-group v-model="form.type" @change="handleTypeChange">
          <el-radio :value="0">休假日</el-radio>
          <el-radio :value="1">工作日</el-radio>
        </el-radio-group>
      </div>
      <div class="section" v-if="form.type === 0">
        <div class="section-title">节假日类型</div>
        <el-checkbox-group v-model="form.holidayCodes">
          <el-checkbox-button v-for="item in holidayList" :key="item.code" :value="item.code">
            {{ item.name }}
          </el-checkbox-button>
        </el-checkbox-group>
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

import { onMounted, reactive, ref } from "vue";
import { dayjs, ElMessage } from "element-plus";
import {
  getHolidayList, // 查询节假日列表
  getHolidayeDetails, //  根据ID查询节假日
  addHoliday, //  保存或更新节假日（根据日期判断：存在则更新，不存在则新增）
  deleteHoliday //  删除节假日
} from "@/api/server/xtsz/jcsjsz/jjrwh.js";
import { dictListByType } from "@/api/server/wsw/wswjcsz/wswjcsz.js";
import { ArrowLeft, ArrowRight } from "@element-plus/icons-vue";
const weeOptions = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
// 年份候选（向前后各 7 年）
const yearOptions = Array.from({ length: 15 }).map((_, i) => dayjs().year() - 7 + i);

// 日历当前日期与选中天（选中天用于“按选中天的日期号”跨月跳转）
const state = reactive({
  current: new Date(), // el-calendar 当前显示月份中的某一天
  selectedKey: dayjs().format("YYYY-MM-DD") // 选中天（YYYY-MM-DD）
});

// 头部下拉与 current 同步的 年/月
const ui = reactive({
  year: dayjs(state.current).year(),
  month: dayjs(state.current).month() + 1
});

// 右侧分段切换当前激活项（prev/today/next）
const seg = reactive({ active: "" });

// 每天的节日设置：{ [yyyy-MM-dd]: { id:number|null, type:number|null, holidayCodes:string, holidayNames:string } }
const metaMap = reactive({});

const holidayTypeOptions = ["元旦", "春节", "清明节", "劳动节", "端午节", "中秋节", "国庆节"];

// 弹窗与表单
const dialog = reactive({ visible: false });
const form = reactive({ key: "", id: null, type: 1, holidayCodes: [] });

// 工具方法
const isToday = (d) => dayjs(d).isSame(dayjs(), "day");
const formatMd = (d) => dayjs(d).format("DD");
const getMeta = (key) => metaMap[key] || { id: null, type: null, holidayCodes: "", holidayNames: "" };

// 将 v-model current 同步到 ui.year/ui.month
const syncUiFromCurrent = () => {
  const d = dayjs(state.current);
  ui.year = d.year();
  ui.month = d.month() + 1;
};

// 选择日期（仅更新选中天，不打开弹窗）
const setSelected = (data) => {
  state.selectedKey = data.day;
};

// 打开设置弹窗：如果已有记录，按 id 查询详情填充
const openSetting = async (data) => {
  setSelected(data);
  const meta = getMeta(data.day);
  form.key = data.day;
  form.id = meta.id;
  if (meta.id) {
    const res = await getHolidayeDetails({ id: meta.id });
    const d = res?.data || {};
    form.type = typeof d.type === "number" ? d.type : 1;
    form.holidayCodes = (d.holidayCodes || "").split(",").filter(Boolean);
  } else {
    form.type = 1;
    form.holidayCodes = [];
  }
  dialog.visible = true;
};

// 保存设置
const saveSetting = async () => {
  if (!form.key) return;
  const payload = {
    holidayDate: form.key,
    holidayCodes: (form.holidayCodes || []).join(","),
    type: Number(form.type)
  };
  const res = await addHoliday(payload);
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("已保存");
    await loadMonth();
    dialog.visible = false;
  }
};

// 清空设置（调用后端删除）
const clearSetting = async () => {
  if (!form.key) return;
  const meta = getMeta(form.key);
  if (meta.id) {
    const res = await deleteHoliday({ id: meta.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("已清空设置");
      await loadMonth();
      dialog.visible = false;
    }
  } else {
    // 本地无记录，仅关闭
    dialog.visible = false;
  }
};

// 年份切换：保持“选中天”的日期号
const onChangeYear = (y) => {
  const sel = dayjs(state.selectedKey);
  const last = dayjs(`${y}-01-01`)
    .month(ui.month - 1)
    .daysInMonth();
  const safe = Math.min(sel.date(), last);
  const next = dayjs(`${y}-${String(ui.month).padStart(2, "0")}-${String(safe).padStart(2, "0")}`);
  state.current = next.toDate();
  state.selectedKey = next.format("YYYY-MM-DD");
  syncUiFromCurrent();
  loadMonth();
};

// 月份切换：保持“选中天”的日期号
const onChangeMonth = (m) => {
  const sel = dayjs(state.selectedKey);
  const base = sel.year(ui.year).month(m - 1);
  const last = base.daysInMonth();
  const safe = Math.min(sel.date(), last);
  const next = base.date(safe);
  state.current = next.toDate();
  state.selectedKey = next.format("YYYY-MM-DD");
  syncUiFromCurrent();
  loadMonth();
};

// 上个月：按“选中天”的日期号跳转
const goPrevMonth = () => {
  const sel = dayjs(state.selectedKey).startOf("day");
  const base = sel.startOf("month").subtract(1, "month");
  const last = base.daysInMonth();
  const safe = Math.min(sel.date(), last);
  const next = base.date(safe);
  state.current = next.toDate();
  state.selectedKey = next.format("YYYY-MM-DD");
  syncUiFromCurrent();
  loadMonth();
};

// 今天
const goToday = () => {
  const now = dayjs();
  state.current = now.toDate();
  state.selectedKey = now.format("YYYY-MM-DD");
  syncUiFromCurrent();
  loadMonth();
};

// 下个月：按“选中天”的日期号跳转
const goNextMonth = () => {
  const sel = dayjs(state.selectedKey).startOf("day");
  const base = sel.startOf("month").add(1, "month");
  const last = base.daysInMonth();
  const safe = Math.min(sel.date(), last);
  const next = base.date(safe);
  state.current = next.toDate();
  state.selectedKey = next.format("YYYY-MM-DD");
  syncUiFromCurrent();
  loadMonth();
};

// header 左侧箭头
const onArrowPrev = () => {
  seg.active = "prev";
  goPrevMonth();
};
const onArrowNext = () => {
  seg.active = "next";
  goNextMonth();
};

// 右侧分段按钮
const onSeg = (key) => {
  seg.active = key;
  if (key === "prev") return goPrevMonth();
  if (key === "today") return goToday();
  if (key === "next") return goNextMonth();
};

//节假日类型
const holidayList = ref([]);
//获取字典值
const getFixedDictDataFunc = async () => {
  const res = await dictListByType([
    "holiday" //节假日类型
  ]);
  holidayList.value = res.data.holiday;
};

// 加载当月节假日列表
const loadMonth = async () => {
  const payload = { year: ui.year, month: ui.month };
  const res = await getHolidayList(payload);
  const list = res?.data || [];
  // 重置并写入
  Object.keys(metaMap).forEach((k) => delete metaMap[k]);
  list.forEach((it) => {
    if (it?.holidayDate) {
      metaMap[it.holidayDate] = {
        id: it.id ?? null,
        type: typeof it.type === "number" ? it.type : null,
        holidayCodes: it.holidayCodes || "",
        holidayNames: it.holidayNames || ""
      };
    }
  });
};

const handleTypeChange = (val) => {
form.holidayCodes = []
}
onMounted(() => {
  getFixedDictDataFunc();
  loadMonth();
});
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
.date-text.out {
  color: #9ca3af;
}
.set-link {
  font-size: 12px;
  cursor: pointer;
}
.set-link.normal {
  color: #3b82f6;
}
.set-link.today {
  color: #e11d48;
}

/* 左上角 节假日类型、右上角“休” */
.shou_jjr {
  position: absolute;
  left: 5px;
}
.badge.left {
  display: flex;
  padding: 2px 8px;
  margin-right: 5px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  border-radius: 100px;
  border: 1px solid var(--Warning-Warning2-Focus, #ffd9c2);
  background: var(--Warning-Warning1-Light, #fff1e9);
  color: var(--Warning-Warning5-Normal, #e37318);
  text-align: center;

  /* Body/Small */
  font-family: "PingFang SC";
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  line-height: 20px; /* 166.667% */
}
.badge.right {
  position: absolute;
  right: 5px;
  background: #22c55e;
  border-radius: 9px;
  border-bottom-left-radius: 0;
  padding: 0 6px;
}

.section {
  padding: 8px 4px 16px;
}
.section + .section {
  border-top: 1px solid #f2f3f5;
  padding-top: 16px;
}
.section-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 10px;
}
:deep(.el-calendar .el-calendar__header) {
  padding: 12px 12px 4px;
  margin-bottom: 18px;
  margin-top: 10px;
}
:deep(.el-calendar .el-calendar__body) {
  padding: 4px 12px 12px;
  display: flex;
  flex: 1;
}
:deep(.el-calendar__header),
:deep(.el-calendar__body) {
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 10px 0 rgba(53, 98, 236, 0.12);
}

:deep(.el-calendar-table) {
  height: 100%;
}
:deep(.el-calendar__header),
:deep(.el-calendar-table),
:deep(.el-calendar-table tr),
:deep(.el-calendar-table th),
:deep(.el-calendar-table td) {
  border: none !important;
}
:deep(.el-calendar-day) {
  height: 100%;
}
/* 表头（周一~周日）与内容对齐：与 td 一致的外间距、圆角胶囊样式 */
:deep(.el-calendar-table thead th) {
  padding: 4px;
  background: transparent;
}
:deep(.el-calendar-table thead th > div),
:deep(.el-calendar-table thead th) {
  border-radius: 8px;
  background: #f4f6ff; /* 轻浅底色，贴近视觉稿 */
  color: #666;
  text-align: center;
  height: 40px;
  line-height: 40px;
}
/* 单元格外边距（通过 td 内边距实现视觉上的间距） */
:deep(.el-calendar-table td) {
  padding: 4px;
  background: transparent;
}
:deep(.el-calendar-table thead) {
  display: none;
}
/* 单元格边框与圆角、背景色 */
:deep(.el-calendar-day) {
  height: 100%;
  border-radius: 8px;
  border: 1px solid var(--Gray-Gray3-, #e7e7e7);
  background: #fff;
}
.cal-seg {
  display: inline-flex;
  align-items: center;
  height: 32px;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 8px;
  overflow: hidden;
}
.seg-item {
  appearance: none;
  border: 0;
  background: #fff;
  color: #303133;
  height: 32px;
  line-height: 32px;
  padding: 0 16px;
  cursor: pointer;
  font-size: 14px;
}
.seg-item + .seg-item {
  border-left: 1px solid #e7e7e7;
}
.seg-item:hover {
  background: #f7f8fa;
}
.seg-item.active {
  background: #3b82f6;
  color: #fff;
}
.week_style {
  border-radius: 8px;
  background: var(--Brand-Brand1-Light, #f2f3ff);
  display: flex;
  height: 44px;
  line-height: 44px;
  /* padding: 6px 71px; */
  margin: 4px;
  justify-content: center;
  align-items: center;
  flex: 1 0 0;
}
:deep(.el-checkbox-group) {
  padding: 12px;
  background-color: #f9fafc;
  border-radius: 8px;
}
/* 节假日类型复选项：添加边距与圆角，呈现接近 plain 按钮的样式 */
:deep(.el-checkbox-button) {
  margin: 6px 8px;
  border-radius: 6px; /* 外层也圆角，避免相邻按钮方角叠在一起 */
}
:deep(.el-checkbox-button__inner) {
  border-radius: 6px !important;
  padding: 6px 12px;
  background-color: #fff; /* plain 背景 */
  border: 1px solid var(--el-border-color);
  color: var(--el-text-color-regular);
  box-shadow: none;
}
</style>