<script setup>
import LeftForm from "./components/leftForm.vue";
import { computed, nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs";
import { useDicts } from "@/hooks/useDicts.js";
import { debounce } from "lodash";
import { yblr_getDetail, yblr_getItems, yblr_getList, yblr_getSpecialty, yblr_save } from "@/api/server/yblr/yblr.js";
import { ElMessage } from "element-plus";
import SearchSelectVal from "@/components/searchSelectVal/index.vue";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getPrintConfigApi } from "@/api/server/print";

const { dicts } = useDicts(["visitType", "gender", "sample_type", "reject_type"], true);

const headerForm = ref({});

const formData = ref({
  itemList: [],
  urgentFlag: 0,
  ageUnit: 1
});

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

const reset = () => {
  formData.value = {
    itemList: [],
    urgentFlag: 0,
    ageUnit: 1
  };
  setTimeout(() => {
    leftFormRef.value.clearValidate();
  });
};

const refresh = async () => {
  // 重置数据
  reset();
  // 刷新数据
  table2Ref.value?.getList();
  table3Ref.value?.getList();
};

const leftFormRef = ref();
const save = debounce(async () => {
  const valid = await leftFormRef.value?.validate();
  if (!valid) {
    return;
  }
  // 校验年龄必须是有效数字
  if (!formData.value.age || isNaN(Number(formData.value.age))) {
    ElMessage.error("年龄必须是数字");
    return;
  }

  try {
    // 保存样本数据
    const { visitNo, ...restFormData } = formData.value;
    const res = await yblr_save({
      ...restFormData,
      // 保存接口登记号字段改为 patientId
      patientId: visitNo,
      autoGenerateBarCode: headerForm.value.autoGenerateBarCode
    });
    if (res.code == 200) {
      ElMessage.success("保存成功");
      table3Ref.value?.getList({
        // noReset: true
      });

      // 如果勾选了打印条码，则自动打印
      if (headerForm.value.printBarCode) {
        try {
          // 获取打印配置
          const printConfig = await getPrintConfigApi();

          const baseConfig = {
            serverUrl: printConfig.serverUrl,
            token: printConfig.token,
            projectCode: printConfig.projectCode
          };

          // 使用当前表单数据进行打印（formData 包含了条码号等信息）
          await printBarcodeByVisitType([formData.value], baseConfig);
        } catch (error) {
          console.error("打印条码失败:", error);
          ElMessage.error("保存成功，但打印条码失败");
        }
      }
      // 勾选自动新增时，仅在保存成功后清空数据
      if (headerForm.value.autoAdd) {
        reset();
      }
    }
  } catch (error) {
    // 保存失败提示
    ElMessage.error("保存失败");
    console.error("保存失败:", error);
  }
}, 500);

/**
 * 已选列表
 */
const columns = ref([
  { prop: "tname", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "项目简称", minWidth: 120, showOverflowTooltip: true },
  { prop: "code", label: "项目编码", minWidth: 120, showOverflowTooltip: true }
]);

/**
 * 项目列表
 */
const table2Ref = ref();
const table2Filter = ref({});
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
    ...table2Filter.value,
    specialtyId: table2Filter.value?.specialtyId == "-99" ? null : table2Filter.value?.specialtyId
  });
};
// 查询专业组
const getYblrGetSpecialty = async () => {
  await yblr_getSpecialty().then((res) => {
    if (res.code == 200) {
      const arr = [
        {
          label: "全部",
          value: "-99"
        },
        {
          label: "其他",
          value: "-1"
        }
      ];
      for (const key in res.data) {
        // 插入到倒数第二个位置
        arr.splice(-1, 0, {
          label: res.data[key],
          value: key
        });
      }
      table2Tabs.value = arr;
      // 没有专业组时，默认选择第一个
      if (!table2Filter.value.specialtyId) {
        table2Filter.value.specialtyId = arr?.[0]?.value;
      }
    }
  });
};

/**
 * 样本列表
 */
const table3Filter = ref({
  status: "6",
  createTime: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")] // 默认当天
});
const table3Ref = ref();
const columns3 = computed(() => {
  if (table3Filter.value.status == "6") {
    return [
      { prop: "patientName", label: "姓名", minWidth: 100 },
      { prop: "patientSexName", label: "性别", minWidth: 60 }, // 接口直接返回性别中文
      { prop: "age", label: "年龄", minWidth: 60 },
      { prop: "barCode", label: "条码号", minWidth: 120 },
      { prop: "sampleType", label: "样本类型", minWidth: 120, format: (row) => dicts.value.sample_type?.find((item) => item.value == row.sampleType)?.name || "" },
      { prop: "itemList", label: "项目", minWidth: 200 },
      { prop: "urgentFlag", label: "是否加急", minWidth: 80, format: (row) => (row.urgentFlag == 1 ? "是" : "否") },
      { prop: "applyCode", label: "申请单号", minWidth: 140 },
      { prop: "visitType", label: "就诊类型", minWidth: 100, format: (row) => dicts.value.visitType?.find((item) => item.value == row.visitType)?.name || "" },
      { prop: "applyDeptId", label: "科室", minWidth: 120 },
      { prop: "wardName", label: "病区", minWidth: 120 },
      { prop: "diagnosis", label: "诊断", minWidth: 120 },
      { prop: "applyTime", label: "开单时间", minWidth: 160 },
      { prop: "sampleTime", label: "采样时间", minWidth: 160 },
      { prop: "createTime", label: "登记时间", minWidth: 160 },
      { prop: "", label: "签收时间", minWidth: 160 },
      { prop: "applyUserName", label: "开单医生", minWidth: 120 },
      { prop: "patientOrgName", label: "送检单位", minWidth: 120 }
    ];
  }
  if (table3Filter.value.status == "8") {
    return [
      { prop: "returnTime", label: "退回时间", minWidth: 100 },
      { prop: "returnType", label: "退回类型", minWidth: 100, format: (row) => dicts.value.reject_type?.find((item) => item.value == row.returnType)?.name || "" },
      { prop: "returnReason", label: "退回原因", minWidth: 100 },
      { prop: "returnUser", label: "拒收人", minWidth: 100 },
      { prop: "patientName", label: "姓名", minWidth: 100 },
      { prop: "patientSexName", label: "性别", minWidth: 60 }, // 接口直接返回性别中文
      { prop: "age", label: "年龄", minWidth: 60 },
      { prop: "barCode", label: "条码号", minWidth: 120 },
      { prop: "sampleType", label: "样本类型", minWidth: 120, format: (row) => dicts.value.sample_type?.find((item) => item.value == row.sampleType)?.name || "" },
      { prop: "itemList", label: "项目", minWidth: 200 },
      { prop: "urgentFlag", label: "是否加急", minWidth: 80, format: (row) => (row.urgentFlag == 1 ? "是" : "否") },
      { prop: "applyCode", label: "申请单号", minWidth: 140 },
      { prop: "visitNo", label: "登记号", minWidth: 120 },
      { prop: "visitType", label: "就诊类型", minWidth: 100, format: (row) => dicts.value.visitType?.find((item) => item.value == row.visitType)?.name || "" },
      { prop: "applyDeptId", label: "科室", minWidth: 120 },
      { prop: "wardName", label: "病区", minWidth: 120 },
      { prop: "diagnosis", label: "诊断", minWidth: 120 },
      { prop: "applyTime", label: "开单时间", minWidth: 160 },
      { prop: "sampleTime", label: "采样时间", minWidth: 160 },
      { prop: "createTime", label: "登记时间", minWidth: 160 },
      { prop: "applyUserName", label: "开单医生", minWidth: 120 },
      { prop: "patientOrgName", label: "送检单位", minWidth: 120 }
    ];
  }
});
const currentSelectedRow = ref(null); // 当前选中的行

const getTableListApi3 = (params) => {
  // if (params.noReset) reset();
  const obj = {
    status: table3Filter.value.status,
    createStartTime: table3Filter.value.createTime?.[0],
    createStopTime: table3Filter.value.createTime?.[1],
    patientOrgId: table3Filter.value.patientOrgId,
    keyword: table3Filter.value.keyword
  };

  // 状态为8时，已退回
  if (table3Filter.value.status == "8") {
    obj.returnType = table3Filter.value.returnType;
  }

  return yblr_getList({
    ...params,
    ...obj
  });
};
const handleCurrentChange = (currentRow) => {
  if (!currentRow?.id) {
    return;
  }
  // 清空项目列表已选
  table2Ref.value?.elTableRef?.clearSelection();
  // 保存当前选中的行
  currentSelectedRow.value = currentRow;

  yblr_getDetail({
    id: currentRow.id
  }).then((res) => {
    if (res.code == 200) {
      formData.value = {
        // ...currentRow,
        ...res.data
      };
    }
  });
};

/**
 * 打印条码
 */
const handlePrintBarcode = async () => {
  if (!currentSelectedRow.value) {
    ElMessage.warning("请先选择要打印的样本");
    return;
  }

  try {
    // 获取打印配置（不包含 templateId）
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode
    };

    // 使用 Hook 提供的按 visitType 分类打印方法
    // 将当前选中的行转为数组
    await printBarcodeByVisitType([currentSelectedRow.value], baseConfig);
  } catch (error) {
    console.error("打印条码失败:", error);
  }
};

onMounted(async () => {
  // 查询专业组
  await getYblrGetSpecialty();
  // 查询项目列表
  table2Ref.value?.getList();
  // 查询样本列表
  table3Ref.value?.getList();
});
</script>

<template>
  <div class="flex">
    <!--left-->
    <div class="flex-1 overflow-hidden flex flex-col" style="border-right: 1px solid #e7e7e7">
      <div class="z-10 w-full px-[12px] py-[8px] flex gap-[8px]" style="border-bottom: 1px solid #e7e7e7; box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.1)">
        <el-button type="primary" class="!ml-0" @click="reset()">新增</el-button>
        <el-button type="primary" class="!ml-0" @click="save">保存</el-button>
        <el-button class="!ml-0" @click="refresh">刷新</el-button>
        <el-checkbox v-model="headerForm.autoGenerateBarCode" class="!mr-0" @change="formData.barCode = ''">自动生成条码</el-checkbox>
        <el-checkbox v-model="headerForm.printBarCode" class="!mr-0">打印条码</el-checkbox>
        <el-checkbox v-model="headerForm.autoAdd" class="!mr-0">自动新增</el-checkbox>
      </div>
      <div class="flex flex-1 overflow-hidden">
        <left-form ref="leftFormRef" v-model="formData" :headerForm="headerForm" class="w-[300px]" style="border-right: 1px solid #e7e7e7"></left-form>
        <div class="flex-1 overflow-hidden flex flex-col px-[16px]">
          <div class="py-2 border-b border-[#e5e6eb] font-semibold text-sm">已选项目</div>
          <el-table :data="formData.itemList" class="!h-[201px] flex-shrink-0">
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
                      formData.itemList.splice($index, 1);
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
                    formData.itemList = formData.itemList.concat(selectionChange);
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
            :isLoading="true"
            :isShowSelection="true"
            :indexType="false"
            :columns="columns2"
            :get-list-api="getTableListApi2"
            :highlight-current-row="false"
            :rowClickToSelect="true"
            :pagerCount="3"
            :selectable="
              (row, index) => {
                return formData.itemList?.map((it) => it.code)?.includes(row.code) == false;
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
    <!--right-->
    <div class="flex-1 overflow-hidden flex flex-col gap-[8px] px-[16px]">
      <el-tabs
        v-model="table3Filter.status"
        @tab-change="
          () => {
            nextTick(() => {
              table3Ref?.getList({}, true);
            });
          }
        "
      >
        <el-tab-pane label="已签收样本" name="6"></el-tab-pane>
        <el-tab-pane label="退回样本" name="8"></el-tab-pane>
      </el-tabs>
      <div class="flex flex-col gap-[8px] h-full">
        <template v-if="table3Filter.status == '6'">
          <div class="flex items-center gap-2 flex-shrink-0">
            <span class="flex-shrink-0">签收时间</span>
            <el-date-picker
              v-model="table3Filter.createTime"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              type="daterange"
              @change="() => table3Ref?.getList()"
              class="!w-[250px] flex-shrink-0 flex-grow-0"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
            ></el-date-picker>
            <span class="flex-shrink-0">送检单位</span>
            <search-select-val
              v-model="table3Filter.patientOrgId"
              listName="records"
              :httpFn="getPrganizationPage"
              :sendData="{ regionalLabCategory: 0 }"
              label="orgCategoryName"
              value="id"
              placeholder="请选择送达单位"
              class="!w-[150px] flex-shrink-0"
              @change="() => table3Ref?.getList()"
            ></search-select-val>
            <el-input v-model="table3Filter.keyword" class="!w-[200px]" placeholder="输入登记号/姓名/就诊号" suffix-icon="search" @change="() => table3Ref?.getList()" @keydown.enter="() => table3Ref?.getList()"></el-input>
            <el-button type="primary" @click="handlePrintBarcode">打印条码</el-button>
          </div>

          <div class="flex-1 overflow-hidden">
            <ShowTable ref="table3Ref" class="" :isLoading="true" :isShowSelection="false" :indexType="true" :columns="columns3" :get-list-api="getTableListApi3" :highlight-current-row="true" :pagination-is-show="true" @handleCurrentChange="handleCurrentChange">
              <template #action>
                <el-button link type="danger" class="!ml-0">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </template>
        <template v-if="table3Filter.status == '8'">
          <div class="flex items-center gap-2 flex-shrink-0">
            <span class="flex-shrink-0">退回时间</span>
            <el-date-picker
              v-model="table3Filter.createTime"
              range-separator="~"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              type="daterange"
              @change="() => table3Ref?.getList()"
              class="!w-[250px] flex-shrink-0 flex-grow-0"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
            ></el-date-picker>
            <span class="flex-shrink-0">送检单位</span>
            <search-select-val
              v-model="table3Filter.patientOrgId"
              listName="records"
              :httpFn="getPrganizationPage"
              :sendData="{ regionalLabCategory: 0 }"
              label="orgCategoryName"
              value="id"
              placeholder="请选择送达单位"
              class="!w-[150px] flex-shrink-0"
              @change="() => table3Ref?.getList()"
            ></search-select-val>
            <span class="flex-shrink-0">退回类型</span>
            <el-select v-model="table3Filter.returnType" class="w-[100px]" clearable @change="() => table3Ref?.getList()">
              <el-option v-for="i in dicts.reject_type" :key="i.value" :label="i.name" :value="i.value"></el-option>
            </el-select>
            <el-input v-model="table3Filter.keyword" class="!w-[200px]" placeholder="输入登记号/姓名/就诊号" suffix-icon="search" @change="() => table3Ref?.getList()" @keydown.enter="() => table3Ref?.getList()"></el-input>
          </div>

          <div class="flex-1 overflow-hidden">
            <ShowTable ref="table3Ref" class="" :isLoading="true" :isShowSelection="false" :indexType="true" :columns="columns3" :get-list-api="getTableListApi3" :highlight-current-row="true" :pagination-is-show="true" @handleCurrentChange="handleCurrentChange">
              <template #action>
                <el-button link type="danger" class="!ml-0">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </template>
      </div>
    </div>

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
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
