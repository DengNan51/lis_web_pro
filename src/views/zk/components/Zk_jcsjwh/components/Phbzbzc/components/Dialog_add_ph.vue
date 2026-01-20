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
          :httpFn="zkw_getTableList"
          :sendData="{}"
          label="qcName"
          value="qcCode"
          listName="data"
          :includeKeyword="false"
          :disabled="true"
          :defaults="[
            {
              qcCode: form.instrumentQcMaterialId,
              qcName: form.instrumentQcName
            }
          ]"
        />
      </template>
      <!-- 质控物及批号 -->
      <template #batchId>
        <searchSelectVal
          v-model="form.batchId"
          placeholder="请选择质控物及批号"
          clearable
          class="w-full"
          :httpFn="ph_getTableList"
          :sendData="{ qcMaterialId: form.qcMaterialId }"
          label="batchName"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
          :disabled="isEdit"
          :defaults="[
            {
              id: form.qcMaterialAndBatchName,
              batchName: form.qcMaterialAndBatchName
            }
          ]"
          @change="
            (val, datas) => {
              console.log(val, datas);
              form.startUseDate = datas.startUseDate;
              form.endUseDate = datas.endUseDate;
              //标识
              form.qcFlag = datas.qcFlag;
            }
          "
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
  phzbzc_getBatchById, //查询详情
  yqzkw_getTableList //仪器质控物分页查询
} from "@/api/server/zk/Zkjcsjwh.js";
import {
  zkw_getTableList, //质控物
  ph_getTableList //批号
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
      placeholder: "请选择日期",
      valueFormat: "YYYY-MM-DD HH:00:00:00",
      format: "YYYY-MM-DD",
      disabled: true
    }
  },
  {
    type: "date",
    label: "截至使用时间",
    span: 12,
    prop: "endUseDate",
    attrs: {
      placeholder: "请选择日期",
      valueFormat: "YYYY-MM-DD HH:00:00:00",
      format: "YYYY-MM-DD",
      disabled: true
    }
  },
  {
    type: "input",
    label: "质控标识",
    span: 24,
    prop: "qcFlag",
    attrs: { placeholder: "请输入质控标识", disabled: true }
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

// 当前仪器质控物信息（新增时使用）
const currentInstrumentQcMaterial = ref({});

/**
 * 打开弹框
 * @param {Object} row - 编辑时的数据
 * @param {Object} topSlectRow - 新增时选中的仪器质控物
 */
const open = async (row, topSlectRow) => {
  isEdit.value = !!row;
  currentInstrumentQcMaterial.value = topSlectRow;
  //清空表单验证
  formRef.value?.clearValidate?.();
  if (row) {
    // 编辑模式：调接口查询详情
    try {
      const res = await phzbzc_getBatchById({ id: row.id });
      if (res.code === 200 && res.data) {
        Object.assign(form, {
          id: res.data.id,
          instrumentQcMaterialId: topSlectRow.instrumentQcMaterialId,
          instrumentQcName: res.data.instrumentQcName,
          qcMaterialAndBatchName: res.data.qcMaterialAndBatchName,
          batchId: res.data.qcMaterialAndBatchName,
          startUseDate: res.data.startUseDate,
          endUseDate: res.data.endUseDate,
          qcFlag: res.data.qcFlag,
          remark: res.data.remark,
          qcMaterialId: topSlectRow?.qcMaterialId
        });
      } else {
        // ElMessage.error("获取详情失败");
        return;
      }
    } catch (error) {
      console.error("查询批号详情失败:", error);
      // ElMessage.error("查询详情失败");
      return;
    }
  } else {
    let res = await yqzkw_getTableList({instrumentId:topSlectRow?.instrumentId})
    // 新增模式：清空表单，设置默认值
    Object.assign(form, {
      ...emptyForm,
      instrumentQcMaterialId: topSlectRow?.instrumentQcMaterialId,
      instrumentQcName: topSlectRow?.instrumentQcName,
      qcMaterialId: topSlectRow?.qcMaterialId,
      qcFlag: res.data.records[0].qcFlag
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
  currentInstrumentQcMaterial.value = {};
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
      // ElMessage.error(res.message || "保存失败");
    }
  } catch (e) {
    console.error("保存失败:", e);
    // ElMessage.error("保存失败");
  }
};

defineExpose({ open });
</script>

<style scoped></style>
