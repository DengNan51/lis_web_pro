<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-auto pr-1 space-y-3">
          <!-- 涂片（进入页面即展示） -->
          <div class="section flex-1 flex flex-col">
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
              </div>
            </div>

            <el-table ref="smearTableRef" class="flex-1" :data="smearData" border height="260" highlight-current-row @current-change="(row) => (selected.smear = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'smear')" show-overflow-tooltip>
              <el-table-column label="状态" width="120" align="center">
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
        </div>
      </div>
      <!-- 弹框：警告与危急值 -->
      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
    </div>
  </div>
</template>

<script setup>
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
import DialogJgywjz from "../Tab_tp_jz_py/components/dialog_jgywjz.vue";
import {
  tab_column_property, // 查询 table 下的列表的列属性
  tp_list, // 列表
  tp_delete, // 删除
  tp_save, // 保存、
  jygc_positive, //检验过程报阳
  jygc_undoPositive //检验过程取消报阳
} from "@/api/server/ybjy/ybjy_right_wsw.js";

// 本页面数据结构约定：
// - 表格每一行 row 的字段结构尽量与 tp_list 返回保持一致（例如 stainingProcess/examiner/examineTime 等）
// - 动态列字段名来自 tab_column_property 返回的 property（在页面中对应 col.prop）
// - 动态列编辑时直接绑定 row[col.prop]，因此保存时可直接按行对象结构提交
// - __editing/status 属于前端临时字段：仅用于控制 UI 状态，保存时会剔除
const props = defineProps({
  sampleData: { type: Object, default: null },
  showGraphInfo: {
    type: Boolean,
    default: false
  },
  wjzclBeforeConfirm: {
    type: [String, Number],
    default: ""
  } //危急值处理在检验确认前还是审核前 0检验确认前 1审核前
});

const smearTableRef = ref();
const dialogJgywjzRef = ref();

const selected = reactive({
  smear: null
});

// 表格行数据
const makeRow = (base = {}) => {
  return {
    // 前端编辑态标记：仅用于控制输入框/下拉是否可编辑，不参与保存
    __editing: !!base.__editing,
    status: base.status || "warn",
    ...base
  };
};

const smearDynamicCols = ref([]);

// 表格数据
const smearData = ref([]);

// 动态列属性映射
const dynamicPropMap = computed(() => {
  return {
    smear: new Set(smearDynamicCols.value.map((c) => c.prop))
  };
});

// 获取表头类名
const getHeaderClass = ({ column }, tableKey) => {
  if (dynamicPropMap.value?.[tableKey]?.has(column?.property)) return "tp-dynamic-header";
  return "";
};

// 格式化单元格
// 空值返回不间断空格（\u00A0）而不是空字符串，避免单元格塌陷导致行高不一致；
const formatCell = (val) => {
  if (Array.isArray(val)) {
    const joined = val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
    return joined || "\u00A0";
  }
  if (val === null || val === undefined || val === "") return "\u00A0";
  return val;
};

// 获取编辑类型
const getEditorType = (row, col) => {
  if (typeof col.editorType === "function") return col.editorType(row);
  return col.editorType || "input";
};

// 是否多选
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
const normalizeRowForEdit = (row) => {
  if (!row) return;
  (smearDynamicCols.value || []).forEach((col) => {
    const isSelect = getEditorType(row, col) === "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;

    const prop = col.prop;
    const v = row[prop];
    if (Array.isArray(v)) return;
    row[prop] = splitCommaString(v).map((item) => normalizeSelectValueForCol(item, col));
  });
};

// 动态列默认值：保证新增行/旧数据在渲染时每个动态字段都存在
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
  return values
    .map((x) => findOptionBySelectValue(x, col))
    .filter(Boolean);
};

const handleDynamicSelectChange = (row) => {
  if (!row) return;

  let maxWarnLevel = 0;
  let alertContent = []; // 收集 warnLevel 为 3 的数据

  (smearDynamicCols.value || []).forEach((col) => {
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
          return { label: String(v), value: String(v), warnLevel: o.warnLevel, positiveType: o.positiveType };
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

// 处理查出的列表数据
const mapApiRowToUiRow = (r) => {
  const row = makeRow({
    ...(r || {}),
    __editing: false,
    applyId: (r?.applyId || props.sampleData?.id) ?? 2 // 确保applyId字段存在，使用括号明确优先级
  });
  ensureDynamicFields(row, smearDynamicCols.value);
  return row;
};

  // 查询动态列属性
  const refreshDynamicCols = async () => {
    try {
      // 动态列来源：tab_column_property({ tableType: 'TP' })
      // 返回字段与页面映射：
      // - columnName -> col.label
      // - property -> col.prop（也是表格行字段名）
      // - type/commonList/multipliedResultFlag -> 决定输入框/下拉、多选/单选、下拉选项
      const res = await tab_column_property({ tableType: "TP", sampleId: props.sampleData?.id });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : [];
      smearDynamicCols.value = mapApiColsToUiCols(list);
      smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    } catch (error) {
      console.error("获取涂片动态列失败:", error);
      smearDynamicCols.value = mapApiColsToUiCols([]);
      smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    }
  };

// 刷新列表
const refreshList = async () => {
  try {
    const res = await tp_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const list = res.data.length ? res.data : [];
    smearData.value = list.map(mapApiRowToUiRow);
  } catch (error) {
    console.error("获取涂片列表失败:", error);
    smearData.value = [].map(mapApiRowToUiRow);
  }
};

//点击新增，往 smearData 追加一个新行；动态列字段用 ensureDynamicFields 补齐默认值
const handleAdd = () => {
  const newRow = makeRow({ __editing: true, stainingProcess: "涂片", applyId: props.sampleData?.id ?? 2 });
  ensureDynamicFields(newRow, smearDynamicCols.value);
  normalizeRowForEdit(newRow);
  handleDynamicSelectChange(newRow);
  smearData.value.push(newRow);
  selected.smear = newRow;
};

// 选中行激活编辑状态
const handleEdit = () => {
  const row = selected.smear;
  if (!row) return ElMessage.warning("请先选择一行");
  row.__editing = true;
  normalizeRowForEdit(row);
};

// tp_save 保存：按“表格当前行对象”的字段结构提交，同时剔除前端临时字段
const buildRowPayload = (r) => {
  if (!r) return {};
  const { __editing, status, stainingProcess, ...payload } = r;

  // 多选列：数组 -> 逗号字符串
  (smearDynamicCols.value || []).forEach((col) => {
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

// 保存
const handleSave = async () => {
  (smearData.value || []).forEach((r) => (r.__editing = false));

  try {
    const payload = (smearData.value || []).map(buildRowPayload);
    const res = await tp_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      refreshList();
    } else {
      ElMessage.error(res?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存涂片失败:", error);
    ElMessage.error("保存失败");
  }
};

//删除
const handleDelete = async () => {
  const row = selected.smear;
  if (!row) return ElMessage.warning("请先选择一行");

  try {
    await ElMessageBox.confirm("确定删除该行吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    if (row.id) {
      // 有ID的情况：调用后端接口删除
      const res = await tp_delete({ ids: [row.id] });
      if (res.code == 0 || res.code == 200) {
        refreshList();
      } else {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    } else {
      // 无ID的情况：直接从前端数据中移除选中的行
      const index = smearData.value.findIndex((r) => r === row);
      if (index > -1) {
        smearData.value.splice(index, 1);
        selected.smear = null;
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

const handleOpCommand = (tableKey, cmd) => {
  const row = selected.smear;
  if (!row?.id) return ElMessage.warning("请先选择一行已保存的数据");

  // 报阳/取消报阳处理函数
  const handlePositiveAction = async (isPositive) => {
    const action = isPositive ? "报阳" : "取消报阳";
    const api = isPositive ? jygc_positive : jygc_undoPositive;

    try {
      const res = await api({
        id: row.id,
        dateType: "TP"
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
    // - dateType: 固定传 TP（涂片）
    // - itemResultId: 传当前选中涂片结果行 id
    dialogJgywjzRef.value?.open({ dateType: "TP", itemResultId: row.id });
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

// 弹框保存/发送成功后的回调（弹框内已完成接口调用，这里用于页面联动）
const handleDialogSave = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  refreshList();
};

const handleDialogSend = (payload) => {
  // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
  refreshList();
};

// groupId / sampleId 变化时刷新涂片列表
watch(
  () => [props.groupId, props.sampleData?.id],
  () => {
    refreshDynamicCols();
    refreshList();
  }
);
//禁用操作处理的条件
const isDeleteDisabled = computed(() => {
  return props.wjzclBeforeConfirm !== "1" && props.sampleData?.status !== 1;
});
onMounted(async () => {
  await refreshDynamicCols();
  refreshList();
});
</script>

<style scoped lang="scss">
:deep(.tp-dynamic-header .cell) {
  color: #0b5cff;
}

:deep(.tp-tabs .el-tabs__nav-wrap::after) {
  height: 1px;
}
</style>
