<template>
  <div class="wsw-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <div class="px-4 py-3 border-b border-[#e5e6eb] bg-gray-50">
      <h3 class="text-base font-semibold">检验项目 【肝功能测试】</h3>
    </div>

    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="flex-1 overflow-hidden" @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name">
        <div class="h-full overflow-hidden flex flex-col">
          <div class="flex-1 overflow-hidden">
            <component 
              v-if="tab.component"
              :is="tab.component" 
              :sample-data="props.sampleData" 
              :show-graph-info="props.showGraphInfo"
            />
          </div>
          <!-- 统一的细菌评语/审核意见组件 - 除一般结果、历史对比、相关医嘱报告外显示 -->
          <XjpyAndShyj
            v-if="shouldShowXjpyAndShyj"
            v-model:germComment="xjForm.germComment"
            v-model:resistance="xjForm.resistance"
            v-model:auditComment="xjForm.auditComment"
            :operatorUser="xjForm.operatorUser"
            :operate-time="xjForm.operatorTime"
            :drug-phenotype-options="xjForm.drugPhenotypeOptions"
            @save-germComment="handleSaveComment"
            @save-auditComment="handleSaveReview"
            class="mx-3 mb-3"
          />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, watch, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import {
  tab_table_type, //查询 table 类型
  xjpy_query,//细菌评语 查询
  xjpy_save,//细菌评语 保存
  shyj_query,//审核意见 查询
  shyj_save,//审核意见 保存
} from "@/api/server/ybjy/ybjy_right_wsw.js";
import XjpyAndShyj from "./xjpy_and_shyj.vue";
const props = defineProps({
  groupType: {
    type: [String, Number],
    default: ""
  }, //检验组类型  通用1  微生物2
  groupId: {
    type: [String, Number],
    default: ""
  }, //检验组id
  sampleData: {
    type: Object,
    default: null
  },
    showGraphInfo: {
    type: Boolean,
    default: false
  }
});

const activeTab = ref("ybjg");

// 不显示XjpyAndShyj的标签页
const HIDE_XJPY_TABS = ["ybjg", "lsdb", "xgyzbg"];

// 细菌评语/审核意见表单数据
const xjForm = reactive({
  germComment: "",
  resistance: "",
  auditComment: "",
  drugPhenotypeOptions: [
    { label: "ESBL", value: "ESBL" },
    { label: "CRE", value: "CRE" }
  ],
  operatorUser: "迪丽热巴·迪力木拉提提",
  operatorTime: "2025.12.12 12:00:01"
});

// 细菌评语和审核意见的ID
const xjMeta = reactive({
  germCommentId: 0,
  auditCommentId: 0
});

// 判断当前标签页是否应该显示XjpyAndShyj组件
const shouldShowXjpyAndShyj = computed(() => {
  return !HIDE_XJPY_TABS.includes(activeTab.value);
});

const TAB_TYPE_TO_NAME = {
  "1": "tp_jz_py",
  "2": "tp",
  "3": "jz_py",
  "4": "ym_jd"
};

const enabledDynamicTabs = ref(new Set(["tp_jz_py", "tp", "jz_py", "ym_jd"]));

// 标签页配置（基础tab固定；4个动态tab由接口返回控制显示）
const baseTabList = [
  {
    name: "ybjg",
    label: "一般结果",
    component: defineAsyncComponent(() => import("./Tab_ybjg.vue"))
  },
  {
    name: "tp_jz_py",
    label: "涂片/接种/培养",
    component: defineAsyncComponent(() => import("./Tab_tp_jz_py/index.vue"))
  },
  {
    name: "tp",
    label: "涂片",
    component: defineAsyncComponent(() => import("./Tab_tp/index.vue"))
  },
  {
    name: "jz_py",
    label: "接种/培养",
    component: defineAsyncComponent(() => import("./Tab_jz_py/index.vue"))
  },
  {
    name: "ym_jd",
    label: "药敏/鉴定",
    component: defineAsyncComponent(() => import("./Tab_ym_jd/index.vue"))
  },
  {
    name: "lsdb",
    label: "历史对比",
    component: defineAsyncComponent(() => import("./Tab_lsdb/index.vue"))
  },
  {
    name: "xgyzbg",
    label: "相关医嘱报告",
    component: defineAsyncComponent(() => import("./Tab_xgyzbg.vue"))
  }
];

const tabList = computed(() => {
  return baseTabList.filter((t) => {
    if (!t || !t.component) return false;
    if (["tp_jz_py", "tp", "jz_py", "ym_jd"].includes(t.name)) {
      return enabledDynamicTabs.value.has(t.name);
    }
    return true;
  });
});

//mock假数据
const mockTabTypeResp = () => {
  return {
    code: 0,
    message: "",
    data: [
      { type: "1", name: "涂片/接种/培养" },
      { type: "2", name: "涂片" },
      { type: "3", name: "接种/培养" },
      { type: "4", name: "药敏/鉴定" }
    ],
    timestamp: Date.now()
  };
};

//刷新动态tab类型
const refreshTabTypes = async () => {
  try {
    const res = await tab_table_type({
    groupId: props.sampleData?.groupId || 1,
    sampleId: props.sampleData?.sampleId || 1
    });
    const list = res?.data && res?.data.length ? res?.data : mockTabTypeResp().data;
    const nextEnabled = new Set(
      list
        .map((it) => TAB_TYPE_TO_NAME[String(it?.type)])
        .filter(Boolean)
    );

    // nextEnabled 为空时不覆盖（避免接口返回了未知 type 或脏数据导致把动态 tab 全关掉）
    enabledDynamicTabs.value = nextEnabled.size ? nextEnabled : enabledDynamicTabs.value;
  } catch (error) {
    console.error("获取 tab 类型失败:", error);
    // 异常时走 mock，确保页面可用
    enabledDynamicTabs.value = new Set(["tp_jz_py", "tp", "jz_py", "ym_jd"]);
  }
};
// 检验组id和样本id改变时重新查动态tab
watch(
  () => [props.sampleData?.groupId, props.sampleData?.sampleId],
  () => {
    refreshTabTypes();
  }
);
// 这段代码是标签页系统的“安全卫士”，确保永远不会出现“激活了一个不存在的标签”这种情况
watch(
  () => tabList.value.map((t) => t.name).join(","),
  () => {
    const names = tabList.value.map((t) => t.name);
    if (!names.includes(activeTab.value)) {
      activeTab.value = names[0] || "ybjg";
    }
  },
  { immediate: true }
);

// 细菌评语查询：xjpy_query({ sampleId, startTime:'', endTime:'' })
const refreshXjpy = async () => {
  const sampleId = props.sampleData?.sampleId ?? 2;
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
const refreshShyj = async () => {
  const sampleId = props.sampleData?.sampleId ?? 2;
  if (!sampleId) return;

  try {
    const res = await shyj_query({ sampleId, startTime: "", endTime: "" });
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) return ElMessage.error(res?.message || "审核意见查询失败");

    const d = res?.data || {};
    xjMeta.auditCommentId = d?.id ?? 0;
    xjForm.auditComment = d?.auditComment ?? "";

    // 两个接口都可能返回操作者信息，这里用"有值则覆盖"的方式兜底展示
    xjForm.operatorUser = d?.operatorUser ?? xjForm.operatorUser;
    xjForm.operatorTime = d?.operatorTime ?? xjForm.operatorTime;
  } catch (e) {
    console.error("审核意见查询失败:", e);
    ElMessage.error("审核意见查询失败");
  }
};

// 统一刷新底部"细菌评语/审核意见"区域
const refreshXjpyAndShyj = async () => {
  await refreshXjpy();
  await refreshShyj();
};

// 保存细菌评语：xjpy_save({ id, germComment, resistance:[{code,name}] })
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
    // 保存成功后刷新数据，获取最新的ID
    await refreshXjpy();
  } catch (e) {
    console.error("保存细菌评语失败:", e);
    ElMessage.error("保存细菌评语失败");
  }
};

// 保存审核意见：shyj_save({ id, resistance })
const handleSaveReview = async (payloadFromChild) => {
  try {
    // payloadFromChild: { resistance }（来自 xjpy_and_shyj.vue 的 emit）
    const payload = {
      id: xjMeta.auditCommentId ?? 0,
      resistance: payloadFromChild.resistance
    };

    const res = await shyj_save(payload);
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) return ElMessage.error(res?.message || "保存失败");

    ElMessage.success("保存成功");
    // 保存成功后刷新数据，获取最新的ID
    await refreshShyj();
  } catch (e) {
    console.error("保存审核意见失败:", e);
    ElMessage.error("保存审核意见失败");
  }
};

const handleTabChange = (tabName) => {
  console.log("切换到标签页:", tabName);
  // 切换到需要显示XjpyAndShyj的标签页时，刷新数据
  if (!HIDE_XJPY_TABS.includes(tabName)) {
    refreshXjpyAndShyj();
  }
};

// 添加数据刷新的watch
watch(
  () => [props.sampleData?.groupId, props.sampleData?.sampleId],
  () => {
    refreshTabTypes();
    // 如果当前在需要显示XjpyAndShyj的标签页，同时刷新细菌评语和审核意见数据
    if (!HIDE_XJPY_TABS.includes(activeTab.value)) {
      refreshXjpyAndShyj();
    }
  }
);

// 组件挂载时初始化数据
onMounted(async () => {
  await refreshTabTypes();
  if (!HIDE_XJPY_TABS.includes(activeTab.value)) {
    refreshXjpyAndShyj();
  }
});
</script>

<style scoped lang="scss">
.wsw-container {
  :deep(.el-tabs) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0 16px;
    border-bottom: 1px solid #e5e6eb;
  }

  :deep(.el-tabs__content) {
    flex: 1;
    overflow: hidden;
  }

  :deep(.el-tab-pane) {
    height: 100%;
  }
}
</style>
