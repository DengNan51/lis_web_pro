<template>
  <div class="h-full flex flex-col overflow-hidden">
    <el-tabs v-model="activeTab" class="flex-shrink-0 px-3 pt-3">
      <el-tab-pane label="检验结果" name="ybjg" />
      <el-tab-pane label="涂片/接种/培养" name="tp_jz_py" />
      <el-tab-pane label="药敏/鉴定" name="ym_jd" />
    </el-tabs>

    <div class="flex-1 overflow-hidden p-3">
      <!-- 检验结果切换页签时保留组件实例，避免未提交数据被卸载清空 -->
      <AddCommonResultV2
        v-show="activeTab == 'ybjg'"
        ref="commonRef"
        title="检验结果"
        :group-id="groupId"
        :group-type="groupType"
        :sample-data-getter="sampleDataGetter"
      />

      <div v-if="activeTab == 'tp_jz_py'" class="h-full flex flex-col gap-3 overflow-hidden">
        <div class="flex-1 min-h-0 flex flex-col">
          <div class="flex items-center justify-between flex-shrink-0">
            <div class="font-semibold text-sm">涂片</div>
            <el-button :disabled="!(smearDynamicCols?.length > 0)" type="primary" @click="handleAddMicroRow('smear')">新增行</el-button>
          </div>
          <el-table class="flex-1 mt-2" :data="smearList" border height="100%" :header-cell-class-name="(p) => getHeaderClass(p, smearDynamicCols)">
            <el-table-column type="index" width="60" label="序号" />
            <el-table-column prop="stainingProcess" label="染色过程" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.stainingProcess" />
              </template>
            </el-table-column>
            <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="140">
              <template #default="{ row }">
                <el-select v-if="getEditorType(row, col) == 'select'" v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, smearDynamicCols)">
                  <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-input v-else v-model="row[col.prop]" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteRow('smear', $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="flex-1 min-h-0 flex flex-col">
          <div class="flex items-center justify-between flex-shrink-0">
            <div class="font-semibold text-sm">接种</div>
            <el-button :disabled="!(inoculationDynamicCols?.length > 0)" type="primary" @click="handleAddMicroRow('inoculation')">新增行</el-button>
          </div>
          <el-table class="flex-1 mt-2" :data="inoculationList" border height="100%" highlight-current-row row-key="tempKey" :current-row-key="currentInoculationRow?.tempKey" @current-change="handleInoculationCurrentChange" :header-cell-class-name="(p) => getHeaderClass(p, inoculationDynamicCols)">
            <el-table-column type="index" width="60" label="序号" />
            <el-table-column prop="mediumCode" label="培养基" min-width="160">
              <template #default="{ row }">
                <el-select v-model="row.mediumId" clearable filterable placeholder="请选择" @change="(value) => handleMediumChange(value, row)">
                  <el-option v-for="item in pyjList" :key="item.mediumId" :label="item.mediumName" :value="item.mediumId" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column v-for="col in inoculationDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="140">
              <template #default="{ row }">
                <el-select v-if="getEditorType(row, col) == 'select'" v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, inoculationDynamicCols)">
                  <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-input v-else v-model="row[col.prop]" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteRow('inoculation', $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="flex-1 min-h-0 flex flex-col">
          <div class="flex items-center justify-between flex-shrink-0">
            <div class="flex items-center gap-2">
              <div class="font-semibold text-sm">培养</div>
            </div>
            <el-button type="primary" :disabled="!(cultureDynamicCols?.length > 0) || !currentInoculationRow" @click="handleAddMicroRow('culture')">新增行</el-button>
          </div>
          <el-table class="flex-1 mt-2" :data="currentCultureList" border height="100%" row-key="tempKey" :header-cell-class-name="(p) => getHeaderClass(p, cultureDynamicCols)">
            <el-table-column type="index" width="60" label="序号" />
            <el-table-column v-for="col in cultureDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="160">
              <template #default="{ row }">
                <el-select v-if="getEditorType(row, col) == 'select'" v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, cultureDynamicCols)">
                  <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-input v-else v-model="row[col.prop]" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteRow('culture', $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div v-if="activeTab == 'ym_jd'" class="h-full flex flex-col gap-3 overflow-hidden">
        <div class="flex-1 min-h-0 flex flex-col">
          <div class="flex items-center justify-between flex-shrink-0">
            <div class="font-semibold text-sm">鉴定</div>
            <el-button :disabled="!(jdDynamicCols?.length > 0)" type="primary" @click="handleJdAdd">新增行</el-button>
          </div>
          <el-table class="flex-1 mt-2" :data="jdList" border height="100%" highlight-current-row :current-row-key="currentJdRow?.tempKey" row-key="tempKey" @current-change="handleJdCurrentChange" :header-cell-class-name="(p) => getHeaderClass(p, jdDynamicCols, ['sensitivityId', 'microbeId'])">
            <el-table-column type="index" width="60" label="序号" />
            <el-table-column prop="sensitivityId" label="药敏组" min-width="160">
              <template #default="{ row }">
                <el-select v-model="row.sensitivityId" filterable clearable placeholder="请选择" @change="(value) => handleSensitivityChange(value, row)">
                  <el-option v-for="item in drugSensitiveOptions" :key="item.sensitivityId || item.id" :label="item.drugSensitivityGroup || item.sensitivityName || item.name || item.label" :value="item.sensitivityId || item.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="microbeId" label="微生物" min-width="180">
              <template #default="{ row }">
                <el-select v-model="row.microbeId" filterable clearable placeholder="请选择" @visible-change="(visible) => visible && handleMicrobeDropdownOpen(row)" @change="(value) => handleMicrobeChange(value, row)">
                  <el-option v-for="item in row.__microbeOptions || []" :key="item.microbeId || item.id" :label="item.microbeName || item.name || item.label" :value="item.microbeId || item.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="gramStain" label="革兰氏染色" min-width="140">
              <template #default="{ row }">
                <span>{{ row.gramStain }}</span>
              </template>
            </el-table-column>
            <el-table-column v-for="col in jdDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="140">
              <template #default="{ row }">
                <el-select v-if="getEditorType(row, col) == 'select'" v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择" @change="() => handleDynamicSelectChange(row, jdDynamicCols)">
                  <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-input v-else v-model="row[col.prop]" />
              </template>
            </el-table-column>
            <el-table-column prop="examiner" label="检验者" width="120" />
            <el-table-column prop="examineTime" label="检验时间" width="170" />
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteRow('jd', $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="section flex-1 flex flex-col overflow-hidden mt-2">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <div class="font-semibold text-sm">药敏</div>
              <el-checkbox v-model="astAutoCalc">自动计算</el-checkbox>
            </div>
            <div class="flex items-center gap-1 overflow-auto">
              <el-select v-model="defaultAstType" clearable placeholder="选择默认抗生素" class="w-48" popper-class="ast-import-popper" :disabled="!currentJRowReady" @change="handleDefaultAstTypeChange">
                <el-option v-for="opt in defaultAstOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
              <el-button type="primary" :disabled="!currentJdRow" @click="openKssDialog">+抗生素</el-button>
            </div>
          </div>
          <el-table class="flex-1" :data="currentAstList" border height="240" :header-cell-class-name="(p) => getHeaderClass(p, astDynamicCols, ['reportValue', 'sensitivityStatus', 'alertLevel', 'alertNote', 'resultDescription', 'isReported'])">
            <el-table-column type="index" width="60" label="序号" />
            <el-table-column prop="antibioticName" label="抗生素名称" min-width="160">
              <template #default="{ row }">
                <span>{{ row.antibioticName }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="experimentalTypeName" label="实验类型" min-width="120">
              <template #default="{ row }">
                <span>{{ row.experimentalTypeName }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="paperConcentration" label="纸片浓度" min-width="120">
              <template #default="{ row }">
                <span>{{ row.paperConcentration }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="reportValue" label="报告值" min-width="120">
              <template #default="{ row }">
                <el-input v-model="row.reportValue" @blur="handleReportValueBlur(row)" />
              </template>
            </el-table-column>
            <el-table-column prop="sensitivityStatus" label="敏感状态" min-width="120">
              <template #default="{ row }">
                <el-select v-model="row.sensitivityStatus" placeholder="请选择" clearable>
                  <el-option v-for="item in row.sensitivityStatusValues || []" :key="item.value" :label="item.name" :value="item.value" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="instrumentResult" label="仪器结果" min-width="120">
              <template #default="{ row }">
                <span>{{ row.instrumentResult }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" min-width="100">
              <template #default="{ row }">
                <span>{{ row.unit }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="referenceRange" label="参考范围" min-width="140">
              <template #default="{ row }">
                <span>{{ row.referenceRange }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="alertLevel" label="警示级别" min-width="120">
              <template #default="{ row }">
                <el-select v-model="row.alertLevel" placeholder="请选择" clearable>
                  <el-option v-for="item in fixedDicts.WarningLevelEnum || []" :key="item.value" :label="item.name" :value="item.value" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="alertNote" label="结果警示备注" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.alertNote" />
              </template>
            </el-table-column>
            <el-table-column prop="resultDescription" label="结果说明" min-width="160">
              <template #default="{ row }">
                <el-input v-model="row.resultDescription" />
              </template>
            </el-table-column>
            <el-table-column prop="isReported" label="是否报告" width="100">
              <template #default="{ row }">
                <el-checkbox v-model="row.isReported" :true-value="1" :false-value="0" />
              </template>
            </el-table-column>
            <el-table-column prop="lastTestTime" label="前值检验日期" min-width="140">
              <template #default="{ row }">
                <span>{{ row.lastTestTime }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="lastValue" label="前值结果" min-width="120">
              <template #default="{ row }">
                <span>{{ row.lastValue }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="lastTestCompare" label="前值比对" min-width="120">
              <template #default="{ row }">
                <span>{{ row.lastTestCompare }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="lastTestCompareSensitivity" label="前值比对敏感状态" min-width="160">
              <template #default="{ row }">
                <span>{{ row.lastTestCompareSensitivity }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="examineTime" label="检验时间" min-width="170">
              <template #default="{ row }">
                <span>{{ row.examineTime }}</span>
              </template>
            </el-table-column>
            <el-table-column v-for="col in astDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="140">
              <template #default="{ row }">
                <el-select v-if="getEditorType(row, col) == 'select'" v-model="row[col.prop]" :multiple="getSelectMultiple(row, col)" filterable allow-create default-first-option class="w-full" placeholder="请选择">
                  <el-option v-for="opt in col.options || []" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-input v-else v-model="row[col.prop]" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteRow('ast', $index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <KssAddDialog ref="kssDialogRef" :jdSelectedRow="currentJdRow || {}" @confirm="handleKssConfirm" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import AddCommonResultV2 from "./AddCommonResultV2.vue";
import KssAddDialog from "../components/wsw/Tab_ym_jd/kss_add_dialog.vue";
import { jd_drugSensitive_list, jd_microListt, jz_pubCulture_list, tab_column_property, ym_defaultAntibiotic_list, ym_antibiotic_status } from "@/api/server/ybjy/ybjy_right_wsw.js";
import { ElMessage } from "element-plus";
import { useFixedDicts } from "@/hooks/useDicts";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  sampleDataGetter: {
    type: Function,
    default: null
  }
});

const activeTab = ref("ybjg");
const commonRef = ref();
const smearList = ref([]);
const inoculationList = ref([]);
const jdList = ref([]);
const astMatrix = ref([]);
const cultureMatrix = ref([]);
const currentInoculationIndex = ref(-1);
const currentJdIndex = ref(-1);
const kssDialogRef = ref();
const drugSensitiveOptions = ref([]);
const pyjList = ref([]);
const smearDynamicCols = ref([]);
const inoculationDynamicCols = ref([]);
const cultureDynamicCols = ref([]);
const jdDynamicCols = ref([]);
const astDynamicCols = ref([]);
const astAutoCalc = ref(true);
const defaultAstType = ref("");
const defaultAstOptions = [
  { label: "引入默认抗生素(全部)", value: "0" },
  { label: "引入默认抗生素(MIC)", value: "1" },
  { label: "引入默认抗生素(K-B)", value: "2" },
  { label: "引入默认抗生素(Etest)", value: "3" },
  { label: "引入默认抗生素(稀释法)", value: "4" }
];
const { fixedDicts } = useFixedDicts(["WarningLevelEnum"]);

// 当前选中的接种行
const currentInoculationRow = computed(() => {
  if (currentInoculationIndex.value < 0) return null;
  return inoculationList.value[currentInoculationIndex.value] || null;
});

// 当前选中的鉴定行
const currentJdRow = computed(() => {
  if (currentJdIndex.value < 0) return null;
  return jdList.value[currentJdIndex.value] || null;
});

// 计算当前鉴定行是否满足引入默认抗生素前置条件
const currentJRowReady = computed(() => {
  return !!(currentJdRow.value && currentJdRow.value.sensitivityId);
});

// 当前接种行对应的培养观察列表
const currentCultureList = computed(() => {
  if (currentInoculationIndex.value < 0) return [];
  return cultureMatrix.value[currentInoculationIndex.value] || [];
});

// 当前鉴定行对应的药敏（抗生素）列表
const currentAstList = computed(() => {
  if (currentJdIndex.value < 0) return [];
  return astMatrix.value[currentJdIndex.value] || [];
});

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

// 新增态保存前统一校验药敏报告值格式
const validateAstMatrixReportValue = () => {
  for (const list of astMatrix.value || []) {
    const invalidRow = (list || []).find((row) => !isValidReportValue(row.reportValue));
    if (invalidRow) {
      ElMessage.warning(reportValueTip);
      throw new Error("reportValue invalid");
    }
  }
};

// 获取当前单元格的编辑器类型（输入框或下拉）
const getEditorType = (row, col) => {
  if (typeof col.editorType == "function") return col.editorType(row);
  return col.editorType || "input";
};

// 判断当前列是否支持多选
const getSelectMultiple = (row, col) => {
  if (typeof col.multiple == "function") return !!col.multiple(row);
  return !!col.multiple;
};

// 将逗号字符串拆分为数组
const splitCommaString = (val) => {
  if (!val) return [];
  return String(val)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

// 将数组值合并为逗号分隔字符串
const joinToCommaString = (val) => {
  if (Array.isArray(val)) {
    return val
      .filter((item) => item || item == 0)
      .map((item) => String(item).trim())
      .filter(Boolean)
      .join(",");
  }
  return val ?? "";
};

// 获取某一列当前已选中的选项对象
const getSelectedOptionsForCol = (row, col) => {
  const value = row?.[col?.prop];
  if (!value && value != 0) return [];
  const values = Array.isArray(value) ? value : [value];
  return (col?.options || []).filter((item) => values.some((selected) => String(selected) == String(item.value) || String(selected) == String(item.label)));
};

// 将值安全转为数字，失败时返回0
const toNumberOrZero = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

// 标记动态列头样式
const getHeaderClass = ({ column }, cols, extraProps = []) => {
  const dynamicProps = (cols || []).map((item) => item.prop);
  if (dynamicProps.includes(column?.property)) return "tp-dynamic-header";
  if ((extraProps || []).includes(column?.property)) return "tp-dynamic-header";
  return "";
};

// 将接口列配置转换为表格动态列配置
const mapApiColsToUiCols = (apiCols = []) => {
  return (apiCols || [])
    .map((item) => {
      const prop = String(item?.property || "").trim();
      if (!prop) return null;
      const options = (item?.commonList || [])
        .map((option) => {
          if (!option?.result && option?.result != 0) return null;
          return {
            label: String(option.result),
            value: String(option.result),
            warnLevel: option?.warnLevel,
            positiveType: option?.positiveType
          };
        })
        .filter(Boolean);
      const multiple = item?.multipliedResultFlag == 1 || item?.multipliedResultFlag == true || item?.multipliedResultFlag == "1";
      return {
        prop,
        label: item?.columnName || prop,
        editorType: () => (Number(item?.type) == 1 ? "select" : "input"),
        multiple,
        options,
        defaultValue: item?.defaultValue ?? ""
      };
    })
    .filter(Boolean);
};

// 确保行对象包含动态列所需字段
const ensureDynamicFields = (row, cols) => {
  (cols || []).forEach((item) => {
    if (!(item.prop in row)) {
      row[item.prop] = item.defaultValue ?? "";
    }
  });
};

// 将多选列值标准化为数组，便于页面编辑
const normalizeRowForEdit = (row, cols) => {
  if (!row) return;
  (cols || []).forEach((col) => {
    if (getEditorType(row, col) != "select") return;
    if (!getSelectMultiple(row, col)) return;
    if (Array.isArray(row[col.prop])) return;
    row[col.prop] = splitCommaString(row[col.prop]);
  });
};

// 动态下拉变更后，计算并回写警示级别和警示内容
const handleDynamicSelectChange = (row, cols) => {
  if (!row) return;
  let maxWarnLevel = 0;
  let alertContent = [];
  (cols || []).forEach((col) => {
    if (getEditorType(row, col) != "select") return;
    const selectedOptions = getSelectedOptionsForCol(row, col);
    selectedOptions.forEach((item) => {
      maxWarnLevel = Math.max(maxWarnLevel, toNumberOrZero(item?.warnLevel));
      if (toNumberOrZero(item?.warnLevel) == 3) {
        alertContent.push({
          columnName: col?.label || col?.prop,
          result: item?.value || item?.label
        });
      }
    });
  });
  row.alertLevel = maxWarnLevel.toString();
  row.alertContent = alertContent;
};

// 构建可提交的行数据，并处理多选字段序列化
const buildDynamicRowPayload = (row, cols, removeKeys = []) => {
  let payload = {};
  Object.keys(row || {}).forEach((key) => {
    if (removeKeys.includes(key)) return;
    payload[key] = row[key];
  });
  (cols || []).forEach((col) => {
    if (!col?.multiple) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });
  return payload;
};

// 生成前端临时主键
const createTempKey = () => {
  return `${Date.now()}_${Math.random()}`;
};

// 新增微生物相关行（涂片/接种/培养）
const handleAddMicroRow = (tableKey) => {
  let row = {
    resultDescription: ""
  };
  if (tableKey == "smear") {
    row.stainingProcess = "涂片";
    ensureDynamicFields(row, smearDynamicCols.value);
    normalizeRowForEdit(row, smearDynamicCols.value);
    handleDynamicSelectChange(row, smearDynamicCols.value);
    smearList.value.push(row);
    return;
  }
  if (tableKey == "inoculation") {
    row.tempKey = createTempKey();
    row.mediumId = "";
    row.mediumName = "";
    row.mediumCode = "";
    ensureDynamicFields(row, inoculationDynamicCols.value);
    normalizeRowForEdit(row, inoculationDynamicCols.value);
    handleDynamicSelectChange(row, inoculationDynamicCols.value);
    inoculationList.value.push(row);
    cultureMatrix.value.push([]);
    currentInoculationIndex.value = inoculationList.value.length - 1;
    return;
  }
  row.tempKey = createTempKey();
  ensureDynamicFields(row, cultureDynamicCols.value);
  normalizeRowForEdit(row, cultureDynamicCols.value);
  handleDynamicSelectChange(row, cultureDynamicCols.value);
  if (!Array.isArray(cultureMatrix.value[currentInoculationIndex.value])) {
    cultureMatrix.value[currentInoculationIndex.value] = [];
  }
  cultureMatrix.value[currentInoculationIndex.value].push(row);
};

// 删除微生物相关行（含联动处理）
const handleDeleteRow = (tableKey, index) => {
  if (tableKey == "smear") {
    smearList.value.splice(index, 1);
    return;
  }
  if (tableKey == "inoculation") {
    inoculationList.value.splice(index, 1);
    cultureMatrix.value.splice(index, 1);
    if (!inoculationList.value.length) {
      currentInoculationIndex.value = -1;
      return;
    }
    if (currentInoculationIndex.value == index) {
      currentInoculationIndex.value = index < inoculationList.value.length ? index : inoculationList.value.length - 1;
      return;
    }
    if (currentInoculationIndex.value > index) currentInoculationIndex.value -= 1;
    return;
  }
  if (tableKey == "culture") {
    if (currentInoculationIndex.value < 0) return;
    (cultureMatrix.value[currentInoculationIndex.value] || []).splice(index, 1);
    return;
  }
  if (tableKey == "jd") {
    jdList.value.splice(index, 1);
    astMatrix.value.splice(index, 1);
    if (currentJdIndex.value == index) {
      currentJdIndex.value = index < jdList.value.length ? index : jdList.value.length - 1;
      return;
    }
    if (currentJdIndex.value > index) currentJdIndex.value -= 1;
    return;
  }
  if (currentJdIndex.value < 0) return;
  (astMatrix.value[currentJdIndex.value] || []).splice(index, 1);
};

// 切换当前接种行
const handleInoculationCurrentChange = (row) => {
  currentInoculationIndex.value = row ? inoculationList.value.findIndex((item) => item == row) : -1;
};

// 切换当前鉴定行
const handleJdCurrentChange = (row) => {
  currentJdIndex.value = row ? jdList.value.findIndex((item) => item == row) : -1;
};

// 新增鉴定行
const handleJdAdd = () => {
  const row = {
    tempKey: `${Date.now()}_${Math.random()}`,
    sensitivityId: "",
    microbeId: "",
    microbeName: "",
    gramStain: "",
    resultDescription: "",
    __microbeOptions: []
  };
  ensureDynamicFields(row, jdDynamicCols.value);
  normalizeRowForEdit(row, jdDynamicCols.value);
  handleDynamicSelectChange(row, jdDynamicCols.value);
  jdList.value.push(row);
  astMatrix.value.push([]);
  currentJdIndex.value = jdList.value.length - 1;
};

// 打开抗生素弹窗
const openKssDialog = () => {
  if (!currentJdRow.value) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }
  if (!currentJdRow.value.microbeId) {
    ElMessage.warning("请先在鉴定行中选择微生物后再添加抗生素");
    return;
  }
  kssDialogRef.value?.open();
};

// 新增页直接写入药敏行，补齐自动计算接口必需字段
const normalizeAstBaseFields = (row) => {
  if (!row.antibioticId && row.id) row.antibioticId = row.id;
  if (!row.experimentalType && row.experimentalTypeName) {
    if (row.experimentalTypeName == "MIC") row.experimentalType = "1";
    if (row.experimentalTypeName == "K-B") row.experimentalType = "2";
    if (row.experimentalTypeName == "Etest") row.experimentalType = "3";
    if (row.experimentalTypeName == "稀释法") row.experimentalType = "4";
  }
  if (!row.experimentalTypeName && row.experimentalType) {
    if (String(row.experimentalType) == "1") row.experimentalTypeName = "MIC";
    if (String(row.experimentalType) == "2") row.experimentalTypeName = "K-B";
    if (String(row.experimentalType) == "3") row.experimentalTypeName = "Etest";
    if (String(row.experimentalType) == "4") row.experimentalTypeName = "稀释法";
  }
};

// 抗生素弹窗确认后写入当前鉴定对应的药敏二维数组
const handleKssConfirm = (rows) => {
  if (currentJdIndex.value < 0) return;
  if (!Array.isArray(astMatrix.value[currentJdIndex.value])) {
    astMatrix.value[currentJdIndex.value] = [];
  }
  const currentList = astMatrix.value[currentJdIndex.value];
  const exists = new Set((currentList || []).map((item) => item.antibioticId));
  const addList = (rows || [])
    .filter((item) => !exists.has(item.antibioticId))
    .map((item) => {
      const row = {
        reportValue: "",
        sensitivityStatus: "",
        alertLevel: "",
        alertNote: "",
        resultDescription: "",
        isReported: 0,
        ...item
      };
      normalizeAstBaseFields(row);
      ensureDynamicFields(row, astDynamicCols.value);
      normalizeRowForEdit(row, astDynamicCols.value);
      return row;
    });
  if (addList.length) {
    currentList.push(...addList);
    ElMessage.success(`成功添加 ${addList.length} 个抗生素`);
    return;
  }
  ElMessage.info("所选抗生素已存在");
};

// 引入默认抗生素：按药敏组+微生物查询并追加到当前药敏列表
// 报告值失焦后，按鉴定行+抗生素+实验类型查询药敏状态并回填
const handleReportValueBlur = async (row) => {
  if (!astAutoCalc.value) return;
  if (!row) return;
  if (!isValidReportValue(row.reportValue)) {
    ElMessage.warning(reportValueTip);
    row.reportValue = "";
    return;
  }
  // 自动计算缺少关键参数时，给出明确提示，避免静默不触发
  if (!row.reportValue) {
    ElMessage.warning("请输入报告值后再自动计算");
    return;
  }
  if (!row.antibioticId) {
    ElMessage.warning("缺少抗生素信息，无法自动计算");
    return;
  }
  if (!currentJdRow.value?.microbeId) {
    ElMessage.warning("请先在鉴定中选择微生物");
    return;
  }
  if (!row.experimentalType) {
    ElMessage.warning("缺少实验类型，无法自动计算");
    return;
  }
  try {
    const res = await ym_antibiotic_status({
      microbeId: currentJdRow.value.microbeId,
      antibioticId: row.antibioticId,
      result: row.reportValue,
      experimentalType: row.experimentalType
    });
    if (!(res?.code == 0 || res?.code == 200)) return;
    if (res?.data?.sensitivityStatus) row.sensitivityStatus = res.data.sensitivityStatus;
    if (res?.data?.alertLevel) row.alertLevel = res.data.alertLevel;
    if (res?.data?.alertLevelName) row.alertLevelName = res.data.alertLevelName;
    if (res?.data?.alertNote) row.alertNote = res.data.alertNote;
  } catch (error) {}
};

const handleDefaultAstTypeChange = async (value) => {
  // 清空默认抗生素时直接返回，不提示
  if (!value) return;
  if (!currentJdRow.value) {
    ElMessage.warning("请先选择鉴定行");
    return;
  }
  if (!currentJdRow.value.sensitivityId || !currentJdRow.value.microbeId) {
    ElMessage.warning("请先选择药敏组和微生物");
    return;
  }
  try {
    const res = await ym_defaultAntibiotic_list({
      sensitivityId: currentJdRow.value.sensitivityId,
      microbeId: currentJdRow.value.microbeId,
      experimentalType: value
    });
    if (!(res?.code == 0 || res?.code == 200) || !Array.isArray(res?.data)) {
      ElMessage.error(res?.message || "获取默认抗生素失败");
      return;
    }
    if (currentJdIndex.value < 0) return;
    if (!Array.isArray(astMatrix.value[currentJdIndex.value])) {
      astMatrix.value[currentJdIndex.value] = [];
    }
    const currentList = astMatrix.value[currentJdIndex.value];
    const exists = new Set((currentList || []).map((item) => item.antibioticId));
    const addList = res.data
      .filter((item) => !exists.has(item.antibioticId))
      .map((item) => {
        const row = {
          reportValue: "",
          sensitivityStatus: "",
          alertLevel: "",
        alertNote: "",
        resultDescription: "",
        isReported: 0,
        ...item
      };
      normalizeAstBaseFields(row);
      ensureDynamicFields(row, astDynamicCols.value);
      normalizeRowForEdit(row, astDynamicCols.value);
      return row;
    });
    if (addList.length) {
      currentList.push(...addList);
      ElMessage.success(`成功添加 ${addList.length} 个抗生素`);
      return;
    }
    ElMessage.info("所选抗生素已存在");
  } catch (error) {
    ElMessage.error("获取默认抗生素失败");
  }
};

// 切换药敏组后，加载对应微生物下拉数据
const handleSensitivityChange = async (value, row) => {
  // 更换药敏组后清空默认抗生素选择
  defaultAstType.value = "";
  const selectedGroup = (drugSensitiveOptions.value || []).find((item) => String(item.sensitivityId || item.id) == String(value));
  row.sensitivityId = value || "";
  row.drugSensitivityGroup = selectedGroup?.drugSensitivityGroup || selectedGroup?.sensitivityName || "";
  row.microbeId = "";
  row.microbeName = "";
  row.gramStain = "";
  row.__microbeOptions = [];
  if (!row.sensitivityId) {
    row.drugSensitivityGroup = "";
    return;
  }
  try {
    const res = await jd_microListt({ sensitivityId: row.sensitivityId });
    if ((res?.code == 0 || res?.code == 200) && Array.isArray(res?.data)) {
      row.__microbeOptions = res.data;
    }
  } catch (error) {
    row.__microbeOptions = [];
  }
};

// 打开微生物下拉时按需加载可选项
const handleMicrobeDropdownOpen = async (row) => {
  if (!row?.sensitivityId) return;
  if (!Array.isArray(row.__microbeOptions) || row.__microbeOptions.length == 0) {
    await handleSensitivityChange(row.sensitivityId, row);
    return;
  }
  const listSensitivityIds = new Set((row.__microbeOptions || []).map((item) => item?.sensitivityId).filter((item) => item || item == 0));
  if (row.sensitivityId && listSensitivityIds.size > 0 && !listSensitivityIds.has(row.sensitivityId)) {
    await handleSensitivityChange(row.sensitivityId, row);
  }
};

// 选择微生物后回填相关字段
const handleMicrobeChange = (value, row) => {
  const selected = (row.__microbeOptions || []).find((item) => String(item.microbeId || item.id) == String(value));
  row.microbeId = value || "";
  row.microbeCode = selected?.microbeCode || "";
  row.microbeName = selected?.microbeName || "";
  row.gramStain = selected?.gramStain || row.gramStain || "";
  if (!value) {
    row.sensitivityId = "";
    row.drugSensitivityGroup = "";
    return;
  }
  if (!(selected?.sensitivityId || selected?.sensitivityId == 0)) {
    row.sensitivityId = "";
    row.drugSensitivityGroup = "";
    return;
  }
  row.sensitivityId = selected.sensitivityId;
  row.drugSensitivityGroup = selected?.drugSensitivityGroup || row.drugSensitivityGroup || "";
};

// 选择培养基后回填培养基名称与编码
const handleMediumChange = (value, row) => {
  if (!value) {
    row.mediumId = "";
    row.mediumName = "";
    row.mediumCode = "";
    return;
  }
  const selected = pyjList.value.find((item) => String(item.mediumId) == String(value));
  row.mediumId = selected?.mediumId || "";
  row.mediumName = selected?.mediumName || "";
  row.mediumCode = selected?.mediumCode || "";
};

// 加载药敏组下拉选项
const loadDrugSensitiveOptions = async () => {
  try {
    const res = await jd_drugSensitive_list({ groupId: props.groupId });
    if ((res?.code == 0 || res?.code == 200) && Array.isArray(res?.data)) {
      drugSensitiveOptions.value = res.data;
      return;
    }
  } catch (error) {}
  drugSensitiveOptions.value = [];
};

// 加载培养基下拉列表
const loadPyjList = async () => {
  try {
    const res = await jz_pubCulture_list({
      pageNum: 1,
      pageSize: 999,
      status: 1
    });
    if (res?.code == 0 || res?.code == 200) {
      pyjList.value =
        (res?.data || []).map((item) => {
          return {
            ...item,
            mediumId: item.id,
            mediumName: item.tname,
            mediumCode: item.userCode
          };
        }) || [];
      return;
    }
  } catch (error) {}
  pyjList.value = [];
};

// 加载各表动态列并同步到现有数据
const loadDynamicCols = async () => {
  const tableTypes = [
    { key: "TP", target: smearDynamicCols },
    { key: "JZ", target: inoculationDynamicCols },
    { key: "PY", target: cultureDynamicCols },
    { key: "JD", target: jdDynamicCols },
    { key: "YM", target: astDynamicCols }
  ];
  for (const item of tableTypes) {
    try {
      const res = await tab_column_property({ tableType: item.key });
      const list = (res?.code == 0 || res?.code == 200) && Array.isArray(res?.data) ? res.data : [];
      item.target.value = mapApiColsToUiCols(list);
    } catch (error) {
      item.target.value = [];
    }
  }
  smearList.value.forEach((row) => ensureDynamicFields(row, smearDynamicCols.value));
  inoculationList.value.forEach((row) => ensureDynamicFields(row, inoculationDynamicCols.value));
  cultureMatrix.value.forEach((list) => {
    (list || []).forEach((cultureRow) => ensureDynamicFields(cultureRow, cultureDynamicCols.value));
  });
  jdList.value.forEach((row) => ensureDynamicFields(row, jdDynamicCols.value));
  astMatrix.value.forEach((list) => {
    (list || []).forEach((row) => ensureDynamicFields(row, astDynamicCols.value));
  });
  smearList.value.forEach((row) => normalizeRowForEdit(row, smearDynamicCols.value));
  inoculationList.value.forEach((row) => normalizeRowForEdit(row, inoculationDynamicCols.value));
  cultureMatrix.value.forEach((list) => {
    (list || []).forEach((cultureRow) => normalizeRowForEdit(cultureRow, cultureDynamicCols.value));
  });
  jdList.value.forEach((row) => normalizeRowForEdit(row, jdDynamicCols.value));
  astMatrix.value.forEach((list) => {
    (list || []).forEach((row) => normalizeRowForEdit(row, astDynamicCols.value));
  });
};

// 重置页面编辑数据
const resetData = () => {
  smearList.value = [];
  inoculationList.value = [];
  cultureMatrix.value = [];
  currentInoculationIndex.value = -1;
  jdList.value = [];
  astMatrix.value = [];
  currentJdIndex.value = -1;
};

// 按二维数组索引组装子表提交数据
const mapMatrixChildrenPayload = (matrix, rowIndex, cols, removeKeys = []) => {
  return (matrix.value[rowIndex] || []).map((row) => buildDynamicRowPayload(row, cols, removeKeys));
};

// 组装提交参数
const getSubmitPayload = () => {
  validateAstMatrixReportValue();
  return {
    // 通用检验结果：直接复用子组件的提交结果
    microItemList: commonRef.value?.getSubmitPayload?.() || [],
    // 涂片：逐行转成提交对象，保留动态列值
    smears: smearList.value.map((item) => buildDynamicRowPayload(item, smearDynamicCols.value)),
    // 接种：主表行与其下挂的培养子表一起提交
    inoculations: inoculationList.value.map((item, index) => {
      const payload = buildDynamicRowPayload(item, inoculationDynamicCols.value, ["tempKey"]);
      // 培养：按接口要求组装到 cultureObservation 字段
      payload.cultureObservation = mapMatrixChildrenPayload(cultureMatrix, index, cultureDynamicCols.value, ["tempKey"]);
      return payload;
    }),
    // 鉴定：主表行与其下挂的药敏子表一起提交
    microbeItems: jdList.value.map((item, index) => {
      // 鉴定提交字段对齐参考页：剔除前端临时/状态字段，保留业务字段
      const payload = buildDynamicRowPayload(item, jdDynamicCols.value, ["tempKey", "__microbeOptions", "status", "__editing"]);
      // 药敏：按鉴定行索引取对应二维数组，组装成 microbeSensitivity
      payload.microbeSensitivity = mapMatrixChildrenPayload(astMatrix, index, astDynamicCols.value, ["status", "__editing"]);
      return payload;
    })
  };
};

// 初始化页面数据
const initData = async () => {
  resetData();
  await loadDrugSensitiveOptions();
  await loadPyjList();
  await loadDynamicCols();
};

watch(
  () => props.groupId,
  async () => {
    await initData();
  }
);

onMounted(async () => {
  await initData();
});

defineExpose({
  getSubmitPayload
});
</script>

<style scoped lang="scss">
:deep(.tp-dynamic-header .cell) {
  color: #0b5cff;
}
</style>
