<template>
  <el-dialog :model-value="visible" title="计算公式" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左侧：项目列表 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <el-input class="w-[260px]" v-model="keyword" placeholder="名称/编码/快捷码搜索" clearable @change="leftTbl?.getList({ keyword: keyword.value }, true)" />
          <el-button type="primary" @click="leftTbl?.getList({ keyword: keyword }, true)">查询</el-button>
        </div>
        <div class="flex-1 min-h-0 overflow-auto left-table">
          <ShowTable ref="leftTbl" class="flex-1" :columns="leftColumns" :pagination-is-show="true" :get-list-api="leftApi" :highlight-current-row="true" @handleRowDblClick="handleRowDblClick" />
        </div>
      </div>

      <!-- 右侧：公式编辑区 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="text-[#666] mb-2">请在中括号[ ]内填写项目编码</div>
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <template #calcExpr>
            <el-input ref="exprInput" v-model="form.calcExpr" type="textarea" :rows="10" placeholder="请输入公式" @click="rememberCaret" @keyup.native="rememberCaret" />

            <!--<div class="p-[10px]" style="border: 1px solid #cccccc">-->
            <!--  (EXP(2.38*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text1"></el-input>-->
            <!--  ])+0.0626*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text2"></el-input>-->
            <!--  ])-12)*100)/(1+EXP(2.38*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text3"></el-input>-->
            <!--  ])+0.0626*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text4"></el-input>-->
            <!--  ])-12)*100)/(1+EXP(2.38*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text5"></el-input>-->
            <!--  ])+0.0626*ln([-->
            <!--  <el-input class="w-[100px]" v-model="text6"></el-input>-->
            <!--  ])-12))-->
            <!--</div>-->
          </template>
        </CustomForm>
        <!--<div class="mt-3">-->
        <!--  <div class="text-[#666] mb-2">快捷公式</div>-->
        <!--  <div class="flex gap-2 flex-wrap">-->
        <!--    <el-button v-for="q in quickList" :key="q.value" @click="applyQuick(q.value)">{{ q.name }}</el-button>-->
        <!--  </div>-->
        <!--</div>-->
        <div class="mt-auto pt-3 text-right">
          <zy-button type="primary" @click="handleConfirm">保存</zy-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { xmsz_getTableList, getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import SwitchInput from "@/views/xtsz/jyjcsjsz/xmsz/components/switchInput.vue";

const emits = defineEmits(["save"]);

const visible = ref(false);
const keyword = ref("");
const leftTbl = ref();
const formRef = ref();
const exprInput = ref();
let caretPos = 0;

const text1 = ref("");
const text2 = ref("");
const text3 = ref("");
const text4 = ref("");
const text5 = ref("");
const text6 = ref("");

const form = reactive({ calcExpr: "" });
const formConfig = computed(() => [{ type: "slot", label: "公式", prop: "calcExpr", span: 24 }]);

const leftColumns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "shortCode", label: "快捷码", width: 120 },
  { prop: "tname", label: "项目名称", minWidth: 160, showOverflowTooltip: true }
];

const quickList = ref([]);

const leftApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const res = await xmsz_getTableList({ pageNum, pageSize, keyword: keyword.value, itemType: 2 });
  return res;
};

const rememberCaret = () => {
  const el = exprInput.value?.textarea;
  if (!el) return;
  caretPos = el.selectionStart || 0;
};

const insertAtCaret = (text) => {
  const el = exprInput.value?.textarea;
  if (!el) {
    form.calcExpr = (form.calcExpr || "") + text;
    return;
  }
  const start = el.selectionStart;
  const end = el.selectionEnd;
  const value = form.calcExpr || "";
  form.calcExpr = value.slice(0, start) + text + value.slice(end);
  nextTick(() => {
    const pos = start + text.length;
    el.setSelectionRange(pos, pos);
    el.focus();
  });
};

// 双击左侧项目行时，将项目编码按公式格式插入到光标位置
const handleRowDblClick = (row) => {
  if (!row?.code) return;
  insertAtCaret(`[${row.code}]`);
};

const applyQuick = (expr) => {
  form.calcExpr = expr;
};

const handleConfirm = () => {
  console.log("123", form.calcExpr);
  emits("save", form.calcExpr);
  // ElMessage.success("已填入计算公式");
  visible.value = false;
};

const open = (initialExpr = "") => {
  form.calcExpr = initialExpr || "";
  keyword.value = "";
  visible.value = true;
  nextTick(() => leftTbl.value?.getList({ keyword: keyword.value }, true));
};
const onClose = () => {
  visible.value = false;
};

const getDictData = async () => {
  const res = await getFixedDictData(["RomaFormulaEnum"]);
  quickList.value = res.data.RomaFormulaEnum;
};

onMounted(() => {
  leftTbl.value?.getList({ keyword: keyword.value }, true);
  getDictData();
});
defineExpose({ open });
</script>

<style scoped>
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
