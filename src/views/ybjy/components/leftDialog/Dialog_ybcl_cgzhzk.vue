<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 13:46:21
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_ybcl_cgzhzk.vue
 * @Description: 常规转质控弹窗
-->
<template>
  <el-dialog v-model="visible" title="常规转质控" width="900px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content m-h-[300px]">
      <!-- 输入区域 -->
      <div class="mb-4">
        <div class="flex items-center gap-4 mb-3">
          <span class="text-sm whitespace-nowrap">请输入需转换质控的样本号</span>
          <el-input v-model="sampleNo" placeholder="请输入样本号" class="w-[280px]" clearable @keyup.enter="handleQuery"/>
        </div>

        <el-checkbox v-model="deleteOriginal" :true-value="1" :false-value="0">
          转换成功后，删除原样本
        </el-checkbox>
      </div>

      <!-- 表格区域 -->
      <div class="table-wrapper">
        <div class="mb-2 text-sm font-medium">核对转换质控的申请单</div>
        <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :border="true"
          :index-type="true" />
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button type="primary" :loading="loading" :disabled="!tableData.length" @click="handleConfirm">
          执行转换
        </el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import ShowTable from '@/components/showTable/index.vue';
import {
  ybjy_left_getSampleInfo, // 通过sampleNo样本号 查询小面的表格信息
  ybjy_left_transferQc // 点击执行转换 常规转质控
} from "@/api/server/ybjy/ybjy_left_yb.js";
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  }, // 检验组ID，用于后端接口
  groupType: {
    type: [String, Number],
    default: ""
  } // 专业功能类型，用于前端渲染判断
});
const emits = defineEmits(["refresh"]);

// 表单初值
const emptyForm = {
  sampleNo: "",
  deleteOriginal: 1
};

const visible = ref(false);
const loading = ref(false);
const sampleNo = ref("");
const deleteOriginal = ref(1); // 默认勾选
const tableData = ref([]);
const tableRef = ref(null);

// 表格列配置（使用后端返回字段）
const columns = [
  { prop: "checkDate", label: "核收日期", minWidth: 120 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 120 }
];

const open = (data) => {
  visible.value = true;
  // 重置状态
  sampleNo.value = emptyForm.sampleNo;
  deleteOriginal.value = emptyForm.deleteOriginal;
  tableData.value = [];
  console.log("常规转质控 - 选中的样本:", data);
};

// 查询表格数据
const handleQuery = async () => {
  if (!sampleNo.value?.trim()) {
    ElMessage.warning("请输入样本号");
    return;
  }

  loading.value = true;
  try {
    // 调用真实接口：通过样本号获取样本信息
    const requestData = {
      sampleNo: sampleNo.value.trim(),
      groupId: props.groupId
    };

    const res = await ybjy_left_getSampleInfo(requestData);

    if (res.code === 0 && res.data) {
      tableData.value = Array.isArray(res.data) ? res.data : [res.data];
      if (tableData.value.length === 0) {
        ElMessage.warning("未查询到相关数据");
      } else {
        ElMessage.success("查询成功");
      }
    } else {
      ElMessage.error(res.message || "查询失败");
      tableData.value = [];
    }
  } catch (error) {
    console.error("查询失败:", error);
    ElMessage.error(error?.message || "查询失败");
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

// 执行转换
const handleConfirm = async () => {
  if (!tableData.value.length) {
    ElMessage.warning("请先查询数据");
    return;
  }

  loading.value = true;
  try {
    // 调用真实接口：常规转质控
    const requestData = {
      sampleNo: sampleNo.value.trim(),
      deleteOriginal: deleteOriginal.value,
      groupId: props.groupId
    };

    const res = await ybjy_left_transferQc(requestData);

    if (res.code === 0) {
      ElMessage.success("转换成功");
      // 清空数据
      sampleNo.value = emptyForm.sampleNo;
      deleteOriginal.value = emptyForm.deleteOriginal;
      tableData.value = [];
      visible.value = false;
      emits("refresh");
    } else {
      ElMessage.error(res.message || "转换失败");
    }
  } catch (error) {
    console.error("转换失败:", error);
    ElMessage.error(error?.message || "转换失败");
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
  sampleNo.value = emptyForm.sampleNo;
  deleteOriginal.value = emptyForm.deleteOriginal;
  tableData.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss"></style>
