<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-auto pr-1 space-y-3">
          <div class="flex-1 flex flex-col overflow-auto">
                <!-- 涂片（进入页面即展示） -->
          <div class="section flex-1">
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
              :data="smearData"
              border
              height="220"
              highlight-current-row
              @current-change="(row) => (selected.smear = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'smear')"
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

              <el-table-column prop="process" label="染色过程" min-width="110" />

              <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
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

              <el-table-column prop="checker" label="检验者" width="120" />
              <el-table-column prop="checkTime" label="检验时间" width="170" />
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

              <el-table-column prop="cultureBase" label="培养基" min-width="120" />

              <el-table-column v-for="col in inoculationDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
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

              <el-table-column prop="checker" label="检验者" width="120" />
              <el-table-column prop="checkTime" label="检验时间" width="170" />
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

              <el-table-column prop="process" label="检验过程" min-width="120" />

              <el-table-column v-for="col in cultureDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="160">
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
            </el-table>
          </div>
          </div>
          <!-- 底部占位：细菌评语 / 审核意见 -->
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
  import { computed, onMounted, reactive, ref } from "vue";
  import { ElMessage, ElMessageBox } from "element-plus";
  import { ArrowDown } from "@element-plus/icons-vue";
  import jgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
  import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
  import yzjgIcon from "@/assets/image/ybcl_view/icons/严重警告.svg";
  import fbcgIcon from "@/assets/image/ybcl_view/icons/发布成功.svg";
  import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
  import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";
  import XjpyAndShyj from "../xjpy_and_shyj.vue";
  import DialogJgywjz from "./components/dialog_jgywjz.vue";
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";

  // props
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
  // 弹框引用
  const dialogJgywjzRef = ref();

  // 三张表的当前选中行
  const selected = reactive({
    smear: null,
    inoculation: null,
    culture: null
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

  // 行数据构造函数
  const makeRow = (base = {}) => {
    return {
      id: base.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      __editing: !!base.__editing,
      status: base.status || "warn",
      dynamic: base.dynamic || {},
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
      process: "涂片",
      checker: "张晓霞",
      checkTime: "2025.12.12 12:12:10",
      dynamic: {
        stainMethod: "koh染色",
        stainJudge: "成功",
        smearResult: "颜色异常",
        fungusSmear: "未发现",
        mycobacteriaSmear: "未发现"
      }
    }),
    makeRow({
      id: "sm2",
      process: "涂片",
      checker: "张晓霞",
      checkTime: "2025.12.12 12:12:10",
      dynamic: {
        stainMethod: "革兰氏染色",
        stainJudge: "成功",
        smearResult: "颜色异常",
        fungusSmear: "未发现",
        mycobacteriaSmear: "未发现"
      }
    })
  ]);

  const inoculationData = ref([
    makeRow({
      id: "jc1",
      cultureBase: "培养基1",
      checker: "张晓霞",
      checkTime: "2025.12.12 12:12:10",
      dynamic: {
        cultureMethod: "划线",
        cultureCondition: "37℃",
        cultureResult: "",
        sampleAmount: "",
        cultureStatus: ""
      }
    }),
    makeRow({
      id: "jc2",
      cultureBase: "培养基2",
      checker: "张晓霞",
      checkTime: "2025.12.12 12:12:10",
      dynamic: {
        cultureMethod: "涂布",
        cultureCondition: "37℃",
        cultureResult: "",
        sampleAmount: "",
        cultureStatus: ""
      }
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
    return "";
  };

  // 格式化单元格内容
  const formatCell = (val) => {
    if (Array.isArray(val)) return val.join(",");
    return val ?? "";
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
    row.dynamic = row.dynamic || {};
    cols.forEach((c) => {
      if (!(c.prop in row.dynamic)) row.dynamic[c.prop] = c.defaultValue ?? "";
    });
  };

  // 新增/编辑/保存/删除（通用逻辑：三张表复用）
  const handleAdd = (tableKey) => {
    const s = getTableState(tableKey);
    const newRow = makeRow({ __editing: true });
    ensureDynamicFields(newRow, s.cols.value);
    s.data.value.push(newRow);
    selected[s.selectedKey] = newRow;
  };

  const handleEdit = (tableKey) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
  };

  const handleSave = async (tableKey) => {
    const s = getTableState(tableKey);
    const row = selected[s.selectedKey];
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = false;
    ElMessage.success("保存成功(示例)");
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
    loadCultureByInoculation(row);
  };

  const loadCultureByInoculation = (row) => {
    cultureData.value = [
      makeRow({
        id: `py_${row.id}_1`,
        process: "培养观察",
        __editing: false,
        dynamic: {
          report1: "",
          report2: "",
          report3: ""
        }
      })
    ];
    selected.culture = cultureData.value[0] || null;
  };

  const loadDynamicCols = () => {
    smearDynamicCols.value = [
      {
        prop: "stainMethod",
        label: "染色方法",
        editorType: () => "select",
        multiple: false,
        options: [
          { label: "koh染色", value: "koh染色" },
          { label: "革兰氏染色", value: "革兰氏染色" }
        ]
      },
      {
        prop: "stainJudge",
        label: "染色判定",
        editorType: () => "select",
        multiple: false,
        options: [
          { label: "成功", value: "成功" },
          { label: "失败", value: "失败" }
        ]
      },
      {
        prop: "smearResult",
        label: "涂片结果",
        editorType: () => "input"
      },
      {
        prop: "fungusSmear",
        label: "真菌涂片",
        editorType: (r) => (r.dynamic?.stainJudge === "失败" ? "select" : "input"),
        multiple: (r) => r.dynamic?.stainJudge === "失败",
        options: [
          { label: "未发现", value: "未发现" },
          { label: "发现", value: "发现" }
        ]
      },
      {
        prop: "mycobacteriaSmear",
        label: "结核杆菌涂片",
        editorType: () => "select",
        multiple: false,
        options: [
          { label: "未发现", value: "未发现" },
          { label: "发现", value: "发现" }
        ]
      }
    ];

    inoculationDynamicCols.value = [
      {
        prop: "cultureMethod",
        label: "培养方法",
        editorType: () => "select",
        multiple: false,
        options: [
          { label: "划线", value: "划线" },
          { label: "涂布", value: "涂布" }
        ]
      },
      {
        prop: "cultureCondition",
        label: "培养条件",
        editorType: () => "select",
        multiple: true,
        options: [
          { label: "37℃", value: "37℃" },
          { label: "厌氧", value: "厌氧" }
        ]
      },
      { prop: "cultureResult", label: "培养结果", editorType: () => "input" },
      { prop: "sampleAmount", label: "样本量", editorType: () => "input" },
      { prop: "cultureStatus", label: "培养性状", editorType: () => "input" }
    ];

    cultureDynamicCols.value = [
      { prop: "report1", label: "报告值1", editorType: () => "input" },
      { prop: "report2", label: "报告值2", editorType: () => "input" },
      { prop: "report3", label: "报告值3", editorType: () => "input" }
    ];

    smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    inoculationData.value.forEach((r) => ensureDynamicFields(r, inoculationDynamicCols.value));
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

  onMounted(() => {
    loadDynamicCols();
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