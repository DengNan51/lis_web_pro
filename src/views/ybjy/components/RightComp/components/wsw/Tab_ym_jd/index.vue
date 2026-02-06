<template>
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-hidden pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
               <!-- 鉴定 -->
          <div class="section flex-1">
            <div class="flex items-center justify-between mb-2">
              <div class="text-base font-semibold">鉴定</div>
              <div class="flex items-center gap-1">
                <el-button type="primary" @click="handleIdAdd">新增</el-button>
                <el-button type="primary" @click="handleIdEdit">编辑</el-button>
                <el-button type="primary" @click="handleIdSave">保存</el-button>
                <el-button type="danger" plain @click="handleIdDelete">删除</el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleIdOpCommand(cmd)">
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
              :data="idData"
              border
              height="220"
              highlight-current-row
              @current-change="(row) => (selected.id = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'id')"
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
                <el-table-column prop="aa" label="药敏组" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                        <el-select
                        v-model="row.aa"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                       <el-option value="1" label="hah"></el-option>
                       <el-option value="2" label="hah"></el-option>
                      </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.aa }}</span>
                  </template>
                </template>
              </el-table-column>
               <el-table-column prop="aa" label="微生物" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                        <el-select
                        v-model="row.aa"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                       <el-option value="1" label="hah"></el-option>
                       <el-option value="2" label="hah"></el-option>
                      </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.aa }}</span>
                  </template>
                </template>
              </el-table-column>
               <el-table-column prop="aa" label="革兰氏染色" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                        <el-select
                        v-model="row.aa"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                       <el-option value="1" label="hah"></el-option>
                       <el-option value="2" label="hah"></el-option>
                      </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.aa }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column v-for="col in idDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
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
              <el-table-column prop="checker" label="检验者" width="120" />
              <el-table-column prop="checkTime" label="检验时间" width="170" />
            </el-table>
          </div>

          <!-- 药敏 -->
          <div class="section flex-1 mt-2">
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <div class="text-base font-semibold">药敏</div>
                <el-checkbox v-model="astAutoCalc">自动计算</el-checkbox>
              </div>
              <div class="flex items-center gap-1">
                <el-select v-model="defaultAstType" class="w-48" placeholder="选择默认抗生素" @change="handleDefaultAstTypeChange">
                  <el-option
                    v-for="opt in defaultAstOptions"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
                <el-button type="primary" @click="openKssDialog">+抗生素</el-button>
                <el-button type="primary" @click="handleAstEdit">编辑</el-button>
                <el-button type="primary" @click="handleAstSave">保存</el-button>
                <el-button type="danger" plain @click="handleAstDelete">删除</el-button>
              </div>
            </div>

            <el-table
              :data="astData"
              border
              height="240"
              highlight-current-row
              @current-change="(row) => (selected.ast = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'ast')"
            >
              <el-table-column prop="antibioticName" label="抗生素名称" min-width="140" />
              <el-table-column prop="experimentType" label="实验类型" min-width="90" />
              <el-table-column prop="paperConcentration" label="纸片浓度" min-width="90" />

              <el-table-column prop="reportValue" label="报告值" min-width="110">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-input v-model="row.reportValue" class="w-full" />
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
                      <el-option label="S" value="S" />
                      <el-option label="I" value="I" />
                      <el-option label="R" value="R" />
                    </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.sensitivityStatus ?? "" }}</span>
                  </template>
                </template>
              </el-table-column>

              <el-table-column prop="instrumentResult" label="仪器结果" min-width="110" />
              <el-table-column prop="unit" label="单位" min-width="80" />
              <el-table-column prop="referenceRange" label="参考范围" min-width="160" />

              <el-table-column prop="detectionMethod" label="检测方法" min-width="110" />

                 <el-table-column prop="alertLevel" label="警示级别" min-width="110">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-select v-model="row.alertLevel" class="w-full" placeholder="请选择" clearable>
                      <el-option label="S" value="S" />
                      <el-option label="I" value="I" />
                      <el-option label="R" value="R" />
                    </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.alertLevel ?? "" }}</span>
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
                  <el-checkbox v-if="row.__editing" v-model="row.isReported" />
                  <span v-else>{{ row.isReported ? "√" : "" }}</span>
                </template>
              </el-table-column>

              <el-table-column prop="lastTestTime" label="前值检验日期" min-width="120" />
              <el-table-column prop="lastValue" label="前值结果" min-width="110" />
              <el-table-column prop="lastTestCompare" label="前值比对" min-width="110" />
              <el-table-column prop="lastTestCompareSensitivity" label="前值比对敏感状态" min-width="140" />
              <el-table-column prop="checkTime" label="检验时间" min-width="170" />
            </el-table>

            <KssAddDialog ref="kssDialogRef" @confirm="handleKssConfirm" />
          </div>
          </div>
          <!-- 底部：细菌评语 / 审核意见 -->
          <XjpyAndShyj
            v-model:comment="xjForm.comment"
            v-model:drugPhenotype="xjForm.drugPhenotype"
            v-model:review="xjForm.review"
            :operator="xjForm.operator"
            :operate-time="xjForm.operateTime"
            :drug-phenotype-options="xjForm.drugPhenotypeOptions"
            @save-comment="handleSaveComment"
            @save-review="handleSaveReview"
          />
        </div>
      </div>

      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
    </div>

    <div v-if="props.showGraphInfo" class="right w-1/4 h-full overflow-hidden min-w-0">
       <ImageComp :image-list="imageList" />
    </div>
  </div>
</template>

<script setup>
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
  import KssAddDialog from "./kss_add_dialog.vue";
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
   import {
    tab_column_property, // 查询 table 下的列表的列属性
    jd_list, // 鉴定列表
    jd_delete, // 鉴定删除
    jd_save, // 鉴定保存、
    jd_drugSensitive_list,//鉴定 查询药敏组
    jd_microListt,// 鉴定 通过药敏组查询微生物
    ym_list, // 药敏列表
    ym_delete, // 药敏删除
    ym_save, // 药敏保存、
    ym_defaultAntibiotic_list, // 药敏结果 默认抗生素列表（引用默认抗生素）
    ym_antibiotic_list,// 药敏结果 抗生素列表（+抗生素）
    ym_antibiotic_status,// 药敏结果 查询药敏状态
    xjpy_query,//细菌评语 查询
    xjpy_save,//细菌评语 保存
    shyj_query,//审核意见 查询
    shyj_save,//审核意见 保存
  } from "@/api/server/ybjy/ybjy_right_wsw.js";
  const props = defineProps({
    sampleData: { type: Object, default: null },
    showGraphInfo: {
    type: Boolean,
    default: false
  }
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
  const dialogJgywjzRef = ref();
  const kssDialogRef = ref();

  const selected = reactive({
    id: null,
    ast: null
  });

  const xjForm = reactive({
    comment: "",
    drugPhenotype: "",
    review: "",
    drugPhenotypeOptions: [
      { label: "ESBL", value: "ESBL" },
      { label: "CRE", value: "CRE" }
    ],
    operator: "迪丽热巴·迪力木拉提提",
    operateTime: "2025.12.12 12:00:01"
  });

  const makeRow = (base = {}) => {
    return {
      id: base.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      __editing: !!base.__editing,
      ...base
    };
  };

  const idDynamicCols = ref([]);
  const astDynamicCols = ref([]);

  const idData = ref([
    makeRow({
      id: "id1",
      checkProcess: "检验过程",
      checker: "张晓霞",
      checkTime: "2025.12.12 12:12:10",
        microbe: "",
        gramStain: "革兰氏染色",
        colonyCount: "",
        machineNo: "",
        resultDescription: ""
    })
  ]);

  const astAutoCalc = ref(true);
  const defaultAstType = ref("");
  const defaultAstOptions = [
    { label: "引入默认抗生素(全部)", value: "0" },
    { label: "引入默认抗生素(MIC)", value: "1" },
    { label: "引入默认抗生素(K-B)", value: "2" },
    { label: "引入默认抗生素(Etest)", value: "3" },
    { label: "引入默认抗生素(稀释法)", value: "4" }
  ];

  const astData = ref([
    {
      id: "ast1",
      __editing: false,
      antibioticId: "ab_1",
      antibioticName: "阿莫西林",
      experimentType: "MIC",
      paperConcentration: "MIC",
      reportValue: "424",
      sensitivityStatus: "",
      instrumentResult: "",
      unit: "",
      referenceRange: "",
      method: "",
      detectionMethod: "",
      alertNote: '',
      resultDescription: "",
      isReported: false,
      lastTestTime: "",
      lastValue: "",
      lastTestCompare: "",
      lastTestCompareSensitivity: "",
      checkTime: ""
    }
  ]);

  const dynamicPropMap = computed(() => {
    return {
      id: new Set(idDynamicCols.value.map((c) => c.prop)),
      ast: new Set(astDynamicCols.value.map((c) => c.prop))
    };
  });

  const getHeaderClass = ({ column }, tableKey) => {
    if (dynamicPropMap.value?.[tableKey]?.has(column?.property)) return "tp-dynamic-header";
    return "";
  };

  const formatCell = (val) => {
    if (Array.isArray(val)) return val.join(",");
    return val ?? "";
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
    const newRow = makeRow({ __editing: true, testProcess: "检验过程" });
    ensureDynamicFields(newRow, idDynamicCols.value);
    normalizeRowForEdit(newRow);
    idData.value.push(newRow);
    selected.id = newRow;
  };

  // 鉴定编辑：选中行激活编辑状态
  const handleIdEdit = () => {
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
    normalizeRowForEdit(row);
  };

  // 鉴定保存
  const handleIdSave = async () => {
    (idData.value || []).forEach((r) => (r.__editing = false));

    try {
      const payload = (idData.value || []).map((r) => {
        if (!r) return {};
        const { __editing, status, ...payload } = r;

        // 多选列：数组 -> 逗号字符串
        (idDynamicCols.value || []).forEach((col) => {
          if (!col?.prop) return;
          if (!col?.multiple) return;
          payload[col.prop] = joinToCommaString(payload[col.prop]);
        });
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
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");

    try {
      await ElMessageBox.confirm("确定删除该行吗？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });

      const res = await jd_delete({ ids: [row.id] });
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("删除成功");
        refreshList();
      } else {
        ElMessage.error(res?.message || "删除失败");
      }
    } catch {
      // cancelled
    }
  };

  const handleIdOpCommand = (cmd) => {
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");

    if (cmd === "warn") {
      dialogJgywjzRef.value?.open({ level: "warning", content: "", statusText: "未发送" });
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

  const handleAstEdit = () => {
    const row = selected.ast;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
    normalizeAstRowForEdit(row);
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
    return payload;
  };

  // 药敏保存
  const handleAstSave = async () => {
    const selectedId = selected.id;
    if (!selectedId) return ElMessage.warning("请先选择鉴定行");
    
    // 保存前清除所有编辑状态
    (astData.value || []).forEach((r) => (r.__editing = false));

    try {
      const payload = (astData.value || []).map((r) => ({
        ...buildAstRowPayload(r),
        microbeItemId: selectedId.id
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

      const res = await ym_delete({ ids: [row.id] });
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("删除成功");
        refreshAstList();
      } else {
        ElMessage.error(res?.message || "删除失败");
      }
    } catch {
      // cancelled
    }
  };

  const openKssDialog = () => {
    if (!selected.id) {
      ElMessage.warning("请先选择鉴定行");
      return;
    }
    kssDialogRef.value?.open(selected.id.id);
  };

  const handleKssConfirm = (rows) => {
    const list = Array.isArray(rows) ? rows : [];
    const existing = new Set(astData.value.map((r) => r.antibioticId));
    const toAdd = list
      .filter((r) => !existing.has(r.antibioticId))
      .map((r) => {
        const row = makeRow({
          __editing: true,
          ...r, // 直接使用接口返回的所有字段
          microbeItemId: selected.id.id // 添加鉴定行ID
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
    ElMessage.success(`保存(示例)：${payload.level}`);
  };

  const handleDialogSend = (payload) => {
    ElMessage.success(`发送危急值(示例)：${payload.level}`);
  };

  const handleSaveComment = () => {
    ElMessage.success("保存细菌评语(示例)");
  };

  const handleSaveReview = () => {
    ElMessage.success("保存审核意见(示例)");
  };

  // mock的动态列数据：当接口没数据/报错时用于兜底展示（便于你后续联调接口）
  const mockJdColumnPropertyResp = () => {
    return {
      code: 200,
      message: "",
      data: [
        {
          columnName: "菌落计数",
          property: "colonyCount",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "4444"
        },
        {
          columnName: "仪器上机号",
          property: "instrumentNo",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "23432"
        },
        {
          columnName: "结果说明",
          property: "resultDescription",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "23424"
        },
           {
          columnName: "再加一列",
          property: "resultDescription",
          type: 1,
          commonList: [{ result: "未发现" }, { result: "发现" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "未发现"
        },
      ]
    };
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

  //查询  动态列属性
  const refreshDynamicCols = async () => {
    try {
      // 动态列来源：tab_column_property({ tableType: 'JD' })
      // 返回字段与页面映射：
      // - columnName -> col.label
      // - property -> col.prop（也是表格行字段名）
      // - type/commonList/multipliedResultFlag -> 决定输入框/下拉、多选/单选、下拉选项
      const res = await tab_column_property({ tableType: "JD" });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : mockJdColumnPropertyResp().data;
      idDynamicCols.value = mapApiColsToUiCols(list);
      idData.value.forEach((r) => ensureDynamicFields(r, idDynamicCols.value));
    } catch (error) {
      console.error("获取鉴定动态列失败:", error);
      idDynamicCols.value = mapApiColsToUiCols(mockJdColumnPropertyResp().data);
      idData.value.forEach((r) => ensureDynamicFields(r, idDynamicCols.value));
    }
  };

  //mock的药敏列表数据
  const mockYmListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 10001,
          microbeItemId: selected.id?.id || 10001,
          antibioticId: 1,
          antibioticCode: "AB001",
          antibioticName: "阿莫西林",
          instrumentAntibioticCode: "INST001",
          experimentType: "MIC",
          paperConcentration: "10",
          reportValue: "2",
          sensitivityStatus: "S",
          instrumentResult: "2.5",
          unit: "μg/mL",
          referenceRange: "≤2",
          detectionMethod: "微量稀释法",
          alertLevel: "1",
          alertNote: "",
          resultDescription: "敏感",
          isReported: 1,
          createById: 1,
          createByName: "张三",
          updateById: 1,
          updateByName: "李四",
          isDelete: 0,
          orgId: 1,
          instrumentTime: "2026-02-05 10:30:00",
          lastValue: "1",
          lastTestTime: "2026-01-05 10:30:00",
          lastTestCompare: "上升",
          lastTestCompareSensitivity: "S"
        }
      ],
      timestamp: Date.now()
    };
  };

  //mock的列表数据
  const mockJdListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 10001,
          applyReportId: 1,
          isCritical: 0,
          isCriticalSent: 0,
          isPositive: 0,
          testProcess: "检验过程",
          microbeName: "大肠埃希菌",
          microbeCode: "E_COLI",
          microbeId: 1,
          microbeSize: "中等",
          drugSensitivityGroup: "肠杆菌科",
          instrumentId: 1,
          instrumentCode: "INST001",
          instrumentName: "仪器1",
          instrumentSampleNo: "SAMPLE001",
          identificationMethod: "生化鉴定",
          identificationResult: "阳性",
          colonyCount: "4444",
          gramStain: "阴性",
          identificationBottleType: "A型",
          resultDescription: "23424",
          instrumentTime: Date.now(),
          isOriginalInstrumentData: 0,
          createById: 1,
          createByName: "张三",
          updateById: 1,
          updateByName: "李四",
          isDelete: 0,
          orgId: 1,
          groupItemCode: "GROUP001",
          groupItemName: "组项1",
          groupItemId: 1
        }
      ],
      timestamp: Date.now()
    };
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
    const selectedId = selected.id;
    if (!selectedId) {
      astData.value = [];
      return;
    }

    try {
      const res = await ym_list({
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1,
        microbeItemId: selectedId.id
      });
      const list = res.data?.length ? res.data : mockYmListResp().data;
      astData.value = list.map(mapApiAstRowToUiRow);
    } catch (error) {
      console.error("获取药敏列表失败:", error);
      astData.value = mockYmListResp().data.map(mapApiAstRowToUiRow);
    }
  };

  //刷新鉴定列表
  const refreshList = async () => {
    try {
      const res = await jd_list({
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1
      });
      const list = res.data.length ? res.data : mockJdListResp().data;
      idData.value = list.map(mapApiRowToUiRow);
    } catch (error) {
      console.error("获取鉴定列表失败:", error);
      idData.value = mockJdListResp().data.map(mapApiRowToUiRow);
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

  const loadDynamicCols = async () => {
    await refreshDynamicCols();

    astDynamicCols.value = [
      { prop: "reportValue", label: "报告值" },
      { prop: "sensitivityStatus", label: "敏感状态" },
      { prop: "alertNote", label: "结果警示备注" },
      { prop: "resultDescription", label: "结果说明" },
      { prop: "isReported", label: "是否报告" }
    ];
  };

  // 处理默认抗生素类型选择变化
  const handleDefaultAstTypeChange = async (value) => {
    if (!value || !selected.id) {
      ElMessage.warning("请先选择鉴定行");
      return;
    }

    try {
      const res = await ym_defaultAntibiotic_list({
        sensitivityId: null, // 暂时传空
        experimentalType: value
      });

      if (res?.code === 0 || res?.code === 200) {
        const antibiotics = res.data || [];
        if (antibiotics.length === 0) {
          ElMessage.info("该类型下暂无默认抗生素");
          return;
        }

        // 将接口返回的数据转换为药敏表格行格式
        const newRows = antibiotics.map((antibiotic) => {
          const row = makeRow({
            __editing: true, // 新增行为编辑状态
            ...antibiotic, // 直接使用接口返回的字段
            microbeItemId: selected.id.id // 添加鉴定行ID
          });
          return row;
        });

        // 过滤掉已存在的抗生素（根据antibioticId）
        const existingIds = new Set(astData.value.map(r => r.antibioticId));
        const toAdd = newRows.filter(row => !existingIds.has(row.antibioticId));

        if (toAdd.length > 0) {
          astData.value.push(...toAdd);
          selected.ast = toAdd[toAdd.length - 1]; // 选中最后一行新增的数据
          ElMessage.success(`成功添加 ${toAdd.length} 个抗生素`);
        } else {
          ElMessage.info("所选抗生素已存在");
        }
      } else {
        ElMessage.error(res?.message || "获取默认抗生素失败");
      }
    } catch (error) {
      console.error("获取默认抗生素失败:", error);
      // 如果接口调用失败，使用mock数据
      const mockData = mockDefaultAntibioticResp(value);
      if (mockData.data.length > 0) {
        const newRows = mockData.data.map((antibiotic) => {
          const row = makeRow({
            __editing: true,
            ...antibiotic,
            microbeItemId: selected.id.id
          });
          return row;
        });

        const existingIds = new Set(astData.value.map(r => r.antibioticId));
        const toAdd = newRows.filter(row => !existingIds.has(row.antibioticId));

        if (toAdd.length > 0) {
          astData.value.push(...toAdd);
          selected.ast = toAdd[toAdd.length - 1];
          ElMessage.success(`成功添加 ${toAdd.length} 个抗生素(模拟数据)`);
        } else {
          ElMessage.info("所选抗生素已存在");
        }
      } else {
        ElMessage.error("获取默认抗生素失败");
      }
    }
  };

  // mock默认抗生素列表数据
  const mockDefaultAntibioticResp = (experimentalType) => {
    const typeMap = {
      "0": "全部",
      "1": "MIC", 
      "2": "K-B",
      "3": "Etest",
      "4": "稀释法"
    };
    
    return {
      code: 0,
      message: "",
      data: [
        {
          antibioticId: 1001,
          antibioticCode: "AB001",
          antibioticName: "青霉素",
          antibioticNameShort: "青霉素",
          reportGroup: "β-内酰胺类",
          instrumentAntibioticCode: "PEN001",
          experimentalType: experimentalType,
          experimentalTypeName: typeMap[experimentalType] || "MIC",
          paperConcentration: "10",
          unit: "μg/mL",
          referenceRange: "≤2",
          alertLevel: "1",
          alertLevelName: "敏感",
          alertNote: "",
          resultDescription: "敏感",
          isReported: 1
        },
        {
          antibioticId: 1002,
          antibioticCode: "AB002", 
          antibioticName: "阿莫西林",
          antibioticNameShort: "阿莫",
          reportGroup: "β-内酰胺类",
          instrumentAntibioticCode: "AMX002",
          experimentalType: experimentalType,
          experimentalTypeName: typeMap[experimentalType] || "MIC",
          paperConcentration: "20",
          unit: "μg/mL",
          referenceRange: "≤4",
          alertLevel: "1",
          alertLevelName: "敏感",
          alertNote: "",
          resultDescription: "敏感",
          isReported: 1
        },
        {
          antibioticId: 1003,
          antibioticCode: "AB003",
          antibioticName: "头孢唑林",
          antibioticNameShort: "头孢唑",
          reportGroup: "头孢菌素类",
          instrumentAntibioticCode: "CFZ003",
          experimentalType: experimentalType,
          experimentalTypeName: typeMap[experimentalType] || "MIC",
          paperConcentration: "30",
          unit: "μg/mL",
          referenceRange: "≤8",
          alertLevel: "2",
          alertLevelName: "中介",
          alertNote: "注意剂量",
          resultDescription: "中介",
          isReported: 1
        }
      ],
      timestamp: Date.now()
    };
  };

  watch(() => selected.id, (newVal) => {
    if (newVal) {
      refreshAstList();
    } else {
      astData.value = [];
      selected.ast = null;
    }
  });

  onMounted(async () => {
    try {
      await loadDynamicCols();
      await refreshList();
    } catch (error) {
      console.error("Failed to load dynamic columns:", error);
    }
  });
</script>

<style scoped lang="scss">
  .left {
    border-right: 1px solid #e7e7e7;
  }

  .right {
    background: #f9fafb;
  }

  :deep(.tp-dynamic-header .cell) {
    color: #0b5cff;
  }

  :deep(.tp-tabs .el-tabs__nav-wrap::after) {
    height: 1px;
  }
</style>