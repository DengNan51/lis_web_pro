<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 新增/编辑靶值标准差/定性弹框
-->
<template>
  <el-dialog :model-value="visible" :title="isEdit ? '编辑' : '新增'" width="1200px" :close-on-click-modal="false" @close="onClose">
    <el-scrollbar class="h-[730px]">
      <div class="flex flex-col pr-4">
        <!-- 基本信息表单 -->
        <CustomForm ref="basicFormRef" :form-data="basicInfo" :form-config="basicFormConfig">
          <!-- 质控物 -->
          <template #qcName>
            <searchSelectVal v-model="basicInfo.qcName" placeholder="请选择质控物" clearable class="w-full" :httpFn="mockGetQcList" :sendData="{}" label="name" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
          </template>
          <!-- 批号 -->
          <template #phNumber>
            <searchSelectVal v-model="basicInfo.phNumber" placeholder="请选择批号" clearable class="w-full" :httpFn="mockGetPhList" :sendData="{}" label="name" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />
          </template>
        </CustomForm>

        <!-- Tab内容区域 -->
        <div class="flex-1 flex flex-col min-h-0">
          <!-- <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane label="靶值标准差" name="bzbzc" :disabled="editableTab !== 'bzbzc'">
              <Tab_dialog_bz ref="bzTabRef" :basic-info="basicInfo" :search-instrument-id="searchInstrumentId" />
            </el-tab-pane>
            <el-tab-pane label="定性" name="dx" :disabled="editableTab !== 'dx'">
              <Tab_dialog_dx ref="dxTabRef" :basic-info="basicInfo" :search-instrument-id="searchInstrumentId" />
            </el-tab-pane>
          </el-tabs> -->
          <Tab_dialog_bz ref="bzTabRef" :selectedPh="selectedPh" :basic-info="basicInfo" :search-instrument-id="searchInstrumentId" v-if="activeTab === 'bzbzc'" />
          <Tab_dialog_dx ref="dxTabRef" :selectedPh="selectedPh" :basic-info="basicInfo" :search-instrument-id="searchInstrumentId" v-if="activeTab === 'dx'" />
        </div>
      </div>
    </el-scrollbar>

    <template #footer>
      <el-button @click="onClose">关闭</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import Tab_dialog_bz from "./Tab_dialog_bz.vue";
import Tab_dialog_dx from "./Tab_dialog_dx.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import {
  phzbzc_getInitConfig, //根据仪器质控物ID返回初始化时间段配置 新增的时候请求默认数据
  phzbzc_getConfigById, //根据时间段配置ID查询详情 编辑的时候请求
  phzbzc_saveConfig, //新增保存
  phzbzc_editConfig, //编辑保存
  yqzkw_getProjectList
} from "@/api/server/zk/Zkjcsjwh.js";
const emits = defineEmits(["success"]);
const props = defineProps({
  searchInstrumentId: { type: [Number, String], default: 0 },
  selectedPh: { type: Object, default: () => ({}) }
});
const visible = ref(false);
const isEdit = ref(false);
const basicFormRef = ref();
const bzTabRef = ref();
const dxTabRef = ref();
const activeTab = ref("bzbzc");
const editableTab = ref("bzbzc"); // 可编辑的tab页签,限制只能编辑对应模块

// 获取仪器质控物下启用项目(status=1)的itemId集合
const getActiveItemIds = async (instQcMatId) => {
  if (!instQcMatId) return new Set();
  const res = await yqzkw_getProjectList({ pageNum: 1, pageSize: 9999, instQcMatId });
  return new Set((res?.data?.records || []).filter((i) => i.status === 1).map((i) => i.itemId));
};

// 按启用项目过滤列表
const filterByActiveItems = (list, activeIds) => {
  return activeIds.size ? list.filter((item) => activeIds.has(item.itemId)) : list;
};

// 基本信息
const basicInfo = reactive({
  batchId: "",
  batchName: "",
  startUseDate: "",
  endUseDate: "",
  calculationStartTime: "",
  calculationEndTime: "",
  targetValueStartDate: "",
  targetValueEndDate: "",
  remark: ""
});

// 空状态
const emptyInfo = {
  batchId: "",
  batchName: "",
  startUseDate: "",
  endUseDate: "",
  calculationStartTime: "",
  calculationEndTime: "",
  targetValueStartDate: "",
  targetValueEndDate: "",
  remark: ""
};

// 基本信息表单配置
const basicFormConfig = computed(() => [
  {
    type: "input",
    label: "批号名称",
    span: 6,
    prop: "batchName",
    attrs: { placeholder: "批号名称", disabled: true }
  },
  {
    type: "date",
    label: "开始使用日期",
    span: 6,
    prop: "startUseDate",
    attrs: {
      type: "date",
      placeholder: "开始使用日期",
      valueFormat: "YYYY-MM-DD",
      format: "YYYY-MM-DD",
      disabled: true
    }
  },
  {
    type: "date",
    label: "截至使用日期",
    span: 6,
    prop: "endUseDate",
    attrs: {
      type: "date",
      placeholder: "截至使用日期",
      valueFormat: "YYYY-MM-DD",
      format: "YYYY-MM-DD",
      disabled: true
    }
  },
  // {
  //   type: "date",
  //   label: "计算开始时间",
  //   span: 6,
  //   prop: "calculationStartTime",
  //   attrs: {
  //     type: "datetime",
  //     placeholder: "请选择计算开始时间",
  //     valueFormat: "YYYY-MM-DD HH:mm:ss",
  //     format: "YYYY-MM-DD HH:mm:ss"
  //   },
  //   rules: [{ required: true, message: "请选择计算开始时间", trigger: "change" }]
  // },
  // {
  //   type: "date",
  //   label: "计算结束时间",
  //   span: 6,
  //   prop: "calculationEndTime",
  //   attrs: {
  //     type: "datetime",
  //     placeholder: "请选择计算结束时间",
  //     valueFormat: "YYYY-MM-DD HH:mm:ss",
  //     format: "YYYY-MM-DD HH:mm:ss"
  //   },
  //   rules: [{ required: true, message: "请选择计算结束时间", trigger: "change" }]
  // },
  {
    type: "date",
    label: "靶值开始日期",
    span: 6,
    prop: "targetValueStartDate",
    attrs: {
      placeholder: "请选择靶值开始日期",
      valueFormat: "YYYY-MM-DD 00:00:00",
      format: "YYYY-MM-DD",
      type: "date",
      disabledDate: (time) => {
        if (!basicInfo.startUseDate || !basicInfo.endUseDate) return false;
        const start = new Date(basicInfo.startUseDate).getTime();
        const end = new Date(basicInfo.endUseDate).getTime();
        return time.getTime() < start || time.getTime() > end;
      }
    },
    rules: [{ required: activeTab.value === "bzbzc", message: "请选择靶值开始日期", trigger: "change" }]
  },
  {
    type: "date",
    label: "靶值截至日期",
    span: 6,
    prop: "targetValueEndDate",
    rules: [{ required: activeTab.value === "bzbzc", message: "请选择靶值截至日期", trigger: "change" }],
    attrs: {
      placeholder: "请选择日期",
      valueFormat: "YYYY-MM-DD 00:00:00",
      format: "YYYY-MM-DD",
      type: "date",
      disabledDate: (time) => {
        if (!basicInfo.startUseDate || !basicInfo.endUseDate) return false;
        const start = new Date(basicInfo.startUseDate).getTime();
        const end = new Date(basicInfo.endUseDate).getTime();
        return time.getTime() < start || time.getTime() > end;
      }
    }
  },
  {
    type: "input",
    label: "备注",
    span: 6,
    prop: "remark",
    attrs: { placeholder: "请输入备注" }
  }
]);

/**
 * Mock API - 获取质控物列表
 */
const mockGetQcList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, name: "朗道质控血清L1" },
        { id: 2, name: "朗道质控血清L2" },
        { id: 3, name: "伯乐质控物" }
      ];
      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * Mock API - 获取批号列表
 */
const mockGetPhList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, name: "20250811" },
        { id: 2, name: "20250615" },
        { id: 3, name: "20250320" }
      ];
      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 打开弹框
 * @param {Object} row - 编辑时的数据
 * @param {String} tabType - 打开时的tab类型：bzbzc 或 dx
 * @param {Object} selectedPh - 选中的批号信息
 * @param {Number|String} searchInstrumentId - 仪器ID
 */
const open = async (row, tabType = "bzbzc", selectedPh = null) => {
  isEdit.value = !!row;
  activeTab.value = tabType;
  editableTab.value = tabType; // 设置可编辑的tab页签

  visible.value = true;

  // 预加载启用项目集合
  const activeIds = await getActiveItemIds(selectedPh?.instrumentQcMaterialId || props.selectedPh?.instrumentQcMaterialId);

  if (row) {
    // 编辑模式
    // if (tabType === "dx") {
    if (false) {
      // 定性编辑：直接使用列表行数据，不调用接口
      //清空basicInfo
      for (const key in basicInfo) {
        basicInfo[key] = "";
      }

      // 填充基本信息（从 selectedPh 或 row 中获取）
      Object.assign(basicInfo, {
        id: row.id,
        batchId: selectedPh.batchId,
        batchName: selectedPh.batchName,
        startUseDate: selectedPh.startUseDate,
        endUseDate: selectedPh.endUseDate,
        calculationStartTime: row.calculationStartTime,
        calculationEndTime: row.calculationEndTime,
        targetValueStartDate: row.targetValueStartDate,
        targetValueEndDate: row.targetValueEndDate,
        remark: row.remark
      });
      console.log("-----------", row.qualitativePeriods);
      // 等待 DOM 更新完成，确保子组件完全挂载
      await nextTick();
      // 直接使用 row 中的表格数据
      await dxTabRef.value?.loadData?.(row.qualitativePeriods);
    } else {
      // 靶值标准差编辑：调用接口查询详情
      try {
        const res = await phzbzc_getConfigById({ id: row.id });
        if (res.code === 200 && res.data) {
          //清空basicInfo
          for (const key in basicInfo) {
            basicInfo[key] = "";
          }
          // 填充基本信息
          Object.assign(basicInfo, {
            id: res.data.id,
            batchId: res.data.batchId,
            batchName: res.data.batchName,
            startUseDate: res.data.startUseDate,
            endUseDate: res.data.endUseDate,
            calculationStartTime: res.data.calculationStartTime,
            calculationEndTime: res.data.calculationEndTime,
            targetValueStartDate: res.data.targetValueStartDate,
            targetValueEndDate: res.data.targetValueEndDate || "",
            remark: res.data.remark || ""
          });

          // 等待 DOM 更新完成，确保子组件完全挂载
          await nextTick();
          // 调用子组件加载数据
          console.log("res.data------", res.data, res.data.periodDetails, res.data.qualitativePeriods);
          if (tabType == "bzbzc") {
            await bzTabRef.value?.loadData?.(filterByActiveItems(res.data.periodDetails || [], activeIds));
          } else {
            await dxTabRef.value?.loadData?.(res.data.qualitativePeriods);
          }
        } else {
          ElMessage.error("获取详情失败");
        }
      } catch (error) {
        console.error("查询详情失败:", error);
        ElMessage.error("查询详情失败");
      }
    }
  } else {
    // 新增模式：调用接口获取初始化数据
    if (!selectedPh || !selectedPh.batchId || !selectedPh.instrumentQcMaterialId) {
      ElMessage.warning("批号信息不完整");
      return;
    }

    try {
      const res = await phzbzc_getInitConfig({
        instrumentQcMaterialId: selectedPh.instrumentQcMaterialId,
        batchId: selectedPh.batchId
      });

      if (res.code === 200 && res.data) {
        for (const key in basicInfo) {
          basicInfo[key] = "";
        }
        // 填充基本信息
        Object.assign(basicInfo, {
          ...emptyInfo,
          batchId: selectedPh.batchId,
          batchName: res.data.batchName || "",
          startUseDate: res.data.startUseDate || "",
          endUseDate: res.data.endUseDate || ""
        });

        // 等待 DOM 更新完成，确保子组件完全挂载
        await nextTick();
        // 加载初始化表格数据
        if (tabType === "bzbzc" && res.data.targetValueItemList) {
          let tableData = res.data.targetValueItemList.map((item) => ({
            ...item,
            specialHandle: 0
          }));
          await bzTabRef.value?.loadData?.(filterByActiveItems(tableData, activeIds));
        } else if (tabType === "dx" && res.data.qualitativeItemList) {
          let tableData = res.data.qualitativeItemList.map((item) => ({
            ...item,
            specialHandle: 0
          }));
          await dxTabRef.value?.loadData?.(tableData);
        }
      } else {
        ElMessage.error("获取初始化数据失败");
      }
    } catch (error) {
      console.error("获取初始化数据失败:", error);
      ElMessage.error("获取初始化数据失败");
    }
  }
};

/**
 * 关闭弹框
 */
const onClose = () => {
  visible.value = false;
  basicFormRef.value?.clearValidate?.();
  Object.assign(basicInfo, emptyInfo);
  activeTab.value = "bzbzc";
  editableTab.value = "bzbzc";
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    // 验证基本信息表单
    await basicFormRef.value?.validate?.();

    // 获取tab内的数据
    const tabData = activeTab.value === "bzbzc" ? bzTabRef.value?.getData() : dxTabRef.value?.getData();

    // 组装保存数据
    const saveData = {
      periodType: activeTab.value === "bzbzc" ? 0 : 1, //bzbzc-靶值标准差 dx-定性 0-靶值标准差（定量），1-定性
      batchId: basicInfo.batchId,
      useDateStart: basicInfo.startUseDate, //使用开始日期
      useDateEnd: basicInfo.endUseDate, //使用结束日期
      calculationStartTime: basicInfo.calculationStartTime,
      calculationEndTime: basicInfo.calculationEndTime,
      targetValueStartDate: basicInfo.targetValueStartDate,
      targetValueEndDate: basicInfo.targetValueEndDate,
      remark: basicInfo.remark,
      calcMode: tabData?.calcMode || 1, // 计算方式：1-标准差，2-CV
      includeOutOfControlData: tabData?.excludeLostControl //失控数据不参与计算 0 不参与 1 参与
    };

    // 添加表格数据
    if (activeTab.value === "bzbzc") {
      // 靶值标准差数据
      saveData.periodDetails = (tabData?.tableData || []).map((item) => ({
        itemId: item.itemId,
        cvValue: item.cvValue,
        targetValue: item.targetValue,
        stdDev: item.stdDev,
        specialHandle: item.specialHandle
      }));
    } else {
      // 定性数据
      saveData.qualitativePeriods = (tabData?.tableData || []).map((item) => ({
        itemId: item.itemId,
        qualitativeDescription: item.qualitativeDescription,
        specialHandle: item.specialHandle,
        dynamicPanelJson: item.dynamicPanelJson
      }));
    }

    // 调用保存接口
    let res;
    if (isEdit.value) {
      // 编辑
      res = await phzbzc_editConfig({
        id: basicInfo.id,
        ...saveData,
        materialBatchId: props.selectedPh.id
      });
    } else {
      // 新增
      res = await phzbzc_saveConfig({ ...saveData, materialBatchId: props.selectedPh.id });
    }

    if (res.code === 200) {
      ElMessage.success("保存成功");
      onClose();
      // 传递 isEdit 参数，用于区分新增和编辑
      emits("success", { isEdit: isEdit.value });
    } else {
      // ElMessage.error(res.message || "保存失败");
    }
  } catch (e) {
    console.error("保存失败:", e);
    // ElMessage.error("保存失败");
  }
};

defineExpose({ open });
</script>

<style scoped></style>
