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
          <!-- 单选 -->
          <el-radio-group v-model="row.value" v-if="row.id === 1">
            <el-radio :value="1">是</el-radio>
            <el-radio :value="0">否</el-radio>
          </el-radio-group>
          <!-- 复选 -->
          <el-checkbox v-model="row.status" :true-value="1" :false-value="0" v-else />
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
  { prop: "value", label: "启用", minWidth: 100, align: "center" }
];

/**
 * 获取参数设置列表（Mock）
 */
const getTableListApi = async (params) => {
  // ========== 📌 MOCK 数据开始 - 联调时替换为真实接口 ==========
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, functionName: "X轴显示方式", value: 0 },
        { id: 2, functionName: "质控点显示-质控日期", nation: 0, value: 0 },
        { id: 3, functionName: "质控点显示-质控状态", value: 0 },
        { id: 4, functionName: "质控点显示-质控结果", value: 1 },
        { id: 5, functionName: "质控点显示-操作者", value: 0 },
        { id: 6, functionName: "显示质控实效分割线", value: 0 },
        { id: 7, functionName: "显示不适用质控点", value: 0 }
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
 * 保存设置
 */
const handleSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || [];

    // TODO: 调用保存接口
    // const payload = tableData.map(item => ({
    //   id: item.id,
    //   nation: item.nation,
    //   status: item.status
    // }));
    // await saveSettingsApi(payload);

    ElMessage.success("保存成功");
  } catch (e) {
    console.error(e);
  }
};

onMounted(() => {
  tableRef.value?.getList({}, true);
});
</script>

<style scoped lang="scss"></style>
