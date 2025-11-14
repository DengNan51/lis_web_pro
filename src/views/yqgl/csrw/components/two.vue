<!--
 * @Description: 描述
 * @version: 版本
 * @Author: luokun
 * @Date: 2025-05-26 15:43:35
 * @LastEditTime: 2025-08-18 13:37:07
-->
<template>
  <div class="flex flex-col overflow-hidden flex-1 gap-[8px]">
    <div class="flex">
      <div class="flex-1 mr-[161px]">
        <el-input v-model="seach1" clearable placeholder="关键字搜索" :suffix-icon="Search" @change="change1" />
      </div>
      <div class="flex-1">
        <!-- <el-input v-model="seach2" clearable placeholder="关键字搜索" :suffix-icon="Search" @change="change2" /> -->
      </div>
    </div>
    <div class="flex-1 overflow-hidden">
      <el-transfer class="!w-full !h-full !flex" :props="{
        key: 'ruleId',
        label: 'ruleName'
      }" v-model="executeData.ruleIds" :data="data" :titles="['未选择规则列表', '已选中规则列表']">
        <template #default="{ option }">
          <span>{{ option.ruleName }}- {{ option.version }} </span>
        </template>
      </el-transfer>
    </div>
    <!-- filterable :filter-method="filterMethod" -->
  </div>
</template>

<script setup>
import { nextTick, onMounted, onBeforeUnmount, reactive, ref, watch } from "vue";
import { gzgl_getTableList } from "@/api/gzgl/gzgl.js";
import { executeData } from "@/views/yqgl/csrw/components/execute.js";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";

const data = ref([]);
const loading = ref(false); // 用来控制是否正在加载
const currentPage = ref(1);
const pageSize = ref(50);
const isData = ref(false);
const seach1 = ref(null);
const seach2 = ref(null);

const change1 = (val) => {
  currentPage.value = 1;
  pageSize.value = 50;
  data.value = [];
  gzgl_getTableListApi();
};
// const change2 = async (val) => {
//   console.log(val);
//   console.log(executeData.ruleIds);
//   try {
//     let res = await gzgl_getTableList({ currentPage: currentPage.value, pageSize: pageSize.value, keyword: seach1.value });
//     if (res.code === 0) { 
//       let filterList = res.data.records.filter((item) => executeData.ruleIds.some((i) => i === item.ruleId)); 
//       let ids = filterList.reduce((acc, item) => {
//         if (item.ruleName.includes(val)) {
//           acc = [...acc, item.ruleId];
//           return acc;
//         }
//         return acc;
//       }, []);
//       console.log(ids);
//       executeData.ruleIds = ids
//     }
//   } catch (error) {}
// };

// 查询数据
async function gzgl_getTableListApi() {
  try {
    let res = await gzgl_getTableList({ currentPage: currentPage.value, pageSize: pageSize.value, keyword: seach1.value });
    if (res.code === 0) {
      data.value = [...data.value, ...res.data.records];
      if (res.data.records.length === 0) {
        isData.value = true;
        ElMessage.warning("数据已经加载到底了");
      }
    }
  } catch (error) {
    error;
  } finally {
    loading.value = false; // 加载完成后恢复标志
  }
}

const handleScroll = (event) => {
  // 如果正在加载，直接返回，不触发任何操作
  if (loading.value) return;
  if (isData.value) return; //数据加载到底了
  const { scrollTop, scrollHeight, clientHeight } = event.target;
  if (scrollTop + clientHeight >= scrollHeight - 10) {
    loading.value = true;
    currentPage.value += 1;
    gzgl_getTableListApi();
  }
};

onMounted(() => {
  // 拿到左侧滚动容器
  let leftList = document.querySelector(".el-transfer-panel__list");
  if (leftList) {
    leftList.addEventListener("scroll", handleScroll);
  }
  gzgl_getTableListApi();
});
onBeforeUnmount(() => {
  let leftList = document.querySelector(".el-transfer-panel__list");
  if (leftList) {
    leftList.removeEventListener("scroll", handleScroll);
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-transfer-panel) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

:deep(.el-transfer-panel__body) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.el-transfer-panel__list) {
  flex: 1;
}

:deep(.el-transfer__buttons) {
  display: flex;
  align-items: center;
}
</style>
