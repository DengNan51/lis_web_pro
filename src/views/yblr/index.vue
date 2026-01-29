<script setup>
import LeftForm from "./components/leftForm.vue";
import { nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import ButtonsComp from "@/views/ybcl/components/ButtonsComp/ButtonsComp.vue";

const leftForm = ref({});

const tableRef = ref();
const columns = ref([
  { prop: "name", label: "项目名称", visible: true, minWidth: 120 },
  { prop: "shortName", label: "项目简称", visible: true, minWidth: 120 },
  { prop: "code", label: "项目编码", visible: true, minWidth: 120 },
  { prop: "action", label: "操作", visible: true, minWidth: 120 }
]);
const getTableListApi = () => {
  return Promise.resolve({
    code: 200,
    data: {
      records: Array.from({ length: 5 }, (_, index) => ({
        name: `项目${index + 1}`,
        shortName: `项目简称${index + 1}`,
        code: `项目编码${index + 1}`
      }))
    }
  });
};

const btnConfig = ref([
  {
    label: "添加",
    type: "primary",
    onClick: () => {}
  }
]);

const table2Ref = ref();
const columns2 = ref([
  { prop: "name", label: "项目名称", visible: true, minWidth: 120 },
  { prop: "shortName", label: "项目简称", visible: true, minWidth: 120 },
  { prop: "code", label: "项目编码", visible: true, minWidth: 120 }
]);
const getTableListApi2 = () => {
  return Promise.resolve({
    code: 200,
    data: {
      records: Array.from({ length: 20 }, (_, index) => ({
        name: `项目${index + 1}`,
        shortName: `项目简称${index + 1}`,
        code: `项目编码${index + 1}`
      }))
    }
  });
};

onMounted(() => {
  nextTick(() => {
    tableRef.value?.getList();
    table2Ref.value?.getList();
  });
});
</script>

<template>
  <div class="flex">
    <!--    left-->
    <div class="flex-1 overflow-hidden flex" style="border-right: 1px solid #e7e7e7">
      <div class="flex-1 flex flex-col h-full">
        <div class="z-10 w-full px-[12px] py-[8px] flex gap-[8px]" style="border-bottom: 1px solid #e7e7e7; box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.1)">
          <el-button type="primary" class="!ml-0">新增</el-button>
          <el-button type="primary" class="!ml-0">保存</el-button>
          <el-button class="!ml-0">刷新</el-button>
          <el-checkbox class="!mr-0">自动生成条码</el-checkbox>
          <el-checkbox class="!mr-0">打印条码</el-checkbox>
          <el-checkbox class="!mr-0">自动新增</el-checkbox>
        </div>
        <div class="flex flex-1 overflow-hidden">
          <left-form v-model="leftForm" class="w-[300px]" style="border-right: 1px solid #e7e7e7"></left-form>
          <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
            <div class="py-2 border-b border-[#e5e6eb] font-semibold text-sm">已选项目</div>
            <ShowTable ref="tableRef" class="!h-[200px] flex-shrink-0" :indexType="false" :columns="columns" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false">
              <template #action="{ row }">
                <el-button link type="danger" class="!ml-0">删除</el-button>
              </template>
            </ShowTable>

            <div class="flex items-center gap-2 mt-[8px]">
              <div class="flex items-center">
                <span class="font-semibold text-[14px] mr-3 flex-shrink-0">项目列表</span>
                <el-input placeholder="输入项目名称、简称、编码" suffix-icon="search"></el-input>
              </div>
              <div class="ml-auto flex gap-2">
                <el-button type="primary" @click="">增加</el-button>
              </div>
            </div>

            <el-tabs class="">
              <el-tab-pane label="全部" name="1"></el-tab-pane>
              <el-tab-pane label="生化" name="2"></el-tab-pane>
              <el-tab-pane label="免疫" name="3"></el-tab-pane>
              <el-tab-pane label="临检" name="4"></el-tab-pane>
              <el-tab-pane label="微生物" name="5"></el-tab-pane>
              <el-tab-pane label="其他" name="6"></el-tab-pane>
            </el-tabs>
            <ShowTable ref="table2Ref" class="flex-1 overflow-hidden" :isShowSelection="true" :indexType="false" :columns="columns2" :get-list-api="getTableListApi2" :highlight-current-row="true" :pagination-is-show="false">
              <template #action="{ row }">
                <el-button link type="danger" class="!ml-0">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </div>
      </div>
    </div>
    <!--    right-->
    <div class="flex-1 overflow-hidden">
      
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-tabs__header .el-tabs__item:nth-child(2)) {
  padding-left: 16px;
}
:deep(.el-tabs__header) {
  margin-bottom: 1px;
}
</style>
