<template>
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-hidden pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
            <!-- 鉴定 -->
            <div class="section flex-1 flex flex-col overflow-hidden">
              <div class="flex items-center justify-between mb-2">
                <div class="text-base font-semibold">鉴定</div>
                <div class="flex items-center gap-2">
                  <el-button type="primary" @click="handleIdAdd" :disabled="props.sampleData?.status !== 1">新增</el-button>
                  <el-button type="primary" @click="handleIdEdit" :disabled="props.sampleData?.status !== 1">编辑</el-button>
                  <el-button type="primary" @click="handleIdSave" :disabled="props.sampleData?.status !== 1">保存</el-button>
                  <el-button type="danger" plain @click="handleIdDelete" :disabled="props.sampleData?.status !== 1">删除</el-button>
                  <el-dropdown trigger="click" @command="(cmd) => handleIdOpCommand(cmd)" :disabled="isDeleteDisabled">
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

              <el-table ref="idTableRef" class="wsw-detail-table flex-1" :data="idData" border height="220" highlight-current-row @current-change="(row) => (selected.jd = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'jd')" show-overflow-tooltip>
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
                <el-table-column prop="sensitivityId" label="药敏组" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-select v-model="row.sensitivityId" filterable default-first-option class="w-full" placeholder="请选择" clearable @change="(value) => handleDrugSensitiveChange(value, row)">
                        <el-option v-for="opt in drugSensitiveOptions" :key="opt.sensitivityId" :value="opt.sensitivityId" :label="opt.drugSensitivityGroup" />
                      </el-select>
                    </template>
                    <template v-else>
                      <span>{{ row.drugSensitivityGroup }}</span>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column prop="microbeId" label="微生物" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-select v-model="row.microbeId" filterable default-first-option class="w-full" placeholder="请选择" clearable @visible-change="(v) => v && handleMicrobeDropdownOpen(row)" @change="(value) => handleMicrobeChange(value, row)">
                        <el-option v-for="opt in row.__microbeOptions || []" :key="opt.microbeId" :value="opt.microbeId" :label="opt.microbeName" />
                      </el-select>
                    </template>
                    <template v-else>
                      <span>{{ row.microbeName }}</span>
                    </template>
                  </template>
                </el-table-column>
                <el-table-column prop="gramStain" label="革兰氏染色" min-width="120">
                  <template #default="{ row }">
                    {{ row.gramStain }}
                  </template>
                </el-table-column>
                <el-table-column v-for="col in idDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <template v-if="getEditorType(row, col) === 'select'">
                        <el-select v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row)">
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

            <!-- 药敏 -->
            <div class="section flex-1 flex flex-col overflow-hidden mt-2">
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                  <div class="text-base font-semibold">药敏</div>
                  <el-checkbox v-model="astAutoCalc">自动计算</el-checkbox>
                </div>
                <div class="flex items-center gap-2 overflow-auto">
                  <el-select v-model="defaultAstType" class="w-48" clearable placeholder="选择默认抗生素" popper-class="ast-import-popper" @change="handleDefaultAstTypeChange" :disabled="isDefaultAstDisabled">
                    <el-option v-for="opt in defaultAstOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                  <el-button type="primary" @click="openKssDialog" :disabled="props.sampleData?.status !== 1">+抗生素</el-button>
                  <el-button type="primary" @click="handleAstEdit" :disabled="props.sampleData?.status !== 1">编辑</el-button>
                  <el-button type="primary" @click="handleAstSave" :disabled="props.sampleData?.status !== 1">保存</el-button>
                  <el-button type="danger" plain @click="handleAstDelete" :disabled="props.sampleData?.status !== 1">删除</el-button>
                </div>
              </div>

              <el-table ref="astTableRef" class="wsw-detail-table flex-1" :data="astData" border height="240" highlight-current-row @current-change="(row) => (selected.ast = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'ast')" show-overflow-tooltip>
                <el-table-column prop="antibioticName" label="抗生素名称" min-width="140" />
                <el-table-column prop="experimentalTypeName" label="实验类型" min-width="90" />
                <el-table-column prop="paperConcentration" label="纸片浓度" min-width="90" />

                <el-table-column prop="reportValue" label="报告值" min-width="110">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-input v-model="row.reportValue" class="w-full" @blur="handleReportValueBlur(row)" />
                    </template>
                    <template v-else>
                      <span>{{ row.reportValue ?? "" }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="sensitivityStatus" label="敏感状态" min-width="110">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-select v-model="row.sensitivityStatus" class="w-full" placeholder="请选择" clearable>
                        <el-option v-for="i in row.sensitivityStatusValues" :label="i.name" :value="i.value" />
                      </el-select>
                    </template>
                    <template v-else>
                      <span>{{ row.sensitivityStatusValues?.find((item) => row.sensitivityStatus == item.value)?.name || "" }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="instrumentResult" label="仪器结果" min-width="110" />
                <el-table-column prop="unit" label="单位" min-width="80" />
                <el-table-column prop="referenceRange" label="参考范围" min-width="160" />

                <!-- <el-table-column prop="detectionMethod" label="检测方法" min-width="110" /> -->

                <el-table-column prop="alertLevel" label="警示级别" min-width="110">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-select v-model="row.alertLevel" class="w-full" placeholder="请选择" clearable>
                        <el-option v-for="i in fixedDicts.WarningLevelEnum" :label="i.name" :value="i.value" />
                        <!--<el-option label="S" value="S" />-->
                        <!--<el-option label="I" value="I" />-->
                        <!--<el-option label="R" value="R" />-->
                      </el-select>
                    </template>
                    <template v-else>
                      <span>{{ fixedDicts?.WarningLevelEnum?.find((item) => row.alertLevel == item.value)?.name || "" }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="alertNote" label="结果警示备注" min-width="120">
                  <template #default="{ row }">
                    <el-input v-if="row.__editing" v-model="row.alertNote" />
                    <span v-else>{{ row.alertNote ? "是" : "" }}</span>
                  </template>
                </el-table-column>

                <el-table-column prop="resultDescription" label="结果说明" min-width="140">
                  <template #default="{ row }">
                    <template v-if="row.__editing">
                      <el-input v-model="row.resultDescription" class="w-full" />
                    </template>
                    <template v-else>
                      <span>{{ row.resultDescription ?? "" }}</span>
                    </template>
                  </template>
                </el-table-column>

                <el-table-column prop="isReported" label="是否报告" min-width="90">
                  <template #default="{ row }">
                    <el-checkbox v-if="row.__editing" v-model="row.isReported" :true-value="1" :false-value="0" />
                    <span v-else>{{ row.isReported ? "√" : "" }}</span>
                  </template>
                </el-table-column>

                <el-table-column prop="lastTestTime" label="前值检验日期" min-width="120" />
                <el-table-column prop="lastValue" label="前值结果" min-width="110" />
                <el-table-column prop="lastTestCompare" label="前值比对" min-width="110" />
                <el-table-column prop="lastTestCompareSensitivity" label="前值比对敏感状态" min-width="140" />
                <el-table-column prop="examineTime" label="检验时间" min-width="170" />
              </el-table>

              <KssAddDialog ref="kssDialogRef" @confirm="handleKssConfirm" :jdSelectedRow="selected.jd" :sampleData="props.sampleData" />
            </div>
          </div>
        </div>
      </div>

      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import { useFixedDicts } from "@/hooks/useDicts";
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import fbcgIcon from "@/assets/image/ybcl_view/icons/发送成功.svg";
import fbsbIcon from "@/assets/image/ybcl_view/icons/发送失败.svg";
import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";
import DialogJgywjz from "../Tab_tp_jz_py/components/dialog_jgywjz.vue";
import KssAddDialog from "./kss_add_dialog.vue";
import {
  tab_column_property, // 查询 table 下的列表的列属性
  jd_list, // 鉴定列表
  jd_delete, // 鉴定删除
  jd_save, // 鉴定保存、
  jd_drugSensitive_list, //鉴定 查询药敏组
  jd_microListt, // 鉴定 通过药敏组查询微生物
  ym_list, // 药敏列表
  ym_delete, // 药敏删除
  ym_save, // 药敏保存、
  ym_defaultAntibiotic_list, // 药敏结果 默认抗生素列表（引用默认抗生素）
  ym_antibiotic_list, // 药敏结果 抗生素列表（+抗生素）
  ym_antibiotic_status, // 药敏结果 查询药敏状态
  jygc_positive, //检验过程报阳
  jygc_undoPositive //检验过程取消报阳
} from "@/api/server/ybjy/ybjy_right_wsw.js";
import _ from "lodash";
const { fixedDicts } = useFixedDicts(["WarningLevelEnum"]);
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
const dialogJgywjzRef = ref();
const kssDialogRef = ref();
const idTableRef = ref(null);
const astTableRef = ref(null);

const selected = reactive({
  jd: null,
  ast: null
});

// 表格数据加载完成后统一维护当前行；空数据时同步清空业务选中与表格高亮。
const setIdCurrentRow = async (row) => {
  selected.jd = row || null;
  await nextTick();
  if (row) idTableRef.value?.setCurrentRow(row);
  else idTableRef.value?.setCurrentRow();
};

const setAstCurrentRow = async (row) => {
  selected.ast = row || null;
  await nextTick();
  if (row) astTableRef.value?.setCurrentRow(row);
  else astTableRef.value?.setCurrentRow();
};

const selectFirstIdRow = async () => {
  const firstRow = idData.value?.[0] || null;
  await setIdCurrentRow(firstRow);
  return firstRow;
};

const selectFirstAstRow = async () => {
  const firstRow = astData.value?.[0] || null;
  await setAstCurrentRow(firstRow);
  return firstRow;
};

const clearAstTable = async () => {
  astData.value = [];
  await setAstCurrentRow(null);
};

const makeRow = (base = {}) => {
  return {
    __editing: !!base.__editing,
    ...base
  };
};

const idDynamicCols = ref([]);
const astDynamicCols = ref([]);

const drugSensitiveOptions = ref([]);

const idData = ref([]);

const astAutoCalc = ref(true);
const defaultAstType = ref("");
const defaultAstOptions = [
  { label: "引入默认抗生素(全部)", value: "0" },
  { label: "引入默认抗生素(MIC)", value: "1" },
  { label: "引入默认抗生素(K-B)", value: "2" },
  { label: "引入默认抗生素(Etest)", value: "3" },
  { label: "引入默认抗生素(稀释法)", value: "4" },
  { label: "引入指定抗生素", value: "5" }
];

const astData = ref([]);

const dynamicPropMap = computed(() => {
  return {
    jd: new Set(idDynamicCols.value.map((c) => c.prop)),
    ast: new Set(astDynamicCols.value.map((c) => c.prop))
  };
});

const getHeaderClass = ({ column }, tableKey) => {
  if (dynamicPropMap.value?.[tableKey]?.has(column?.property)) return "tp-dynamic-header";
  if ((column?.property === "sensitivityId" && tableKey === "jd") || (column?.property === "microbeId" && tableKey === "jd")) return "tp-dynamic-header";
  if (tableKey === "ast") {
    if (column?.property === "reportValue" || column?.property === "sensitivityStatus" || column?.property === "alertLevel" || column?.property === "alertNote" || column?.property === "resultDescription" || column?.property === "isReported") {
      return "tp-dynamic-header";
    }
  }
  return "";
};

// 空值返回不间断空格（\u00A0）而不是空字符串，避免单元格塌陷导致行高不一致；
const formatCell = (val) => {
  if (Array.isArray(val)) {
    const joined = val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
    return joined || "\u00A0";
  }
  if (val === null || val === undefined || val === "") return "\u00A0";
  return val;
};

const getEditorType = (row, col) => {
  if (typeof col.editorType === "function") return col.editorType(row);
  return col.editorType || "input";
};

const getSelectMultiple = (row, col) => {
  if (typeof col.multiple === "function") return !!col.multiple(row);
  return !!col.multiple;
};

const splitCommaString = (val) => {
  if (val === null || val === undefined) return [];
  const s = String(val).trim();
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "");
};

const joinToCommaString = (val) => {
  if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
  return val ?? "";
};

// 多选下拉在 Element Plus 中 v-model 需要数组；后端存储/回传为逗号分隔字符串
// 所以进入编辑态时做 string -> array，保存时做 array -> string
const normalizeRowForEdit = (row) => {
  if (!row) return;
  (idDynamicCols.value || []).forEach((col) => {
    const isSelect = getEditorType(row, col) === "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;

    const prop = col.prop;
    const v = row[prop];
    if (Array.isArray(v)) return;
    row[prop] = splitCommaString(v);
  });
};

const ensureDynamicFields = (row, cols) => {
  cols.forEach((c) => {
    if (!(c.prop in row)) row[c.prop] = c.defaultValue ?? "";
  });
};

// 鉴定新增：往 idData 追加一个新行；动态列字段用 ensureDynamicFields 补齐默认值
const handleIdAdd = () => {
  const newRow = makeRow({ __editing: true, applyReportId: props.sampleData?.id ?? null, __microbeOptions: [] });
  ensureDynamicFields(newRow, idDynamicCols.value);
  normalizeRowForEdit(newRow);
  handleDynamicSelectChange(newRow);
  idData.value.push(newRow);
  selected.jd = newRow;
};

// 鉴定编辑：只切换当前鉴定表全部行的编辑态，当前行选择由数据加载流程维护。
const handleIdEdit = async () => {
  const rows = idData.value || [];
  if (!rows.length) return ElMessage.warning("暂无可编辑数据");
  try {
    await Promise.all(rows.map((row) => refreshMicrobeOptionsForRow(row)));
    rows.forEach((row) => {
      row.__editing = true;
      normalizeRowForEdit(row);
    });
  } catch (error) {
    console.error("刷新选项失败:", error);
    ElMessage.error("初始化编辑失败");
  }
};

// 鉴定保存
const handleIdSave = async () => {
  (idData.value || []).forEach((r) => (r.__editing = false));

  try {
    const payload = (idData.value || []).map((r) => {
      if (!r) return {};
      const { __editing, status, __microbeOptions, ...payload } = r;

      // 多选列：数组 -> 逗号字符串
      (idDynamicCols.value || []).forEach((col) => {
        if (!col?.prop) return;
        if (!col?.multiple) return;
        payload[col.prop] = joinToCommaString(payload[col.prop]);
      });

      // 确保 alertContent 字段被包含
      if (r.alertContent && Array.isArray(r.alertContent)) {
        payload.alertContent = r.alertContent;
      }

      return payload;
    });
    const res = await jd_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      refreshList();
    } else {
      ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存鉴定失败:", error);
    ElMessage.error("保存失败");
  }
};

// 鉴定删除
const handleIdDelete = async () => {
  const row = selected.jd;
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
      res = await jd_delete({ ids: [row.id] });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    } else {
      // 无ID的情况：直接从前端数据中移除选中的行
      const index = idData.value.findIndex((r) => r === row);
      if (index > -1) {
        idData.value.splice(index, 1);
        selected.jd = null;
      }
    }

    // 无论是否有ID，都显示成功提示
    ElMessage.success("删除成功");
    if (row.id) {
      refreshList();
    }
  } catch {
    // cancelled
  }
};

//操作处理
const handleIdOpCommand = (cmd) => {
  const row = selected.jd;
  if (!row?.id) return ElMessage.warning("请先选择一行已保存的数据");

  // 报阳/取消报阳处理函数
  const handlePositiveAction = async (isPositive) => {
    const action = isPositive ? "报阳" : "取消报阳";
    const api = isPositive ? jygc_positive : jygc_undoPositive;

    try {
      const res = await api({
        id: row.id,
        dateType: "JD"
      });

      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success(`${action}成功`);
        refreshList();
      }
    } catch (error) {
      console.error(`${action}失败:`, error);
      ElMessage.error(`${action}失败`);
    }
  };

  if (cmd === "warn") {
    // 警告与危急值：
    // - dateType: 固定传 YM（药敏）
    // - itemResultId: 传当前选中鉴定结果行 id
    dialogJgywjzRef.value?.open({ dateType: "JD", itemResultId: row.id });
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

// 药敏编辑：只切换当前药敏表全部行的编辑态，当前行选择由数据加载流程维护。
const handleAstEdit = () => {
  const rows = astData.value || [];
  if (!rows.length) return ElMessage.warning("暂无可编辑数据");
  rows.forEach((row) => {
    row.__editing = true;
    normalizeAstRowForEdit(row);
  });
};

// 报告值格式提示文案
const reportValueTip = "报告值请输入数字、分数或带><=比较符的数字/分数";

// 将数字或 a/b 格式分数转换为可识别的数值
const parseReportValue = (val) => {
  if (!val && val != 0) return null;
  const text = String(val).trim();
  if (!text) return null;
  const match = text.match(/^(>=|<=|>|<)?\s*(.+)$/);
  if (!match) return null;
  const content = match[2]?.trim();
  if (!content) return null;

  if (content.includes("/")) {
    const parts = content.split("/");
    if (parts.length != 2) return null;
    const numerator = Number(parts[0].trim());
    const denominator = Number(parts[1].trim());
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator == 0) {
      return null;
    }
    return numerator / denominator;
  }

  const num = Number(content);
  return Number.isFinite(num) ? num : null;
};

// 判断报告值是否为合法数字或 a/b 格式分数
const isValidReportValue = (val) => {
  if (!val && val != 0) return true;
  return parseReportValue(val) !== null;
};

// 报告值失焦后，查询接口回填“敏感状态”（S/I/R）
const handleReportValueBlur = async (row) => {
  // 只在开启“自动计算”时生效
  if (!astAutoCalc.value) return;

  if (!row) return;
  if (!isValidReportValue(row.reportValue)) {
    ElMessage.warning(reportValueTip);
    row.reportValue = "";
    return;
  }
  if (!row.reportValue || !row.antibioticId) return;
  if (!selected.jd || !selected.jd.microbeId) return;

  // 接口必传：experimentalType（1:MIC 2:k-B 3:Etest 4:稀释法），直接取行数据
  const experimentalType = row.experimentalType;
  if (!experimentalType) return;

  try {
    const res = await ym_antibiotic_status({
      microbeId: selected.jd.microbeId,
      antibioticId: row.antibioticId,
      result: row.reportValue,
      experimentalType
    });

    const ok = res?.code == 0 || res?.code == 200;
    if (!ok) return;

    if (res?.data?.sensitivityStatus) row.sensitivityStatus = res.data.sensitivityStatus;
    if (res?.data?.alertLevel) row.alertLevel = res.data.alertLevel;
    if (res?.data?.alertLevelName) row.alertLevelName = res.data.alertLevelName;
    if (res?.data?.alertNote) row.alertNote = res.data.alertNote;
  } catch (error) {
    console.error("查询药敏状态失败:", error);
  }
};

// 药敏编辑态标准化
const normalizeAstRowForEdit = (row) => {
  if (!row) return;
  (astDynamicCols.value || []).forEach((col) => {
    const isSelect = getEditorType(row, col) === "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;

    const prop = col.prop;
    const v = row[prop];
    if (Array.isArray(v)) return;
    row[prop] = splitCommaString(v);
  });
};

// ym_save 保存：按"表格当前行对象"的字段结构提交，同时剔除前端临时字段
const buildAstRowPayload = (r) => {
  if (!r) return {};
  const { __editing, status, ...payload } = r;

  // 多选列：数组 -> 逗号字符串
  (astDynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });

  // 确保 alertContent 字段被包含
  if (r.alertContent && Array.isArray(r.alertContent)) {
    payload.alertContent = r.alertContent;
  }

  return payload;
};

// 药敏保存
const handleAstSave = async () => {
  if (!selected.jd) return ElMessage.warning("请先选择鉴定行");
  const invalidRow = (astData.value || []).find((row) => !isValidReportValue(row.reportValue));
  if (invalidRow) {
    ElMessage.warning(reportValueTip);
    return;
  }

  // 保存前清除所有编辑状态
  (astData.value || []).forEach((r) => (r.__editing = false));

  try {
    const payload = (astData.value || []).map((r) => ({
      ...buildAstRowPayload(r),
      microbeItemId: selected.jd.id
    }));
    const res = await ym_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      // 保存后刷新列表，确保编辑状态消失
      await refreshAstList();
    } else {
      ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存药敏失败:", error);
    ElMessage.error("保存失败");
  }
};

// 药敏删除
const handleAstDelete = async () => {
  const row = selected.ast;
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
      res = await ym_delete({ ids: [row.id] });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    } else {
      // 无ID的情况：直接从前端数据中移除选中的行
      const index = astData.value.findIndex((r) => r === row);
      if (index > -1) {
        astData.value.splice(index, 1);
        selected.ast = null;
      }
    }

    // 无论是否有ID，都显示成功提示
    ElMessage.success("删除成功");
    if (row.id) {
      refreshAstList();
    }
  } catch {
    // cancelled
  }
};

// 打开抗生素选择对话框
const openKssDialog = () => {
  if (!selected.jd) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }
  if (!selected.jd.microbeId) {
    ElMessage.warning("请先在鉴定行中选择微生物后再添加抗生素");
    return;
  }
  kssDialogRef.value?.open(selected.jd.id);
};

// 打开抗生素选择对话框确认事件
const handleKssConfirm = (rows) => {
  const list = Array.isArray(rows) ? rows : [];
  const existing = new Set(astData.value.map((r) => r.antibioticId));
  const toAdd = list
    .filter((r) => !existing.has(r.antibioticId))
    .map((r) => {
      const row = makeRow({
        __editing: true,
        ...r, // 直接使用接口返回的所有字段
        microbeItemId: selected.jd.id // 添加鉴定行ID
      });
      return row;
    });
  if (toAdd.length) {
    astData.value.push(...toAdd);
    selected.ast = toAdd[toAdd.length - 1];
    ElMessage.success(`成功添加 ${toAdd.length} 个抗生素`);
  } else {
    ElMessage.info("所选抗生素已存在");
  }
};

const handleDialogSave = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  refreshList();
};

const handleDialogSend = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  refreshList();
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
          return { label: String(v), value: String(v), warnLevel: o?.warnLevel, positiveType: o?.positiveType };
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

// 将值转换为数字，如果不是有效数字则返回 0
const toNumberOrZero = (val) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

// 根据表格行的数据和列配置，获取该行在该列中已选中的选项对象列表
const getSelectedOptionsForCol = (row, col) => {
  const v = row?.[col?.prop];
  if (v === null || v === undefined || v === "") return [];

  const values = Array.isArray(v) ? v : [v];
  const opts = Array.isArray(col?.options) ? col.options : [];

  return values
    .map((x) => {
      const key = String(x);
      return opts.find((o) => String(o?.label) === key || String(o?.value) === key) || null;
    })
    .filter(Boolean);
};

// 鉴定表动态列下拉框改变事件
const handleDynamicSelectChange = (row) => {
  if (!row) return;

  let maxWarnLevel = 0;
  let alertContent = []; // 收集 warnLevel 为 3 的数据

  (idDynamicCols.value || []).forEach((col) => {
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

//查询  动态列属性
const refreshDynamicCols = async () => {
  try {
    // 动态列来源：tab_column_property({ tableType: 'JD' })
    // 返回字段与页面映射：
    // - columnName -> col.label
    // - property -> col.prop（也是表格行字段名）
    // - type/commonList/multipliedResultFlag -> 决定输入框/下拉、多选/单选、下拉选项
    const res = await tab_column_property({ tableType: "JD", sampleId: props.sampleData?.id });
    const ok = res?.code === 0 || res?.code === 200;
    const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : [];
    idDynamicCols.value = mapApiColsToUiCols(list);
    idData.value.forEach((r) => ensureDynamicFields(r, idDynamicCols.value));
  } catch (error) {
    console.error("获取鉴定动态列失败:", error);
    idDynamicCols.value = mapApiColsToUiCols([]);
    idData.value.forEach((r) => ensureDynamicFields(r, idDynamicCols.value));
  }
};

//处理查出的列表数据
const mapApiRowToUiRow = (r) => {
  const row = makeRow({ ...(r || {}), __editing: false });
  ensureDynamicFields(row, idDynamicCols.value);
  return row;
};

//处理查出的药敏列表数据
const mapApiAstRowToUiRow = (r) => {
  const row = makeRow({ ...(r || {}), __editing: false });
  ensureDynamicFields(row, astDynamicCols.value);
  return row;
};

//刷新药敏列表
const refreshAstList = async () => {
  if (!selected.jd) {
    await clearAstTable();
    return;
  }

  try {
    const res = await ym_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null,
      microbeItemId: selected.jd.id
    });
    const list = res.data?.length ? res.data : [];
    astData.value = list.map(mapApiAstRowToUiRow);
    await selectFirstAstRow();
  } catch (error) {
    console.error("获取药敏列表失败:", error);
    astData.value = [].map(mapApiAstRowToUiRow);
    await selectFirstAstRow();
  }
};

//刷新鉴定列表
const refreshList = async () => {
  try {
    const res = await jd_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const list = res.data.length ? res.data : [];
    idData.value = list.map((r) => {
      const row = mapApiRowToUiRow(r);
      if (row && row.__microbeOptions === undefined) row.__microbeOptions = [];
      return row;
    });
    const firstRow = await selectFirstIdRow();
    if (!firstRow) await clearAstTable();
  } catch (error) {
    console.error("获取鉴定列表失败:", error);
    idData.value = [].map(mapApiRowToUiRow);
    await selectFirstIdRow();
    await clearAstTable();
  }
};

// jd_save 保存：按"表格当前行对象"的字段结构提交，同时剔除前端临时字段
const buildRowPayload = (r) => {
  if (!r) return {};
  const { __editing, status, ...payload } = r;

  // 多选列：数组 -> 逗号字符串
  (idDynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });
  return payload;
};

// 获取药敏组下拉选项
const refreshDrugSensitiveOptions = async () => {
  try {
    const res = await jd_drugSensitive_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const ok = res?.code === 0 || res?.code === 200;
    drugSensitiveOptions.value = ok && Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error("获取药敏组下拉失败:", error);
    drugSensitiveOptions.value = [];
  }
};

// 获取微生物下拉选项
const refreshMicrobeOptionsForRow = async (row) => {
  const sensitivityId = row?.sensitivityId;
  try {
    const payload = sensitivityId ? { sensitivityId } : {};
    const res = await jd_microListt(payload);
    const ok = res?.code === 0 || res?.code === 200;
    row.__microbeOptions = ok && Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error("获取微生物下拉失败:", error);
    row.__microbeOptions = [];
  }
};

// 微生物下拉框事件
const handleMicrobeDropdownOpen = async (row) => {
  if (!row) return;
  if (!Array.isArray(row.__microbeOptions) || row.__microbeOptions.length === 0) {
    await refreshMicrobeOptionsForRow(row);
    return;
  }
  const listSensitivityIds = new Set((row.__microbeOptions || []).map((x) => x?.sensitivityId).filter((x) => x !== null && x !== undefined));
  if (row?.sensitivityId && listSensitivityIds.size > 0 && !listSensitivityIds.has(row.sensitivityId)) {
    await refreshMicrobeOptionsForRow(row);
  }
};

//鉴定表药敏组下拉框改变事件
const handleDrugSensitiveChange = async (sensitivityId, row) => {
  // 更换药敏组后清空默认抗生素选择
  defaultAstType.value = "";
  const opt = (drugSensitiveOptions.value || []).find((x) => String(x?.sensitivityId) === String(sensitivityId));
  row.sensitivityId = sensitivityId || null;
  row.drugSensitivityGroup = opt?.drugSensitivityGroup ?? row.drugSensitivityGroup ?? "";

  row.microbeId = null;
  row.microbeCode = "";
  row.microbeName = "";
  row.gramStain = "";

  await refreshMicrobeOptionsForRow(row);
};

//鉴定表微生物下拉框改变事件
const handleMicrobeChange = (microbeId, row) => {
  const opt = (row.__microbeOptions || []).find((x) => String(x?.microbeId) === String(microbeId));
  row.microbeId = microbeId || null;
  row.microbeCode = opt?.microbeCode ?? "";
  row.microbeName = opt?.microbeName ?? "";
  row.gramStain = opt?.gramStain ?? row.gramStain ?? "";

  if (!microbeId) {
    row.sensitivityId = null;
    row.drugSensitivityGroup = "";
    return;
  }

  if (opt?.sensitivityId === null || opt?.sensitivityId === undefined || String(opt?.sensitivityId) === "") {
    row.sensitivityId = null;
    row.drugSensitivityGroup = "";
    return;
  }

  row.sensitivityId = opt.sensitivityId;
  row.drugSensitivityGroup = opt?.drugSensitivityGroup ?? row.drugSensitivityGroup ?? "";
};

// 处理默认抗生素类型选择变化
const handleDefaultAstTypeChange = async (value) => {
  // 清空默认抗生素时直接返回，不提示
  if (!value) return;
  if (!selected.jd) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }

  try {
    const res = await ym_defaultAntibiotic_list({
      sensitivityId: selected.jd.sensitivityId,
      microbeItemId: selected.jd.id,
      experimentalType: value
    });

    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("获取默认抗生素成功");
      const preData = _.cloneDeep((astData.value || []).filter((r) => !r.id));
      await refreshAstList();
      // 合并未保存的数据
      astData.value = astData.value.concat(preData);
    } else {
      ElMessage.error(res?.message || "获取默认抗生素失败");
    }
  } catch (error) {
    console.error("获取默认抗生素失败:", error);
  }
};

watch(
  () => selected.jd,
  async (newVal) => {
    if (newVal) {
      await refreshAstList();
    } else {
      await clearAstTable();
    }
  }
);
//禁用操作处理的条件
const isDeleteDisabled = computed(() => {
  return props.wjzclBeforeConfirm !== "1" && props.sampleData?.status !== 1;
});

// 默认抗生素下拉禁用条件：非可编辑态或未选中鉴定行
const isDefaultAstDisabled = computed(() => {
  return props.sampleData?.status !== 1 || !selected.jd || !selected.jd.sensitivityId;
});

onMounted(async () => {
  try {
    await refreshDrugSensitiveOptions();
    await refreshDynamicCols();
    await refreshList();
  } catch (error) {
    console.error("Failed to load dynamic columns:", error);
  }
});

watch(
  () => [props.groupId, props.sampleData?.id],
  async () => {
    await refreshDrugSensitiveOptions();
    await refreshDynamicCols();
    await refreshList();
  }
);

// 暴露方法（供 WebSocket 使用）
defineExpose({
  refreshList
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

:deep(.ast-import-select .el-select__wrapper) {
  background-color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  box-shadow: none;
}

:deep(.ast-import-select .el-select__placeholder) {
  color: var(--el-color-white);
  font-size: 14px;
}

:deep(.ast-import-select .el-select__selected-item) {
  color: var(--el-color-white);
  font-size: 14px;
}

:deep(.ast-import-select .el-select__caret) {
  color: var(--el-color-white);
}

:deep(.ast-import-select.is-disabled .el-select__wrapper) {
  opacity: 0.7;
}

:deep(.ast-import-popper .el-select-dropdown__item.selected) {
  background-color: var(--el-color-primary);
  color: var(--el-color-white);
  font-size: 14px;
}

:deep(.ast-import-popper .el-select-dropdown__item.selected:hover) {
  background-color: var(--el-color-primary);
  color: var(--el-color-white);
}
:deep(.el-button + .el-button) {
  margin-left: 0px;
}
</style>
