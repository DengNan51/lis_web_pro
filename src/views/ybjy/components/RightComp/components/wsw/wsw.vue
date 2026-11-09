<template>
  <div class="wsw-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <!--<div class="px-4 pt-1 border-b border-[#e5e6eb] bg-gray-50">-->
    <!--  <h3 class="text-base font-semibold">检验项目 【{{ sampleData?.itemName }}】</h3>-->
    <!--</div>-->

    <!-- Tabs 标签栏 -->
    <div class="tabs-header flex-shrink-0">
      <el-tabs v-model="activeTab" class="tabs-header-pane min-w-0 flex-1" @tab-change="handleTabChange">
        <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name" />
      </el-tabs>
      <div id="wsw-tabs-right-slot" class="tabs-header-right"></div>
    </div>

    <!-- 内容区域 -->
    <div class="flex-1 overflow-hidden flex">
      <!-- 左边内容 -->
      <div class="wsw-left-panel flex-1 overflow-hidden flex flex-col">
        <!-- 动态组件内容 -->
        <div class="flex-1 overflow-hidden">
          <component ref="currentTabComponentRef" v-if="currentTabComponent" :is="currentTabComponent" :sample-data="props.sampleData" :show-graph-info="props.showGraphInfo" :group-id="props.groupId" :wjzclBeforeConfirm="wjzclBeforeConfirm" />
        </div>

        <!-- 统一的细菌评语/审核意见组件 - 除一般结果、历史对比、相关医嘱报告外显示 -->
        <!--<XjpyAndShyj-->
        <!--  v-if="shouldShowXjpyAndShyj"-->
        <!--  v-model:germComment="xjForm.germComment"-->
        <!--  v-model:resistance="xjForm.resistance"-->
        <!--  v-model:auditComment="xjForm.auditComment"-->
        <!--  :operatorUser="xjForm.operatorUser"-->
        <!--  :operator-time="xjForm.operatorTime"-->
        <!--  :resistance-options="resistanceOptions"-->
        <!--  @save-germComment="handleSaveComment"-->
        <!--  @save-auditComment="handleSaveReview"-->
        <!--  class="wsw-xjpy-panel"-->
        <!--/>-->
      </div>
      <!-- 右边图片 -->
      <div v-if="props.showGraphInfo && shouldShowXjpyAndShyj" class="right w-[300px] ml-2 h-full overflow-hidden">
        <ImageComp :image-list="imageList" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, watch, reactive, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ImageComp from "../ImageComp.vue";
import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
import {
  tab_table_type, //查询 table 类型
  xjpy_query, //细菌评语 查询
  xjpy_save, //细菌评语 保存
  shyj_query, //审核意见 查询
  shyj_save, //审核意见 保存
  shyj_resistanceList //审核意见 耐药表型 下拉框列表
} from "@/api/server/ybjy/ybjy_right_wsw.js";
import {
  ybjy_ty_ybjg_picture, //图片
  getGroupSystemCodesApi //获取历史对比显示配置
} from "@/api/server/ybjy/ybjy_right_ljz.js";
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
  },
  wjzclBeforeConfirm: {
    type: [String, Number],
    default: ""
  } //危急值处理在检验确认前还是审核前 0检验确认前 1审核前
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
    url: sampleImg
  }
]);
// 加载图片列表
const loadImageList = async () => {
  if (!props.sampleData?.id) {
    imageList.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_picture({
      sampleId: props.sampleData.id
    });

    if (res.code === 200 && res.data) {
      imageList.value = res.data.map((item, index) => ({
        id: index,
        name: item.itemName || item.itemShortName || `图片${index + 1}`,
        url: item.url,
        imageBase64: item.imageBase64
      }));
    }
  } catch (error) {
    console.error("加载图片失败:", error);
    imageList.value = [];
  }
};
const activeTab = ref("ybjg");
const isShow_lsdb = ref(false); // 默认隐藏历史对比

// 不显示XjpyAndShyj的标签页
const HIDE_XJPY_TABS = ["lsdb", "xgyzbg"];

// 细菌评语/审核意见表单数据
const xjForm = reactive({
  id: null,
  germComment: "",
  resistance: [],
  auditId: null,
  auditComment: "",
  operatorUser: "",
  operatorTime: ""
});

const resistanceOptions = ref([]);

const refreshResistanceOptions = async () => {
  try {
    const res = await shyj_resistanceList();
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) {
      resistanceOptions.value = [];
      return;
    }
    const list = Array.isArray(res?.data) ? res.data : [];
    resistanceOptions.value = list.map((it) => ({ code: it?.code ?? "", name: it?.name ?? "" })).filter((it) => it.code || it.name);
  } catch (e) {
    console.error("获取耐药表型下拉失败:", e);
    resistanceOptions.value = [];
  }
};

// 判断当前标签页是否应该显示XjpyAndShyj组件
const shouldShowXjpyAndShyj = computed(() => {
  return !HIDE_XJPY_TABS.includes(activeTab.value);
});

const TAB_TYPE_TO_NAME = {
  1: "tp_jz_py",
  2: "tp",
  3: "jz_py",
  4: "ym_jd"
};

const enabledDynamicTabs = ref(new Set());
const dynamicTabsLoaded = ref(false);

// 标签页配置（基础tab固定；4个动态tab由接口返回控制显示）
const baseTabList = [
  // {
  //   name: "ybjg",
  //   label: "检验结果",
  //   component: defineAsyncComponent(() => import("./Tab_ybjg.vue"))
  // },
  {
    name: "ybjg",
    label: "一般结果",
    component: defineAsyncComponent(() => import("./Tab_ybjg_v2.vue"))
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
    // 历史对比根据接口返回值控制显隐
    if (t.name === "lsdb") {
      return isShow_lsdb.value;
    }
    // 动态标签页根据接口返回的类型显示
    if (["tp_jz_py", "tp", "jz_py", "ym_jd"].includes(t.name)) {
      if (!dynamicTabsLoaded.value) return false;
      return enabledDynamicTabs.value.has(t.name);
    }
    return true;
  });
});

// 当前激活的 tab 组件
const currentTabComponent = computed(() => {
  const tab = tabList.value.find((t) => t.name === activeTab.value);
  return tab?.component || null;
});

// 获取历史对比显示配置
const getXtcsDicts = async () => {
  try {
    const res = await getGroupSystemCodesApi({
      codes: ["wswjy_017"], // 参数编码（固定值）微生物使用相同编码
      testGroupId: props.groupId
    });
    // '0' 隐藏, '1' 显示
    isShow_lsdb.value = res?.data.wswjy_017.paramValue === "1";
  } catch (error) {
    console.error("获取历史对比配置失败:", error);
    isShow_lsdb.value = false; // 默认隐藏
  }
};

//刷新动态tab类型
const refreshTabTypes = async () => {
  try {
    // 切换样本时保留已加载的标签页，避免刷新期间重置当前选中项。
    const res = await tab_table_type({
      groupId: props.groupId || null,
      sampleId: props.sampleData?.id || null
    });
    const list = res?.data && res?.data.length ? res?.data : [];
    const nextEnabled = new Set(list.map((it) => TAB_TYPE_TO_NAME[String(it?.type)]).filter(Boolean));

    enabledDynamicTabs.value = nextEnabled;
    dynamicTabsLoaded.value = true;

    // 微生物模式下，动态tab加载完成后默认选中第二个tab（涂片/接种/培养）
    // 等待 computed tabList 更新后再切换
    // if (nextEnabled.size > 0) {
    //   await nextTick();
    //   const names = tabList.value.map((t) => t.name);
    //   if (names.length >= 2) {
    //     activeTab.value = names[1];
    //   }
    // }
  } catch (error) {
    console.error("获取 tab 类型失败:", error);
    // 异常时走 mock，确保页面可用
    enabledDynamicTabs.value = new Set([]);
    dynamicTabsLoaded.value = true;
  }
};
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

// 细菌评语查询：xjpy_query({ pageNum, pageSize, offset, keyword, sampleId })
const refreshXjpy = async () => {
  const sampleId = props.sampleData?.id ?? null;
  if (!sampleId) return;

  try {
    const res = await xjpy_query({
      pageNum: 1,
      pageSize: 999,
      sampleId
    });
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) return ElMessage.error(res?.message || "细菌评语查询失败");

    const d = res?.data || {};
    xjForm.id = d?.id ?? null;
    xjForm.germComment = d?.germComment ?? "";
    xjForm.resistance = Array.isArray(d?.resistance) ? d.resistance : [];

    xjForm.operatorUser = d?.operatorUser ?? xjForm.operatorUser;
    xjForm.operatorTime = d?.operatorTime ?? xjForm.operatorTime;
  } catch (e) {
    console.error("细菌评语查询失败:", e);
    ElMessage.error("细菌评语查询失败");
  }
};

// 审核意见查询：shyj_query({ pageNum, pageSize, offset, keyword, sampleId, startTime, endTime })
const refreshShyj = async () => {
  const sampleId = props.sampleData?.id ?? null;
  if (!sampleId) return;

  try {
    const res = await shyj_query({
      pageNum: 1,
      pageSize: 999,
      sampleId,
      startTime: "",
      endTime: ""
    });
    const ok = res?.code === 0 || res?.code === 200;
    if (!ok) return ElMessage.error(res?.message || "审核意见查询失败");

    const d = res?.data || {};
    xjForm.auditId = d?.id ?? null;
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
    const payload = {
      id: xjForm.id ?? null,
      germComment: payloadFromChild.germComment,
      sampleId: props.sampleData?.id ?? null,
      resistance: Array.isArray(payloadFromChild.resistance) ? payloadFromChild.resistance.map((r) => ({ code: r?.code ?? "", name: r?.name ?? "" })).filter((r) => r.code || r.name) : []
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

// 保存审核意见：shyj_save({ id, auditComment })
const handleSaveReview = async (payloadFromChild) => {
  try {
    const payload = {
      id: xjForm.auditId ?? null,
      auditComment: payloadFromChild.auditComment,
      sampleId: props.sampleData?.id ?? null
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
    loadImageList();
  }
};

// 添加数据刷新的watch
watch(
  () => [props.groupId, props.sampleData?.id],
  () => {
    refreshTabTypes();
    if (props.sampleData?.id) {
      refreshResistanceOptions();
      refreshXjpyAndShyj();
      loadImageList();
    }
  }
);

// 组件挂载时初始化数据
onMounted(async () => {
  getXtcsDicts(); // 获取历史对比显示配置
  if (!props.sampleData?.id) return;
  refreshResistanceOptions();
  refreshTabTypes();
  refreshXjpyAndShyj();
  loadImageList();
});

// 暴露引用和方法（供 WebSocket 使用）
const currentTabComponentRef = ref();
const tabYbjgRef = computed(() => currentTabComponentRef.value);
const tabYmJdRef = computed(() => {
  // 当前激活的 tab 是 ym_jd 时，返回其组件引用
  return activeTab.value === "ym_jd" ? currentTabComponentRef.value : null;
});

defineExpose({
  tabYbjgRef,
  tabYmJdRef,
  loadImageList
});
</script>

<style scoped lang="scss">
.wsw-container {
  .tabs-header {
    display: flex;
    align-items: center;
    padding: 0 16px;
    border-bottom: 1px solid #e5e6eb;
    background: #fff;
  }

  .tabs-header-pane {
    overflow: hidden;
  }

  .tabs-header-right {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    min-height: 40px;
    margin-left: 16px;
  }

  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0;
    border-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap) {
    padding: 0;
  }

  :deep(.el-tabs__item) {
    padding: 0;
  }

  :deep(.el-tabs__item + .el-tabs__item) {
    margin-left: 20px;
  }
}

.wsw-left-panel {
  position: relative;
}

.wsw-xjpy-panel {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 20;
}

.right {
  border-left: 1px solid #e7e7e7;
  background: #f9fafb;
}
:deep(.el-tabs__nav-wrap:after) {
  display: none;
}
:deep(.el-tabs__active-bar) {
  height: 3px;
}
</style>
