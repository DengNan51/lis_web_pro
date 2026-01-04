<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 参数设置
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white p-[12px]">
    <div class="flex justify-end mb-[12px]">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-hidden">
      <ShowTable ref="tableRef" class="flex-1" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi">
        <template #value="{ row }">
          <div class="flex items-center ml-[12px]">
            <!-- X轴显示方式：单选框 - 批次/日期 -->
            <el-radio-group v-if="row.type === 'radio'" v-model="row.value">
              <el-radio :value="0">批次</el-radio>
              <el-radio :value="1">日期</el-radio>
            </el-radio-group>
            <!-- 质控数据精度：输入框（只能输入0或正整数） -->
            <el-input v-else-if="row.type === 'input'" v-model.number="row.value" type="number" placeholder="请输入" class="w-[100px]" :min="0" @input="handleInputValidate(row)" />
            <!-- 其他：复选框 -->
            <el-checkbox v-else v-model="row.value" :true-value="1" :false-value="0" />
          </div>
        </template>
      </ShowTable>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

const tableRef = ref();

// 表格列配置
const columns = [
  { prop: "functionName", label: "参数功能名称", minWidth: 200, showOverflowTooltip: true },
  { prop: "value", label: "启用", minWidth: 100, align: "left" }
];

/**
 * 获取参数设置列表（Mock）
 */
const getTableListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, functionName: "X轴显示方式", type: "radio", value: 1 }, // 0-批次, 1-日期
        { id: 2, functionName: "质控点显示-质控日期", type: "checkbox", value: 0 },
        { id: 3, functionName: "质控点显示-质控状态", type: "checkbox", value: 0 },
        { id: 4, functionName: "质控点显示-质控结果", type: "checkbox", value: 1 },
        { id: 5, functionName: "质控点显示-操作者", type: "checkbox", value: 0 },
        { id: 6, functionName: "质控点显示-质控变线", type: "checkbox", value: 0 },
        { id: 7, functionName: "显示质控实效分割线", type: "checkbox", value: 1 },
        { id: 8, functionName: "显示质控图", type: "checkbox", value: 1 },
        { id: 9, functionName: "显示不使用质控点", type: "checkbox", value: 0 },
        { id: 10, functionName: "质控数据精度", type: "input", value: 3 },
        { id: 11, functionName: "质控数据转年不报告否和0", type: "checkbox", value: 0 }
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
  // ========== 📌 MOCK 数据结束 ==========
};

/**
 * 输入框验证 - 只允许0或正整数
 */
const handleInputValidate = (row) => {
  // 确保值为数字
  let value = row.value;

  // 如果是空字符串或null，设置为0
  if (value === "" || value === null || value === undefined) {
    row.value = 0;
    return;
  }

  // 转换为数字
  value = Number(value);

  // 如果不是数字或小于0，设置为0
  if (isNaN(value) || value < 0) {
    row.value = 0;
    return;
  }

  // 取整（去除小数部分）
  row.value = Math.floor(value);
};

/**
 * 保存设置
 */
const handleSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || [];

    // TODO: 调用保存接口
    // const payload = tableData.map(item => ({
    //   id: item.id,
    //   type: item.type,
    //   value: item.value
    // }));
    // await saveSettingsApi(payload);

    ElMessage.success("保存成功");
  } catch (e) {
    console.error(e);
    ElMessage.error("保存失败");
  }
};

onMounted(() => {
  tableRef.value?.getList({}, true);
});
</script>

<style scoped lang="scss"></style>
