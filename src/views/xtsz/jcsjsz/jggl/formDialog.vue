<template>
  <!-- 机构表单弹框：内部包含表单、校验与保存逻辑 -->
  <el-dialog v-model="visible" :title="title" width="600px" align-center top="10vh" @close="onClose">
    <el-form ref="formRef" :model="localForm" label-width="auto" :rules="rules" class="h-[65vh] overflow-y-auto">
      <div class="!w-full flex flex-wrap justify-start gap-[0px]">
        <div class="w-[95%]">
          <el-form-item label="机构编码">
            <el-input v-model="localForm.orgCode" placeholder="" clearable disabled/>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="组织机构代码" required prop="organizationCode" :rules="rules.notNull_Change_blur">
            <el-input v-model="localForm.organizationCode" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="国家医保编码" required prop="nationalInsuranceCode" :rules="rules.notNull_Change_blur">
            <el-input v-model="localForm.nationalInsuranceCode" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构名称" required prop="orgName" :rules="rules.notNull_Change_blur">
            <el-input v-model="localForm.orgName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构类别" required prop="orgCategory" :rules="rules.notNull_Change_blur">
            <el-select v-model="localForm.orgCategory" placeholder="请选择" clearable>
              <el-option v-for="item in moniList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构等级" required prop="orgLevel" :rules="rules.notNull_Change_blur">
            <el-select v-model="localForm.orgLevel" placeholder="请选择" clearable>
              <el-option v-for="item in moniList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构负责人" required prop="orgLeader" :rules="rules.notNull_Change_blur">
            <el-input v-model="localForm.orgLeader" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="联系电话" required prop="contactPhone" :rules="rules.mobileNum_NotNull_Blur">
            <el-input v-model="localForm.contactPhone" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="区域检验机构类别" required prop="regionalLabCategory" :rules="rules.notNull_Change_blur">
            <el-checkbox-group v-model="localForm.regionalLabCategory">
              <el-checkbox label="送出机构" :value="0" />
              <el-checkbox label="接收机构" :value="1" />
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div class="w-[95%] xzhq">
          <el-form-item label="行政区划" prop="" class="flex flex-nowrap">
            <el-select v-model="localForm.province" placeholder="请选择省份" clearable>
              <el-option v-for="item in moniList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select v-model="localForm.city" placeholder="请选择市" clearable>
              <el-option v-for="item in moniList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select v-model="localForm.district" placeholder="请选择区" clearable>
              <el-option v-for="item in moniList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="详细地址" required prop="address" :rules="rules.notNull_Change_blur">
            <el-input v-model="localForm.address" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="是否启用">
            <el-switch v-model="localForm.status" active-value="1" inactive-value="0" />
          </el-form-item>
        </div>
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="onCancel">取消</el-button>
        <el-button type="primary" @click="onConfirm">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// 说明：将机构新增/编辑弹框抽成独立组件，内部完成表单校验与保存，外部仅负责打开与传参
import { reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  addPrganization, //  新增机构
  updatePrganization, //  修改机构
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import rules from "@/utils/validatorRules.js";

const moniList = ref([
  {
    value: "1",
    label: "中心医院",
  },
  {
    value: "2",
    label: "专科医院"
  },
]);
const props = defineProps({
  modelValue: { type: Boolean, default: false }, // 弹窗显隐 v-model
  title: { type: String, default: "" },
  rules: { type: Object, default: () => ({}) },
  formData: { type: Object, default: () => ({}) }
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = ref(props.modelValue);
watch(
  () => props.modelValue,
  (v) => {
    visible.value = v;
  }
);
watch(visible, (v) => emit("update:modelValue", v));

// 本地可编辑副本，避免直接改 props
const localForm = reactive({ ...props.formData });
watch(
  () => props.formData,
  (v) => {
    Object.assign(localForm, v || {});
  }
);

const formRef = ref();

//保存
const onConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      // 直接提交本地表单数据
      await addPrganization({ ...localForm });
      ElMessage.success("成功");
      emit("saved"); // 通知父级刷新列表
      visible.value = false;
    } catch (e) {
      console.error(e);
    }
  });
};
const onCancel = () => {
  visible.value = false;
};
const onClose = () => {
  // 关闭时重置表单（仅重置校验状态）
  formRef.value?.clearValidate?.();
};
</script>

<style scoped lang="scss">
::v-deep .xzhq .el-form-item__content {
  flex-wrap: nowrap;
}
</style>
