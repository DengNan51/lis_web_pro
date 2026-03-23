<!--
 * @Description: 打包弹框
-->
<template>
  <el-dialog v-model="dialogVisible" title="打包" width="80%" :close-on-click-modal="false" @close="handleClose">
    <el-tabs v-model="activeTab" lazy @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name">
        <component :is="tab.component" :ref="(el) => setTabRef(el, tab.name)" v-bind="tab.props" v-on="tab.events" />
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from "vue";
import Db_pack from "./Db_pack.vue";
import Db_list from "./Db_list.vue";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  type: {
    type: [String, Number],
    default: 3//SAMPLED("3", "已采样"),RETURNED("8", "已退回")
  }
});
const dialogVisible = ref(false);
const activeTab = ref("pack");
const tabRefs = ref({});

// 打包成功
const handlePackSuccess = () => {
  emits("refresh");
  // 打包成功后关闭弹框
  // dialogVisible.value = false;
};

// 取消/关闭
const handleCancel = () => {
  dialogVisible.value = false;
};

// tabs 配置
const tabList = computed(() => [
  {
    name: "pack",
    label: "打包",
    component: Db_pack,
    props: {
      type: props.type
    },
    events: {
      success: handlePackSuccess,
      cancel: handleCancel
    }
  },
  {
    name: "list",
    label: "包裹列表",
    component: Db_list,
    props: {
      type: props.type
    },
    events: {
      close: handleCancel
    }
  }
]);

// 设置 tab 组件的 ref
const setTabRef = (el, name) => {
  if (el) {
    tabRefs.value[name] = el;
  }
};

// tab 切换事件处理
const handleTabChange = (tabName) => {
  // 切换到包裹列表时，初始化数据
  if (tabName === "list") {
    setTimeout(() => {
      tabRefs.value.list?.init();
    }, 100);
  }
};

// 打开弹框
const open = (selectedRows = []) => {
  dialogVisible.value = true;
  activeTab.value = "pack";
  
  // 初始化打包组件
  setTimeout(() => {
    tabRefs.value.pack?.init(selectedRows);
  }, 100);
};

// 关闭弹框时重置状态
const handleClose = () => {
  tabRefs.value.pack?.reset();
  tabRefs.value.list?.reset();
};

defineExpose({ open });
</script>

<style scoped></style>
