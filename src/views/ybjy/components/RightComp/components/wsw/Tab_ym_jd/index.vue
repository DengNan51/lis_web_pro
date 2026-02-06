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

              <el-table-column prop="checkProcess" label="检验过程" min-width="110" />

              <el-table-column v-for="col in idDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <template v-if="getEditorType(row, col) === 'select'">
                      <el-select
                        v-model="row.dynamic[col.prop]"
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
                      <el-input v-model="row.dynamic[col.prop]" class="w-full" />
                    </template>
                  </template>
                  <template v-else>
                    <span>{{ formatCell(row.dynamic[col.prop]) }}</span>
                  </template>
                </template>
              </el-table-column>
              <el-table-column prop="checker" label="仪器上机号" width="120" />
              <el-table-column prop="checker" label="结果说明" width="120" />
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
                <el-select v-model="defaultAstType" class="w-[210px]" placeholder="引入默认抗生素" clearable>
                  <el-option v-for="opt in defaultAstOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
                <el-button type="primary" @click="openKssDialog">+抗生素</el-button>
                <el-button type="primary" @click="handleAstEdit">编辑</el-button>
                <el-button type="primary" @click="handleAstSave">保存</el-button>
                <el-button type="danger" plain @click="handleAstDelete">删除</el-button>
                <el-button type="primary" @click="handleAstRecalcSave">重新计算并保存</el-button>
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
              <el-table-column prop="expType" label="实验类型" min-width="90" />
              <el-table-column prop="diskConc" label="纸片浓度" min-width="90" />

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

              <el-table-column prop="sri" label="敏感状态" min-width="110">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-select v-model="row.sri" class="w-full" placeholder="请选择" clearable>
                      <el-option label="S" value="S" />
                      <el-option label="I" value="I" />
                      <el-option label="R" value="R" />
                    </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.sri ?? "" }}</span>
                  </template>
                </template>
              </el-table-column>

              <el-table-column prop="machineResult" label="仪器结果" min-width="110" />
              <el-table-column prop="unit" label="单位" min-width="80" />
              <el-table-column prop="refRange" label="参考范围" min-width="160" />

              <el-table-column prop="tipLevel" label="检测方法" min-width="110" />

                 <el-table-column prop="sri" label="警示级别" min-width="110">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-select v-model="row.sri" class="w-full" placeholder="请选择" clearable>
                      <el-option label="S" value="S" />
                      <el-option label="I" value="I" />
                      <el-option label="R" value="R" />
                    </el-select>
                  </template>
                  <template v-else>
                    <span>{{ row.sri ?? "" }}</span>
                  </template>
                </template>
              </el-table-column>

              <el-table-column prop="needRemark" label="结果警示备注" min-width="120">
                <template #default="{ row }">
                  <el-input v-if="row.__editing" v-model="row.needRemark" />
                  <span v-else>{{ row.needRemark ? "是" : "" }}</span>
                </template>
              </el-table-column>

              <el-table-column prop="resultDesc" label="结果说明" min-width="140">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <el-input v-model="row.resultDesc" class="w-full" />
                  </template>
                  <template v-else>
                    <span>{{ row.resultDesc ?? "" }}</span>
                  </template>
                </template>
              </el-table-column>

              <el-table-column prop="isReport" label="是否报告" min-width="90">
                <template #default="{ row }">
                  <el-checkbox v-if="row.__editing" v-model="row.isReport" />
                  <span v-else>{{ row.isReport ? "√" : "" }}</span>
                </template>
              </el-table-column>

              <el-table-column prop="prevCheckDate" label="前值检验日期" min-width="120" />
              <el-table-column prop="prevResult" label="前值结果" min-width="110" />
              <el-table-column prop="prevCompare" label="前值比对" min-width="110" />
              <el-table-column prop="prevSri" label="前值比对敏感状态" min-width="140" />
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
  import { computed, onMounted, reactive, ref } from "vue";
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
      dynamic: base.dynamic || {},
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
      dynamic: {
        microbe: "",
        gramStain: "革兰氏染色",
        colonyCount: "",
        machineNo: "",
        resultDesc: ""
      }
    })
  ]);

  const astAutoCalc = ref(true);
  const defaultAstType = ref("et");
  const defaultAstOptions = [
    { label: "引入默认抗生素(全部)", value: "all" },
    { label: "引入默认抗生素(MIC)", value: "MIC" },
    { label: "引入默认抗生素(K-B)", value: "K-B" },
    { label: "引入默认抗生素(Etest)", value: "et" },
    { label: "引入默认抗生素(稀释法)", value: "dilution" }
  ];

  const astData = ref([
    {
      id: "ast1",
      __editing: false,
      antibioticId: "ab_1",
      antibioticName: "阿莫西林",
      expType: "MIC",
      diskConc: "MIC",
      reportValue: "",
      sri: "",
      machineResult: "",
      unit: "",
      refRange: "",
      method: "",
      tipLevel: "",
      needRemark: '',
      resultDesc: "",
      isReport: false,
      prevCheckDate: "",
      prevResult: "",
      prevCompare: "",
      prevSri: "",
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

  const ensureDynamicFields = (row, cols) => {
    row.dynamic = row.dynamic || {};
    cols.forEach((c) => {
      if (!(c.prop in row.dynamic)) row.dynamic[c.prop] = c.defaultValue ?? "";
    });
  };

  const handleIdAdd = () => {
    const newRow = makeRow({ __editing: true, checkProcess: "检验过程" });
    ensureDynamicFields(newRow, idDynamicCols.value);
    idData.value.push(newRow);
    selected.id = newRow;
  };

  const handleIdEdit = () => {
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
  };

  const handleIdSave = async () => {
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = false;
    ElMessage.success("保存成功(示例)");
  };

  const handleIdDelete = async () => {
    const row = selected.id;
    if (!row) return ElMessage.warning("请先选择一行");
    try {
      await ElMessageBox.confirm("确定删除该行吗？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });
      idData.value = idData.value.filter((r) => r.id !== row.id);
      selected.id = null;
      ElMessage.success("删除成功(示例)");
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
  };

  const handleAstSave = () => {
    const row = selected.ast;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = false;
    ElMessage.success("保存成功(示例)");
  };

  const handleAstDelete = async () => {
    const row = selected.ast;
    if (!row) return ElMessage.warning("请先选择一行");
    try {
      await ElMessageBox.confirm("确定删除该行吗？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });
      astData.value = astData.value.filter((r) => r.id !== row.id);
      selected.ast = null;
      ElMessage.success("删除成功(示例)");
    } catch {
      // cancelled
    }
  };

  const handleAstRecalcSave = () => {
    ElMessage.success("重新计算并保存(示例)");
  };

  const openKssDialog = () => {
    kssDialogRef.value?.open();
  };

  const handleKssConfirm = (rows) => {
    const list = Array.isArray(rows) ? rows : [];
    const existing = new Set(astData.value.map((r) => r.antibioticId));
    const toAdd = list
      .filter((r) => !existing.has(r.id))
      .map((r) => ({
        id: `ast_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        __editing: true,
        antibioticId: r.id,
        antibioticName: r.name,
        expType: r.expType,
        diskConc: r.diskConc,
        reportValue: "",
        sri: "",
        machineResult: "",
        unit: "",
        refRange: r.refRange,
        method: "",
        tipLevel: "",
        needRemark: '',
        resultDesc: "",
        isReport: false,
        prevCheckDate: "",
        prevResult: "",
        prevCompare: "",
        prevSri: "",
        checkTime: ""
      }));
    if (toAdd.length) {
      astData.value.push(...toAdd);
      selected.ast = toAdd[toAdd.length - 1];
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

  const loadDynamicCols = () => {
    idDynamicCols.value = [
      { prop: "resultDesc", label: "检验过程", editorType: () => "input" },
      { prop: "microbe", label: "微生物", editorType: () => "input" },
      {
        prop: "gramStain",
        label: "革兰氏染色",
        editorType: () => "select",
        multiple: false,
        options: [
          { label: "革兰氏染色", value: "革兰氏染色" },
          { label: "koh染色", value: "koh染色" }
        ]
      },
      { prop: "colonyCount", label: "菌落计数", editorType: () => "input" },
    ];

    astDynamicCols.value = [
      { prop: "reportValue", label: "报告值" },
      { prop: "sri", label: "敏感状态" },
      { prop: "needRemark", label: "结果警示备注" },
      { prop: "resultDesc", label: "结果说明" },
      { prop: "isReport", label: "是否报告" }
    ];

    idData.value.forEach((r) => ensureDynamicFields(r, idDynamicCols.value));
  };

  onMounted(() => {
    loadDynamicCols();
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