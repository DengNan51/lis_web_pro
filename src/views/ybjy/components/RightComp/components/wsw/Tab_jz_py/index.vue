<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-hidden pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
            <!-- 涂片（进入页面即展示） -->
            <div class="section flex-1 flex flex-col overflow-hidden">
              <div class="flex items-center justify-between mb-2">
                <div class="text-base font-semibold">涂片结果查看</div>
              </div>

              <el-table class="flex-1" :data="smearData" border height="220" highlight-current-row show-overflow-tooltip>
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
                <el-table-column prop="stainingProcess" label="染色过程" min-width="110" />

                <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                  <template #default="{ row }">
                    <span>{{ formatCell(row[col.prop]) }}</span>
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
                      <span>{{ row.mediumName || "-" }}</span>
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

              <el-table class="wsw-detail-table flex-1" :data="cultureData" border height="220" highlight-current-row @current-change="(row) => (selected.culture = row)" :header-cell-class-name="(p) => getHeaderClass(p, 'culture')">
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
import DialogJgywjz from "../Tab_tp_jz_py/components/dialog_jgywjz.vue";
import {
  tab_column_property, //查询 table 下的列表的列属性
  tp_list, //涂片列表
  jz_list, //接种列表
  jz_delete, //接种删除
  jz_save, //接种保存
  jz_autoAddList, //接种-自动新增接种
  pygc_list, //培养观察列表
  pygc_delete, //培养观察删除
  pygc_save, //培养观察保存
  jz_pubCulture_list, //接种-查询培养基下拉列表
  jygc_positive, //检验过程报阳
  jygc_undoPositive //检验过程取消报阳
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

// 弹框：警告与危急值（三个表共用）
const dialogJgywjzRef = ref(null);
const inoculationTableRef = ref(null);

// 选中行
const selected = reactive({
  smear: null,
  inoculation: null,
  culture: null
});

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
//三个表的表格数据
// 涂片表格数据
const smearData = ref([]);
// 接种表格数据
const inoculationData = ref([]);
// 培养观察表格数据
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

// 格式化单元格内容（空值显示 "-"，与接种表培养基列占位一致，避免行高塌陷）
const formatCell = (val) => {
  if (Array.isArray(val)) {
    const text = val.filter((v) => v != null && v !== "").join(",");
    return text || "-";
  }
  if (val == null || val === "") return "-";
  return val;
};

// 数组转为逗号字符串
const joinToCommaString = (val) => {
  if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
  return val ?? "";
};

// 逗号分隔字符串 -> 数组
const splitCommaString = (val) => {
  if (val === null || val === undefined) return [];
  if (Array.isArray(val)) return val;
  const s = String(val).trim();
  if (!s) return [];
  return s
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x !== "");
};

// 多选下拉在 Element Plus 中 v-model 需要数组；后端存储/回传为逗号分隔字符串
// 所以进入编辑态时做 string -> array，保存时做 array -> string
const normalizeRowForEdit = (row, cols) => {
  if (!row) return;
  (cols || []).forEach((col) => {
    const isSelect = getEditorType(row, col) === "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;

    const prop = col?.prop;
    if (!prop) return;
    const v = row[prop];
    if (Array.isArray(v)) return;
    row[prop] = splitCommaString(v);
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
  if (key === "smear") return { data: smearData, cols: smearDynamicCols, selectedKey: "smear" };
  if (key === "inoculation") return { data: inoculationData, cols: inoculationDynamicCols, selectedKey: "inoculation" };
  return { data: cultureData, cols: cultureDynamicCols, selectedKey: "culture" };
};

// 确保动态字段存在
const ensureDynamicFields = (row, cols, useDefaultValue = true) => {
  cols.forEach((c) => {
    const prop = c?.prop;
    if (!prop) return;

    if (row[prop] !== undefined) return;
    if (!useDefaultValue) {
      row[prop] = c?.multiple ? [] : "";
      return;
    }
    row[prop] = c?.defaultValue ?? "";
  });
};

// 新增/编辑/保存/删除（通用逻辑：三张表复用）
const handleAdd = (tableKey) => {
  const s = getTableState(tableKey);
  const newRow = makeRow({ __editing: true, applyId: props.sampleData?.id ?? null });

  // 接种新增：不需要接口默认值，新增空白行即可
  if (tableKey === "inoculation") ensureDynamicFields(newRow, s.cols.value, false);
  else ensureDynamicFields(newRow, s.cols.value);

  if (tableKey === "inoculation" || tableKey === "culture") normalizeRowForEdit(newRow, s.cols.value);
  // 如果是培养观察表格，需要填充选中接种行的ID
  if (tableKey === "culture") {
    if (!selected.inoculation.id) {
      ElMessage.warning("请先选择已保存的接种行");
      return;
    }
    newRow.inoculationId = selected.inoculation.id;
  }
  s.data.value.push(newRow);
  selected[s.selectedKey] = newRow;
  handleDynamicSelectChange(newRow);
};

const handleEdit = (tableKey) => {
  const s = getTableState(tableKey);
  const rows = s.data.value || [];
  if (!rows.length) return ElMessage.warning("暂无可编辑数据");

  // 编辑按钮按当前表格维度生效，方便批量调整接种/培养观察结果。
  rows.forEach((row) => {
    row.__editing = true;
    if (tableKey === "inoculation" || tableKey === "culture") normalizeRowForEdit(row, s.cols.value);
  });

  selected[s.selectedKey] = rows[0] || null;
};

// 保存(共用)
const handleSave = async (tableKey) => {
  const s = getTableState(tableKey);
  const row = selected[s.selectedKey];
  if (!row) return ElMessage.warning("请先选择一行");

  // ==================== 接种（JZ）：jz_save 保存（逻辑参照 Tab_tp） ====================
  if (tableKey === "inoculation") {
    (inoculationData.value || []).forEach((r) => (r.__editing = false));
    try {
      const buildRowPayload = (r) => {
        if (!r) return {};
        const { __editing, status, ...payload } = r;

        // 多选列：数组 -> 逗号字符串
        (inoculationDynamicCols.value || []).forEach((col) => {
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

      const payload = (inoculationData.value || []).map(buildRowPayload);
      const res = await jz_save(payload);
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("保存成功");
        await refreshInoculationList();
      } else {
        ElMessage.error(res?.message || "保存失败");
      }
    } catch (error) {
      console.error("保存接种失败:", error);
      ElMessage.error("保存失败");
    }
    return;
  }

  if (tableKey === "culture") {
    try {
      const buildRowPayload = (r) => {
        if (!r) return {};
        const { __editing, status, ...payload } = r;

        // 多选列：数组 -> 逗号字符串
        (cultureDynamicCols.value || []).forEach((col) => {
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

      const payload = (cultureData.value || []).map(buildRowPayload);
      const res = await pygc_save(payload);
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("保存成功");
        await refreshCultureList(selected.inoculation);
      } else {
        ElMessage.error(res?.message || "保存失败");
      }
    } catch (error) {
      console.error("保存培养观察失败:", error);
      ElMessage.error("保存失败");
    }
    return;
  }

  row.__editing = false;
  ElMessage.success("保存成功(示例)");
};

// 删除(共用)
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
      if (tableKey === "inoculation") {
        res = await jz_delete({ ids: [row.id] });
      } else if (tableKey === "culture") {
        res = await pygc_delete({ ids: [row.id] });
      }

      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) {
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

    // 无论是否有ID，都执行前端删除和后续处理
    ElMessage.success("删除成功");

    // 如果删除的是接种行，需要清空培养观察数据
    if (tableKey === "inoculation") {
      cultureData.value = [];
      selected.culture = null;
    }

    // 有ID的情况下需要刷新列表
    if (row.id) {
      if (tableKey === "inoculation") {
        await refreshInoculationList();
      } else if (tableKey === "culture") {
        await refreshCultureList(selected.inoculation);
      }
    }
  } catch {
    // cancelled
  }
};

// 操作处理（警告与危急值打开弹框；报阳/取消报阳当前先示例提示）
const handleOpCommand = (tableKey, cmd) => {
  const s = getTableState(tableKey);
  const row = selected[s.selectedKey];
  if (!row?.id) return ElMessage.warning("请先选择一行已保存的数据");

  // 获取数据类型映射
  const dateTypeMap = {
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
    const dateType = tableKey === "smear" ? "TP" : tableKey === "inoculation" ? "JZ" : "PYGC";
    dialogJgywjzRef.value?.open({ dateType, itemResultId: row.id });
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

// 自动新增接种
const handleAutoAddInoculation = async () => {
  const getRowIdKey = (row) => (row?.id === null || row?.id === undefined || row?.id === "" ? "" : String(row.id));
  const beforeIds = new Set((inoculationData.value || []).map(getRowIdKey).filter(Boolean));
  const beforeLength = inoculationData.value.length;
  try {
    const res = await jz_autoAddList({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) {
      ElMessage.error(res?.message || "自动新增接种失败");
      return;
    }

    await refreshInoculationList();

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

    const currentRow = addedRows[0] || null;
    selected.inoculation = currentRow;
    await nextTick();
    inoculationTableRef.value?.setCurrentRow(currentRow);
    if (currentRow) refreshCultureList(currentRow);
    else {
      cultureData.value = [];
      selected.culture = null;
    }

    ElMessage.success("自动新增接种成功");
  } catch (error) {
    console.error("自动新增接种失败:", error);
    ElMessage.error("自动新增接种失败");
  }
};

// 联动：点击接种表行 -> 刷新培养观察表数据
const handleInoculationCurrentChange = (row) => {
  selected.inoculation = row;
  if (!row) {
    cultureData.value = [];
    selected.culture = null;
    return;
  }
  refreshCultureList(row);
};

// 处理涂片的动态字段默认值(共用)
const ensureSmearDynamicFields = (row, cols) => {
  cols.forEach((c) => {
    if (!(c.prop in row)) row[c.prop] = c.defaultValue ?? "";
  });
};

// 处理接口返回的列属性(共用)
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
      console.log(options, "options");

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

const toNumberOrZero = (val) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
};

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

const handleDynamicSelectChange = (row, colsRef) => {
  if (!row) return;

  let maxWarnLevel = 0;
  let alertContent = []; // 收集 warnLevel 为 3 的数据

  const cols = colsRef || [];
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
  console.log(row.alertLevel, "alertLevel");
};

// 获取涂片的列属性
const refreshSmearDynamicCols = async () => {
  try {
    const res = await tab_column_property({ tableType: "TP", sampleId: props.sampleData?.id  });
    const ok = res?.code === 0 || res?.code === 200;
    const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : [];
    smearDynamicCols.value = mapApiColsToUiCols(list);
    smearData.value.forEach((r) => ensureSmearDynamicFields(r, smearDynamicCols.value));
  } catch (error) {
    console.error("获取涂片动态列失败:", error);
    smearDynamicCols.value = mapApiColsToUiCols([]);
    smearData.value.forEach((r) => ensureSmearDynamicFields(r, smearDynamicCols.value));
  }
};

//处理涂片列表数据
const mapApiRowToUiRow = (r) => {
  const row = makeRow({ ...(r || {}), __editing: false });
  ensureSmearDynamicFields(row, smearDynamicCols.value);
  return row;
};

// 查询涂片列表
const refreshSmearList = async () => {
  try {
    const res = await tp_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null
    });
    const ok = res?.code === 0 || res?.code === 200;
    const apiList = ok && Array.isArray(res?.data) ? res.data : [];
    const list = apiList.length ? apiList : [];
    smearData.value = list.map(mapApiRowToUiRow);
  } catch (error) {
    console.error("获取涂片列表失败:", error);
    smearData.value = [].map(mapApiRowToUiRow);
  }
};

// 查询接种列属性
const refreshInoculationDynamicCols = async () => {
  try {
    const res = await tab_column_property({ tableType: "JZ", sampleId: props.sampleData?.id });
    const ok = res?.code === 0 || res?.code === 200;
    const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : [];
    inoculationDynamicCols.value = mapApiColsToUiCols(list);
    inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
  } catch (error) {
    console.error("获取接种动态列失败:", error);
    inoculationDynamicCols.value = mapApiColsToUiCols([]);
    inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
  }
};

// 接种（JZ）数据处理
const mapApiInoculationRowToUiRow = (r) => {
  const row = makeRow({ ...(r || {}), __editing: false });

  ensureDynamicFields(row, inoculationDynamicCols.value);
  return row;
};

// 查询接种列表
const refreshInoculationList = async () => {
  try {
    const res = await jz_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null,
      drugSensitiveGroupId: ""
    });
    const ok = res?.code === 0 || res?.code === 200;
    const apiList = ok && Array.isArray(res?.data) ? res.data : [];
    const list = apiList.length ? apiList : [];
    inoculationData.value = list.map(mapApiInoculationRowToUiRow);
  } catch (error) {
    console.error("获取接种列表失败:", error);
    inoculationData.value = [].map(mapApiInoculationRowToUiRow);
  }
};

// 查询培养观察表格列属性
const refreshCultureDynamicCols = async () => {
  try {
    const res = await tab_column_property({ tableType: "PY", sampleId: props.sampleData?.id });
    const ok = res?.code === 0 || res?.code === 200;
    const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : [];
    cultureDynamicCols.value = mapApiColsToUiCols(list);
    cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
  } catch (error) {
    console.error("获取培养观察动态列失败:", error);
    cultureDynamicCols.value = mapApiColsToUiCols([]);
    cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
  }
};

// 培养观察列表处理
const mapApiCultureRowToUiRow = (r) => {
  const row = makeRow({ ...(r || {}), __editing: false });
  ensureDynamicFields(row, cultureDynamicCols.value);
  return row;
};
// 查询培养观察列表
const refreshCultureList = async (inoculationRow) => {
  const inoculationId = inoculationRow?.id;
  if (!inoculationId) {
    cultureData.value = [];
    selected.culture = null;
    return;
  }

  try {
    const res = await pygc_list({
      groupId: props.groupId ?? null,
      sampleId: props.sampleData?.id ?? null,
      drugSensitiveGroupId: "",
      inoculationId: inoculationId
    });
    const ok = res?.code === 0 || res?.code === 200;
    const apiList = ok && Array.isArray(res?.data) ? res.data : [];
    const list = apiList.length ? apiList : [];
    const filtered = (list || []).filter((x) => String(x?.inoculationId) === String(inoculationId));

    cultureData.value = filtered.map(mapApiCultureRowToUiRow);
    selected.culture = cultureData.value[0] || null;
  } catch (error) {
    console.error("获取培养观察列表失败:", error);
    const list = [];
    const filtered = (list || []).filter((x) => String(x?.inoculationId) === String(inoculationId));

    cultureData.value = filtered.map(mapApiCultureRowToUiRow);
    selected.culture = cultureData.value[0] || null;
  }
};

//警告与危急值保存后刷新(两个表共用)
const handleDialogSave = (payload) => {
  const dateType = payload?.dateType;
  if (dateType === "TP") return refreshSmearList();
  if (dateType === "JZ") return refreshInoculationList();
  if (dateType === "PYGC") return refreshCultureList(selected.inoculation);
};

//警告与危急值发送后刷新(两个表共用)
const handleDialogSend = (payload) => {
  const dateType = payload?.dateType;
  if (dateType === "TP") return refreshSmearList();
  if (dateType === "JZ") return refreshInoculationList();
  if (dateType === "PYGC") return refreshCultureList(selected.inoculation);
};

watch(
  () => [props.groupId, props.sampleData?.id],
  () => {
    getPyjList();
    refreshSmearDynamicCols();
    refreshSmearList();
    refreshInoculationDynamicCols();
    refreshInoculationList();
    refreshCultureDynamicCols();
    if (selected.inoculation) refreshCultureList(selected.inoculation);
  }
);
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
//禁用操作处理的条件
const isDeleteDisabled = computed(() => {
  return props.wjzclBeforeConfirm !== "1" && props.sampleData?.status !== 1;
});
onMounted(async () => {
  getPyjList();
  await refreshSmearDynamicCols();
  await refreshSmearList();
  await refreshInoculationDynamicCols();
  await refreshInoculationList();
  await refreshCultureDynamicCols();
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

:deep(.wsw-detail-table .el-table__body td.el-table__cell .cell) {
  min-height: 23px;
  line-height: 23px;
}
</style>
