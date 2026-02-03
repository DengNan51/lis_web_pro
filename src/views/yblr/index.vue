<script setup>
import LeftForm from "./components/leftForm.vue";
import { nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import { useDicts } from "@/hooks/useDicts.js";
import { debounce } from "lodash";
import { yblr_getItems, yblr_getSpecialty } from "@/api/server/yblr/yblr.js";

const { dicts } = useDicts([], true);

const headerForm = ref({});

const leftForm = ref({});

const save = () => {
  // 勾选自动新增，清空数据
  if (headerForm.value.autoAdd) {
    leftForm.value = {};
  }
};

/**
 * 已选列表
 */
// const tableRef = ref();
const columns = ref([
  { prop: "tname", label: "项目名称", minWidth: 120 },
  { prop: "nameShort", label: "项目简称", minWidth: 120 },
  { prop: "code", label: "项目编码", minWidth: 120 }
  // { prop: "action", label: "操作", minWidth: 120 }
]);
const columnsTables = ref([]);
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

/**
 * 项目列表
 */
const table2Ref = ref();
const table2Filter = ref({
  specialtyId: "1",
  keyword: ""
});
const table2Tabs = ref([]);
const handleTable2Xmlb = debounce(() => {
  table2Ref.value?.getList();
}, 500);
const selectionChange = ref([]);
const columns2 = ref([
  { prop: "tname", label: "项目名称", minWidth: 120 },
  { prop: "nameShort", label: "项目简称", minWidth: 120 },
  { prop: "code", label: "项目编码", minWidth: 120 }
]);
const getTableListApi2 = (params) => {
  return yblr_getItems({
    ...params,
    specialtyId: table2Filter.value.specialtyId,
    keyword: table2Filter.value.keyword
  });
};

/**
 * 样本列表
 */
const table3Filter = ref({
  date: dayjs().format("YYYY-MM-DD"), // 默认当天
  unit: "",
  search: ""
});
const table3Ref = ref();
const columns3 = ref([
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "applyNo", label: "申请单号", minWidth: 140 },
  { prop: "registerNo", label: "登记号", minWidth: 120 },
  { prop: "barcode", label: "条码号", minWidth: 120 },
  { prop: "itemName", label: "项目", minWidth: 120 },
  { prop: "isUrgent", label: "是否加急", minWidth: 80 },
  { prop: "visitType", label: "就诊类型", minWidth: 100 },
  { prop: "department", label: "科室", minWidth: 120 },
  { prop: "ward", label: "病区", minWidth: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 120 },
  { prop: "orderTime", label: "开单时间", minWidth: 160 },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "registerTime", label: "登记时间", minWidth: 160 },
  { prop: "doctorName", label: "开单医生", minWidth: 120 },
  { prop: "submitUnit", label: "送检单位", minWidth: 120 }
]);
const getTableListApi3 = () => {
  return Promise.resolve({
    code: 200,
    data: {
      records: Array.from({ length: 10 }, (_, index) => ({
        name: `项目${index + 1}`,
        shortName: `项目简称${index + 1}`,
        code: `项目编码${index + 1}`
      })),
      total: 100
    }
  });
};

// 查询专业组
const getYblrGetSpecialty = async () => {
  await yblr_getSpecialty().then((res) => {
    if (res.code == 200) {
      const arr = [];
      for (const key in res.data) {
        arr.push({
          label: res.data[key],
          value: key
        });
      }
      table2Tabs.value = arr;
      table2Filter.value.specialtyId = arr?.[0]?.value;
    }
  });
};

onMounted(async () => {
  await getYblrGetSpecialty();
  table2Ref.value?.getList();
  table3Ref.value?.getList();
});
</script>

<template>
  <div class="flex">
    <!--    left-->
    <div class="flex-1 overflow-hidden flex flex-col" style="border-right: 1px solid #e7e7e7">
      <div class="z-10 w-full px-[12px] py-[8px] flex gap-[8px]" style="border-bottom: 1px solid #e7e7e7; box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.1)">
        <el-button type="primary" class="!ml-0" @click="leftForm = {}">新增</el-button>
        <el-button type="primary" class="!ml-0" @click="save">保存</el-button>
        <el-button class="!ml-0">刷新</el-button>
        <el-checkbox v-model="headerForm.autoGenerateBarCode" class="!mr-0" @change="leftForm.barCode = ''">自动生成条码</el-checkbox>
        <el-checkbox v-model="headerForm.printBarCode" class="!mr-0">打印条码</el-checkbox>
        <el-checkbox v-model="headerForm.autoAdd" class="!mr-0">自动新增</el-checkbox>
      </div>
      <div class="flex flex-1 overflow-hidden">
        <left-form v-model="leftForm" :headerForm="headerForm" class="w-[300px]" style="border-right: 1px solid #e7e7e7"></left-form>
        <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
          <div class="py-2 border-b border-[#e5e6eb] font-semibold text-sm">已选项目</div>
          <!--            <ShowTable ref="tableRef" class="!h-[201px] flex-shrink-0" :indexType="false" :columns="columns" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false">-->
          <!--              <template #action="{ row }">-->
          <!--                <el-button link type="danger" class="!ml-0">删除</el-button>-->
          <!--              </template>-->
          <!--            </ShowTable>-->

          <el-table :data="columnsTables" class="!h-[201px] flex-shrink-0">
            <el-table-column v-for="i in columns" :key="i.prop" v-bind="i"></el-table-column>
            <el-table-column label="操作">
              <template #default="{ row, $index }">
                <el-button
                  link
                  type="danger"
                  class="!ml-0"
                  @click="
                    () => {
                      // 删除 columnsTables中对应项目
                      columnsTables.splice($index, 1);
                    }
                  "
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="flex items-center gap-2 mt-[8px]">
            <div class="flex items-center">
              <span class="font-semibold text-[14px] mr-3 flex-shrink-0">项目列表</span>
              <el-input v-model="table2Filter.keyword" placeholder="输入项目名称、简称、编码" suffix-icon="search" @input="handleTable2Xmlb"></el-input>
            </div>
            <div class="ml-auto flex gap-2">
              <el-button
                type="primary"
                :disabled="selectionChange?.length == 0"
                @click="
                  () => {
                    columnsTables = columnsTables.concat(selectionChange);
                    table2Ref.elTableRef.clearSelection();
                  }
                "
              >
                增加
              </el-button>
            </div>
          </div>

          <el-tabs
            v-model="table2Filter.specialtyId"
            class=""
            @tab-change="
              () => {
                table2Ref?.getList();
              }
            "
          >
            <el-tab-pane v-for="i in table2Tabs" :label="i.label" :name="i.value" :key="i.value"></el-tab-pane>
          </el-tabs>

          <ShowTable
            ref="table2Ref"
            class="flex-1 overflow-hidden"
            :isShowSelection="true"
            :indexType="false"
            :columns="columns2"
            :get-list-api="getTableListApi2"
            :highlight-current-row="false"
            :rowClickToSelect="true"
            :pagerCount="3"
            :selectable="
              (row, index) => {
                return columnsTables?.map((it) => it.id)?.includes(row.id) == false;
              }
            "
            @handleSelectionChange="
              (newSelection) => {
                selectionChange = newSelection;
              }
            "
          ></ShowTable>
        </div>
      </div>
    </div>
    <!--    right-->
    <div class="flex-1 overflow-hidden flex flex-col gap-[8px] px-[16px]">
      <div class="flex items-center gap-2 mt-[8px]">
        <div class="flex items-center">
          <span class="font-semibold text-[14px] mr-3 flex-shrink-0">样本列表</span>
        </div>
        <div class="ml-auto flex gap-2 items-center">
          <span class="flex-shrink-0">登记时间</span>
          <el-date-picker v-model="table3Filter.date" class="!w-[150px] flex-shrink-0" type="date" value-format="yyyy-MM-dd" placeholder="选择日期"></el-date-picker>
          <span class="flex-shrink-0">送达单位</span>
          <el-select v-model="table3Filter.unit" placeholder="请选择送达单位" class="w-[150px] flex-shrink-0">
            <el-option label="单位1" value="1"></el-option>
            <el-option label="单位2" value="2"></el-option>
          </el-select>
          <el-input v-model="table3Filter.search" class="!w-[200px]" placeholder="输入登记号/姓名/就诊号" suffix-icon="search"></el-input>
          <el-button type="primary">打印条码</el-button>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="table3Ref" class="" :isShowSelection="false" :indexType="true" :columns="columns3" :get-list-api="getTableListApi3" :highlight-current-row="true" :pagination-is-show="true">
          <template #action="{ row }">
            <el-button link type="danger" class="!ml-0">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
//:deep(.el-tabs__header .el-tabs__item:nth-child(2)) {
//  padding-left: 16px;
//}
:deep(.el-tabs__header) {
  margin-bottom: 1px;
}
</style>
