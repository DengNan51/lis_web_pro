<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 14:52:00
 * @Description: 作废条码弹窗
-->
<template>
  <el-dialog v-model="visible" title="作废条码" width="900px" :close-on-click-modal="false" destroy-on-close @opened="handleDialogOpened">
    <!-- 警告提示 -->
    <div class="flex items-center gap-2 mb-4 text-[#E02020]">
      <el-icon class="text-[24px]">
        <WarningFilled />
      </el-icon>
      <span class="text-[16px] font-medium">是否确认作废以下条码？</span>
    </div>

    <!-- 选中记录表格 -->
    <!-- 表格高度由外层容器控制，避免 ShowTable 根节点 h-full 覆盖传入高度类 -->
    <div class="zftm-table-wrap mb-4 border border-gray-200 rounded overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="selectedList" :is-show-selection="true" :highlight-selection="true" :row-style="rowStyle" :selectable="selectable" @handleSelectionChange="handleSelectionChange" />
    </div>

    <!-- 表单 -->
    <div class="mt-4">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" label-position="right" :label-width="110"></CustomForm>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ybcj_getInvalidateBarcodeApplyInfo, ybcj_invalidateBarcode_zftm } from "@/api/server/ybcj/ybcj.js";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts([
  "sample_invalid_reason" //作废原因
]);

const visible = ref(false);
const formRef = ref();
const selectedList = ref([]);
const selectedRows = ref([]);
const currentIds = ref([]);
const userList = ref([]); // 用户列表
const formType = ref();
const emits = defineEmits(["success"]);

// 表单数据
const form = reactive({
  invalidReason: "", // 作废原因
  effluentDispose: "", // 废液处理方式
  invalidUser: "" // 处理人
});

// 表单验证规则
const formRules = {
  invalidReason: [{ required: true, message: "请选择作废原因", trigger: "change" }],
  invalidUser: [{ required: true, message: "请选择或输入处理人", trigger: "blur" }]
};

// 表单配置
const formConfig = computed(() => {
  //未采集不显示废液处理、处理时间、处理人，不做必填校验
  if (formType.value == 2) {
    return [
      {
        type: "select",
        label: "作废原因",
        prop: "invalidReason",
        options: dicts.value.sample_invalid_reason,
        span: 24,
        rules: [{ required: true, message: "请选择作废原因", trigger: "change" }],
        attrs: {
          placeholder: "请选择作废原因",
          labelKey: "name",
          valueKey: "value",
          filterable: true,
          allowCreate: true
        }
      }
    ];
  }
  return [
    {
      type: "select",
      label: "作废原因",
      prop: "invalidReason",
      options: dicts.value.sample_invalid_reason,
      span: 12,
      rules: [{ required: true, message: "请选择作废原因", trigger: "change" }],
      attrs: {
        placeholder: "请选择作废原因",
        labelKey: "name",
        valueKey: "value",
        filterable: true,
        allowCreate: true
      }
    },
    {
      type: "input",
      label: "废液处理",
      prop: "effluentDispose",
      span: 12,
      rules: [{ required: true, message: "请填写处理方式", trigger: "blur" }],
      attrs: {
        placeholder: "请填写处理方式"
      }
    },
    {
      type: "date",
      label: "处理时间",
      prop: "invalidTime",
      span: 12,
      rules: [{ required: true, message: "请选择处理时间", trigger: "blur" }],
      attrs: {
        type: "datetime",
        placeholder: "请选择处理时间",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss"
      }
    },
    {
      type: "select",
      label: "处理人",
      prop: "invalidUser",
      options: userList.value,
      span: 12,
      rules: [{ required: true, message: "请选择或输入处理人", trigger: "blur" }],
      attrs: {
        placeholder: "请选择或输入处理人",
        labelKey: "name",
        valueKey: "username",
        filterable: true,
        allowCreate: true
      }
    }
  ];
});
const tableRef = ref();
const columns = computed(() => {
  if (formType.value == 2) {
    return [
      { label: "登记号", prop: "patientId", minWidth: 120 },
      { label: "患者姓名", prop: "patientName", minWidth: 100 },
      { label: "申请单号", prop: "applyCode", minWidth: 140 },
      { label: "条码号", prop: "barCode", minWidth: 140 },
      { label: "申请项目", prop: "appliedItems", minWidth: 150, showOverflowTooltip: true },
      { label: "样本类型", prop: "sampleTypeName", minWidth: 100 }
    ];
  } else {
    return [
      { label: "登记号", prop: "patientId", minWidth: 120 },
      { label: "患者姓名", prop: "patientName", minWidth: 100 },
      { label: "申请单号", prop: "applyCode", minWidth: 140 },
      { label: "条码号", prop: "barCode", minWidth: 140 },
      { label: "采样时间", prop: "sampleTime", minWidth: 140 },
      { label: "申请项目", prop: "appliedItems", minWidth: 150, showOverflowTooltip: true },
      { label: "样本类型", prop: "sampleTypeName", minWidth: 100 }
    ];
  }
});

// 弹窗动画结束后重新计算 Element Plus 表格布局，避免初次打开时测量高度偏小
const handleDialogOpened = () => {
  tableRef.value?.elTableRef?.doLayout?.();
};

// 打开弹窗
const openDialog = async (rows, type) => {
  if (!rows || rows.length === 0) {
    ElMessage.warning("请选择要作废的记录");
    return;
  }
  formType.value = type;
  visible.value = true;

  // 查询作废条码弹窗列表
  // 按申请单号查询同单关联条码
  const applyCodes = Array.from(new Set(rows.map((item) => item.applyCode).filter(Boolean)));
  const res = await ybcj_getInvalidateBarcodeApplyInfo({
    applyCodes
  });
  selectedList.value = res?.data || [];

  // 重置表单
  form.invalidReason = "";
  form.effluentDispose = "";
  form.invalidUser = "";
  selectedRows.value = [];

  getUserList();
};

// 选中行变化，提交时直接按勾选结果组装参数
const handleSelectionChange = (rows) => {
  selectedRows.value = rows || [];
};

// invalidFlag == 1 的数据标红显示
const rowStyle = ({ row }) => {
  if (row.invalidFlag == 1) {
    return {
      color: "#E02020"
    };
  }
};

// invalidFlag == 1 的数据禁止勾选
const selectable = (row) => {
  return row.invalidFlag != 1;
};

// 确认作废
const handleConfirm = async () => {
  try {
    // 表单验证
    await formRef.value?.validate?.();

    // 获取勾选记录对应的 recipeDetailNo 列表
    const recipeDetailNos = selectedRows.value.map((item) => item.recipeDetailNo);

    // 处理时间不能早于采样时间，遍历所有采样时间，判断是否早于处理时间
    if (selectedRows.value.some((item) => form.invalidTime < item.sampleTime)) {
      ElMessage.error("处理时间不能早于采样时间");
      return;
    }

    // 调用作废接口
    await ybcj_invalidateBarcode_zftm({
      recipeDetailNos,
      ...form
    });

    ElMessage.success("作废成功");
    visible.value = false;
    emits("success");
  } catch (error) {
    if (error?.message) {
      console.error("作废失败:", error);
      // ElMessage.error(error?.message || "作废失败");
    }
  }
};

// 获取用户列表
const getUserList = async () => {
  try {
    const res = await getUserPage({
      pageSize: 9999,
      pageNum: 1
    });
    if (res && res.data && res.data.records) {
      userList.value = res.data.records;
    }
  } catch (error) {
    console.error("获取用户列表失败:", error);
  }
};

// 组件挂载时加载用户列表
onMounted(() => {});

defineExpose({
  openDialog
});
</script>

<style scoped>
.zftm-table-wrap {
  height: min(350px, 40vh);
}

:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  border-bottom: 1px solid #e5e5e5;
  padding: 16px 20px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  padding: 16px 20px;
  border-top: 1px solid #e5e5e5;
}
</style>
