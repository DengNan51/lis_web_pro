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
              height="260"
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
      <!-- 弹框：警告与危急值 -->
      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
    </div>

    <!-- 右侧：图片预览 -->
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
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
  import {
  tab_column_property, //查询 table 下的列表的列属性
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

  const selected = reactive({
    smear: null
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
      status: base.status || "warn",
      dynamic: base.dynamic || {},
      ...base
    };
  };

  const smearDynamicCols = ref([]);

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

  const dynamicPropMap = computed(() => {
    return {
      smear: new Set(smearDynamicCols.value.map((c) => c.prop))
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

  const handleAdd = () => {
    const newRow = makeRow({ __editing: true, process: "涂片" });
    ensureDynamicFields(newRow, smearDynamicCols.value);
    smearData.value.push(newRow);
    selected.smear = newRow;
  };

  const handleEdit = () => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
  };

  const handleSave = async () => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = false;
    ElMessage.success("保存成功(示例)");
  };

  const handleDelete = async () => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");
    try {
      await ElMessageBox.confirm("确定删除该行吗？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });
      smearData.value = smearData.value.filter((r) => r.id !== row.id);
      selected.smear = null;
      ElMessage.success("删除成功(示例)");
    } catch {
      // cancelled
    }
  };

  const handleOpCommand = (tableKey, cmd) => {
    const row = selected.smear;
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
      { prop: "smearResult", label: "涂片结果", editorType: () => "input" },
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

    smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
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