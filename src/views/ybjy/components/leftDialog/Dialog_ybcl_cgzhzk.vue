<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-06 10:00:15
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
          <span class="text-sm whitespace-nowrap">检验时间</span>
          <el-date-picker v-model="inspectionTime" type="datetime" placeholder="请选择检验时间" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" class="w-[220px]" />
          <span class="text-sm whitespace-nowrap">请输入需转换质控的样本号</span>
          <el-input v-model="sampleNo" placeholder="请输入样本号" class="w-[280px]" clearable @keyup.enter="handleQuery" />
        </div>

        <el-checkbox v-model="deleteOriginalSample" :true-value="1" :false-value="0">转换成功后，删除原样本</el-checkbox>
      </div>

      <!-- 表格区域 -->
      <div class="table-wrapper">
        <div class="mb-2 text-sm font-medium">核对转换质控的申请单</div>
        <div style="height: 300px">
          <ShowTable ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false" :border="true" :index-type="true" />
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button type="primary" :loading="loading" :disabled="!tableData.length" @click="handleConfirm">执行转换</el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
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
  deleteOriginalSample: 1
};

const visible = ref(false);
const loading = ref(false);
const sampleNo = ref("");
const inspectionTime = ref(dayjs().format("YYYY-MM-DD HH:mm:ss"));
const deleteOriginalSample = ref(1); // 默认勾选
const tableData = ref([]);
const tableRef = ref(null);

// 表格列配置（使用后端返回字段）
const columns = [
  { prop: "acceptTime", label: "核收日期", minWidth: 120 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 120 }
];

const open = async (data) => {
  console.log("常规转质控 - 选中的样本:", data);
  visible.value = true;
  // 记录外部传入的检验时间，查询样本信息时原样透传给接口
  inspectionTime.value = data?.inspectionTime || dayjs().format("YYYY-MM-DD HH:mm:ss");
  // 重置状态
  // 打开弹窗时优先带入外部选中样本号，便于直接查询
  sampleNo.value = data?.sampleNo || emptyForm.sampleNo;
  deleteOriginalSample.value = emptyForm.deleteOriginalSample;
  tableData.value = [];
  if (sampleNo.value) {
    await handleQuery();
  }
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
      groupId: props.groupId,
      inspectionTime: inspectionTime.value
    };

    const res = await ybjy_left_getSampleInfo(requestData);

    if (res.code === 200 && res.data) {
      tableData.value = res.data || [];
      if (tableData.value.length === 0) {
        ElMessage.warning("未查询到相关数据");
      } else {
        ElMessage.success("查询成功");
      }
    }
  } catch (error) {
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
    const res = await ybjy_left_transferQc({
      id: tableData.value[0].id,
      deleteOriginalSample: deleteOriginalSample.value
    });

    if (res.code === 200) {
      ElMessage.success("转换成功");
      // 清空数据
      sampleNo.value = emptyForm.sampleNo;
      deleteOriginalSample.value = emptyForm.deleteOriginalSample;
      tableData.value = [];
      visible.value = false;
      emits("refresh");
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
  inspectionTime.value = dayjs().format("YYYY-MM-DD HH:mm:ss");
  sampleNo.value = emptyForm.sampleNo;
  deleteOriginalSample.value = emptyForm.deleteOriginalSample;
  tableData.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss"></style>
