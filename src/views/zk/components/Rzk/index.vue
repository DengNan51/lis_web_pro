<template>
  <div class="rzk flex flex-col flex-1 h-full overflow-hidden">
    <!-- 查询条件 -->
    <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
      <div class="flex">
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">检验组</span>
          <el-select v-model="queryForm.jyz" placeholder="请选择" class="w-[180px]" clearable>
            <el-option label="选项1" value="1" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">仪器</span>
          <el-select v-model="queryForm.yq" placeholder="请选择" class="w-[180px]" clearable>
            <el-option label="选项1" value="1" />
          </el-select>
        </div>
        <div class="flex items-center mr-2">
          <span class="mr-2 text-[14px] text-[#646464]">质控日期</span>
          <el-date-picker v-model="queryForm.rq" type="date" placeholder="请选择日期" class="w-[180px]" format="YYYY/MM/DD" value-format="YYYY-MM-DD" />
        </div>
        <!-- 查询 -->
        <el-button type="primary">查询</el-button>
        <!-- 重置 -->
        <el-button plain @click="resetQuery">重置</el-button>
      </div>
      <div class="flex">
        <el-button @click="handleCzrz">操作日志</el-button>
        <el-button @click="handleExport">
          <img :src="daochuIcon" class="w-4 h-4 mr-1" alt="" />
          导出
        </el-button>
        <el-button @click="handlePrintf">
          <img :src="dayinIcon" class="w-4 h-4 mr-1" alt="" />
          打印
        </el-button>
      </div>
    </div>
    <!-- 相关信息 -->
    <div class="px-3 pt-3 text-[14px] text-[#1A1A1A] font-semibold">相关信息</div>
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
</template>

<script setup>
import { ref, reactive, onMounted, watch, shallowRef, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import Zkxx from "./components/zkxx/index.vue";
import Drpy from "./components/drpy.vue";
import Sh from "./components/sh.vue";
import daochuIcon from "@/assets/image/daochu.png";
import dayinIcon from "@/assets/image/dayin.png";
const queryForm = reactive({
  jyz: "",
  yq: "",
  rq: "1"
});
const tabs = ref([
  { label: "质控信息", name: "Zkxx" },
  { label: "当日评语", name: "Drpy" },
  { label: "审核", name: "Sh" }
]);
const activeTab = ref("Zkxx");
const comRef = ref('Zkxx');
const compMap = { Zkxx, Drpy, Sh };

//操作日志
const handleCzrz = () =>{
 console.log('点击操作日志');
}
//重置
const resetQuery = () => {
queryForm.jyz = ''
queryForm.yq = ''
queryForm.rq = ''
}

//导出
const handleExport = () =>{
 console.log('点击导出');
}

//打印
const handlePrintf = () =>{
 console.log('点击打印');
}
</script>

<style scoped lang="scss">
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
:deep(.content .el-tabs__nav) {
  padding: 0px 12px;
}
</style>
