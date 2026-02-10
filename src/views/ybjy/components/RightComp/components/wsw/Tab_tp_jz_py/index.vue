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
                <el-button type="primary" @click="handleAdd('smear')">新增</el-button>
                <el-button type="primary" @click="handleEdit('smear')">编辑</el-button>
                <el-button type="primary" @click="handleSave('smear')">保存</el-button>
                <el-button type="danger" plain @click="handleDelete('smear')">删除</el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('smear', cmd)">
                  <el-button>
                    操作处理
                    <el-icon class="ml-1"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="warn">警告与危急值</el-dropdown-item>
                      <el-dropdown-item command="positive">报阳</el-dropdown-item>
                      <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <el-table
            class="flex-1"
              :data="smearData"
              border
              height="220"
              highlight-current-row
              @current-change="(row) => (selected.smear = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'smear')"
            >
              <el-table-column label="状态" width="60" align="center">
                <template #default="{ row }">
                  <div class="flex items-center justify-center">
                    <img v-if="row.alertLevel == 1" :src="jgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 2" :src="wjIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 3" :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <!--isCriticalSent == 0 发布失败，之后找了图标换上 -->
                    <img v-if="row.isCriticalSent === 0" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCriticalSent === 1" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 1" :src="yangIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 0" :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="stainingProcess" label="染色过程" min-width="110" />

              <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <template v-if="getEditorType(row, col) === 'select'">
                      <el-select
                        v-model="row[col.prop]"
                        :multiple="getSelectMultiple(row, col)"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                        <el-option v-for="opt in (col.options || [])" :key="opt.value" :label="opt.label" :value="opt.label" />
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
                <el-button type="primary" @click="handleAdd('inoculation')">新增</el-button>
                <el-button type="primary" @click="handleAutoAddInoculation">自动新增接种</el-button>
                <el-button type="primary" @click="handleEdit('inoculation')">编辑</el-button>
                <el-button type="primary" @click="handleSave('inoculation')">保存</el-button>
                <el-button type="danger" plain @click="handleDelete('inoculation')">删除</el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('inoculation', cmd)">
                  <el-button>
                    操作处理
                    <el-icon class="ml-1"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="warn">警告与危急值</el-dropdown-item>
                      <el-dropdown-item command="positive">报阳</el-dropdown-item>
                      <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <el-table
            class="flex-1"
              :data="inoculationData"
              border
              height="220"
              highlight-current-row
              @current-change="handleInoculationCurrentChange"
              :header-cell-class-name="(p) => getHeaderClass(p, 'inoculation')"
            >
              <el-table-column label="状态" width="120" align="center">
                <template #default="{ row }">
                  <div class="flex items-center justify-center">
                  <img v-if="row.alertLevel == 1" :src="jgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 2" :src="wjIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 3" :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <!--isCriticalSent == 0 发布失败，之后找了图标换上 -->
                    <img v-if="row.isCriticalSent === 0" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCriticalSent === 1" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 1" :src="yangIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 0" :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>
                 <el-table-column prop="mediumCode" label="培养基" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-select v-model="row.mediumCode" clearable placeholder="请选择" @change="(value) => handleMediumChange(value, row)">
                      <el-option
                        v-for="(item,index) in pyjList"
                        :key="index"
                        :label="item.mediumName"
                        :value="item.mediumCode"
                      />
                    </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.mediumName || '-' }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column v-for="col in inoculationDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <template v-if="getEditorType(row, col) === 'select'">
                      <el-select
                        v-model="row[col.prop]"
                        :multiple="getSelectMultiple(row, col)"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                        <el-option v-for="opt in (col.options || [])" :key="opt.value" :label="opt.label" :value="opt.value" />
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
              <el-table-column prop="cultureEndTime" label="检验时间" width="170" />
            </el-table>
          </div>

          <!-- 培养观察（点击“接种”表某行后查询出来的数据） -->
          <div class="section flex-1 flex flex-col overflow-hidden mt-2">
            <div class="flex items-center justify-between mb-2">
              <div class="text-base font-semibold">培养观察</div>
              <div class="flex items-center gap-2">
                <el-button type="primary" @click="handleAdd('culture')">新增</el-button>
                <el-button type="primary" @click="handleEdit('culture')">编辑</el-button>
                <el-button type="primary" @click="handleSave('culture')">保存</el-button>
                <el-button type="danger" plain @click="handleDelete('culture')">删除</el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('culture', cmd)">
                  <el-button>
                    操作处理
                    <el-icon class="ml-1"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="warn">警告与危急值</el-dropdown-item>
                      <el-dropdown-item command="positive">报阳</el-dropdown-item>
                      <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <el-table
            class="flex-1"
              :data="cultureData"
              border
              height="220"
              highlight-current-row
              @current-change="(row) => (selected.culture = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'culture')"
            >
              <el-table-column label="状态" width="120" align="center">
                <template #default="{ row }">
                  <div class="flex items-center justify-center">
                 <img v-if="row.alertLevel == 1" :src="jgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 2" :src="wjIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.alertLevel == 3" :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <!--isCriticalSent == 0 发布失败，之后找了图标换上 -->
                    <img v-if="row.isCriticalSent === 0" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCriticalSent === 1" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 1" :src="yangIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 0" :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>
              <el-table-column v-for="col in cultureDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="160">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <template v-if="getEditorType(row, col) === 'select'">
                      <el-select
                        v-model="row[col.prop]"
                        :multiple="getSelectMultiple(row, col)"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                        <el-option v-for="opt in (col.options || [])" :key="opt.value" :label="opt.label" :value="opt.value" />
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
    <div v-if="props.showGraphInfo" class="right w-1/4 h-full overflow-hidden min-w-0">
      <ImageComp :image-list="imageList" />
    </div>
  </div>
</template>

<script setup>
  // 引入依赖
  import { computed, onMounted, reactive, ref, watch } from "vue";
  import { ElMessage, ElMessageBox } from "element-plus";
  import { ArrowDown } from "@element-plus/icons-vue";
  import jgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
  import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
  import yzjgIcon from "@/assets/image/ybcl_view/icons/严重警告.svg";
  import fbcgIcon from "@/assets/image/ybcl_view/icons/发布成功.svg";
  import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
  import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";
  import DialogJgywjz from "./components/dialog_jgywjz.vue";
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
  import {
    tab_column_property, //查询 table 下的列表的列属性
    tp_list ,//涂片列表
    tp_delete, //涂片删除
    tp_save, //涂片保存
    jz_list,//接种列表
    jz_delete,//接种删除
    jz_save,//接种保存
    jz_autoAddList,//接种-自动新增接种
    jz_pubCulture_list,//接种-查询培养基下拉列表
    pygc_list,//培养观察列表
    pygc_delete,//培养观察删除
    pygc_save,//培养观察保存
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
  });
// Mock 图片数据
const imageList = ref([
  {
    id: "1",
    name: "RBC",
    url: sampleImg
  },
  {
    id: "2",
    name: "PLT",
    url: sampleImg
  },
  {
    id: "3",
    name: "DIFFSCAT",
    url: sampleImg
  },
  {
    id: "4",
    name: "WNB",
    url:sampleImg
  }
]);
  // 弹框引用
  const dialogJgywjzRef = ref();

  // 三张表的当前选中行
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

  // 三张表的假数据（后续替换为接口）
  const smearData = ref([
    makeRow({
      id: "sm1",
      stainingProcess: "涂片",
      examiner: "张晓霞",
      examineTime: "2025.12.12 12:12:10",
      stainMethod: "koh染色",
      stainJudge: "成功",
      smearResult: "颜色异常",
      fungusSmear: "未发现",
      mycobacteriaSmear: "未发现"
    }),
    makeRow({
      id: "sm2",
      stainingProcess: "涂片",
      examiner: "张晓霞",
      examineTime: "2025.12.12 12:12:10",
      stainMethod: "革兰氏染色",
      stainJudge: "成功",
      smearResult: "颜色异常",
      fungusSmear: "未发现",
      mycobacteriaSmear: "未发现"
    })
  ]);

  const inoculationData = ref([
    makeRow({
      id: "jc1",
      mediumName: "培养基1",
      updateByName: "张晓霞",
      cultureEndTime: "2025.12.12 12:12:10",
      cultureMethod: "划线",
      cultureCondition: "37℃",
      cultureResult: "",
      sampleAmount: "",
      cultureStatus: ""
    }),
    makeRow({
      id: "jc2",
      mediumName: "培养基2",
      updateByName: "张晓霞",
      cultureEndTime: "2025.12.12 12:12:10",
      cultureMethod: "涂布",
      cultureCondition: "37℃",
      cultureResult: "",
      sampleAmount: "",
      cultureStatus: ""
    })
  ]);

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
    if(column?.property === "mediumCode" && tableKey === "inoculation") return "tp-dynamic-header";
    return "";
  };

  // 格式化单元格内容
  const formatCell = (val) => {
    if (Array.isArray(val)) return val.join(",");
    return val ?? "";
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
  const ensureDynamicFields = (row, cols) => {
    cols.forEach((c) => {
      if (!(c.prop in row)) row[c.prop] = c.defaultValue ?? "";
    });
  };

  // 新增/编辑/保存/删除（通用逻辑：三张表复用）
  const handleAdd = (tableKey) => {
    const s = getTableState(tableKey);
    let newRowData = { __editing: true, applyId: props.sampleData?.id ?? null };
    
    // 如果是培养观察表格，需要填充选中接种行的ID
    if (tableKey === "culture") {
      if (!selected.inoculation) {
        ElMessage.warning("请先选择接种行");
        return;
      }
      newRowData.inoculationId = selected.inoculation.id;
    }
    
    const newRow = makeRow(newRowData);
    ensureDynamicFields(newRow, s.cols.value);
    normalizeRowForEdit(newRow, s.cols.value);
    s.data.value.push(newRow);
    selected[s.selectedKey] = newRow;
  };

  const handleEdit = (tableKey) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
    normalizeRowForEdit(row, s.cols.value);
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
    const { __editing, status, ...payload } = row;
    
    // 处理动态字段：多选数组转逗号字符串
    smearDynamicCols.value.forEach((col) => {
      if (!col?.prop) return;
      if (!col?.multiple) return;
      payload[col.prop] = joinToCommaString(row[col.prop]);
    });
    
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
    
    // 调试信息：确认包含培养基相关字段
    console.log('接种保存载荷:', {
      mediumId: payload.mediumId,
      mediumName: payload.mediumName,
      mediumCode: payload.mediumCode,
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
        ElMessage.success("删除成功");
        // 从本地数据中移除
        s.data.value = s.data.value.filter((r) => r.id !== row.id);
        selected[s.selectedKey] = null;
        
        // 如果删除的是接种行，需要清空培养观察数据
        if (tableKey === "inoculation") {
          cultureData.value = [];
          selected.culture = null;
        }
      } else {
        ElMessage.error(res?.message || "删除失败");
      }
    } catch (error) {
      if (error !== "cancel") {
        console.error(`删除${tableKey}数据失败:`, error);
        ElMessage.error("删除失败");
      }
    }
  };

  // 操作处理（警告与危急值打开弹框；报阳/取消报阳当前先示例提示）
  const handleOpCommand = (tableKey, cmd) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");

    const saveApiByTableKey = {
      smear: tp_save,
      inoculation: jz_save,
      culture: pygc_save
    };

    const setPositive = async (isPositive) => {
      const saveApi = saveApiByTableKey[tableKey];
      if (!saveApi) return;
      const res = await saveApi([
        {
          id: row.id,
          isPositive
        }
      ]);
      const ok = res?.code === 200 || res?.code === 0;
      if (ok) {
        ElMessage.success(isPositive ? "报阳成功" : "取消报阳成功");
        refreshTableData(tableKey);
      }
    };

    if (cmd === "warn") {
      // 警告与危急值：
      // - 涂片表格：dateType: "TP"，itemResultId: 传当前选中涂片结果行 id
      // - 接种表格：dateType: "JZ"，itemResultId: 传当前选中接种结果行 id  
      // - 培养观察表格：dateType: "PY"，itemResultId: 传当前选中培养观察结果行 id
      let dateType = "";
      if (tableKey === "smear") dateType = "TP";
      else if (tableKey === "inoculation") dateType = "JZ";
      else if (tableKey === "culture") dateType = "PY";
      
      dialogJgywjzRef.value?.open({ dateType, itemResultId: row.id });
      return;
    }
    if (cmd === "positive") { //报阳
      setPositive(1);
    }
    if (cmd === "cancel_positive") { //取消报阳
      setPositive(0);
    }
  };

  const handleAutoAddInoculation = async () => {
    try {
      // 调用自动新增接种接口
      const res = await jz_autoAddList({
         groupId: props.groupId ?? null,
        sampleId: props.sampleData?.id ?? null
      });
      const ok = res?.code === 0 || res?.code === 200;
      if (ok) {
        ElMessage.success("自动新增接种成功");
        // 刷新接种表格数据
        await refreshTableData("inoculation");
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
          smearData.value = res.data.map(item => {
            const row = makeRow({ ...item, __editing: false });
            ensureDynamicFields(row, smearDynamicCols.value);
            return row;
          });
        }
      } else if (tableKey === "inoculation") {
        // 刷新接种数据
        const res = await jz_list({
        groupId: props.groupId ?? null,
        sampleId: props.sampleData?.id ?? null
        });
        const ok = res?.code === 0 || res?.code === 200;
        if (ok && Array.isArray(res?.data)) {
          inoculationData.value = res.data.map(item => {
            const row = makeRow({ ...item, __editing: false });
            ensureDynamicFields(row, inoculationDynamicCols.value);
            return row;
          });
        }
      } else if (tableKey === "culture") {
        // 刷新培养观察数据（需要根据选中的接种行）
        if (selected.inoculation) {
          await loadCultureByInoculation(selected.inoculation);
        }
      }
    } catch (error) {
      console.error(`刷新${tableKey}数据失败:`, error);
    }
  };

  // 联动：点击接种表行 -> 刷新培养观察表数据
  const handleInoculationCurrentChange = async (row) => {
    selected.inoculation = row;
    if (!row) {
      cultureData.value = [];
      selected.culture = null;
      return;
    }
    await loadCultureByInoculation(row);
  };

  const loadCultureByInoculation = async (row) => {
    try {
      // 根据接种行ID查询培养观察数据
      const res = await pygc_list({ 
        inoculationId: row.id ,
        groupId: props.groupId ?? null,
        sampleId: props.sampleData?.id ?? null
      });
      const ok = res?.code === 0 || res?.code === 200;
      
      if (ok && Array.isArray(res?.data)) {
        cultureData.value = res.data.map(item => {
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
      
      // 选中第一行
      selected.culture = cultureData.value[0] || null;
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
      selected.culture = cultureData.value[0] || null;
    }
  };

  const loadDynamicCols = async () => {
    try {
      // 查询涂片动态列属性：tableType: 'TP'
      const tpRes = await tab_column_property({ tableType: "TP" ,sampleId:props.sampleData?.id});
      const tpOk = tpRes?.code === 0 || tpRes?.code === 200;
      const tpList = tpOk && Array.isArray(tpRes?.data) && tpRes.data.length ? tpRes.data : [];
      smearDynamicCols.value = mapApiColsToUiCols(tpList);

      // 查询接种动态列属性：tableType: 'JZ'
      const jzRes = await tab_column_property({ tableType: "JZ",sampleId:props.sampleData?.id });
      const jzOk = jzRes?.code === 0 || jzRes?.code === 200;
      const jzList = jzOk && Array.isArray(jzRes?.data) && jzRes.data.length ? jzRes.data : [];
      inoculationDynamicCols.value = mapApiColsToUiCols(jzList);

      // 查询培养观察动态列属性：tableType: 'PY'
      const pyRes = await tab_column_property({ tableType: "PY",sampleId:props.sampleData?.id });
      const pyOk = pyRes?.code === 0 || pyRes?.code === 200;
      const pyList = pyOk && Array.isArray(pyRes?.data) && pyRes.data.length ? pyRes.data : [];
      cultureDynamicCols.value = mapApiColsToUiCols(pyList);

      // 确保现有数据的动态字段存在
      smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
      inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
      cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
    } catch (error) {
      console.error("获取动态列失败:", error);
     smearDynamicCols.value = []
     inoculationDynamicCols.value = []
     cultureDynamicCols.value = []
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
            return { label: String(v), value: String(v) };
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
        refreshTableData("inoculation"),
        // 培养观察数据需要根据选中的接种行，这里不强制刷新
      ]);
    } catch (error) {
      console.error("刷新所有表格数据失败:", error);
    }
  };

  const pyjList = ref([])
  const getPyjList = () => {
    jz_pubCulture_list({
      pageNum:1,
      pageSize:999,
      status:1
    }).then((res) => {
      if(res?.code === 0 || res?.code === 200){
        pyjList.value = res.data.map((item) => {
          return {
            ...item,
            mediumId:item.id,
           mediumName:item.tname,
          mediumCode:item.userCode
          }
        }) || [];
      }
    })
  }

  // 处理培养基选择变化
  const handleMediumChange = (mediumCode, row) => {
    console.log('培养基选择变化:', { mediumCode, rowBefore: { ...row } });
    
    if (!mediumCode) {
      // 如果清空选择，清空相关字段
      row.mediumId = '';
      row.mediumName = '';
      row.mediumCode = '';
      console.log('清空培养基选择');
      return;
    }
    
    // 根据mediumCode查找对应的培养基信息
    const selectedMedium = pyjList.value.find(item => item.mediumCode === mediumCode);
    console.log('查找的培养基:', selectedMedium);
    
    if (selectedMedium) {
      // 将选中的培养基信息填充到当前行
      row.mediumId = selectedMedium.mediumId;
      row.mediumName = selectedMedium.mediumName;
      row.mediumCode = selectedMedium.mediumCode;
      console.log('填充培养基信息后:', { 
        mediumId: row.mediumId,
        mediumName: row.mediumName,
        mediumCode: row.mediumCode
      });
    } else {
      console.warn('未找到对应的培养基:', mediumCode);
    }
  };

  // 监听sampleData变化，重新加载数据
  watch(() => [props.groupId, props.sampleData?.id], async (newVal, oldVal) => {
    // 只有当sampleData存在且id发生变化时才重新加载
    if (newVal?.id && newVal?.id !== oldVal?.id) {
      getPyjList()
      await loadDynamicCols();
      await refreshAllData();
    }
  }, { immediate: false, deep: true });

  // 页面初始化
  onMounted(async () => {
    getPyjList()
    await loadDynamicCols();
    await refreshAllData();
  });
</script>
<style scoped lang="scss">
  .left{
    border-right: 1px solid #E7E7E7;
  }
.right{
  background: #F9FAFB;
}
 :deep(.tp-dynamic-header .cell) {
   color: #0b5cff;
 }

 :deep(.tp-tabs .el-tabs__nav-wrap::after) {
   height: 1px;
 }
</style>