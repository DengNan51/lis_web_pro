<template>
  <!-- 机构表单弹框：内部包含表单、校验与保存逻辑 -->
  <el-dialog v-model="visible" :title="title" width="600px" align-center top="10vh" @close="onClose">
    <el-form ref="formRef" :model="localForm" label-width="auto" :rules="rules" class="h-[65vh] overflow-y-auto">
      <div class="!w-full flex flex-wrap justify-start gap-[0px]">
        <div class="w-[95%]">
          <el-form-item label="机构编码">
            <el-input v-model="localForm.orgCode" placeholder="自动生成" clearable disabled/>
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
              <el-option v-for="item in LOCAL_DICTS.DEPT_TYPE" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="机构等级" required prop="orgLevel" :rules="rules.notNull_Change_blur">
            <el-select v-model="localForm.orgLevel" placeholder="请选择" clearable>
              <el-option v-for="item in LOCAL_DICTS.DEPT_LEVEL" :key="item.value" :label="item.label" :value="item.value" />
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
          <el-form-item label="区域检验机构类别"  prop="regionalLabCategoryArray">
            <el-checkbox-group v-model="regionalLabCategoryArray" @change="handleRegionalLabCategoryChange">
              <el-checkbox label="送出机构" :value="0" />
              <el-checkbox label="接收机构" :value="1" />
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div class="w-[95%]">
          <el-form-item label="行政区划" required prop="province" :rules="rules.notNull_Change_blur">
            <el-tree-select
              v-model="selectedRegionId"
              :data="props.regionTreeData"
              :props="treeProps"
              :render-after-expand="false"
              :default-expanded-keys="[]"
              placeholder="请选择行政区划"
              clearable
              check-strictly
              :key="treeKey"
              node-key="id"
              class="w-full"
              @change="handleRegionChange"
            />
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
import { reactive, ref, watch, nextTick } from "vue";
import { ElMessage } from "element-plus";
import {
  addPrganization, //  新增机构
  updatePrganization, //  修改机构
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import rules from "@/utils/validatorRules.js";
import { LOCAL_DICTS } from "@/stores/localDicts";
const props = defineProps({
  modelValue: { type: Boolean, default: false }, // 弹窗显隐 v-model
  title: { type: String, default: "" },
  formData: { type: Object, default: () => ({}) },
  regionTreeData: { type: Array, default: () => ([]) },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const visible = ref(props.modelValue);
const formRef = ref();
const treeKey = ref(0); // 用于强制重新渲染树组件
const selectedRegionId = ref(null); // 选中的区域ID
const regionalLabCategoryArray = ref([]); // 区域检验机构类别数组（用于UI显示）

// 树形组件配置
const treeProps = {
  value: 'id',
  label: 'name',
  children: 'children'
};

// 本地可编辑副本，避免直接改 props
const localForm = reactive({ 
  ...props.formData,
  // 保持原有字段结构，确保类型一致
  province: props.formData.province || null,
  city: props.formData.city || null,
  district: props.formData.district || null,
  regionalLabCategory: props.formData.regionalLabCategory !== undefined && props.formData.regionalLabCategory !== null ? props.formData.regionalLabCategory : null
});

// 处理区域检验机构类别变化
const handleRegionalLabCategoryChange = (value) => {
  // 将数组转换为数字值（与后端数据类型保持一致）
  if (value.length === 0) {
    localForm.regionalLabCategory = null;
  } else if (value.length === 1) {
    localForm.regionalLabCategory = value[0];
  } else if (value.length === 2) {
    localForm.regionalLabCategory = 2; // 两个都选中时传2
  }
};

// 初始化区域检验机构类别数组
const initRegionalLabCategoryArray = () => {
  const value = localForm.regionalLabCategory;
  if (value === null || value === undefined || value === '') {
    regionalLabCategoryArray.value = [];
  } else if (value === 2 || value === '2') {
    regionalLabCategoryArray.value = [0, 1]; // 两个都选中
  } else {
    regionalLabCategoryArray.value = [parseInt(value)]; // 单个选中
  }
};

// 处理区域选择变化
const handleRegionChange = (value) => {
  console.log(value,selectedRegionId,'value');
  if (!value) {
    // 清空选择
    localForm.province = null;
    localForm.city = null;
    localForm.district = null;
    return;
  }
  
  // 查找选中的节点及其父级路径
  const regionPath = findRegionPath(value, props.regionTreeData);
  if (regionPath && regionPath.length > 0) {
    // 根据路径层级分别赋值ID
    localForm.province = regionPath[0]?.id || null; // 省份ID
    localForm.city = regionPath[1]?.id || null;     // 城市ID
    localForm.district = regionPath[2]?.id || null; // 区县ID
  }
};

// 查找区域路径的辅助函数
const findRegionPath = (targetId, data, path = []) => {
  for (const item of data) {
    if (item.id === targetId) {
      return [...path, item];
    }
    if (item.children && item.children.length > 0) {
      const result = findRegionPath(targetId, item.children, [...path, item]);
      if (result) {
        return result;
      }
    }
  }
  return null;
};

// 初始化时根据省市区ID值找到对应的区域ID
const initSelectedRegionId = () => {
  if (localForm.province || localForm.city || localForm.district) {
    // 优先使用district，其次city，最后province来查找
    const searchId = localForm.district || localForm.city || localForm.province;
    if (searchId !== null && searchId !== undefined) {
      // 直接使用ID作为选中值
      selectedRegionId.value = searchId;
    }
  }
};

// 根据ID查找区域节点的辅助函数（保留用于其他可能的用途）
const findRegionById = (targetId, data) => {
  for (const item of data) {
    if (item.id === targetId) {
      return item;
    }
    if (item.children && item.children.length > 0) {
      const result = findRegionById(targetId, item.children);
      if (result) {
        return result;
      }
    }
  }
  return null;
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
        province: props.formData.province || null,
        city: props.formData.city || null,
        district: props.formData.district || null,
        regionalLabCategory: props.formData.regionalLabCategory !== undefined && props.formData.regionalLabCategory !== null ? props.formData.regionalLabCategory : null
      });
      // 强制重新渲染树组件，确保数据更新
      treeKey.value++;
      // 初始化选中的区域ID
      nextTick(() => {
        initSelectedRegionId();
        initRegionalLabCategoryArray();
      });
    }
  }
);

watch(visible, (v) => emit("update:modelValue", v));

watch(
  () => props.formData,
  (v) => {
    Object.assign(localForm, { 
      ...v || {},
      // 确保类型一致
      province: v?.province || null,
      city: v?.city || null,
      district: v?.district || null,
      regionalLabCategory: v?.regionalLabCategory !== undefined && v?.regionalLabCategory !== null ? v?.regionalLabCategory : null
    });
    // 当表单数据变化时，重新初始化
    nextTick(() => {
      initSelectedRegionId();
      initRegionalLabCategoryArray();
    });
  }
);

//保存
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
  formRef.value?.clearValidate?.();
  // 重置字段
  selectedRegionId.value = null;
  localForm.province = null;
  localForm.city = null;
  localForm.district = null;
  regionalLabCategoryArray.value = [];
};
</script>

<style scoped lang="scss">
/* 树形选择器样式优化 */
::v-deep .el-tree-select {
  width: 100%;
}
</style>
