<template>
  <!-- 机构表单弹框：内部包含表单、校验与保存逻辑 -->
  <el-dialog v-model="visible" :title="title" width="600px" align-center top="10vh" @close="onClose" destroy-on-close :close-on-click-modal="false">
    <el-form ref="formRef" :model="localForm" label-width="auto" :rules="formRules" class="overflow-y-auto">
      <div class="!w-full flex flex-wrap justify-start gap-[0px]">
        <div class="w-[95%]">
          <el-form-item label="机构编码">
            <el-input v-model="localForm.orgCode" placeholder="自动生成" clearable disabled />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="组织机构代码" required prop="organizationCode">
            <el-input v-model="localForm.organizationCode" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="国家医保编码" required prop="nationalInsuranceCode">
            <el-input v-model="localForm.nationalInsuranceCode" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构名称" required prop="orgName">
            <el-input v-model="localForm.orgName" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构类别" required prop="orgCategory">
            <el-select v-model="localForm.orgCategory" placeholder="请选择" clearable>
              <el-option v-for="item in LOCAL_DICTS.DEPT_TYPE" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构等级" required prop="orgLevel">
            <el-select v-model="localForm.orgLevel" placeholder="请选择" clearable>
              <el-option v-for="item in LOCAL_DICTS.DEPT_LEVEL" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构负责人" required prop="orgLeader">
            <el-input v-model="localForm.orgLeader" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="联系电话" required prop="contactPhone">
            <el-input v-model="localForm.contactPhone" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="区域检验机构类别" prop="regionalLabCategory" required>
            <el-checkbox-group v-model="regionalLabCategoryArray" @change="handleRegionalLabCategoryChange">
              <el-checkbox label="送出机构" :value="0" />
              <el-checkbox label="接收机构" :value="1" />
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="行政区划">
            <el-cascader v-model="regionValue" :options="props.regionTreeData" :props="cascaderProps" placeholder="请选择省市区" clearable class="w-full" @change="handleRegionChange" />
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="详细地址" required prop="address">
            <el-input v-model="localForm.address" placeholder="请输入" clearable />
          </el-form-item>
        </div>
        <!--<div class="w-[95%]">-->
        <!--  <el-form-item label="互认标识" required prop="interRecognizeFlag">-->
        <!--    <el-input v-model="localForm.interRecognizeFlag" placeholder="请输入" clearable />-->
        <!--  </el-form-item>-->
        <!--</div>-->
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
        <zy-button type="primary" @click="onConfirm">保存</zy-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// 说明：将机构新增/编辑弹框抽成独立组件，内部完成表单校验与保存，外部仅负责打开与传参
import { reactive, ref, watch, nextTick, computed } from "vue";
import { ElMessage } from "element-plus";
import {
  addPrganization, //  新增机构
  updatePrganization //  修改机构
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import rules from "@/utils/validatorRules.js";
import { LOCAL_DICTS } from "@/stores/localDicts";
const props = defineProps({
  modelValue: { type: Boolean, default: false }, // 弹窗显隐 v-model
  title: { type: String, default: "" },
  formData: { type: Object, default: () => ({}) },
  regionTreeData: { type: Array, default: () => [] }
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = ref(props.modelValue);
const formRef = ref();
const regionValue = ref([]); // 级联选择器的值 [省code, 市code, 区code]
const regionalLabCategoryArray = ref([]); // 区域检验机构类别数组（用于UI显示）

// 级联选择器配置
const cascaderProps = {
  value: "code", // 使用id作为值
  label: "name", // 显示name
  children: "children" // 子节点字段
};

// 本地可编辑副本，避免直接改 props
const localForm = reactive({
  ...props.formData,
  // 确保字段存在且类型一致
  province: props.formData.province || "",
  city: props.formData.city || "",
  district: props.formData.district || "",
  regionalLabCategory: props.formData.regionalLabCategory !== undefined && props.formData.regionalLabCategory !== null ? props.formData.regionalLabCategory : null
});

// 区域检验机构类别的自定义校验规则
const regionalLabCategoryRule = [
  {
    validator: (rule, value, callback) => {
      // 检查数组长度，只要选择了至少一个就通过校验
      if (regionalLabCategoryArray.value.length > 0) {
        callback();
      } else {
        callback(new Error("请至少选择一个区域检验机构类别"));
      }
    },
    trigger: "change"
  }
];

// 完整的表单校验规则
const formRules = computed(() => ({
  organizationCode: rules.notNull_Change_blur,
  nationalInsuranceCode: rules.notNull_Change_blur,
  orgName: rules.notNull_Change_blur,
  orgCategory: rules.notNull_Change_blur,
  orgLevel: rules.notNull_Change_blur,
  orgLeader: rules.notNull_Change_blur,
  contactPhone: rules.notNull_Change_blur,
  regionalLabCategory: regionalLabCategoryRule,
  address: rules.notNull_Change_blur
}));

// 处理区域检验机构类别变化
const handleRegionalLabCategoryChange = (value) => {
  console.log(value, "value");
  // 将数组转换为数字值（与后端数据类型保持一致）
  if (value.length === 0) {
    localForm.regionalLabCategory = null;
  } else if (value.length === 1) {
    localForm.regionalLabCategory = value[0];
  } else if (value.length === 2) {
    localForm.regionalLabCategory = 2; // 两个都选中时传2
  }

  // 手动清除该字段的校验状态
  nextTick(() => {
    formRef.value?.clearValidate("regionalLabCategory");
  });
};

// 初始化区域检验机构类别数组
const initRegionalLabCategoryArray = () => {
  const value = localForm.regionalLabCategory;
  if (value === null || value === undefined || value === "") {
    regionalLabCategoryArray.value = [];
  } else if (value === 2 || value === "2") {
    regionalLabCategoryArray.value = [0, 1]; // 两个都选中
  } else if (value === 0 || value === "0") {
    regionalLabCategoryArray.value = [0]; // 送出机构
  } else if (value === 1 || value === "1") {
    regionalLabCategoryArray.value = [1]; // 接收机构
  } else {
    regionalLabCategoryArray.value = [];
  }
};

// 处理区域选择变化
const handleRegionChange = (value) => {
  console.log("级联选择变化:", value);

  // 重置省市区字段
  localForm.province = "";
  localForm.city = "";
  localForm.district = "";

  if (value && value.length >= 1) {
    // 省份
    localForm.province = value[0];
  }

  if (value && value.length >= 2) {
    // 城市
    localForm.city = value[1];
  }

  if (value && value.length >= 3) {
    // 区县
    localForm.district = value[2];
  }
};

// 初始化级联选择器的值（从省市区字段回显）
const initRegionValue = () => {
  const tempValue = [];
  if (localForm.province) {
    tempValue.push(localForm.province);
    if (localForm.city) {
      tempValue.push(localForm.city);
      if (localForm.district) {
        tempValue.push(localForm.district);
      }
    }
  }
  regionValue.value = tempValue;
};

watch(
  () => props.modelValue,
  (v) => {
    visible.value = v;
    // 弹框打开时重置表单数据
    if (v) {
      Object.assign(localForm, {
        ...props.formData,
        // 确保类型一致
        province: props.formData.province || "",
        city: props.formData.city || "",
        district: props.formData.district || "",
        regionalLabCategory: props.formData.regionalLabCategory !== undefined && props.formData.regionalLabCategory !== null ? props.formData.regionalLabCategory : null
      });

      // 初始化级联选择器和复选框
      nextTick(() => {
        initRegionValue();
        initRegionalLabCategoryArray();
        // 清除所有校验状态
        formRef.value?.clearValidate();
      });
    }
  }
);

watch(visible, (v) => emit("update:modelValue", v));

watch(
  () => props.formData,
  (v) => {
    Object.assign(localForm, {
      ...(v || {}),
      // 确保类型一致
      province: v?.province || "",
      city: v?.city || "",
      district: v?.district || "",
      regionalLabCategory: v?.regionalLabCategory !== undefined && v?.regionalLabCategory !== null ? v?.regionalLabCategory : null
    });

    // 当表单数据变化时，重新初始化
    nextTick(() => {
      initRegionValue();
      initRegionalLabCategoryArray();
    });
  }
);

// 保存
const onConfirm = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      // 准备提交数据，保持原有字段结构
      const submitData = {
        ...localForm
      };

      // 根据是否有ID判断是新增还是修改
      const api = submitData.id ? updatePrganization : addPrganization;
      await api(submitData);

      ElMessage.success(submitData.id ? "修改成功" : "新增成功");
      emit("saved"); // 通知父级刷新列表
      visible.value = false;
    } catch (e) {
      console.error(e);
      ElMessage.error("操作失败");
    }
  });
};

const onCancel = () => {
  visible.value = false;
};

const onClose = () => {
  // 关闭时重置表单（仅重置校验状态）
  // 重置字段
  regionValue.value = [];
  localForm.province = "";
  localForm.city = "";
  localForm.district = "";
  regionalLabCategoryArray.value = [];
};
</script>

<style scoped lang="scss">
/* 级联选择器样式优化 */
::v-deep .el-cascader {
  width: 100%;
}
</style>