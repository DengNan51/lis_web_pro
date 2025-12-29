<template>
  <div class="h-full flex flex-1 overflow-hidden">
    <!-- 左边区域 -->
    <div class="flex flex-col overflow-hidden w-[180px] left_border">
      <div class="text-[14px] text-[#1A1A1A] font-semibold p-3">检验仪器-项目</div>
      <el-select v-model="queryForm.nyr" placeholder="请选择日期" class="p-3" clearable>
        <el-option value="1" label="2025-08" />
      </el-select>
      <ProjectTree @node-click="handleTreeNodeClick" />
    </div>
    <!-- 右侧区域 -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- 查询条件 -->
      <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
        <div class="flex">
          <div class="flex items-center mr-2">
            <span class="mr-2 text-[14px] text-[#646464]">日期</span>
            <el-date-picker v-model="queryForm.rq" type="date" placeholder="请选择日期" class="w-[180px]" format="YYYY/MM/DD" value-format="YYYY-MM-DD" clearable />
          </div>
          <div class="flex items-center mr-2">
            <el-select v-model="queryForm.nyr" placeholder="请选择日期" class="w-[180px]" clearable>
              <el-option value="1" label="2025-08" />
            </el-select>
          </div>
          <!-- 查询 -->
          <el-button type="primary" @click="reloadLeft">查询</el-button>
          <!-- 重置 -->
          <el-button plain @click="resetQuery">重置</el-button>
          <!-- 打印 -->
          <el-button @click="resetQuery">
            <img :src="dayinIcon" class="w-4 h-4 mr-1" alt="" />
            打印
          </el-button>
        </div>
      </div>
      <!-- 主要内容 -->
      <div class="content flex flex-1 flex-col overflow-hidden">
        <div class="flex items-center">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane v-for="(t, idx) in tabs" :key="idx" :label="t.label" :name="t.name" />
          </el-tabs>
        </div>
        <div class="flex flex-1 flex-col overflow-hidden">
          <component class="flex-1" ref="comRef" :is="compMap[activeTab]" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import dayinIcon from "@/assets/image/dayin.png";
import ProjectTree from "./components/projectTree.vue";
import Zkxx from "./components/zkxx/index.vue";
import Py from "./components/py.vue";
import Tj from "./components/tj.vue";
const queryForm = reactive({
  rq: "",
  nyr: ""
});

const handleTreeNodeClick = (data, node) => {
  console.log("选中节点:", data, node);
};
const activeTab = ref("Zkxx");
const comRef = ref('Zkxx');
const compMap = { Zkxx, Py, Tj };
const tabs = ref([
  { label: "质控信息", name: "Zkxx" },
  { label: "评语", name: "Py" },
  { label: "统计", name: "Tj" }
]);
</script>
<style lang="scss" scoped>
.left_border {
  border-right: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
:deep(.content .el-tabs__nav) {
  padding: 0px 12px;
}
</style>
