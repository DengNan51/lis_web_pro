<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 新增/编辑批号弹框
-->
<template>
  <el-dialog 
    :model-value="visible" 
    :title="isEdit ? '编辑批号' : '新增批号'"
    width="600px" 
    :close-on-click-modal="false" 
    @close="onClose"
  >
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
      <!-- 仪器质控物 -->
      <template #instrumentQcName>
        <searchSelectVal
          v-model="form.instrumentQcName"
          placeholder="请选择仪器质控物"
          clearable
          class="w-full"
          :httpFn="mockGetInstrumentQcList"
          :sendData="{}"
          label="name"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
        />
      </template>
      <!-- 质控物及批号 -->
      <template #phNumber>
        <searchSelectVal
          v-model="form.phNumber"
          placeholder="请选择质控物及批号"
          clearable
          class="w-full"
          :httpFn="mockGetQcPhList"
          :sendData="{}"
          label="name"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
        />
      </template>
    </CustomForm>
    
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
import searchSelectVal from "@/components/searchSelectVal/index.vue";

const emits = defineEmits(["success"]);

const visible = ref(false);
const isEdit = ref(false);
const formRef = ref();

// 表单数据
const emptyForm = {
  id: "",
  instrumentQcName: "", // 仪器质控物
  phNumber: "", // 质控物及批号
  startDate: "", // 开始使用日期
  endDate: "", // 截至使用日期
  qcMark: "", // 质控标识
  remark: "" // 备注说明
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "仪器质控物",
    span: 24,
    prop: "instrumentQcName",
    rules: [{ required: true, message: "请选择仪器质控物", trigger: "change" }]
  },
  {
    type: "slot",
    label: "质控物及批号",
    span: 24,
    prop: "phNumber",
    rules: [{ required: true, message: "请选择质控物及批号", trigger: "change" }]
  },
  {
    type: "date",
    label: "开始使用时间",
    span: 12,
    prop: "startDate",
    attrs: { 
      type: "datetime",
      placeholder: "请选择日期时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
    }
  },
  {
    type: "date",
    label: "截至使用时间",
    span: 12,
    prop: "endDate",
    attrs: { 
      type: "datetime",
      placeholder: "请选择日期时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
    }
  },
  {
    type: "input",
    label: "质控标识",
    span: 24,
    prop: "qcMark",
    attrs: { placeholder: "请输入质控标识" }
  },
  {
    type: "input",
    label: "备注说明",
    span: 24,
    prop: "remark",
    attrs: { 
      type: "textarea",
      placeholder: "请输入备注说明",
      rows: 3
    }
  }
]);

/**
 * Mock API - 获取仪器质控物列表
 */
const mockGetInstrumentQcList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, name: "H7600质控物" },
        { id: 2, name: "H7601质控物" },
        { id: 3, name: "H7602质控物" }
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
 * Mock API - 获取质控物及批号列表
 */
const mockGetQcPhList = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, name: "朗道L1-20250811" },
        { id: 2, name: "朗道L1-20250615" },
        { id: 3, name: "朗道L2-20250901" }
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
 */
const open = (row) => {
  isEdit.value = !!row;
  if (row) {
    Object.assign(form, { ...emptyForm, ...row });
  } else {
    Object.assign(form, emptyForm);
  }
  visible.value = true;
};

/**
 * 关闭弹框
 */
const onClose = () => {
  visible.value = false;
  formRef.value?.clearValidate?.();
  Object.assign(form, emptyForm);
};

/**
 * 保存
 */
const handleSave = async () => {
  try {
    await formRef.value?.validate?.();

    // TODO: 调用保存接口
    // await api.savePh({ ...form });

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

