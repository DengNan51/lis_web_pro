<template>
  <el-dialog v-model="state.visible" title="设置项目与培养基关系" width="1100px" append-to-body destroy-on-close>
    <div class="flex flex-col gap-3">
      <!-- 顶部三块横向表格 -->
      <div class="grid grid-cols-12 gap-3">
        <!-- 项目名称/编码（占 4 列） -->
        <div class="col-span-4 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">项目名称/编码</div>
          <el-table ref="projTableRef" :data="props.projectList" height="350" border style="width: 100%" @selection-change="(rows) => (sel.itemIds = rows)">
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="projectName" label="项目名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="projectCode" label="项目编码" width="100" />
          </el-table>
        </div>

        <!-- 样本类型（占 3 列） -->
        <div class="col-span-3 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">样本类型名称</div>
          <el-table ref="sampleTableRef" :data="props.sampleTypeList" height="350" border style="width: 100%" @selection-change="(rows) => (sel.sampleTypes = rows)">
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="name" label="样本类型名称" min-width="120" />
          </el-table>
        </div>

        <!-- 培养基（占 5 列） -->
        <div class="col-span-5 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">培养基</div>
          <el-table ref="mediaTableRef" :data="props.mediaList" height="350" border style="width: 100%" @selection-change="(rows) => (sel.cultureIds = rows)">
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="tname" label="培养基名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="cultureTypeName" label="培养基种类" width="110" />
            <el-table-column prop="cultureCondition" label="培养基温度" width="110" />
          </el-table>
        </div>
      </div>

      <!-- 其他设置（CustomForm） -->
      <div class="border border-[#e5e6eb] rounded-md">
        <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">设置其他</div>
        <div class="p-3">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="100px" />
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmypyj_save } from "@/api/server/xtsz/wswjcsz/wswjcsz.js";
const props = defineProps({
  // 项目名称/编码数据
  projectList: { type: Array, default: () => [] },
  //样本类型表格数据
  sampleTypeList: { type: Array, default: () => [] },
  // 培养基表格数据
  mediaList: { type: Array, default: () => [] }
});
// 对外暴露：open(mode, row)
const state = reactive({ visible: false, mode: "add" });
const emit = defineEmits(["success"]);

// 三个表格的列表与勾选
const projTableRef = ref();
const sampleTableRef = ref();
const mediaTableRef = ref();

// 三个表格的选中数据存储
const sel = reactive({ itemIds: [], sampleTypes: [], cultureIds: [] });

// 表单
const formRef = ref();
const form = reactive({
  cultureDelay: "",
  autoNegative: "60",
  defaultFlag: 1,
  cultureRuluce: "",
  cultureDesc: "",
  cultureRemark: ""
});

const formConfig = computed(() => [
  {
    type: "input",
    label: "培养延时",
    prop: "cultureDelay",
    span: 8,
    attrs: { placeholder: "单位（分钟）" }
  },
  { type: "input", label: "自动报阴", prop: "autoNegative", span: 8 ,attrs: { placeholder:'请输入'}},
  { type: "switch", label: "默认", prop: "defaultFlag", span: 8, attrs: { "active-value": 1, "inactive-value": 0 } },
  { type: "input", label: "培养结果", prop: "cultureRuluce", span: 8,attrs: { placeholder:'请输入'} },
  { type: "input", label: "自动培养描述", prop: "cultureDesc", span: 24 ,attrs: { placeholder:'请输入'}},
  { type: "input", label: "自动培养备注", prop: "cultureRemark", span: 24, attrs: { rows: 3 ,type:'textarea',placeholder:'请输入'} }
]);

const resetSelections = async () => {
  sel.itemIds = [];
  sel.sampleTypes = [];
  sel.cultureIds = [];
  await nextTick();
  projTableRef.value?.clearSelection?.();
  sampleTableRef.value?.clearSelection?.();
  mediaTableRef.value?.clearSelection?.();
};

const pickByNameOrCode = (list, row, fields) => {
  // 在 list 中根据 row 的某些字段（名称/编码）进行匹配
  return list.filter((item) =>
    fields.some((f) => {
      const a = String(item[f[0]] || "").toLowerCase();
      const b = String(row[f[1]] || "").toLowerCase();
      return a && b && a === b;
    })
  );
};

const open = async (mode = "add", row = {}) => {
  state.mode = mode;
  state.visible = true;
  if (mode === "add") {
    // 新增置空表单
    form.cultureDelay = "";
    form.autoNegative = "";
    form.defaultFlag = 1;
    form.cultureRuluce = "";
    form.cultureDesc = "";
    form.cultureRemark = "";
  }
  await nextTick();
  await resetSelections();

  if (mode === "edit" && row) {
    // 编辑回显表单
    form.id = row.id;
    form.cultureDelay = row.cultureDelay || "";
    form.autoNegative = row.autoNegative || "";
    form.defaultFlag = row.defaultFlag || null;
    form.cultureRuluce = row.cultureRuluce || "";
    form.cultureDesc = row.cultureDesc || "";
    form.cultureRemark = row.cultureRemark || "";
    // 预勾选：项目
    const projMatches = pickByNameOrCode(props.projectList, row, [
      ["projectName", "projectName"],
      ["projectCode", "projectCode"]
    ]);
    projMatches.forEach((r) => projTableRef.value?.toggleRowSelection?.(r, true));

    // 预勾选：样本类型
    const stMatches = pickByNameOrCode(props.sampleTypeList, row, [["name", "sampleType"]]);
    stMatches.forEach((r) => sampleTableRef.value?.toggleRowSelection?.(r, true));

    // 预勾选：培养基
    const mMatches = pickByNameOrCode(props.mediaList, row, [["name", "mediumName"]]);
    mMatches.forEach((r) => mediaTableRef.value?.toggleRowSelection?.(r, true));
  }
};

const close = () => {
  state.visible = false;
};

const handleSave = async () => {
  await formRef.value?.validate?.();
  // 汇总数据
  const payload = {
    itemIds: sel.itemIds.map((item) => item.id),
    sampleTypes: sel.sampleTypes.map((item) => item.id),
    cultureIds: sel.cultureIds.map((item) => item.id),
    ...form
  };
  payload.itemIds = [5];
  if (!payload.itemIds.length) {
    return ElMessage.warning("请至少选择一个项目");
  }
  xmypyj_save(payload).then((res) => {
    if (res.code == 200) {
      ElMessage.success("保存成功");
      emit("success", payload);
      close();
    }
  });
};

defineExpose({ open });
</script>

<style scoped>
</style>

