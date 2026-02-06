<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-hidden pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
             <!-- 涂片（进入页面即展示） -->
          <div class="section flex-1">
            <div class="flex items-center justify-between mb-2">
              <div class="text-base font-semibold">涂片结果查看</div>
            </div>

            <el-table
              :data="smearData"
              border
              height="220"
              highlight-current-row
            >
              <el-table-column label="状态" width="120" align="center">
                <template #default="{ row }">
                  <div class="flex items-center justify-center">
                    <img :src="jgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCritical == 1" :src="wjIcon" class="w-4 h-4" alt="" />
                    <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCriticalSent === 1" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 1" :src="yangIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 0" :src="yinIcon" class="w-4 h-4" alt="" />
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
          <div class="section flex-1 mt-2">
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
                    <img :src="jgIcon" class="w-4 h-4" alt="" />
                    <img :src="wjIcon" class="w-4 h-4" alt="" />
                    <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <img :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img :src="yangIcon" class="w-4 h-4" alt="" />
                    <img :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="mediumName" label="培养基" min-width="120" />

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
          <div class="section flex-1 mt-2">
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
                    <img :src="jgIcon" class="w-4 h-4" alt="" />
                    <img :src="wjIcon" class="w-4 h-4" alt="" />
                    <img :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <img :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img :src="yangIcon" class="w-4 h-4" alt="" />
                    <img :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="observationProcess" label="检验过程" min-width="120" />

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

          <!-- 底部占位：细菌评语 / 审核意见 -->
          <XjpyAndShyj
            v-model:germComment="xjForm.germComment"
            v-model:resistance="xjForm.resistance"
            v-model:auditComment="xjForm.auditComment"
            :operatorUser="xjForm.operatorUser"
            :operate-time="xjForm.operatorTime"
            :drug-phenotype-options="xjForm.drugPhenotypeOptions"
            @save-germComment="handleSaveComment"
            @save-auditComment="handleSaveReview"
          />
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
  import DialogJgywjz from "../Tab_tp_jz_py/components/dialog_jgywjz.vue";
  import XjpyAndShyj from "../xjpy_and_shyj.vue";
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
  import {
     tab_column_property, //查询 table 下的列表的列属性
     tp_list ,//涂片列表
     jz_list,//接种列表
     jz_delete,//接种删除
     jz_save,//接种保存
     jz_autoAddList,//接种-自动新增接种
     pygc_list,//培养观察列表
     pygc_delete,//培养观察删除
     pygc_save,//培养观察保存
     xjpy_query,//细菌评语 查询
     xjpy_save,//细菌评语 保存
     shyj_query,//审核意见 查询
     shyj_save,//审核意见 保存

    } from "@/api/server/ybjy/ybjy_right_wsw.js";

  // props
  const props = defineProps({
    sampleData: { type: Object, default: null },
    showGraphInfo: {
    type: Boolean,
    default: false
  }
  });

  // 图片列表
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
      url: sampleImg
    }
  ]);

  // 弹框：警告与危急值（三个表共用）
  const dialogJgywjzRef = ref(null);

  // 选中行
  const selected = reactive({
    smear: null,
    inoculation: null,
    culture: null
  });


  // 行数据构造函数
  const makeRow = (base = {}) => {
    return {
      id: base.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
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
    return "";
  };

  // 格式化单元格内容
  const formatCell = (val) => {
    if (Array.isArray(val)) return val.join(",");
    return val ?? "";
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
    const newRow = makeRow({ __editing: true });

    // 接种新增：不需要接口默认值，新增空白行即可
    if (tableKey === "inoculation") ensureDynamicFields(newRow, s.cols.value, false);
    else ensureDynamicFields(newRow, s.cols.value);

    if (tableKey === "inoculation" || tableKey === "culture") normalizeRowForEdit(newRow, s.cols.value);

    s.data.value.push(newRow);
    selected[s.selectedKey] = newRow;
  };

  const handleEdit = (tableKey) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;

    if (tableKey === "inoculation" || tableKey === "culture") normalizeRowForEdit(row, s.cols.value);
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

      // ==================== 接种（JZ）：jz_delete 删除（逻辑参照 Tab_tp） ====================
      if (tableKey === "inoculation") {
        const res = await jz_delete({ ids: [row.id] });
        if (res?.code === 0 || res?.code === 200) {
          ElMessage.success("删除成功");
          await refreshInoculationList();
        } else {
          ElMessage.error(res?.message || "删除失败");
        }
        return;
      }

      if (tableKey === "culture") {
        const res = await pygc_delete({ ids: [row.id] });
        if (res?.code === 0 || res?.code === 200) {
          ElMessage.success("删除成功");
          await refreshCultureList(selected.inoculation);
        } else {
          ElMessage.error(res?.message || "删除失败");
        }
        return;
      }

      s.data.value = s.data.value.filter((r) => r.id !== row.id);
      selected[s.selectedKey] = null;
      if (tableKey === "inoculation") {
        cultureData.value = [];
        selected.culture = null;
      }
      ElMessage.success("删除成功(示例)");
    } catch {
      // cancelled
    }
  };

  // 操作处理（警告与危急值打开弹框；报阳/取消报阳当前先示例提示）
  const handleOpCommand = (tableKey, cmd) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");

    if (cmd === "warn") {
      const dateType = tableKey === "smear" ? "TP" : tableKey === "inoculation" ? "JZ" : "PYGC";
      dialogJgywjzRef.value?.open({ dateType, itemResultId: row.id });
      return;
    }
    if (cmd === "positive") {
      ElMessage.success("报阳(示例)：" + row.id);
      return;
    }
    if (cmd === "cancel_positive") {
      ElMessage.success("取消报阳(示例)：" + row.id);
    }
  };


// 自动新增接种
  const handleAutoAddInoculation = () => {
    ElMessage.success("自动新增接种(示例)");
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


// mock涂片的列表数据
  const mockTpListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 10001,
          stainingProcess: "涂片",
          examiner: "王小明",
          examineTime: "2026-02-05 09:30:00",
          stainMethod: "KOH染色",
          stainJudge: "成功",
          smearResult: "未见异常",
          fungalSmear: "未发现",
          mycobacteriaSmear: "未发现",
          alertLevel: "1",
          alertLevelName: "一级"
        }
      ],
      timestamp: Date.now()
    };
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

     // mock涂片的列属性
  const mockTpColumnPropertyResp = () => {
    return {
      code: 200,
      message: "",
      data: [
        {
          columnName: "染色方法",
          property: "stainMethod",
          type: 1,
          commonList: [{ result: "KOH染色" }, { result: "革兰氏染色" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "KOH染色"
        },
        {
          columnName: "染色判定",
          property: "stainJudge",
          type: 1,
          commonList: [{ result: "成功" }, { result: "失败" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "成功"
        },
        {
          columnName: "涂片结果",
          property: "smearResult",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: ""
        },
        {
          columnName: "真菌涂片",
          property: "fungalSmear",
          type: 1,
          commonList: [{ result: "未发现" }, { result: "发现" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "未发现"
        },
        {
          columnName: "结核杆菌涂片",
          property: "mycobacteriaSmear",
          type: 1,
          commonList: [{ result: "未发现" }, { result: "发现" }],
          multipliedResultFlag: 1,
          emptyFlag: 1,
          defaultValue: "未发现"
        }
      ],
      timestamp: Date.now()
    };
  };

  // 获取涂片的列属性
  const refreshSmearDynamicCols = async () => {
    try {
      const res = await tab_column_property({ tableType: "TP" });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : mockTpColumnPropertyResp().data;
      smearDynamicCols.value = mapApiColsToUiCols(list);
      smearData.value.forEach((r) => ensureSmearDynamicFields(r, smearDynamicCols.value));
    } catch (error) {
      console.error("获取涂片动态列失败:", error);
      smearDynamicCols.value = mapApiColsToUiCols(mockTpColumnPropertyResp().data);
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
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1
      });
      const ok = res?.code === 0 || res?.code === 200;
      const apiList = ok && Array.isArray(res?.data) ? res.data : [];
      const list = apiList.length ? apiList : mockTpListResp().data;
      smearData.value = list.map(mapApiRowToUiRow);
    } catch (error) {
      console.error("获取涂片列表失败:", error);
      smearData.value = mockTpListResp().data.map(mapApiRowToUiRow);
    }
  };

  // mock接种列属性
  const mockJzColumnPropertyResp = () => {
    return {
      code: 200,
      message: "",
      data: [
        {
          columnName: "培养方法",
          property: "inoculationMethod",
          type: 1,
          commonList: [{ result: "划线" }, { result: "涂布" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "为单位"
        },
        {
          columnName: "培养条件",
          property: "cultureConditions",
          type: 1,
          commonList: [{ result: "37℃" }, { result: "厌氧" }],
          multipliedResultFlag: 1,
          emptyFlag: 1,
          defaultValue: "问问"
        },
        {
          columnName: "培养结果",
          property: "cultureResult",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "委任为"
        },
        {
          columnName: "样本量",
          property: "sampleVolume",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "很容易"
        },
        {
          columnName: "培养性状",
          property: "cultureCharacteristics",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "二恶"
        }
      ],
      timestamp: Date.now()
    };
  };

  // 查询接种列属性
  const refreshInoculationDynamicCols = async () => {
    try {
      const res = await tab_column_property({ tableType: "JZ" });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : mockJzColumnPropertyResp().data;
      inoculationDynamicCols.value = mapApiColsToUiCols(list);
      inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
    } catch (error) {
      console.error("获取接种动态列失败:", error);
      inoculationDynamicCols.value = mapApiColsToUiCols(mockJzColumnPropertyResp().data);
      inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
    }
  };

  //mock接种列表数据
  const mockJzListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 20001,
          applyId: 0,
          isCritical: 0,
          isCriticalSent: 0,
          isPositive: 0,
          mediumId: 0,
          mediumCode: "",
          mediumName: "培养基1",
          inoculationMethod: "划线",
          cultureConditions: "37℃",
          cultureResult: "的风格",
          sampleVolume: "的风格",
          cultureCharacteristics: "多个",
          bottleType: "对方如果",
          bottleBarcode: "",
          cultureDuration: "",
          cultureEndTime: "2025.12.12 12:12:10",
          cultureNumber: "",
          instrumentSampleNo: "",
          instrumentPosition: "",
          cultureDescription: "",
          createById: 0,
          createByName: "",
          updateById: 0,
          updateByName: "张晓霞",
          isDelete: 0,
          orgId: 0
        },
        {
          id: 20002,
          applyId: 0,
          isCritical: 0,
          isCriticalSent: 0,
          isPositive: 0,
          mediumId: 0,
          mediumCode: "",
          mediumName: "培养基2",
          inoculationMethod: "涂布",
          cultureConditions: "37℃",
          cultureResult: "",
          sampleVolume: "",
          cultureCharacteristics: "",
          bottleType: "",
          bottleBarcode: "",
          cultureDuration: "",
          cultureEndTime: "2025.12.12 12:12:10",
          cultureNumber: "",
          instrumentSampleNo: "",
          instrumentPosition: "",
          cultureDescription: "",
          createById: 0,
          createByName: "",
          updateById: 0,
          updateByName: "张晓霞",
          isDelete: 0,
          orgId: 0
        }
      ],
      timestamp: Date.now()
    };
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
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1,
        drugSensitiveGroupId: ""
      });
      const ok = res?.code === 0 || res?.code === 200;
      const apiList = ok && Array.isArray(res?.data) ? res.data : [];
      const list = apiList.length ? apiList : mockJzListResp().data;
      inoculationData.value = list.map(mapApiInoculationRowToUiRow);
    } catch (error) {
      console.error("获取接种列表失败:", error);
      inoculationData.value = mockJzListResp().data.map(mapApiInoculationRowToUiRow);
    }
  };

  // mock培养观察表格列属性
  const mockPygcColumnPropertyResp = () => {
    return {
      code: 200,
      message: "",
      data: [
        {
          columnName: "报告值1",
          property: "reportValueOne",
          type: 1,
          commonList: [{ result: "37℃" }, { result: "厌氧" }],
          multipliedResultFlag: 1,
          emptyFlag: 1,
          defaultValue: "wrw4"
        },
        {
          columnName: "报告值2",
          property: "reportValueTwo",
          type: 1,
          commonList: [{ result: "37℃" }, { result: "厌氧" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "werwr"
        },
        {
          columnName: "报告值3",
          property: "reportValueThree",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "fwsf"
        },
        {
          columnName: "报告值4",
          property: "reportValueFour",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "424"
        },
        {
          columnName: "报告值5",
          property: "reportValueFive",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: ""
        }
      ],
      timestamp: Date.now()
    };
  };

  // mock培养观察列数据
  const mockPygcListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 30001,
          inoculationId: 20001,
          isCritical: 0,
          isCriticalSent: 0,
          isPositive: 0,
          observationProcess: "培养观察",
          reportValueOne: "wrw4",
          reportValueTwo: "werwr",
          reportValueThree: "fwsf",
          reportValueFour: "424",
          reportValueFive: "",
          createById: 0,
          createByName: "",
          updateById: 0,
          updateByName: "",
          isDelete: 0,
          orgId: 0
        }
      ],
      timestamp: Date.now()
    };
  };

  // 查询培养观察表格列属性
  const refreshCultureDynamicCols = async () => {
    try {
      const res = await tab_column_property({ tableType: "PYGC" });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : mockPygcColumnPropertyResp().data;
      cultureDynamicCols.value = mapApiColsToUiCols(list);
      cultureData.value.forEach((r) => ensureDynamicFields(r, cultureDynamicCols.value));
    } catch (error) {
      console.error("获取培养观察动态列失败:", error);
      cultureDynamicCols.value = mapApiColsToUiCols(mockPygcColumnPropertyResp().data);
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
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1,
        drugSensitiveGroupId: ""
      });
      const ok = res?.code === 0 || res?.code === 200;
      const apiList = ok && Array.isArray(res?.data) ? res.data : [];
      const list = apiList.length ? apiList : mockPygcListResp().data;
      const filtered = (list || []).filter((x) => String(x?.inoculationId) === String(inoculationId));

      cultureData.value = filtered.map(mapApiCultureRowToUiRow);
      selected.culture = cultureData.value[0] || null;
    } catch (error) {
      console.error("获取培养观察列表失败:", error);
      const list = mockPygcListResp().data;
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

  // 细菌评语
  const xjForm = reactive({
    germComment: "如果i如果",
    resistance: "ESBL",
    auditComment: "5345",
    drugPhenotypeOptions: [
      { label: "ESBL", value: "ESBL" },
      { label: "CRE", value: "CRE" }
    ],
    operatorUser: "迪丽热巴·迪力木拉提提",
    operatorTime: "2025.12.12 12:00:01"
  });
  // 细菌评语/审核意见：接口记录主键 id（保存时需要回传）
  const xjMeta = reactive({
    germCommentId: 0,
    auditCommentId: 0
  });

// 细菌评语查询：xjpy_query({ sampleId, startTime:'', endTime:'' })
  // 回显字段映射：germComment -> xjForm.comment，resistance[0] -> xjForm.drugPhenotype，operatorUser/operatorTime -> 底部操作者信息
  const refreshXjpy = async () => {
    const sampleId = props.sampleData?.sampleId ?? 1;
    if (!sampleId) return;

    try {
      const res = await xjpy_query({ sampleId, startTime: "", endTime: "" });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "细菌评语查询失败");

      const d = res?.data || {};
      xjMeta.germCommentId = d?.id ?? 0;
      xjForm.germComment = d?.germComment ?? "";

      const firstResistance = Array.isArray(d?.resistance) ? d.resistance[0] : null;
      xjForm.resistance = firstResistance?.code ?? firstResistance?.name ?? "";

      xjForm.operatorUser = d?.operatorUser ?? xjForm.operatorUser;
      xjForm.operatorTime = d?.operatorTime ?? xjForm.operatorTime;
    } catch (e) {
      console.error("细菌评语查询失败:", e);
      ElMessage.error("细菌评语查询失败");
    }
  };

  // 审核意见查询：shyj_query({ sampleId, startTime:'', endTime:'' })
  // 回显字段映射：auditComment -> xjForm.auditComment
  const refreshShyj = async () => {
    const sampleId = props.sampleData?.sampleId ?? 1;
    if (!sampleId) return;

    try {
      const res = await shyj_query({ sampleId, startTime: "", endTime: "" });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "审核意见查询失败");

      const d = res?.data || {};
      xjMeta.auditCommentId = d?.id ?? 0;
      xjForm.auditComment = d?.auditComment ?? "";

      // 两个接口都可能返回操作者信息，这里用“有值则覆盖”的方式兜底展示
      xjForm.operatorUser = d?.operatorUser ?? xjForm.operatorUser;
      xjForm.operatorTime = d?.operatorTime ?? xjForm.operatorTime;
    } catch (e) {
      console.error("审核意见查询失败:", e);
      ElMessage.error("审核意见查询失败");
    }
  };

  // 统一刷新底部“细菌评语/审核意见”区域
  const refreshXjpyAndShyj = async () => {
    await refreshXjpy();
    await refreshShyj();
  };

  // 保存细菌评语：xjpy_save({ id, germComment, resistance:[{code,name}] })
  // - id：来自 xjpy_query 返回的 data.id
  // - germComment：细菌评语输入框
  // - resistance：耐药表型（本页面单选，下发为数组）
  const handleSaveComment = async (payloadFromChild) => {
    try {
      // payloadFromChild: { germComment, resistance }（来自 xjpy_and_shyj.vue 的 emit）
      const selectedValue = payloadFromChild.resistance;
      const opt = (xjForm.drugPhenotypeOptions || []).find((o) => o?.value === selectedValue);
      const resistance = selectedValue
        ? [{ code: String(selectedValue), name: opt?.label ?? String(selectedValue) }]
        : [];

      const payload = {
        id: xjMeta.germCommentId ?? 0,
        germComment: payloadFromChild.germComment,
        resistance
      };

      const res = await xjpy_save(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "保存失败");

      ElMessage.success("保存成功");
      refreshXjpy();
    } catch (e) {
      console.error("保存细菌评语失败:", e);
      ElMessage.error("保存失败");
    }
  };

  // 保存审核意见：shyj_save({ id, auditComment })
  // - id：来自 shyj_query 返回的 data.id
  // - auditComment：审核意见文本
  const handleSaveReview = async (payloadFromChild) => {
    try {
      // payloadFromChild: { auditComment }（来自 xjpy_and_shyj.vue 的 emit）
      const payload = {
        id: xjMeta.auditCommentId ?? 0,
        auditComment: payloadFromChild.auditComment
      };

      const res = await shyj_save(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "保存失败");

      ElMessage.success("保存成功");
      refreshShyj();
    } catch (e) {
      console.error("保存审核意见失败:", e);
      ElMessage.error("保存失败");
    }
  };

  watch(
    () => [props.sampleData?.groupId, props.sampleData?.sampleId],
    () => {

      refreshSmearList();
      refreshInoculationList();
      refreshCultureDynamicCols();
     refreshXjpyAndShyj();
      if (selected.inoculation) refreshCultureList(selected.inoculation);
    }
  );

  onMounted(async () => {
    await refreshSmearDynamicCols();
    await refreshSmearList();
    await refreshInoculationDynamicCols();
    await refreshInoculationList();
    await refreshCultureDynamicCols();
    await refreshXjpyAndShyj();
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