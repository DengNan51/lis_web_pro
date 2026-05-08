<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 弹框内-靶值标准差Tab
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 功能区 -->
    <div class="flex align-center gap-3 mb-3">
      <!-- 计算方式选择 -->
      <div class="flex items-center gap-3">
        <el-radio-group v-model="calcType" @change="changeCalcTypeFunc">
          <el-radio :value="0">采用计算靶值和计算标准差</el-radio>
          <el-radio :value="1">采用计算靶值和设定CV</el-radio>
        </el-radio-group>
      </div>

      <!-- 计算日期范围 -->
      <div class="flex items-center gap-2 flex-wrap">
        <span class="text-sm text-gray-600">计算日期范围:</span>
        <div class="!w-[350px] overflow-hidden">
          <el-date-picker v-model="calcDateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD 00:00:00" format="YYYY-MM-DD" />
        </div>
        <el-button type="primary" :disabled="editType !== null || isCalculating" :loading="isCalculating" @click="handleCalcDebounced">计算</el-button>
        <div class="flex-1"></div>
      </div>
    </div>

    <!-- 表格 -->
    <div class="h-[400px]">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :data="tableData" :is-show-selection="true" @handleSelectionChange="handelTaleSelection">
        <!-- 项目 -->
        <template #itemName="{ row }">
          <span>{{ row.itemName }}</span>
        </template>

        <!-- 简称 -->
        <template #itemShortName="{ row }">
          <span>{{ row.itemShortName }}</span>
        </template>

        <!-- 靶值 -->
        <template #targetValue="{ row }">
          <el-input v-model="row.targetValue" type="number" :min="0" placeholder="靶值" :disabled="calcType !== null || row.specialHandle == 1" @input="() => clampNonNegative(row, 'targetValue')" @change="handleTargetValueChange(row)" />
        </template>

        <!-- 标准差 - 根据editType控制编辑状态 -->
        <template #stdDev="{ row }">
          <el-input v-model="row.stdDev" type="number" :min="0" placeholder="标准差" step="0.01" :disabled="calcType !== null || editType !== 0 || row.specialHandle == 1" @input="() => clampNonNegative(row, 'stdDev')" @change="handleStdDevChange(row)" />
        </template>

        <!-- CV -->
        <template #cvValue="{ row }">
          <el-input v-model="row.cvValue" type="number" placeholder="CV" :disabled="calcType !== null || editType !== 1" @change="handleCvValueChange(row)" />
        </template>

        <!-- 特殊处理 -->
        <template #specialHandle="{ row }">
          <el-select
            v-model="row.specialHandle"
            placeholder="请选择"
            class="w-full"
            :empty-values="[null, undefined]"
            :value-on-clear="null"
            @change="handleSpecialHandleChange(row)"
          >
            <el-option label="正常判定" :value="0" />
            <el-option label="即刻法" :value="1" />
            <el-option label="不参与" :value="2" />
          </el-select>
        </template>
      </ShowTable>
    </div>

    <!-- 底部选项 -->
    <div class="flex items-center gap-4 mt-3 pt-3 border-t">
      <el-radio-group v-model="editType">
        <el-radio :value="0">编辑靶值与标准差</el-radio>
        <el-radio :value="1">编辑靶值与CV</el-radio>
      </el-radio-group>

      <el-checkbox v-model="excludeLostControl" :active-value="1" :inactive-value="0">失控数据不参与计算</el-checkbox>

      <div class="ml-auto flex gap-2">
        <el-button @click="handleCopyPrevious">复制上次批号设置值</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onBeforeUnmount } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import _ from "lodash";
import {
  phzbzc_calculateCv, //计算靶值标准差CV值
  phzbzc_getLastSettings //查询上次批号设置值
} from "@/api/server/zk/Zkjcsjwh.js";
const props = defineProps({
  basicInfo: { type: Object, default: () => ({}) },
  searchInstrumentId: { type: [Number, String], default: 0 },
  selectedPh: { type: Object, default: () => ({}) }
});

const tableRef = ref();

const calcType = ref(null); // 0-采用计算靶值和计算标准差, 1-采用计算靶值和设定CV, null-未选中
const calcDateRange = ref([]); // 计算日期范围
const editType = ref(0); // 0-编辑靶值与标准差, 1-编辑靶值与CV, null-未选中
const excludeLostControl = ref(0); // 失控数据不参与计算
const isCalculating = ref(false);

const clampNonNegative = (row, field) => {
  const raw = row?.[field];
  if (raw === "" || raw === null || raw === undefined) return;
  const num = Number(raw);
  if (!Number.isFinite(num)) return;
  if (num < 0) row[field] = 0;
};

// 列配置 - 固定列，不根据editType控制显隐
const columns = [
  { prop: "itemName", label: "项目", minWidth: 120 },
  { prop: "itemShortName", label: "简称", width: 100 },
  { prop: "targetValue", label: "靶值", width: 120 },
  { prop: "stdDev", label: "标准差", width: 120 },
  { prop: "cvValue", label: "CV(%)", width: 100 },
  { prop: "specialHandle", label: "特殊处理", width: 150 }
];

// 表格数据
const tableData = ref([]);

/**
 * 计算 - 调接口返回tableRef的数据
 */
const handleCalc = async () => {
  if (!calcDateRange.value || calcDateRange.value.length !== 2) {
    ElMessage.warning("请选择计算日期范围");
    return;
  }

  if (!tabelSelectRows.value || tabelSelectRows.value.length === 0) {
    ElMessage.warning("项目列表不能为空");
    return;
  }

  try {
    isCalculating.value = true;
    console.log("tabelSelectRows", tabelSelectRows.value);
    // 组装计算请求参数
    const calcData = {
      items: tabelSelectRows.value.map((item) => ({
        itemId: item.itemId,
        setCv: item.cvValue
      })),
      startDate: calcDateRange.value[0],
      endDate: calcDateRange.value[1],
      calcMode: calcType.value, // 0-标准差，1-CV
      instrumentId: props.searchInstrumentId, // 需要从上级传入仪器ID
      includeOutOfControlData: excludeLostControl.value //失控数据不参与计算 0 不参与 1 参与
    };

    const res = await phzbzc_calculateCv(calcData);

    if (res.code === 200 && Array.isArray(res.data)) {
      // 保存当前勾选的itemId列表
      const selectedItemIds = tabelSelectRows.value.map((row) => row.itemId);

      // 更新表格数据
      tableData.value = tableData.value.map((item) => {
        const calcResult = res.data.find((r) => r.itemId === item.itemId);
        if (calcResult) {
          return {
            ...item,
            targetValue: calcResult.targetValue, //靶值
            stdDev: calcResult.standardDeviation, //标准差
            cvValue: calcResult.cv //CV
          };
        }
        return item;
      });

      ElMessage.success("计算完成");

      // 保留勾选状态数据 - 等待DOM更新后恢复勾选
      setTimeout(() => {
        tableData.value.forEach((row) => {
          if (selectedItemIds.includes(row.itemId)) {
            tableRef.value?.elTableRef?.toggleRowSelection(row, true);
          }
        });
      }, 0);
    } else {
      ElMessage.error(res.message || "计算失败");
    }
  } catch (error) {
    console.error("计算失败:", error);
    ElMessage.error("计算失败");
  } finally {
    isCalculating.value = false;
  }
};

// 连续点击“计算”时防抖，避免重复请求/重复校验导致异常提示
const handleCalcDebounced = _.debounce(() => {
  // lodash debounce 会丢失 async 的返回，这里只负责触发即可
  handleCalc();
}, 600, { leading: true, trailing: false });

onBeforeUnmount(() => {
  handleCalcDebounced?.cancel?.();
});

/**
 * 复制上次批号设置值
 */
const handleCopyPrevious = () => {
  phzbzc_getLastSettings({
    materialBatchId: props.selectedPh.id
  }).then((res) => {
    if (res.code == 200) {
      // tableData.value = res.data?.details || [];
      ElMessage.success("复制成功");

      // 遍历tableData，对内部的靶值，标准差，cv，特殊处理进行赋值，通过itemId匹配res.data?.details
      tableData.value.forEach((item) => {
        const targetItem = res.data?.details.find((i) => i.itemId == item.itemId);
        if (targetItem) {
          item.targetValue = targetItem.targetValue;
          item.stdDev = targetItem.stdDev;
          item.cvValue = targetItem.cvValue;
          item.specialHandle = targetItem.specialHandle;
        }
      });
    }
  });
};

/**
 * 关闭 - 由父组件处理，这里不需要
 */
const handleClose = () => {
  // 清空数据逻辑由父组件处理
};
/**
 * 打开特殊处理编辑弹框
 */
const handleEditSpecialHandle = (row) => {
  dialogEditSpecialRef.value?.open(row);
};
/**
 * 获取数据（供父组件调用）
 */
const getData = () => {
  return {
    calcType: calcType.value,
    calcDateRange: calcDateRange.value,
    editType: editType.value,
    excludeLostControl: excludeLostControl.value,
    tableData: tabelSelectRows.value
  };
};

/**
 * 加载数据（编辑时由父组件调用）
 */
const loadData = (data) => {
  if (data && Array.isArray(data)) {
    tableData.value = data;
    //默认全部勾选
    tabelSelectRows.value = [];
    //勾选表格中所有数据
    tableRef.value?.elTableRef?.toggleAllSelection();
    //获取表格勾选数据
    tabelSelectRows.value = tableRef.value?.elTableRef?.getSelectionRows();
  }
};
//计算方式变化 - 选中后自动取消editType的选中
const changeCalcTypeFunc = () => {
  // 选中计算方式后，自动取消编辑模式的选中
  editType.value = null;

  if (calcType.value === 0) {
    // 0-采用计算靶值和计算标准差
  } else if (calcType.value === 1) {
    // 1-采用计算靶值和设定CV
    tableData.value.forEach((item) => {
      item.cvValue = item.setCvValue;
    });
  }
};

//编辑方式变化 - 选中后自动取消calcType的选中
watch(editType, (newVal) => {
  if (newVal !== null) {
    // 选中编辑模式后，自动取消计算方式的选中
    calcType.value = null;
  }
});

//editType 0 编辑靶值与标准差 1 编辑靶值与CV
// CV(%) = (标准差 / 靶值) × 100
// 标准差 = 靶值 × CV(%) / 100

//靶值变化
const handleTargetValueChange = (row) => {
  console.log("handleTargetValueChange", row);

  // 转换为数字类型
  const targetValue = parseFloat(row.targetValue);

  // 验证靶值：如果为空或无效，清空关联的计算值
  if (!targetValue || targetValue <= 0 || isNaN(targetValue)) {
    if (editType.value === 0) {
      // 编辑靶值与标准差：靶值无效时，清空CV
      row.cvValue = null;
    } else if (editType.value === 1) {
      // 编辑靶值与CV：靶值无效时，清空标准差
      row.stdDev = null;
    }
    return;
  }

  if (editType.value === 0) {
    // 编辑靶值与标准差：计算 CV(%) = (标准差 / 靶值) × 100
    const stdDev = parseFloat(row.stdDev);
    if (stdDev && stdDev > 0) {
      row.cvValue = (stdDev / targetValue) * 100;
    } else {
      // 标准差无效时，清空CV
      row.cvValue = null;
    }
  } else if (editType.value === 1) {
    // 编辑靶值与CV：计算 标准差 = 靶值 × CV(%) / 100
    const cvValue = parseFloat(row.cvValue);
    if (cvValue && cvValue > 0) {
      row.stdDev = (targetValue * cvValue) / 100;
    } else {
      // CV无效时，清空标准差
      row.stdDev = null;
    }
  }
};

//标准差变化
const handleStdDevChange = (row) => {
  console.log("handleStdDevChange", row);

  if (editType.value === 0) {
    // 编辑靶值与标准差：计算 CV(%) = (标准差 / 靶值) × 100
    const stdDev = parseFloat(row.stdDev);
    const targetValue = parseFloat(row.targetValue);

    // 如果标准差为空或无效，清空CV
    if (!stdDev || stdDev <= 0 || isNaN(stdDev)) {
      row.cvValue = null;
      return;
    }

    // 验证数值：标准差和靶值都必须是有效数字且大于0
    if (targetValue && targetValue > 0) {
      row.cvValue = (stdDev / targetValue) * 100;
    } else {
      // 靶值无效时，也清空CV
      row.cvValue = null;
    }
  }
  // editType === 1 时，标准差不可编辑，不会进入此函数
};

//CV变化
const handleCvValueChange = (row) => {
  console.log("handleCvValueChange", row);

  if (editType.value === 1) {
    // 编辑靶值与CV：计算 标准差 = 靶值 × CV(%) / 100
    const cvValue = parseFloat(row.cvValue);
    const targetValue = parseFloat(row.targetValue);

    // 如果CV为空或无效，清空标准差
    if (!cvValue || cvValue <= 0 || isNaN(cvValue)) {
      row.stdDev = null;
      return;
    }

    // 验证数值：CV和靶值都必须是有效数字且大于0
    if (targetValue && targetValue > 0) {
      row.stdDev = (targetValue * cvValue) / 100;
    } else {
      // 靶值无效时，也清空标准差
      row.stdDev = null;
    }
  }
  // editType === 0 时，CV不可编辑，不会进入此函数
};

// 特殊处理变化：选择不参与时，清空靶值和标准差
const handleSpecialHandleChange = (row) => {
  if (row.specialHandle == 1) {
    row.targetValue = null;
    row.stdDev = null;
  }
};

//表格勾选数据
const tabelSelectRows = ref([]);
//勾选变化
const handelTaleSelection = (rows) => {
  console.log("handelTaleSelection rows:", rows);
  tabelSelectRows.value = rows;
};

// 监听基本信息变化，初始化使用日期范围
watch(
  () => props.basicInfo?.dateRange,
  (newVal) => {
    if (newVal && newVal.length === 2 && !calcDateRange.value?.length) {
      calcDateRange.value = newVal;
    }
  },
  { immediate: true }
);

defineExpose({ getData, loadData });
</script>

<style scoped></style>
