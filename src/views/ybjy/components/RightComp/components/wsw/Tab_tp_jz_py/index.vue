<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-auto pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
            <!-- 涂片（进入页面即展示） -->
            <div class="section flex-1 flex flex-col overflow-hidden">
              <div class="flex items-center justify-between mb-2">
                <div class="text-base font-semibold">涂片</div>
                <div class="flex items-center gap-2">
                  <el-button type="primary" @click="handleAdd('smear')" :disabled="props.sampleData?.status !== 1">新增</el-button>
                  <el-button type="primary" @click="handleEdit('smear')" :disabled="props.sampleData?.status !== 1">编辑</el-button>
                  <el-button type="primary" @click="handleSave('smear')" :disabled="props.sampleData?.status !== 1">保存</el-button>
                  <el-button type="danger" plain @click="handleDelete('smear')" :disabled="props.sampleData?.status !== 1">删除</el-button>
                  <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('smear', cmd)" :disabled="isDeleteDisabled">
                    <el-button>
                      操作处理
                      <el-icon class="ml-1"><ArrowDown /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="warn">危急值处理</el-dropdown-item>
                        <el-dropdown-item command="positive">报阳</el-dropdown-item>
                        <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                  <el-button v-if="showFirstLevelReportBtn && !isFirstLevelReported" type="primary" @click="handleFirstLevelReport">一级报告</el-button>
                  <el-button v-if="showFirstLevelReportBtn && isFirstLevelReported" @click="handleCancelFirstLevelReport">取消一级报告</el-button>
                </div>
              </div>

              <el-table ref="smearTableRef" class="wsw-detail-table flex-1" :data="smearData" border height="220" highlight-current-row @current-change="(row) => (selected.smear = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'smear')" show-overflow-tooltip>
                <el-table-column label="状态" width="60" align="center">
                  <template #default="{ row }">
                    <div class="flex items-center justify-center">
                      <el-tooltip v-if="hasAlertLevel(row, [1, 2])" :content="'异常'" placement="top">
                        <img :src="jgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="hasAlertLevel(row, [3, 4])" :content="'危急'" placement="top">
                        <img :src="wjIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="hasAlertLevel(row, [5, 6])" :content="'警告'" placement="top">
                        <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 2" :content="'发送失败'" placement="top">
                        <img :src="fbsbIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 1" :content="'发送成功'" placement="top">
                        <img :src="fbcgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 1" :content="'阳性'" placement="top">
                        <img :src="yangIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 0" :content="'阴性'" placement="top">
                        <img :src="yinIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                    </div>
                  </template>
                </el-table-column>
                <!-- 产品需求，暂时隐藏 -->
                <!-- <el-table-column prop="stainingProcess" label="染色过程" min-width="110" /> -->

                <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <template v-if="getEditorType(row, col) === 'select'">
                        <el-select v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, smearDynamicCols)">
                          <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                        </el-select>
                      </template>
                      <template v-else>
                        <el-input v-model="row[col.prop]" class="w-full" />
                      </template>
                    </template>
                    <template v-else>
                      <span>{{ formatCell(row[col.prop]) }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="examiner" label="检验者" width="120" />
                <el-table-column prop="examineTime" label="检验时间" width="170" />
              </el-table>
            </div>

            <!-- 接种（进入页面即展示；点击选中行会联动刷新“培养观察”） -->
            <div class="section flex-1 flex flex-col overflow-hidden mt-2">
              <div class="flex items-center justify-between mb-2">
                <div class="text-base font-semibold">接种</div>
                <div class="flex items-center gap-2">
                  <el-button type="primary" @click="handleAdd('inoculation')" :disabled="props.sampleData?.status !== 1">新增</el-button>
                  <el-button type="primary" @click="handleAutoAddInoculation" :disabled="props.sampleData?.status !== 1">自动新增接种</el-button>
                  <el-button type="primary" @click="handleEdit('inoculation')" :disabled="props.sampleData?.status !== 1">编辑</el-button>
                  <el-button type="primary" @click="handleSave('inoculation')" :disabled="props.sampleData?.status !== 1">保存</el-button>
                  <el-button type="danger" plain @click="handleDelete('inoculation')" :disabled="props.sampleData?.status !== 1">删除</el-button>
                  <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('inoculation', cmd)" :disabled="isDeleteDisabled">
                    <el-button>
                      操作处理
                      <el-icon class="ml-1"><ArrowDown /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="warn">危急值处理</el-dropdown-item>
                        <el-dropdown-item command="positive">报阳</el-dropdown-item>
                        <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>

              <el-table ref="inoculationTableRef" class="wsw-detail-table flex-1" :data="inoculationData" border height="220" highlight-current-row @current-change="handleInoculationCurrentChange" :header-cell-class-name="(p) => getHeaderClass(p, 'inoculation')" show-overflow-tooltip>
                <el-table-column label="状态" width="120" align="center">
                  <template #default="{ row }">
                    <div class="flex items-center justify-center">
                      <el-tooltip v-if="row.alertLevel === '1' || row.alertLevel === '2'" :content="'异常'" placement="top">
                        <img :src="jgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="row.alertLevel === '3' || row.alertLevel === '4'" :content="'危急'" placement="top">
                        <img :src="wjIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="row.alertLevel === '5' || row.alertLevel === '6'" :content="'警告'" placement="top">
                        <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 2" :content="'发送失败'" placement="top">
                        <img :src="fbsbIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 1" :content="'发送成功'" placement="top">
                        <img :src="fbcgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 1" :content="'阳性'" placement="top">
                        <img :src="yangIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 0" :content="'阴性'" placement="top">
                        <img :src="yinIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="mediumCode" label="培养基" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-select v-model="row.mediumId" clearable placeholder="请选择" @change="(value) => handleMediumChange(value, row)">
                        <el-option v-for="(item, index) in pyjList" :key="index" :label="item.mediumName" :value="item.mediumId" />
                      </el-select>
                    </template>
                    <template v-else>
                      <span>{{ row.mediumName || "\u00A0" }}</span>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column v-for="col in inoculationDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <template v-if="getEditorType(row, col) === 'select'">
                        <el-select v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, inoculationDynamicCols)">
                          <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                        </el-select>
                      </template>
                      <template v-else>
                        <el-input v-model="row[col.prop]" class="w-full" />
                      </template>
                    </template>
                    <template v-else>
                      <span>{{ formatCell(row[col.prop]) }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="updateByName" label="检验者" width="120" />
                <el-table-column prop="examineTime" label="检验时间" width="170" />
              </el-table>
            </div>

            <!-- 培养观察（点击“接种”表某行后查询出来的数据） -->
            <div class="section flex-1 flex flex-col overflow-hidden mt-2">
              <div class="flex items-center justify-between mb-2">
                <div class="text-base font-semibold">培养观察</div>
                <div class="flex items-center gap-2">
                  <el-button type="primary" @click="handleAdd('culture')" :disabled="props.sampleData?.status !== 1">新增</el-button>
                  <el-button type="primary" @click="handleEdit('culture')" :disabled="props.sampleData?.status !== 1">编辑</el-button>
                  <el-button type="primary" @click="handleSave('culture')" :disabled="props.sampleData?.status !== 1">保存</el-button>
                  <el-button type="danger" plain @click="handleDelete('culture')" :disabled="props.sampleData?.status !== 1">删除</el-button>
                  <el-button v-if="showFirstLevelReportBtn && !isSecondLevelReported" type="primary" @click="handleSecondLevelReport">二级报告</el-button>
                  <el-button v-if="showFirstLevelReportBtn && isSecondLevelReported" @click="handleCancelSecondLevelReport">取消二级报告</el-button>
                  <!-- <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('culture', cmd)">
                    <el-button>
                      操作处理
                      <el-icon class="ml-1"><ArrowDown /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="warn">危急值处理</el-dropdown-item>
                        <el-dropdown-item command="positive">报阳</el-dropdown-item>
                        <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown> -->
                </div>
              </div>

              <el-table ref="cultureTableRef" class="wsw-detail-table flex-1" :data="cultureData" border height="220" highlight-current-row @current-change="(row) => (selected.culture = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'culture')" show-overflow-tooltip>
                <el-table-column label="状态" width="120" align="center">
                  <template #default="{ row }">
                    <div class="flex items-center justify-center">
                      <el-tooltip v-if="row.alertLevel === '1' || row.alertLevel === '2'" :content="'异常'" placement="top">
                        <img :src="jgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="row.alertLevel === '3' || row.alertLevel === '4'" :content="'危急'" placement="top">
                        <img :src="wjIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-else-if="row.alertLevel === '5' || row.alertLevel === '6'" :content="'警告'" placement="top">
                        <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 2" :content="'发送失败'" placement="top">
                        <img :src="fbsbIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isCriticalSent === 1" :content="'发送成功'" placement="top">
                        <img :src="fbcgIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 1" :content="'阳性'" placement="top">
                        <img :src="yangIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                      <el-tooltip v-if="row.isPositive === 0" :content="'阴性'" placement="top">
                        <img :src="yinIcon" class="w-4 h-4" alt="" />
                      </el-tooltip>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column v-for="col in cultureDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="160">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <template v-if="getEditorType(row, col) === 'select'">
                        <el-select v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, cultureDynamicCols)">
                          <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                        </el-select>
                      </template>
                      <template v-else>
                        <el-input v-model="row[col.prop]" class="w-full" />
                      </template>
                    </template>
                    <template v-else>
                      <span>{{ formatCell(row[col.prop]) }}</span>
                    </template>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
      <!-- 弹框：警告与危急值（三个表共用） -->
      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
      <!-- 弹框：一级报告密码确认 -->
      <DialogFirstLevelReport ref="dialogFirstLevelReportRef" @confirm="handleReportConfirm" />
    </div>
  </div>
</template>

<script setup>
// 引入依赖
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import fbcgIcon from "@/assets/image/ybcl_view/icons/发送成功.svg";
import fbsbIcon from "@/assets/image/ybcl_view/icons/发送失败.svg";
import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";
import { emitter } from "@/utils/eventEmitter.js";
import DialogJgywjz from "./components/dialog_jgywjz.vue";
import DialogFirstLevelReport from "./components/dialog_first_level_report.vue";
import {
  getGroupSystemCodesApi // 获取一级报告显示参数
} from "@/api/server/ybjy/ybjy_right_ljz";
import {
  tab_column_property, //查询 table 下的列表的列属性
  tp_list, //涂片列表
  tp_delete, //涂片删除
  tp_save, //涂片保存
  jz_list, //接种列表
  jz_delete, //接种删除
  jz_save, //接种保存
  jz_autoAddList, //接种-自动新增接种
  jz_pubCulture_list, //接种-查询培养基下拉列表
  pygc_list, //培养观察列表
  pygc_delete, //培养观察删除
  pygc_save, //培养观察保存,
  jygc_positive, //检验过程报阳
  jygc_undoPositive, //检验过程取消报阳
  micro_firstLevelReport, //一级报告
  micro_cancelFirstLevelReport, //取消一级报告
  micro_secondLevelReport, //二级报告
  micro_cancelSecondLevelReport //取消二级报告
} from "@/api/server/ybjy/ybjy_right_wsw.js";

// props
const props = defineProps({
  sampleData: { type: Object, default: null },
  showGraphInfo: {
    type: Boolean,
    default: false
  },
  groupId: {
    type: [String, Number],
    default: ""
  }, //检验组id
  wjzclBeforeConfirm: {
    type: [String, Number],
    default: ""
  } //危急值处理在检验确认前还是审核前 0检验确认前 1审核前
});
// 弹框引用
const dialogJgywjzRef = ref();
const smearTableRef = ref(null);
const inoculationTableRef = ref(null);
const cultureTableRef = ref(null);

// 三张表的当前选中行
const selected = reactive({
  smear: null,
  inoculation: null,
  culture: null
});
const dialogFirstLevelReportRef = ref(null);

// 行数据构造函数
const makeRow = (base = {}) => {
  return {
    __editing: !!base.__editing,
    status: base.status || "warn",
    ...base
  };
};

// 三张表的动态列定义
const smearDynamicCols = ref([]);
const inoculationDynamicCols = ref([]);
const cultureDynamicCols = ref([]);
const firstLevelReportFlag = ref("");
const currentReportType = ref("first");

// 一级报告按钮是否显示
const showFirstLevelReportBtn = computed(() => {
  return firstLevelReportFlag.value == "1";
});

// 当前样本是否已一级报告
const isFirstLevelReported = computed(() => {
  return props.sampleData?.isFirstLevelReport == 1;
});

// 当前样本是否已二级报告
const isSecondLevelReported = computed(() => {
  return props.sampleData?.isSecondLevelReport == 1;
});

// 三张表的假数据（后续替换为接口）
const smearData = ref([]);

const inoculationData = ref([]);

const cultureData = ref([]);

// 动态列表头标记（用于“蓝色表头”样式）
const dynamicPropMap = computed(() => {
  return {
    smear: new Set(smearDynamicCols.value.map((c) => c.prop)),
    inoculation: new Set(inoculationDynamicCols.value.map((c) => c.prop)),
    culture: new Set(cultureDynamicCols.value.map((c) => c.prop))
  };
});

// 获取表头样式
const getHeaderClass = ({ column }, tableKey) => {
  if (dynamicPropMap.value?.[tableKey]?.has(column?.property)) return "tp-dynamic-header";
  if (column?.property === "mediumCode" && tableKey === "inoculation") return "tp-dynamic-header";
  return "";
};

// 格式化单元格内容
// 空值返回不间断空格（\u00A0）而不是空字符串，避免单元格塌陷导致行高不一致；
const formatCell = (val) => {
  if (Array.isArray(val)) {
    const joined = val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
    return joined || "\u00A0";
  }
  if (val === null || val === undefined || val === "") return "\u00A0";
  return val;
};

// 逗号字符串转数组（用于多选下拉框回显）
const splitCommaString = (val) => {
  if (val === null || val === undefined) return [];
  const s = String(val).trim();
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "");
};

// 数组转逗号字符串（用于多选下拉框保存）
const joinToCommaString = (val) => {
  if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
  return val ?? "";
};

// 回显值可能包含全角斜杠、不可见字符或空格差异，匹配选项时先归一化，避免下拉项不勾选。
const normalizeSelectMatchKey = (val) => {
  if (val === null || val === undefined) return "";
  return String(val)
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[／⁄∕]/g, "/")
    .replace(/\s+/g, "")
    .trim();
};

const findOptionBySelectValue = (val, col) => {
  const key = normalizeSelectMatchKey(val);
  if (!key) return null;
  const opts = Array.isArray(col?.options) ? col.options : [];
  return opts.find((o) => normalizeSelectMatchKey(o?.value) === key || normalizeSelectMatchKey(o?.label) === key) || null;
};

const normalizeSelectValueForCol = (val, col) => {
  const option = findOptionBySelectValue(val, col);
  return option ? option.value : val;
};

// 多选下拉在 Element Plus 中 v-model 需要数组；后端存储/回传为逗号分隔字符串
// 所以进入编辑态时做 string -> array，保存时做 array -> string
const normalizeRowForEdit = (row, cols) => {
  if (!row) return;
  (cols || []).forEach((col) => {
    const isSelect = getEditorType(row, col) === "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;

    const prop = col.prop;
    const v = row[prop];
    if (Array.isArray(v)) return;
    row[prop] = splitCommaString(v).map((item) => normalizeSelectValueForCol(item, col));
  });
};

// 获取编辑器类型
const getEditorType = (row, col) => {
  if (typeof col.editorType === "function") return col.editorType(row);
  return col.editorType || "input";
};

// 获取多选状态
const getSelectMultiple = (row, col) => {
  if (typeof col.multiple === "function") return !!col.multiple(row);
  return !!col.multiple;
};

const getKey = (tableKey) => {
  if (tableKey === "smear") return "smear";
  if (tableKey === "inoculation") return "inoculation";
  return "culture";
};

const getTableState = (tableKey) => {
  const key = getKey(tableKey);
  if (key === "smear") return { data: smearData, cols: smearDynamicCols, selectedKey: "smear", tableRef: smearTableRef };
  if (key === "inoculation") return { data: inoculationData, cols: inoculationDynamicCols, selectedKey: "inoculation", tableRef: inoculationTableRef };
  return { data: cultureData, cols: cultureDynamicCols, selectedKey: "culture", tableRef: cultureTableRef };
};

// 表格数据加载完成后统一维护当前行；空数据时同步清空业务选中与表格高亮。
const setTableCurrentRow = async (tableKey, row) => {
  const s = getTableState(tableKey);
  selected[s.selectedKey] = row || null;
  await nextTick();
  if (row) s.tableRef.value?.setCurrentRow(row);
  else s.tableRef.value?.setCurrentRow();
};

const selectFirstTableRow = async (tableKey) => {
  const s = getTableState(tableKey);
  const firstRow = s.data.value?.[0] || null;
  await setTableCurrentRow(tableKey, firstRow);
  return firstRow;
};

const clearCultureTable = async () => {
  cultureData.value = [];
  await setTableCurrentRow("culture", null);
};

// 确保动态字段存在
const ensureDynamicFields = (row, cols) => {
  cols.forEach((c) => {
    if (!(c.prop in row)) row[c.prop] = c.defaultValue ?? "";
  });
};

const toNumberOrZero = (val) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

// warnLevel 可能由接口或前端重算产生不同类型，状态图标统一按数字判断。
const hasAlertLevel = (row, levels) => levels.includes(toNumberOrZero(row?.alertLevel));

const getSelectedOptionsForCol = (row, col) => {
  const v = row?.[col?.prop];
  if (v === null || v === undefined || v === "") return [];

  const values = Array.isArray(v) ? v : [v];
  return values.map((x) => findOptionBySelectValue(x, col)).filter(Boolean);
};

const handleDynamicSelectChange = (row, colsRef) => {
  if (!row) return;

  let maxWarnLevel = 0;
  let alertContent = []; // 收集 warnLevel 为 3 的数据

  const cols = Array.isArray(colsRef) ? colsRef : colsRef?.value || [];
  cols.forEach((col) => {
    if (getEditorType(row, col) !== "select") return;
    const selectedOpts = getSelectedOptionsForCol(row, col);
    selectedOpts.forEach((opt) => {
      maxWarnLevel = Math.max(maxWarnLevel, toNumberOrZero(opt?.warnLevel));

      // 如果 warnLevel 为 3，收集列名和结果值
      if (toNumberOrZero(opt?.warnLevel) === 3) {
        alertContent.push({
          columnName: col?.label || col?.prop, // 列名
          result: opt?.value || opt?.label // 选择的值
        });
      }
    });
  });

  row.alertLevel = maxWarnLevel.toString();
  // 将收集的警告内容保存到行数据中
  row.alertContent = alertContent;
};

// 新增/编辑/保存/删除（通用逻辑：三张表复用）
const handleAdd = (tableKey) => {
  const s = getTableState(tableKey);
  let newRowData = { __editing: true, applyId: props.sampleData?.id ?? null };

  // 如果是培养观察表格，需要填充选中接种行的ID
  if (tableKey === "culture") {
    if (!selected.inoculation?.id) {
      ElMessage.warning("请先选择已保存的接种行");
      return;
    }
    newRowData.inoculationId = selected.inoculation.id;
  }

  // 如果是涂片表格，设置染色过程默认值为"涂片"
  if (tableKey === "smear") {
    newRowData.stainingProcess = "涂片";
  }

  const newRow = makeRow(newRowData);
  ensureDynamicFields(newRow, s.cols.value);
  normalizeRowForEdit(newRow, s.cols.value);
  handleDynamicSelectChange(newRow, s.cols.value);
  s.data.value.push(newRow);
  selected[s.selectedKey] = newRow;
};

const handleEdit = (tableKey) => {
  const s = getTableState(tableKey);
  const rows = s.data.value || [];
  if (!rows.length) return ElMessage.warning("暂无可编辑数据");

  // 编辑只切换当前表格全部行的编辑态，当前行选择由数据加载流程维护。
  rows.forEach((row) => {
    row.__editing = true;
    normalizeRowForEdit(row, s.cols.value);
  });
};

const handleSave = async (tableKey) => {
  const s = getTableState(tableKey);

  // 清除所有行的编辑状态
  (s.data.value || []).forEach((r) => (r.__editing = false));

  try {
    let res;
    if (tableKey === "smear") {
      // 涂片保存：调用 tp_save，保存所有数据
      const payload = (s.data.value || []).map(buildSmearPayload);
      res = await tp_save(payload);
    } else if (tableKey === "inoculation") {
      // 接种保存：调用 jz_save，保存所有数据
      const payload = (s.data.value || []).map(buildInoculationPayload);
      res = await jz_save(payload);
    } else if (tableKey === "culture") {
      // 培养观察保存：调用 pygc_save，保存所有数据
      const payload = (s.data.value || []).map(buildCulturePayload);
      res = await pygc_save(payload);
    }

    const ok = res?.code === 0 || res?.code === 200;
    if (ok) {
      ElMessage.success("保存成功");
      await refreshTableData(tableKey);
    } else {
      ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error(`保存${tableKey}数据失败:`, error);
    ElMessage.error("保存失败");
  }
};

// 构建涂片保存载荷
const buildSmearPayload = (row) => {
  const { __editing, status, stainingProcess, ...payload } = row;

  // 处理动态字段：多选数组转逗号字符串
  smearDynamicCols.value.forEach((col) => {
    if (!col?.prop) return;
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(row[col.prop]);
  });

  // 确保 alertContent 字段被包含
  if (row.alertContent && Array.isArray(row.alertContent)) {
    payload.alertContent = row.alertContent;
  }

  return payload;
};

// 构建接种保存载荷
const buildInoculationPayload = (row) => {
  const { __editing, status, ...payload } = row;

  // 处理动态字段：多选数组转逗号字符串
  inoculationDynamicCols.value.forEach((col) => {
    if (!col?.prop) return;
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(row[col.prop]);
  });

  // 确保 alertContent 字段被包含
  if (row.alertContent && Array.isArray(row.alertContent)) {
    payload.alertContent = row.alertContent;
  }

  // 调试信息：确认包含培养基相关字段
  console.log("接种保存载荷:", {
    mediumId: payload.mediumId,
    mediumName: payload.mediumName,
    mediumCode: payload.mediumCode,
    alertContent: payload.alertContent,
    fullPayload: payload
  });

  return payload;
};

// 构建培养观察保存载荷
const buildCulturePayload = (row) => {
  const { __editing, status, ...payload } = row;

  // 处理动态字段：多选数组转逗号字符串
  cultureDynamicCols.value.forEach((col) => {
    if (!col?.prop) return;
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(row[col.prop]);
  });

  // 确保 alertContent 字段被包含
  if (row.alertContent && Array.isArray(row.alertContent)) {
    payload.alertContent = row.alertContent;
  }

  return payload;
};

const handleDelete = async (tableKey) => {
  const s = getTableState(tableKey);
  const row = selected[s.selectedKey];
  if (!row) return ElMessage.warning("请先选择一行");

  try {
    await ElMessageBox.confirm("确定删除该行吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    let res;
    if (row.id) {
      // 有ID的情况：调用后端接口删除
      if (tableKey === "smear") {
        // 涂片删除：调用 tp_delete
        res = await tp_delete({ ids: [row.id] });
      } else if (tableKey === "inoculation") {
        // 接种删除：调用 jz_delete
        res = await jz_delete({ ids: [row.id] });
      } else if (tableKey === "culture") {
        // 培养观察删除：调用 pygc_delete
        res = await pygc_delete({ ids: [row.id] });
      }

      const ok = res?.code === 0 || res?.code === 200;
      if (ok) {
        refreshTableData(tableKey);
      } else {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    } else {
      // 无ID的情况：直接从前端数据中移除选中的行
      const index = s.data.value.findIndex((r) => r === row);
      if (index > -1) {
        s.data.value.splice(index, 1);
        selected[s.selectedKey] = null;
      }
    }

    // 无论是否有ID，都执行前端删除
    ElMessage.success("删除成功");
    // 如果删除的是接种行，需要清空培养观察数据
    if (tableKey === "inoculation") {
      cultureData.value = [];
      selected.culture = null;
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error(`删除${tableKey}数据失败:`, error);
      ElMessage.error("删除失败");
    }
  }
};

// 一级报告前校验当前样本
const checkFirstLevelReportSample = () => {
  if (!props.sampleData?.id) {
    ElMessage.warning("请先选择样本");
    return false;
  }
  return true;
};

// 一级报告：打开密码弹窗
const handleFirstLevelReport = () => {
  if (!checkFirstLevelReportSample()) return;
  currentReportType.value = "first";
  dialogFirstLevelReportRef.value?.open("一级报告");
};

// 二级报告：打开密码弹窗
const handleSecondLevelReport = () => {
  if (!checkFirstLevelReportSample()) return;
  currentReportType.value = "second";
  dialogFirstLevelReportRef.value?.open("二级报告");
};

// 报告确认后提交接口
const handleReportConfirm = async ({ username, password, done }) => {
  const isSecondLevelReport = currentReportType.value == "second";
  const api = isSecondLevelReport ? micro_secondLevelReport : micro_firstLevelReport;
  const successMessage = isSecondLevelReport ? "二级报告成功" : "一级报告成功";
  const errorMessage = isSecondLevelReport ? "二级报告失败" : "一级报告失败";
  try {
    const res = await api({
      sampleId: props.sampleData?.id,
      username,
      password
    });
    const ok = res?.code == 0 || res?.code == 200;
    if (ok) {
      ElMessage.success(successMessage);
      emitter.emit("onRefreshLeftTable");
      return;
    }
    ElMessage.error(res?.message || errorMessage);
  } catch (error) {
    console.error(`${errorMessage}:`, error);
    ElMessage.error(errorMessage);
  } finally {
    done();
  }
};

// 取消一级报告：确认后提交接口
const handleCancelFirstLevelReport = async () => {
  if (!checkFirstLevelReportSample()) return;
  try {
    await ElMessageBox.confirm("确认取消一级报告吗？", "操作确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    });

    const res = await micro_cancelFirstLevelReport({
      sampleId: props.sampleData?.id
    });
    const ok = res?.code == 0 || res?.code == 200;
    if (ok) {
      ElMessage.success("取消一级报告成功");
      emitter.emit("onRefreshLeftTable");
      return;
    }
    ElMessage.error(res?.message || "取消一级报告失败");
  } catch (error) {
    if (error != "cancel") {
      console.error("取消一级报告失败:", error);
      ElMessage.error("取消一级报告失败");
    }
  }
};

// 取消二级报告：确认后提交接口
const handleCancelSecondLevelReport = async () => {
  if (!checkFirstLevelReportSample()) return;
  try {
    await ElMessageBox.confirm("确认取消二级报告吗？", "操作确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    });

    const res = await micro_cancelSecondLevelReport({
      sampleId: props.sampleData?.id
    });
    const ok = res?.code == 0 || res?.code == 200;
    if (ok) {
      ElMessage.success("取消二级报告成功");
      emitter.emit("onRefreshLeftTable");
      return;
    }
    ElMessage.error(res?.message || "取消二级报告失败");
  } catch (error) {
    if (error != "cancel") {
      console.error("取消二级报告失败:", error);
      ElMessage.error("取消二级报告失败");
    }
  }
};

// 查询一级报告按钮显示参数
const getFirstLevelReportFlag = async () => {
  if (!props.groupId) {
    firstLevelReportFlag.value = "";
    return;
  }
  try {
    const res = await getGroupSystemCodesApi({
      codes: ["wswjy_048"],
      testGroupId: props.groupId
    });
    firstLevelReportFlag.value = res?.data?.wswjy_048?.paramValue ?? "";
  } catch (error) {
    console.error("获取一级报告显示参数失败:", error);
    firstLevelReportFlag.value = "";
  }
};

// 操作处理（警告与危急值打开弹框；报阳/取消报阳当前先示例提示）
const handleOpCommand = (tableKey, cmd) => {
  const s = getTableState(tableKey);
  const row = selected[s.selectedKey];
  console.log(row, "rowwwwww");

  if (!row?.id) return ElMessage.warning("请先选择一行已保存的数据");

  // 获取数据类型映射
  const dateTypeMap = {
    smear: "TP",
    inoculation: "JZ",
    culture: "PY"
  };
  const dateType = dateTypeMap[tableKey];

  // 报阳/取消报阳处理函数
  const handlePositiveAction = async (isPositive) => {
    const action = isPositive ? "报阳" : "取消报阳";
    const api = isPositive ? jygc_positive : jygc_undoPositive;

    try {
      const res = await api({
        id: row.id,
        dateType
      });

      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success(`${action}成功`);
        refreshTableData(tableKey);
      }
    } catch (error) {
      console.error(`${action}失败:`, error);
      ElMessage.error(`${action}失败`);
    }
  };

  if (cmd === "warn") {
    // 警告与危急值处理
    dialogJgywjzRef.value?.open({ dateType, itemResultId: row.id });
    return;
  } else if (cmd === "positive") {
    // 报阳确认
    ElMessageBox.confirm("确认报阳吗？", "操作确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    })
      .then(() => handlePositiveAction(1))
      .catch(() => ElMessage.info("已取消操作"));
  } else if (cmd === "cancel_positive") {
    // 取消报阳确认
    ElMessageBox.confirm("确认取消报阳吗？", "操作确认", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    })
      .then(() => handlePositiveAction(0))
      .catch(() => ElMessage.info("已取消操作"));
  }
};

const handleAutoAddInoculation = async () => {
  const getRowIdKey = (row) => (row?.id === null || row?.id === undefined || row?.id === "" ? "" : String(row.id));
  const beforeIds = new Set((inoculationData.value || []).map(getRowIdKey).filter(Boolean));
  const beforeLength = inoculationData.value.length;
  try {
    // 调用自动新增接种接口
    const res = await jz_autoAddList({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const ok = res?.code === 0 || res?.code === 200;
    if (ok) {
      // 刷新接种表格数据
      await refreshTableData("inoculation");

      const addedRows = (inoculationData.value || []).filter((row, index) => {
        const idKey = getRowIdKey(row);
        if (idKey) return !beforeIds.has(idKey);
        return index >= beforeLength;
      });

      // 只让本次自动新增出来的接种行进入编辑态，避免误改历史接种记录。
      addedRows.forEach((row) => {
        row.__editing = true;
        normalizeRowForEdit(row, inoculationDynamicCols.value);
        handleDynamicSelectChange(row, inoculationDynamicCols.value);
      });

      ElMessage.success("自动新增接种成功");
    } else {
      ElMessage.error(res?.message || "自动新增接种失败");
    }
  } catch (error) {
    console.error("自动新增接种失败:", error);
    ElMessage.error("自动新增接种失败");
  }
};

// 刷新指定表格数据
const refreshTableData = async (tableKey) => {
  try {
    if (tableKey === "smear") {
      // 刷新涂片数据
      const res = await tp_list({
        groupId: props.groupId ?? null,
        sampleId: props.sampleData?.id ?? null
      });
      const ok = res?.code === 0 || res?.code === 200;
      if (ok && Array.isArray(res?.data)) {
        smearData.value = res.data.map((item) => {
          const row = makeRow({ ...item, __editing: false });
          ensureDynamicFields(row, smearDynamicCols.value);
          return row;
        });
        await selectFirstTableRow("smear");
      }
    } else if (tableKey === "inoculation") {
      // 刷新接种数据
      const res = await jz_list({
        groupId: props.groupId ?? null,
        sampleId: props.sampleData?.id ?? null
      });
      const ok = res?.code === 0 || res?.code === 200;
      if (ok && Array.isArray(res?.data)) {
        inoculationData.value = res.data.map((item) => {
          const row = makeRow({ ...item, __editing: false });
          ensureDynamicFields(row, inoculationDynamicCols.value);
          return row;
        });
        const firstRow = await selectFirstTableRow("inoculation");
        if (firstRow) await loadCultureByInoculation(firstRow);
        else await clearCultureTable();
      }
    } else if (tableKey === "culture") {
      // 刷新培养观察数据（需要根据选中的接种行）
      if (selected.inoculation) {
        await loadCultureByInoculation(selected.inoculation);
      } else {
        await clearCultureTable();
      }
    }
  } catch (error) {
    console.error(`刷新${tableKey}数据失败:`, error);
  }
};

// 联动：点击接种表行 -> 刷新培养观察表数据
const handleInoculationCurrentChange = async (row) => {
  if (selected.inoculation === row) return;
  selected.inoculation = row;
  if (!row) {
    await clearCultureTable();
    return;
  }
  await loadCultureByInoculation(row);
};

const loadCultureByInoculation = async (row) => {
  try {
    // 根据接种行ID查询培养观察数据
    const res = await pygc_list({
      inoculationId: row.id,
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const ok = res?.code === 0 || res?.code === 200;

    if (ok && Array.isArray(res?.data)) {
      cultureData.value = res.data.map((item) => {
        const cultureRow = makeRow({
          ...item,
          __editing: false,
          process: "培养观察"
        });
        ensureDynamicFields(cultureRow, cultureDynamicCols.value);
        return cultureRow;
      });
    } else {
      // 如果没有数据，创建空行
      cultureData.value = [
        makeRow({
          id: `py_${row.id}_1`,
          process: "培养观察",
          __editing: false
        })
      ];
    }

    // 确保动态字段存在
    cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
    await selectFirstTableRow("culture");
  } catch (error) {
    console.error("加载培养观察数据失败:", error);
    // 异常时创建空行
    cultureData.value = [
      makeRow({
        id: `py_${row.id}_1`,
        process: "培养观察",
        __editing: false
      })
    ];
    cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
    await selectFirstTableRow("culture");
  }
};

const loadDynamicCols = async () => {
  try {
    // 查询涂片动态列属性：tableType: 'TP'
    const tpRes = await tab_column_property({ tableType: "TP", sampleId: props.sampleData?.id });
    const tpOk = tpRes?.code === 0 || tpRes?.code === 200;
    const tpList = tpOk && Array.isArray(tpRes?.data) && tpRes.data.length ? tpRes.data : [];
    smearDynamicCols.value = mapApiColsToUiCols(tpList);

    // 查询接种动态列属性：tableType: 'JZ'
    const jzRes = await tab_column_property({ tableType: "JZ", sampleId: props.sampleData?.id });
    const jzOk = jzRes?.code === 0 || jzRes?.code === 200;
    const jzList = jzOk && Array.isArray(jzRes?.data) && jzRes.data.length ? jzRes.data : [];
    inoculationDynamicCols.value = mapApiColsToUiCols(jzList);

    // 查询培养观察动态列属性：tableType: 'PY'
    const pyRes = await tab_column_property({ tableType: "PY", sampleId: props.sampleData?.id });
    const pyOk = pyRes?.code === 0 || pyRes?.code === 200;
    const pyList = pyOk && Array.isArray(pyRes?.data) && pyRes.data.length ? pyRes.data : [];
    cultureDynamicCols.value = mapApiColsToUiCols(pyList);

    // 确保现有数据的动态字段存在
    smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
    cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
  } catch (error) {
    console.error("获取动态列失败:", error);
    smearDynamicCols.value = [];
    inoculationDynamicCols.value = [];
    cultureDynamicCols.value = [];
  }
};

// 将接口返回的动态列定义转换为页面可用的列配置
const mapApiColsToUiCols = (apiCols = []) => {
  return (apiCols || [])
    .map((c) => {
      const prop = String(c?.property || "").trim();
      if (!prop) return null;
      const label = c?.columnName || prop;
      const type = Number(c?.type);
      const isSelect = type === 1;

      const rawOptions = Array.isArray(c?.commonList) ? c.commonList : [];
      const options = rawOptions
        .map((o) => {
          const v = o?.result;
          if (v === null || v === undefined || String(v).trim() === "") return null;
          return { label: String(v), value: String(v), warnLevel: o?.warnLevel };
        })
        .filter(Boolean);

      const multipleFlag = c?.multipliedResultFlag;
      const multiple = multipleFlag === 1 || multipleFlag === true || multipleFlag === "1";

      return {
        prop,
        label,
        editorType: () => (isSelect ? "select" : "input"),
        multiple,
        options,
        defaultValue: c?.defaultValue ?? ""
      };
    })
    .filter(Boolean);
};

const handleDialogSave = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  // 保存后刷新所有表格数据
  refreshAllData();
};

const handleDialogSend = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  // 发送后刷新所有表格数据
  refreshAllData();
};

// 刷新所有表格数据
const refreshAllData = async () => {
  try {
    // 并行刷新所有表格数据
    await Promise.all([
      refreshTableData("smear"),
      refreshTableData("inoculation")
      // 培养观察数据需要根据选中的接种行，这里不强制刷新
    ]);
  } catch (error) {
    console.error("刷新所有表格数据失败:", error);
  }
};

const pyjList = ref([]);
const getPyjList = () => {
  jz_pubCulture_list({
    pageNum: 1,
    pageSize: 999,
    status: 1
  }).then((res) => {
    if (res?.code === 0 || res?.code === 200) {
      pyjList.value =
        res.data.map((item) => {
          return {
            ...item,
            mediumId: item.id,
            mediumName: item.tname,
            mediumCode: item.userCode
          };
        }) || [];
    }
  });
};

// 处理培养基选择变化
const handleMediumChange = (mediumId, row) => {
  console.log("培养基选择变化:", { mediumId, rowBefore: { ...row } });

  if (!mediumId) {
    // 如果清空选择，清空相关字段
    row.mediumId = "";
    row.mediumName = "";
    row.mediumCode = "";
    console.log("清空培养基选择");
    return;
  }

  // 根据mediumId查找对应的培养基信息
  const selectedMedium = pyjList.value.find((item) => item.mediumId === mediumId);
  console.log("查找的培养基:", selectedMedium);

  if (selectedMedium) {
    // 将选中的培养基信息填充到当前行
    row.mediumId = selectedMedium.mediumId;
    row.mediumName = selectedMedium.mediumName;
    row.mediumCode = selectedMedium.mediumCode;
    console.log("填充培养基信息后:", {
      mediumId: row.mediumId,
      mediumName: row.mediumName,
      mediumCode: row.mediumCode
    });
  } else {
    console.warn("未找到对应的培养基:", mediumId);
  }
};

// 监听sampleData变化，重新加载数据
watch(
  () => [props.groupId, props.sampleData?.id],
  async (newVal, oldVal) => {
    // 只有当sampleData存在且id发生变化时才重新加载
    if (newVal?.[1] && newVal?.[1] != oldVal?.[1]) {
      getPyjList();
      await getFirstLevelReportFlag();
      await loadDynamicCols();
      await refreshAllData();
    }
    if (newVal?.[0] && newVal?.[0] != oldVal?.[0]) {
      await getFirstLevelReportFlag();
    }
  },
  { immediate: false, deep: true }
);
//禁用操作处理的条件
const isDeleteDisabled = computed(() => {
  return props.wjzclBeforeConfirm !== "1" && props.sampleData?.status !== 1;
});
// 页面初始化
onMounted(async () => {
  getPyjList();
  await getFirstLevelReportFlag();
  await loadDynamicCols();
  await refreshAllData();
});
</script>
<style scoped lang="scss">
:deep(.tp-dynamic-header .cell) {
  color: #0b5cff;
}

:deep(.tp-tabs .el-tabs__nav-wrap::after) {
  height: 1px;
}

:deep(.wsw-detail-table) {
  --el-table-row-hover-bg-color: #f5f7fa;
  --el-table-current-row-bg-color: #d7e0fb;
}

:deep(.wsw-detail-table.el-table--enable-row-transition .el-table__body td.el-table__cell) {
  transition: none;
}

:deep(.wsw-detail-table.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background-color: var(--el-table-row-hover-bg-color);
}

:deep(.wsw-detail-table .el-table__body tr.current-row > td.el-table__cell) {
  background-color: var(--el-table-current-row-bg-color);
}

:deep(.wsw-detail-table.el-table--enable-row-hover .el-table__body tr.current-row:hover > td.el-table__cell),
:deep(.wsw-detail-table .el-table__body tr.hover-row.current-row > td.el-table__cell) {
  background-color: var(--el-table-current-row-bg-color);
}

:deep(.el-button+.el-button) {
  margin-left: 0px;
};
</style>
