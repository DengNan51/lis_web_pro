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
        <template #paramValue="{ row }">
          <div class="flex items-center ml-[12px]">
            <!-- X轴显示方式：单选框 - 批次/日期 -->
            <el-radio-group v-if="row.type === 'radio'" v-model="row.paramValue">
              <el-radio :value="0">批次</el-radio>
              <el-radio :value="1">日期</el-radio>
            </el-radio-group>
            <!-- 其他：复选框 -->
            <el-checkbox v-else v-model="row.paramValue" :true-value="1" :false-value="0" />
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
import { useSso } from "@/stores/sso.js";
import { cjs_getTableList, cjs_editTableList } from "@/api/server/zk/Zkjcsjwh";

const tableRef = ref();
const ssoStore = useSso();
const orgId = ssoStore.ssoData?.data?.orgId;

// 表格列配置
const columns = [
  { prop: "paramName", label: "参数功能名称", minWidth: 200, showOverflowTooltip: true },
  { prop: "paramValue", label: "启用", minWidth: 100, align: "left" }
];

/**
 * 获取参数设置列表
 */
const getTableListApi = async () => {
  if (!orgId) {
    ElMessage.warning("未获取到机构ID");
    return { code: 200, data: [] };
  }

  const res = await cjs_getTableList({ orgId });
  if (res?.code === 0 || res?.code === 200) {
    // 根据参数名判断显示类型
    const dataWithType = (res.data || []).map((item) => ({
      ...item,
      type: item.paramName === "X轴显示方式" ? "radio" : "checkbox"
    }));
    return { code: 200, data: dataWithType };
  }
  return res;
};

/**
 * 保存设置
 */
const handleSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || [];

    // 构造请求参数
    const payload = {
      items: tableData.map((item) => ({
        id: item.id,
        paramValue: item.paramValue
      }))
    };

    const res = await cjs_editTableList(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      // 刷新列表
      tableRef.value?.getList({}, true);
    }
  } catch (e) {
    console.error(e);
    // ElMessage.error("保存失败");
  }
};

onMounted(() => {
  tableRef.value?.getList({}, true);
});
</script>

<style scoped lang="scss"></style>
