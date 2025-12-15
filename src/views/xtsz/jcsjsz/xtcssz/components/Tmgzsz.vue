<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-[#FFFFFF]">
    <!-- 顶部操作栏 -->
    <div class="flex justify-end items-center mb-3 px-4 pt-3">
      <zy-button type="primary" @click="handleSave" :loading="saveLoading">保存</zy-button>
    </div>

    <!-- 表单内容区域 -->
    <el-scrollbar class="flex-1 w-[50%]">
      <div class="px-4 pb-4">
        <!-- 门诊区块 -->
        <div class="mb-6">
          <div class="flex items-center gap-4 mb-3">
            <span class="text-[#409eff] font-medium">门诊</span>
            <span class="text-sm text-[#666]">机构+条码号前缀+日期+流水号+后缀</span>
            <zy-button type="primary" size="small" @click="previewBarcode('mz')">条码模板预览</zy-button>
          </div>
          <CustomForm class="tmgzsz" ref="mzFormRef" :form-data="mzFormData" :form-config="mzFormConfig" label-position="left" label-width="120px" :gutter="12">
            <template #tmjg>
              <div class="flex  w-full items-center gap-2">
                <el-select v-model="mzFormData.tmjgType" placeholder="请选择" class="w-[40%]">
                  <el-option label="机构编码" value="jgbm" />
                  <el-option label="机构简码" value="jgjm" />
                </el-select>
                <el-input v-model="mzFormData.tmjgValue" placeholder="" class="flex-1" />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="mzFormData.tmjgLen" placeholder="" class="w-[60px]" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <template #tmrq>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="mzFormData.tmrqFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                  <el-option label="MMDD" value="MMDD" />
                </el-select>
                <el-input v-model="mzFormData.tmrqPreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>

        <!-- 住院区块 -->
        <div class="mb-6">
          <div class="flex items-center gap-4 mb-3">
            <span class="text-[#409eff] font-medium">住院</span>
            <span class="text-sm text-[#666]">机构+条码号前缀+日期+流水号+后缀</span>
            <zy-button type="primary" size="small" @click="previewBarcode('zy')">条码模板预览</zy-button>
          </div>
          <CustomForm ref="zyFormRef" :form-data="zyFormData" :form-config="zyFormConfig" label-position="left" label-width="120px" :gutter="12">
            <template #tmjg>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="zyFormData.tmjgType" placeholder="请选择" class="w-[40%]">
                  <el-option label="机构编码" value="jgbm" />
                  <el-option label="机构简码" value="jgjm" />
                </el-select>
                <el-input v-model="zyFormData.tmjgValue" placeholder="" class="flex-1" />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="zyFormData.tmjgLen" placeholder="" class="w-[60px]" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <template #tmrq>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="zyFormData.tmrqFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                  <el-option label="MMDD" value="MMDD" />
                </el-select>
                <el-input v-model="zyFormData.tmrqPreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>

        <!-- 包裹区块 -->
        <div class="mb-6">
          <div class="flex items-center gap-4 mb-3">
            <span class="text-sm text-[#666]">机构+包裹号前缀+日期+包裹流水号+后缀</span>
          </div>
          <CustomForm ref="bgFormRef" :form-data="bgFormData" :form-config="bgFormConfig" label-position="left" label-width="120px" :gutter="12">
            <template #bgjg>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="bgFormData.bgjgType" placeholder="请选择" class="w-[40%]" @change="clearBgjgValidate">
                  <el-option label="机构编码" value="jgbm" />
                  <el-option label="机构简码" value="jgjm" />
                </el-select>
                <el-input v-model="bgFormData.bgjgValue" placeholder="" class="flex-1" @input="clearBgjgValidate" />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="bgFormData.bgjgLen" placeholder="" class="w-[60px]" @input="clearBgjgValidate" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <template #bgrq>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="bgFormData.bgrqFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                  <el-option label="MMDD" value="MMDD" />
                </el-select>
                <el-input v-model="bgFormData.bgrqPreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";

// 保存loading
const saveLoading = ref(false);

// 获取当前日期预览
const getDatePreview = (format) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  if (format === "YYYYMMDD") return `${year}${month}${day}`;
  if (format === "YYMMDD") return `${String(year).slice(2)}${month}${day}`;
  if (format === "MMDD") return `${month}${day}`;
  return "";
};

// ========== 门诊表单 ==========
const mzFormRef = ref();
const mzFormData = reactive({
  tmhcd: "15", // 条码号长度
  tmjgType: "jgbm", // 条码机构类型
  tmjgValue: "FXE231231442", // 条码机构值
  tmjgLen: "0", // 条码机构位数
  tmhqz: "MT", // 条码号前缀
  tmrqFormat: "YYYYMMDD", // 条码号日期格式
  tmrqPreview: "20251111", // 条码号日期预览
  lshcd: "5", // 流水号长度
  tmhhz: "" // 条码号后缀
});

// 监听日期格式变化，更新预览
watch(
  () => mzFormData.tmrqFormat,
  (val) => {
    mzFormData.tmrqPreview = getDatePreview(val);
  },
  { immediate: true }
);

const mzFormConfig = computed(() => [
  { type: "input", label: "条码号长度", prop: "tmhcd", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left' , rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "slot", label: "条码机构", prop: "tmjg", span: 24,labelPosition:'left' },
  { type: "input", label: "条码号前缀", prop: "tmhqz", span: 24, attrs: { placeholder: "请输入" } ,labelPosition:'left'},
  { type: "slot", label: "条码号日期", prop: "tmrq", span: 24,labelPosition:'left' , rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "input", label: "条码流水号长度", prop: "lshcd", span: 24, attrs: { placeholder: "请输入" } ,labelPosition:'left', rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "input", label: "条码号后缀", prop: "tmhhz", span: 24, attrs: { placeholder: "请输入" } ,labelPosition:'left'}
]);

// ========== 住院表单 ==========
const zyFormRef = ref();
const zyFormData = reactive({
  tmhcd: "13", // 条码号长度
  tmjgType: "jgbm", // 条码机构类型
  tmjgValue: "FXE231231442", // 条码机构值
  tmjgLen: "0", // 条码机构位数
  tmhqz: "ZY", // 条码号前缀
  tmrqFormat: "YYYYMMDD", // 条码号日期格式
  tmrqPreview: "20251111", // 条码号日期预览
  lshcd: "5", // 流水号长度
  tmhhz: "" // 条码号后缀
});

watch(
  () => zyFormData.tmrqFormat,
  (val) => {
    zyFormData.tmrqPreview = getDatePreview(val);
  },
  { immediate: true }
);

const zyFormConfig = computed(() => [
  { type: "input", label: "条码号长度", prop: "tmhcd", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left', rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "slot", label: "条码机构", prop: "tmjg", span: 24 ,labelPosition:'left'},
  { type: "input", label: "条码号前缀", prop: "tmhqz", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left' },
  { type: "slot", label: "条码号日期", prop: "tmrq", span: 24,labelPosition:'left' , rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "input", label: "条码流水号长度", prop: "lshcd", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left', rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "条码号后缀", prop: "tmhhz", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left' }
]);

// ========== 包裹表单 ==========
const bgFormRef = ref();
const bgFormData = reactive({
  bghcd: "12", // 包裹号长度
  bgjgType: "jgbm", // 包裹机构类型
  bgjgValue: "12", // 包裹机构值
  bgjgLen: "12", // 包裹机构位数
  bghqz: "MT", // 包裹号前缀
  bgrqFormat: "YYYYMMDD", // 包裹号日期格式
  bgrqPreview: "20251111", // 包裹号日期预览
  bglshcd: "5", // 包裹流水号长度
  bghhz: "" // 包裹号后缀
});

watch(
  () => bgFormData.bgrqFormat,
  (val) => {
    bgFormData.bgrqPreview = getDatePreview(val);
  },
  { immediate: true }
);

const bgFormConfig = computed(() => [
  { type: "input", label: "包裹号长度", prop: "bghcd", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left' , rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "slot", label: "包裹机构", prop: "bgjg", span: 24 ,labelPosition:'left', rules: [{ required: true, validator: validateBgjg, trigger: "change" }]},
  { type: "input", label: "包裹号前缀", prop: "bghqz", span: 24, attrs: { placeholder: "请输入" } ,labelPosition:'left', rules: [{ required: true, message: "请输入", trigger: "blur" }]},
  { type: "slot", label: "包裹号日期", prop: "bgrq", span: 24 ,labelPosition:'left'},
  { type: "input", label: "包裹流水号长度", prop: "bglshcd", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left', rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "包裹号后缀", prop: "bghhz", span: 24, attrs: { placeholder: "请输入" },labelPosition:'left' }
]);

// 包裹机构自定义校验
const validateBgjg = (rule, value, callback) => {
  if (!bgFormData.bgjgType) {
    callback(new Error("请选择机构类型"));
  } else if (!bgFormData.bgjgValue) {
    callback(new Error("请输入机构值"));
  } else if (!bgFormData.bgjgLen) {
    callback(new Error("请输入位数"));
  } else {
    callback();
  }
};

// 清除包裹机构校验
const clearBgjgValidate = () => {
  bgFormRef.value?.clearValidate?.("bgjg");
};

// 条码模板预览
const previewBarcode = (type) => {
  // TODO: 实现条码模板预览逻辑
  ElMessage.info(`${type === "mz" ? "门诊" : "住院"}条码模板预览`);
};

// 保存
const handleSave = async () => {
  saveLoading.value = true;
  try {
    // TODO: 调用接口保存数据
    const submitData = {
      mz: { ...mzFormData },
      zy: { ...zyFormData },
      bg: { ...bgFormData }
    };
    console.log("保存的数据:", submitData);
    await new Promise((resolve) => setTimeout(resolve, 500));
    ElMessage.success("保存成功");
  } catch (error) {
    ElMessage.error("保存失败");
  } finally {
    saveLoading.value = false;
  }
};
</script>

<style scoped lang="scss">
    :deep(.el-form-item__label){
      justify-content: flex-end !important;
    }
</style>