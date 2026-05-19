<template>
  <el-dialog v-model="state.visible" title="设置项目与培养基关系" width="1100px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="flex flex-col gap-3">
      <!-- 顶部三块横向表格 -->
      <div class="grid grid-cols-12 gap-3">
        <!-- 项目名称/编码（占 4 列） -->
        <div class="col-span-4 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">项目名称/编码</div>
          <div class="py-2 px-0 border-b border-[#e5e6eb]">
            <el-input v-model="keyword.projectName" placeholder="请输入项目名称" clearable class="w-full" />
          </div>
          <el-table ref="projTableRef" :data="projectTableList" row-key="id" height="350" border style="width: 100%" @selection-change="(rows) => (sel.itemIds = rows.map((item) => item.id))">
            <el-table-column type="selection" :reserve-selection="true" :selectable="() => state.mode !== 'edit'" width="46" align="center" />
            <el-table-column prop="tname" label="项目名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="code" label="项目编码" width="100" />
          </el-table>
        </div>

        <!-- 样本类型（占 3 列） -->
        <div class="col-span-3 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">样本类型名称</div>
          <div class="py-2 px-0 border-b border-[#e5e6eb]">
            <el-input v-model="keyword.sampleTypeName" placeholder="请输入样本类型名称" clearable class="w-full" />
          </div>
          <el-table ref="sampleTableRef" :data="sampleTableList" row-key="value" height="350" border style="width: 100%" @selection-change="(rows) => (sel.sampleTypes = rows.map((item) => item.value))">
            <el-table-column type="selection" :reserve-selection="true" :selectable="() => state.mode !== 'edit'" width="46" align="center" />
            <el-table-column prop="name" label="样本类型名称" min-width="120" />
          </el-table>
        </div>

        <!-- 培养基（占 5 列） -->
        <div class="col-span-5 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">培养基</div>
          <div class="py-2 px-0 border-b border-[#e5e6eb]">
            <el-input v-model="keyword.mediaName" placeholder="请输入培养基名称" clearable class="w-full" />
          </div>
          <el-table ref="mediaTableRef" :data="mediaTableList" row-key="id" height="350" border style="width: 100%" @selection-change="(rows) => (sel.cultureIds = rows.map((item) => item.id))">
            <el-table-column type="selection" :reserve-selection="true" :selectable="() => state.mode !== 'edit'" width="46" align="center" />
            <el-table-column prop="tname" label="培养基名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="cultureTypeName" label="培养种类" width="110" />
            <el-table-column prop="cultureCondition" label="培养条件" width="110" />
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
      <zy-button type="primary" @click="handleSave">保存</zy-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { xmypyj_save ,xmypyj_update} from "@/api/server/wsw/wswjcsz/wswjcsz.js";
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

// 三个表格的本地搜索条件
const keyword = ref({
  projectName: "",
  sampleTypeName: "",
  mediaName: ""
});

// 根据搜索条件过滤项目表格数据
const projectTableList = computed(() => {
  if (!keyword.value.projectName) {
    return props.projectList;
  }
  return props.projectList.filter((item) => item.tname?.includes(keyword.value.projectName));
});

// 根据搜索条件过滤样本类型表格数据
const sampleTableList = computed(() => {
  if (!keyword.value.sampleTypeName) {
    return props.sampleTypeList;
  }
  return props.sampleTypeList.filter((item) => item.name?.includes(keyword.value.sampleTypeName));
});

// 根据搜索条件过滤培养基表格数据
const mediaTableList = computed(() => {
  if (!keyword.value.mediaName) {
    return props.mediaList;
  }
  return props.mediaList.filter((item) => item.tname?.includes(keyword.value.mediaName));
});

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
    attrs: {
      placeholder: "单位（分钟）",
      // min: 0,
      controls: false
    }
  },
  {
    type: "input",
    label: "自动报阴",
    prop: "autoNegative",
    span: 8,
    attrs: {
      placeholder: "单位（小时）",
      // min: 0,
      controls: false
    }
  },
  { type: "switch", label: "默认", prop: "defaultFlag", span: 8, attrs: { "active-value": 1, "inactive-value": 0 } },
  { type: "input", label: "培养结果", prop: "cultureRuluce", span: 8, attrs: { placeholder: "请输入" } },
  { type: "input", label: "培养描述", prop: "cultureDesc", span: 24, attrs: { placeholder: "请输入" } },
  { type: "input", label: "自动培养备注", prop: "cultureRemark", span: 24, attrs: { rows: 3, type: "textarea", placeholder: "请输入" } }
]);

const resetSelections = async () => {
  sel.itemIds = []; //项目id
  sel.sampleTypes = []; //样本类型id
  sel.cultureIds = []; //培养基id
  await nextTick();
  projTableRef.value?.clearSelection?.();
  sampleTableRef.value?.clearSelection?.();
  mediaTableRef.value?.clearSelection?.();
};

const open = async (mode = "add", row = {}) => {
  state.mode = mode;
  state.visible = true;
  // 每次打开弹窗都重置搜索条件
  keyword.value.projectName = "";
  keyword.value.sampleTypeName = "";
  keyword.value.mediaName = "";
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
    console.log(row,'rowwww');
    // 编辑回显表单
    form.id = row.id;
    form.cultureDelay = row.cultureDelay || "";
    form.autoNegative = row.autoNegative || "";
    form.defaultFlag = row.defaultFlag || null;
    form.cultureRuluce = row.cultureRuluce || "";
    form.cultureDesc = row.cultureDesc || "";
    form.cultureRemark = row.cultureRemark || "";

    sel.itemIds = row.itemIds;
    sel.sampleTypes = row.sampleTypes;
    // sel.sampleTypes = [37,38];
    sel.cultureIds = row.cultureIds;

    //根据ids勾选表格的勾选项目
    let projMatches = props.projectList.filter((item) => sel.itemIds.includes(item.id));
    let stMatches = props.sampleTypeList.filter((item) => sel.sampleTypes.includes(item.value));
    let mMatches = props.mediaList.filter((item) => sel.cultureIds.includes(item.id));
    projMatches.forEach((r) => projTableRef.value?.toggleRowSelection?.(r, true));
    stMatches.forEach((r) => sampleTableRef.value?.toggleRowSelection?.(r, true));
    mMatches.forEach((r) => mediaTableRef.value?.toggleRowSelection?.(r, true));
  }
};

const close = () => {
  state.visible = false;
};

const handleSave = async () => {
  await formRef.value?.validate?.();

  // 校验cultureDelay，如果不为空，必须是数字且大于0
  if (form.cultureDelay && (isNaN(form.cultureDelay) || form.cultureDelay < 0)) {
    return ElMessage.warning("培养延时必须是大于0的数字");
  }
  // 校验autoNegative，如果不为空，必须是数字且大于0
  if (form.autoNegative && (isNaN(form.autoNegative) || form.autoNegative < 0)) {
    return ElMessage.warning("自动报阴必须是大于0的数字");
  }

  // 汇总数据
  const payload = {
    itemIds: sel.itemIds,
    sampleTypes: sel.sampleTypes,
    cultureIds: sel.cultureIds,
    ...form
  };
  if (!payload.itemIds.length) {
    return ElMessage.warning("请至少选择一个项目");
  }
  const api = state.mode === 'edit'? xmypyj_update : xmypyj_save
    api(payload).then((res) => {
      if (res.code == 200) {
        ElMessage.success("保存成功");
        emit("success", payload);
        close();
      }
    });
  }

defineExpose({ open });
</script>

<style scoped></style>
