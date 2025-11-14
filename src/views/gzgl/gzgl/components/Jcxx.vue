<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-27 10:24:06
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-10 14:23:20
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\ChooseTemp.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

<template>
  <div>
    <TitleShaw title="基础信息" class="mb-[12px]" />
    <el-form :model="allData" :rules="rules" ref="formRef" label-width="100px" class="mb-[20px]">
      <el-row>
        <el-col :span="6">
          <el-form-item label="规则名称" prop="ruleName">
            <el-input v-model="allData.ruleName" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="严重程度" prop="sevDegCode">
            <el-select v-model="allData.sevDegCode" placeholder="请选择">
              <el-option :label="item.value" :value="item.key" v-for="(item, index) in dictsData.sevDeg" :key="index" />
              <!-- 其他选项 -->
            </el-select>
          </el-form-item>
        </el-col>
        <!-- 放开限制 -->
        <!-- <el-col :span="6" v-if="!(userType=='2'&&openType=='add')"> -->
        <el-col :span="6">
          <el-form-item label="规则分类" prop="categoryCode">
            <el-select v-model="allData.categoryCode" placeholder="请选择">
              <el-option :label="item.value" :value="item.key" v-for="(item, index) in filteredCategoryOptions" :key="index" />
              <!-- 其他选项 -->
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="适用范围" prop="medinsId">
            <el-select v-model="allData.medinsId" placeholder="请选择">
              <el-option v-for="(item, index) in dictsData.medins" :key="index" :label="item.value" :value="item.key"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="规则来源" prop="source">
            <el-input v-model="allData.source" placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="应用类型" prop="applicationTypeCode">
            <el-select v-model="allData.applicationTypeCode" placeholder="请选择">
              <el-option :label="item.value" :value="item.key" v-for="(item, index) in dictsData.applicationType" :key="index" />
              <!-- 其他选项 -->
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="说明" prop="remark">
            <el-input v-model="allData.remark" type="textarea" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <TitleShaw title="实时提醒场景" class="mb-[12px]" />
    <el-checkbox v-model="allChecked" :indeterminate="isIndeterminate" @change="handleAllCheck">全选</el-checkbox>
    <el-checkbox-group v-model="allData.sceneCode" @change="handleSceneChange" class="mb-[20px]">
      <el-checkbox v-for="(item, index) in dictsData.scene" :key="index" :value="item.key">
        {{ item.value }}
      </el-checkbox>
    </el-checkbox-group>
    <TitleShaw title="灰度测试" class="mb-[12px]" />
    <el-switch v-model="allData.grayScale" active-value="1" inactive-value="0" />
  </div>
</template>

<script setup>
import TitleShaw from "./TitleShaw.vue";
import { ref, reactive, watch, computed } from "vue";
const allData = defineModel("allData");
const emits = defineEmits(["nextStep", "prevStep"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {};
    }
  },
  openType: {
    type: String,
    default: "add"
  }
});
const formRef = ref(null);

const rules = {
  ruleName: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
  sevDegCode: [{ required: true, message: "请选择严重程度", trigger: "change" }],
  categoryCode: [{ required: true, message: "请选择规则分类", trigger: "change" }],
  medinsId: [{ required: true, message: "请选择适用范围", trigger: "change" }]
  // 其他校验规则...
};
//0超管 1平台 2机构
const userType = computed(() => {
  const userInfo = JSON.parse(localStorage.getItem("user-info"));
  return userInfo.data?.user_type || "";
});

// 根据用户类型过滤规则分类选项
const filteredCategoryOptions = computed(() => {
  // 机构用户只能选择自定义规则
  if (userType.value === "2") {
    return props.dictsData.category?.filter((item) => item.key === "2") || [];
  }
  // 其他用户类型显示所有选项
  return props.dictsData.category || [];
});
const save = () => {
  //校验必填
  formRef.value.validate((valid) => {
    if (valid) {
      emits("nextStep");
    } else {
      return false;
    }
  });
};

const allChecked = ref(false);
const isIndeterminate = ref(false);

watch(
  () => allData.value?.sceneCode || [],
  (val) => {
    const checkedCount = val.length;
    allChecked.value = checkedCount === props.dictsData?.scene?.length;
    isIndeterminate.value = checkedCount > 0 && checkedCount < props.dictsData?.scene?.length;
  },
  {
    immediate: true //初始化时执行
  }
);

const handleAllCheck = (val) => {
  allData.value.sceneCode = val ? props.dictsData?.scene.map((i) => i.key) : [];
  isIndeterminate.value = false;
};

const handleSceneChange = (value) => {
  const checkedCount = value.length;
  allChecked.value = checkedCount === props.dictsData?.scene.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < props.dictsData?.scene.length;
};

defineExpose({
  save
});
</script>
<style scoped lang="scss"></style>
