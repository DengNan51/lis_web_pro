<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-25 12:00:00
 * @Description: 新增/编辑批号弹框
-->
<template>
  <el-dialog :model-value="visible" :title="isEdit ? '编辑批号' : '新增批号'" width="600px" :close-on-click-modal="false" @close="onClose">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
      <!-- 仪器质控物 -->
      <template #instrumentQcMaterialId>
        <searchSelectVal 
          v-model="form.instrumentQcMaterialId" 
          placeholder="请选择仪器质控物" 
          clearable 
          class="w-full" 
          :httpFn="mockGetInstrumentQcList" 
          :sendData="{}" 
          label="instrumentQcName" 
          value="instrumentQcMaterialId" 
          listName="data" 
          :includeKeyword="false" 
          :disabled="isEdit"
        />
      </template>
      <!-- 质控物及批号 -->
      <template #batchId>
        <searchSelectVal 
          v-model="form.batchId" 
          placeholder="请选择质控物及批号" 
          clearable 
          class="w-full" 
          :httpFn="mockGetQcBatchList" 
          :sendData="{}" 
          label="batchName" 
          value="id" 
          listName="records" 
          pageSizeKey="pageSize" 
          pageKey="pageNum" 
          :includeKeyword="true"
          :disabled="isEdit"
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
import {
  phzbzc_addBatch, //新增
  phzbzc_editBatch, //编辑
  phzbzc_getBatchById //查询详情
} from "@/api/server/zk/Zkjcsjwh.js";
const emits = defineEmits(["success"]);

const visible = ref(false);
const isEdit = ref(false);
const formRef = ref();

// 表单数据
const emptyForm = {
  id: "",
  instrumentQcMaterialId: "", // 仪器质控物ID
  batchId: "", // 质控物批号ID
  startUseDate: "", // 开始使用日期
  endUseDate: "", // 截至使用日期
  qcFlag: "", // 质控标识
  remark: "" // 备注说明
};

const form = reactive({ ...emptyForm });

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "仪器质控物",
    span: 24,
    prop: "instrumentQcMaterialId",
    rules: [{ required: true, message: "请选择仪器质控物", trigger: "change" }]
  },
  {
    type: "slot",
    label: "质控物及批号",
    span: 24,
    prop: "batchId",
    rules: [{ required: true, message: "请选择质控物及批号", trigger: "change" }]
  },
  {
    type: "date",
    label: "开始使用时间",
    span: 12,
    prop: "startUseDate",
    attrs: {
      type: "datetime",
      placeholder: "请选择日期时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "date",
    label: "截至使用时间",
    span: 12,
    prop: "endUseDate",
    attrs: {
      type: "datetime",
      placeholder: "请选择日期时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "input",
    label: "质控标识",
    span: 24,
    prop: "qcFlag",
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
 * 获取仪器质控物列表（仅新增时可用）
 */
const mockGetInstrumentQcList = async (params) => {
  // 这里需要根据仪器ID获取仪器质控物列表
  // 由于没有相关接口，直接返回空
  return {
    code: 200,
    data: currentInstrumentQcMaterial.value ? [currentInstrumentQcMaterial.value] : []
  };
};

/**
 * 获取质控物批号列表（Mock）
 */
const mockGetQcBatchList = async (params) => {
  // TODO: 这里需要调用真实接口获取质控物批号列表
  // 目前使用Mock数据
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        { id: 1, batchName: "20250811" },
        { id: 2, batchName: "20250615" },
        { id: 3, batchName: "20250901" }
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

// 当前仪器质控物信息（新增时使用）
const currentInstrumentQcMaterial = ref(null);

/**
 * 打开弹框
 * @param {Object} row - 编辑时的数据
 * @param {Object} instrumentQcMaterial - 新增时选中的仪器质控物
 */
const open = async (row, instrumentQcMaterial) => {
  isEdit.value = !!row;
  currentInstrumentQcMaterial.value = instrumentQcMaterial;
  
  if (row) {
    // 编辑模式：调接口查询详情
    try {
      const res = await phzbzc_getBatchById({ id: row.id });
      if (res.code === 200 && res.data) {
        Object.assign(form, {
          id: res.data.id,
          instrumentQcMaterialId: res.data.instrumentQcMaterialId || row.instrumentQcMaterialId,
          batchId: res.data.batchId || row.batchId,
          startUseDate: res.data.startUseDate,
          endUseDate: res.data.endUseDate,
          qcFlag: res.data.qcFlag,
          remark: res.data.remark
        });
      } else {
        ElMessage.error('获取详情失败');
        return;
      }
    } catch (error) {
      console.error('查询批号详情失败:', error);
      ElMessage.error('查询详情失败');
      return;
    }
  } else {
    // 新增模式：清空表单，设置默认值
    Object.assign(form, {
      ...emptyForm,
      instrumentQcMaterialId: instrumentQcMaterial?.id || ""
    });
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

    const saveData = {
      instrumentQcMaterialId: form.instrumentQcMaterialId,
      batchId: form.batchId,
      remark: form.remark
    };

    let res;
    if (isEdit.value) {
      // 编辑
      res = await phzbzc_editBatch({
        id: form.id,
        remark: form.remark
      });
    } else {
      // 新增
      res = await phzbzc_addBatch(saveData);
    }

    if (res.code === 200) {
      ElMessage.success("保存成功");
      onClose();
      emits("success");
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (e) {
    console.error('保存失败:', e);
    ElMessage.error('保存失败');
  }
};

defineExpose({ open });
</script>

<style scoped></style>
