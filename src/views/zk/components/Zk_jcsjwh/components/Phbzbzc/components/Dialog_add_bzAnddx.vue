<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 新增/编辑靶值标准差/定性弹框
-->
<template>
  <el-dialog :model-value="visible" :title="isEdit ? '编辑' : '新增'" width="1200px" :close-on-click-modal="false" @close="onClose">
    <el-scrollbar class="h-[700px]">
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
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane label="靶值标准差" name="bzbzc">
              <Tab_dialog_bz ref="bzTabRef" :basic-info="basicInfo" />
            </el-tab-pane>
            <el-tab-pane label="定性" name="dx">
              <Tab_dialog_dx ref="dxTabRef" :basic-info="basicInfo" />
            </el-tab-pane>
          </el-tabs>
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
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import Tab_dialog_bz from "./Tab_dialog_bz.vue";
import Tab_dialog_dx from "./Tab_dialog_dx.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";

const emits = defineEmits(["success"]);

const visible = ref(false);
const isEdit = ref(false);
const basicFormRef = ref();
const bzTabRef = ref();
const dxTabRef = ref();
const activeTab = ref("bzbzc");

// 基本信息
const basicInfo = reactive({
  qcName: "", // 质控物
  phNumber: "", // 批号
  dateRange: [], // 使用日期范围
  remark: "", // 备注
  targetStartDate: "", // 靶值开始日期
  targetEndDate: "" // 靶值截至日期
});

// 空状态
const emptyInfo = {
  qcName: "",
  phNumber: "",
  dateRange: [],
  remark: "",
  targetStartDate: "",
  targetEndDate: ""
};

// 基本信息表单配置
const basicFormConfig = computed(() => [
  {
    type: "slot",
    label: "质控物",
    span: 8,
    prop: "qcName",
    attrs: { placeholder: "请输入质控物" }
  },
  {
    type: "slot",
    label: "批号",
    span: 8,
    prop: "phNumber",
    attrs: { placeholder: "请输入批号" }
  },
  {
    type: "date",
    label: "使用日期范围",
    span: 8,
    prop: "dateRange",
    attrs: {
      type: "daterange",
      rangeSeparator: "——",
      startPlaceholder: "开始日期",
      endPlaceholder: "结束日期",
      valueFormat: "YYYY/MM/DD",
      format: "YYYY/MM/DD"
    }
  },

  {
    type: "date",
    label: "靶值开始日期",
    span: 8,
    prop: "targetStartDate",
    rules: [{ required: true, message: "请选择靶值开始日期", trigger: "change" }],
    attrs: {
      placeholder: "请选择日期",
      valueFormat: "YYYY-MM-DD"
    }
  },
  {
    type: "date",
    label: "靶值截至日期",
    span: 8,
    prop: "targetEndDate",
    rules: [{ required: true, message: "请选择靶值截至日期", trigger: "change" }],
    attrs: {
      placeholder: "请选择日期",
      valueFormat: "YYYY-MM-DD"
    }
  },
  {
    type: "input",
    label: "备注",
    span: 8,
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
 */
const open = (row, tabType = "bzbzc", selectedPh = null) => {
  isEdit.value = !!row;
  activeTab.value = tabType;

  if (row) {
    // 编辑模式：使用传入的数据
    Object.assign(basicInfo, {
      qcName: row.qcName || "",
      phNumber: row.phNumber || "",
      dateRange: row.dateRange || [],
      remark: row.remark || "",
      targetStartDate: row.targetStartDate || "",
      targetEndDate: row.targetEndDate || ""
    });
  } else {
    // 新增模式：如果有selectedPh，填充一些默认值
    Object.assign(basicInfo, emptyInfo);
    if (selectedPh) {
      // 可以在这里设置一些默认值，比如批号名称等
      // basicInfo.phNumber = selectedPh.phName || "";
    }
  }

  visible.value = true;
};

/**
 * 关闭弹框
 */
const onClose = () => {
  visible.value = false;
  basicFormRef.value?.clearValidate?.();
  Object.assign(basicInfo, emptyInfo);
  activeTab.value = "bzbzc";
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    // 验证基本信息表单
    await basicFormRef.value?.validate?.();

    // TODO: 调用保存接口
    // const data = {
    //   ...basicInfo,
    //   type: activeTab.value,
    //   tabData: activeTab.value === 'bzbzc' ? bzTabRef.value?.getData() : dxTabRef.value?.getData()
    // };
    // await api.save(data);

    ElMessage.success("保存成功");
    onClose();
    emits("success");
  } catch (e) {
    console.error(e);
  }
};

defineExpose({ open });
</script>

<style scoped></style>
