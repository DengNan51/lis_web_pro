<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-[#f5f7fa]">
    <!-- 顶部：选择小组 -->
    <HeaderTab v-model:selected-group="selectedGroup" @change="handleGroupChange" />

    <!-- 按钮群 -->
    <div class="px-[12px] py-[8px]">
      <ButtonsComp :btn-config="btnConfig">
        <template #right>
          <el-checkbox v-model="showSampleInfo">显示样本信息</el-checkbox>
          <el-checkbox v-model="showGraphInfo">显示图形信息</el-checkbox>
        </template>
      </ButtonsComp>
    </div>

    <!-- 主内容区：左右分割 -->
    <div class="flex-1 overflow-hidden">
      <el-splitter style="height: 100%">
        <el-splitter-panel size="50%">
          <LeftComp :show-sample-info="showSampleInfo" @row-click="leftHandleSampleRowClick" @selection-change="leftHandleSelectionChange" />
        </el-splitter-panel>
        <el-splitter-panel>
          <RightCopm :group-type="selectedGroup" :sample-data="leftClickSampleData" :show-graph-info="showGraphInfo" />
        </el-splitter-panel>
      </el-splitter>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import HeaderTab from "./components/HeaderTabs/HeaderTab.vue";
import ButtonsComp from "./components/ButtonsComp/ButtonsComp.vue";
import LeftComp from "./components/LeftComp/LeftComp.vue";
import RightCopm from "./components/RightComp/RightCopm.vue";

// 当前选中的小组（使用value而不是label）
const selectedGroup = ref("1");

// 显示样本信息（默认勾选）
const showSampleInfo = ref(true);

// 显示图形信息
const showGraphInfo = ref(false);

const leftClickSampleData = ref(null); // 选中的样本数据
const leftSelectedSamples = ref([]); //左边表格选中的样本

// 按钮配置
const btnConfig = computed(() => {
  return [
    {
      label: "刷新",
      type: "primary",
      onClick: () => handleAction("刷新")
    },
    {
      label: "新增",
      type: "primary",
      onClick: () => handleAction("新增")
    },
    {
      label: "保存",
      type: "primary",
      onClick: () => handleAction("保存")
    },
    {
      label: "检验确认",
      type: "primary",
      onClick: () => handleAction("检验确认")
    },
    {
      label: "初审",
      type: "primary",
      onClick: () => handleAction("初审")
    },
    {
      label: "审核",
      type: "primary",
      onClick: () => handleAction("审核")
    },
    {
      label: "取消确认",
      type: "danger",
      plain: true,
      onClick: () => handleAction("取消确认")
    },
    {
      label: "取消审核",
      type: "danger",
      plain: true,
      onClick: () => handleAction("取消审核")
    },
    {
      label: "打印预览",
      plain: true,
      onClick: () => handleAction("打印预览")
    },
    {
      label: "样本处理",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "常规转质控", disabled: false, onClick: () => handleAction("常规转质控") },
        { label: "稀释样本结果", disabled: false, onClick: () => handleAction("稀释样本结果") },
        { label: "合并检验单", disabled: false, onClick: () => handleAction("合并检验单") },
        { label: "样本拒收", disabled: false, onClick: () => handleAction("样本拒收") },
        { label: "样本撤销核收", disabled: false, onClick: () => handleAction("样本撤销核收") },
        { label: "删除", disabled: false, onClick: () => handleAction("删除") },
        { label: "删除检验单恢复", disabled: false, onClick: () => handleAction("删除检验单恢复") },
        { label: "补打条码", disabled: false, onClick: () => handleAction("补打条码") },
        { label: "操作记录", disabled: false, onClick: () => handleAction("操作记录") }
      ]
    },
    {
      label: "批量处理",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "批量新增申请单", disabled: false, onClick: () => handleAction("批量新增申请单") },
        { label: "批量初审", disabled: false, onClick: () => handleAction("批量初审") },
        { label: "批量审核", disabled: false, onClick: () => handleAction("批量审核") }
      ]
    },
    {
      label: "设置",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "审核设置", disabled: false, onClick: () => handleAction("审核设置") },
        { label: "智能审核设置", disabled: false, onClick: () => handleAction("智能审核设置") },
        { label: "补打条码模板设计", disabled: false, onClick: () => handleAction("补打条码模板设计") }
      ]
    }
  ];
});

// 小组切换
const handleGroupChange = (group) => {
  console.log("切换小组:", group);
  leftClickSampleData.value = null; // 切换小组时清空选中样本
  leftSelectedSamples.value = [];
};

// 左边 样本行点击
const leftHandleSampleRowClick = (row) => {
  leftClickSampleData.value = row;
  console.log("选中样本:", row);
};

// 左边表格 多选
const leftHandleSelectionChange = (rows) => {
  leftSelectedSamples.value = rows;
  console.log("勾选的样本:", rows);
};

// 按钮操作
const handleAction = (action) => {
  ElMessage.info(`执行操作: ${action}`);
  // TODO: 实现具体业务逻辑
};
</script>

<style scoped lang="scss">
/* 样式已使用原子类 */
</style>
