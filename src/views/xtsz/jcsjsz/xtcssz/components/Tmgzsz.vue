<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-[#FFFFFF]">
    <!-- 顶部操作栏 -->
    <div class="flex justify-start items-center mb-3 px-3 pt-3">
      <zy-button type="primary" @click="handleSave">保存</zy-button>
    </div>
    <div v-if="orgId == 0" class="flex flex-1 overflow-hidden">
      <!-- 左边机构统一设置规则 -->
      <div class="left flex-1 flex flex-col m-3">
        <div class="title m-3">机构统一设置规则</div>
        <div class="content flex-1 bg-[#ffffff] overflow-hidden p-4">
          <!-- 描述和按钮 -->
          <div class="flex justify-between items-center gap-4 mb-3">
            <span class="text-sm text-[#3562EC]">机构+日期+流水号+后缀</span>
            <el-button size="small" @click="previewBarcode()">条码模板预览</el-button>
          </div>
          <!-- 表单 -->
          <CustomForm ref="leftFormRef" :form-data="leftForm" :form-config="leftFormConfig">
            <!-- 机构插槽 -->
            <template #orgCode>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="leftForm.orgCodeType" placeholder="请选择" class="w-[40%]">
                  <el-option label="机构编码" value="1" />
                  <el-option label="机构简码" value="2" />
                </el-select>
                <el-input v-model="leftForm.orgCode" placeholder="" class="flex-1" disabled />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="leftForm.orgCodeSubLength" placeholder="" class="w-[60px]" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <!-- 日期插槽 -->
            <template #dateFormat>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="leftForm.dateFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                </el-select>
                <el-input v-model="leftForm.datePreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>
      </div>
      <!-- 中间根据就诊类型设置规则 -->
      <div class="center flex-1 bg-[#E37318] m-3">
        <div class="title m-3">根据就诊类型设置规则</div>
        <!-- 表单内容区域 -->
        <el-scrollbar class="flex-1">
          <div class="px-4 pb-4">
            <!-- 动态循环表单区块 -->
            <div v-for="(block, index) in formBlocks" :key="block.key" class="mb-6 bg-[#ffffff]">
              <!-- 区块标题 -->
              <div class="flex items-center gap-4 mb-3">
                <span v-if="block.visitTypeName" class="text-[#409eff] font-medium">{{ block.visitTypeName }}</span>
                <span class="text-sm text-[#666]">{{ block.desc }}</span>
                <zy-button v-if="block.showPreview" type="primary" size="small" @click="previewBarcode(block.key)">条码模板预览</zy-button>
              </div>
              <!-- 表单组件 -->
              <CustomForm :ref="(el) => setFormRef(block.key, el)" :form-data="block.formData" :form-config="block.formConfig" label-position="left" label-width="120px" :gutter="12">
                <!-- 机构插槽 -->
                <template #orgCode>
                  <div class="flex w-full items-center gap-2">
                    <el-select v-model="block.formData.orgCodeType" placeholder="请选择" class="w-[40%]" @change="handleJgTypeChange(block)">
                      <el-option label="机构编码" value="1" />
                      <el-option label="机构简码" value="2" />
                    </el-select>
                    <el-input v-model="block.formData.orgCode" placeholder="" class="flex-1" disabled @input="clearValidate(block.key, 'orgCode')" />
                    <span class="text-sm text-[#666]">前</span>
                    <el-input v-model="block.formData.orgCodeSubLength" placeholder="" class="w-[60px]" @input="clearValidate(block.key, 'orgCode')" />
                    <span class="text-sm text-[#666]">位</span>
                  </div>
                </template>
                <!-- 日期插槽 -->
                <template #dateFormat>
                  <div class="flex w-full items-center gap-2">
                    <el-select v-model="block.formData.dateFormat" placeholder="请选择" class="w-[40%]">
                      <el-option label="YYYYMMDD" value="YYYYMMDD" />
                      <el-option label="YYMMDD" value="YYMMDD" />
                    </el-select>
                    <el-input v-model="block.formData.datePreview" placeholder="" class="flex-1" disabled />
                  </div>
                </template>
              </CustomForm>
            </div>
          </div>
        </el-scrollbar>
      </div>
      <!-- 右边包裹号设置规则 -->
      <div class="right flex-1 flex flex-col m-3">
        <div class="title m-3">包裹号设置规则</div>
        <div class="content flex-1 bg-[#ffffff] overflow-hidden p-4">
          <!-- 描述和按钮 -->
          <div class="flex justify-between items-center gap-4 mb-3">
            <span class="text-sm text-[#3562EC]">机构+包裹号前缀+日期+包裹流水号+后缀</span>
            <el-button size="small" @click="previewBarcode()">条码模板预览</el-button>
          </div>
          <!-- 表单 -->
          <CustomForm ref="rightFormRef" :form-data="rightForm" :form-config="rightFormConfig">
            <!-- 机构插槽 -->
            <template #bagCode>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="rightForm.bagCodeType" placeholder="请选择" class="w-[40%]">
                  <el-option label="机构编码" value="1" />
                  <el-option label="机构简码" value="2" />
                </el-select>
                <el-input v-model="rightForm.bagCode" placeholder="" class="flex-1" disabled />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="rightForm.bagCodeSubLength" placeholder="" class="w-[60px]" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <!-- 日期插槽 -->
            <template #dateFormat>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="rightForm.dateFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                </el-select>
                <el-input v-model="rightForm.datePreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>
      </div>
    </div>
    <!-- 表单内容区域 -->
    <el-scrollbar class="flex-1 w-[50%]">
      <div class="px-4 pb-4">
        <!-- 动态循环表单区块 -->
        <div v-for="(block, index) in formBlocks" :key="block.key" class="mb-6">
          <!-- 区块标题 -->
          <div class="flex items-center gap-4 mb-3">
            <span v-if="block.visitTypeName" class="text-[#409eff] font-medium">{{ block.visitTypeName }}</span>
            <span class="text-sm text-[#666]">{{ block.desc }}</span>
            <zy-button v-if="block.showPreview" type="primary" size="small" @click="previewBarcode(block.key)">条码模板预览</zy-button>
          </div>
          <!-- 表单组件 -->
          <CustomForm :ref="(el) => setFormRef(block.key, el)" :form-data="block.formData" :form-config="block.formConfig" label-position="left" label-width="120px" :gutter="12">
            <!-- 机构插槽 -->
            <template #orgCode>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="block.formData.orgCodeType" placeholder="请选择" class="w-[40%]" @change="handleJgTypeChange(block)">
                  <el-option label="机构编码" value="1" />
                  <el-option label="机构简码" value="2" />
                </el-select>
                <el-input v-model="block.formData.orgCode" placeholder="" class="flex-1" disabled @input="clearValidate(block.key, 'orgCode')" />
                <span class="text-sm text-[#666]">前</span>
                <el-input v-model="block.formData.orgCodeSubLength" placeholder="" class="w-[60px]" @input="clearValidate(block.key, 'orgCode')" />
                <span class="text-sm text-[#666]">位</span>
              </div>
            </template>
            <!-- 日期插槽 -->
            <template #dateFormat>
              <div class="flex w-full items-center gap-2">
                <el-select v-model="block.formData.dateFormat" placeholder="请选择" class="w-[40%]">
                  <el-option label="YYYYMMDD" value="YYYYMMDD" />
                  <el-option label="YYMMDD" value="YYMMDD" />
                </el-select>
                <el-input v-model="block.formData.datePreview" placeholder="" class="flex-1" disabled />
              </div>
            </template>
          </CustomForm>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  getBarCodeConfig, // 查询条码规则
  getBarCodeConfigSave // 保存条码规则
} from "@/api/server/xtsz/jcsjsz/xtcssz.js";
import {
  getPrganizationPageDetails //  根据ID查询机构
} from "@/api/server/xtsz/jcsjsz/jggl.js";
import { useSso } from "@/stores/sso.js";

const ssoStore = useSso();
const orgId = ssoStore.ssoData?.data?.orgId;
const leftFormRef = ref(null);
const leftEmptyForm = {
  id: "",
  barCodeLength: "", //条码号长度
  orgCode: "", //条码机构
  dateFormat: "", //条码号日期
  seriaNumberLength: "", //条码号流水号长度
  suffix: "", //条码号后缀
  name: "" //模板名称
};
const leftForm = reactive({ ...leftEmptyForm });
const leftFormConfig = computed(() => [
  { type: "input", label: `条码号长度`, prop: "barCodeLength", span: 24, attrs: { placeholder: "请输入12-20的数字" }, labelPosition: "left", labelWidth: 140, rules: [{ required: true, validator: barCodeLengthValidator, trigger: "blur" }] },
  { type: "slot", label: `条码机构`, prop: "orgCode", span: 24, labelPosition: "left", labelWidth: 140, rules: [{ required: true, trigger: "change" }] },
  { type: "slot", label: `条码号日期`, prop: "dateFormat", span: 24, labelPosition: "left", labelWidth: 140, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: `条码号流水号长度`, prop: "seriaNumberLength", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: `条码号后缀`, prop: "suffix", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140 },
  { type: "input", label: `模板名称`, prop: "name", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140 }
]);

const rightFormRef = ref(null);
const rightEmptyForm = {
  id: "",
  bagCodeType: "",
  bagCodeSubLength: "",
  datePreview: "",
  bagqz: "",
  bagCodeLength: "", //包裹号长度
  bagCode: "", //包裹机构
  dateFormat: "", //包裹号日期
  seriaNumberLength: "", //条码号流水号长度
  suffix: "", //条码号后缀
  name: "" //模板名称
};
const rightForm = reactive({ ...rightEmptyForm });
const rightFormConfig = computed(() => [
  { type: "input", label: `包裹号长度`, prop: "bagCodeLength", span: 24, attrs: { placeholder: "请输入12-20的数字" }, labelPosition: "left", labelWidth: 140, rules: [{ required: true, validator: barCodeLengthValidator, trigger: "blur" }] },
  { type: "slot", label: `包裹机构`, prop: "bagCode", span: 24, labelPosition: "left", labelWidth: 140, rules: [{ required: true, trigger: "change" }] },
  { type: "input", label: `包裹号前缀`, prop: "bagqz", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140, rules: [{ required: true, trigger: "blur" }] },
  { type: "slot", label: `包裹号日期`, prop: "dateFormat", span: 24, labelPosition: "left", labelWidth: 140, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: `包裹号流水号长度`, prop: "seriaNumberLength", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140, rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: `包裹号后缀`, prop: "suffix", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140 },
  { type: "input", label: `模板名称`, prop: "name", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", labelWidth: 140 }
]);

// 表单ref集合
const formRefs = ref({});

// 设置表单ref
const setFormRef = (key, el) => {
  if (el) {
    formRefs.value[key] = el;
  }
};

// 获取当前日期预览
const getDatePreview = (format) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  if (format === "YYYYMMDD") return `${year}${month}${day}`;
  if (format === "YYMMDD") return `${String(year).slice(2)}${month}${day}`;
  return "";
};

// 创建表单数据的工厂函数
const createFormData = (defaults = {}) => {
  return reactive({
    id: defaults.id || null, // 记录ID，保存时需要
    visitType: defaults.visitType || "",
    barCodeLength: defaults.barCodeLength || "", // 条码号长度
    orgCodeType: defaults.orgCodeType || "", // 机构类型（前端使用，不传后端）
    orgCode: defaults.orgCode || "", // 机构编码
    orgCodeSubLength: defaults.orgCodeSubLength || "0", // 机构编码截取长度
    prefix: defaults.prefix || "", // 前缀
    dateFormat: defaults.dateFormat || "YYYYMMDD", // 日期格式
    datePreview: defaults.datePreview || "", // 日期预览（前端使用，不传后端）
    seriaNumberLength: defaults.seriaNumberLength || "5", // 流水号长度
    suffix: defaults.suffix || "", // 后缀
    packageFlag: defaults.packageFlag || 0 // 是否是包裹标识 0:否 1:是
  });
};

// 创建机构自定义校验函数
const createJgValidator = (formData) => {
  return (rule, value, callback) => {
    if (!formData.orgCodeType) {
      callback(new Error("请选择机构类型"));
    } else if (!formData.orgCode) {
      callback(new Error("请输入机构编码"));
    } else if (!formData.orgCodeSubLength) {
      callback(new Error("请输入位数"));
    } else {
      callback();
    }
  };
};

// 条码号长度校验器（12-20的数字）
const barCodeLengthValidator = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入条码号长度"));
  } else if (!/^\d+$/.test(value)) {
    callback(new Error("请输入数字"));
  } else {
    const num = Number(value);
    if (num < 12 || num > 20) {
      callback(new Error("条码号长度必须在12-20之间"));
    } else {
      callback();
    }
  }
};

// 创建表单配置的工厂函数
const createFormConfig = (block) => {
  const labelPrefix = block.labelPrefix || "条码";
  return [
    { type: "input", label: `${labelPrefix}号长度`, prop: "barCodeLength", span: 24, attrs: { placeholder: "请输入12-20的数字" }, labelPosition: "left", rules: [{ required: true, validator: barCodeLengthValidator, trigger: "blur" }] },
    { type: "slot", label: `${labelPrefix}机构`, prop: "orgCode", span: 24, labelPosition: "left", rules: [{ required: true, validator: createJgValidator(block.formData), trigger: "change" }] },
    { type: "input", label: `${labelPrefix}号前缀`, prop: "prefix", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left" },
    { type: "slot", label: `${labelPrefix}号日期`, prop: "dateFormat", span: 24, labelPosition: "left", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
    { type: "input", label: `${labelPrefix}流水号长度`, prop: "seriaNumberLength", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
    { type: "input", label: `${labelPrefix}号后缀`, prop: "suffix", span: 24, attrs: { placeholder: "请输入" }, labelPosition: "left" }
  ];
};

// 表单区块配置
const formBlocks = reactive([]);

// 根据接口数据初始化表单区块
const initFormBlocks = (records) => {
  formBlocks.length = 0; // 清空数组
  records.forEach((record) => {
    console.log(record.packageFlag, "record.packageFlag");
    const isPackage = record.packageFlag === 1; // 是否是包裹
    console.log(isPackage, "isPackage");
    const block = {
      key: record.visitType, // 使用visitType作为key
      visitTypeName: record.visitTypeName || "", // 标题
      desc: isPackage ? "机构+包裹号前缀+日期+包裹流水号+后缀" : "机构+条码号前缀+日期+流水号+后缀",
      showPreview: !isPackage, // 包裹不显示预览按钮
      labelPrefix: isPackage ? "包裹" : "条码",
      formData: createFormData({
        visitType: record.visitType,
        id: record.id,
        barCodeLength: String(record.barCodeLength || ""),
        orgCodeType: record.orgCodeType || "",
        orgCode: record.orgCode || "",
        orgCodeSubLength: String(record.orgCodeSubLength || "0"),
        prefix: record.prefix || "",
        dateFormat: record.dateFormat || "YYYYMMDD",
        seriaNumberLength: String(record.seriaNumberLength || "5"),
        suffix: record.suffix || "",
        packageFlag: record.packageFlag || 0
      }),
      formConfig: []
    };
    // 初始化表单配置
    block.formConfig = createFormConfig(block);
    formBlocks.push(block);
    // 监听日期格式变化，更新预览
    watch(
      () => block.formData.dateFormat,
      (val) => {
        block.formData.datePreview = getDatePreview(val);
      },
      { immediate: true }
    );
  });
};

// 查询条码规则配置
const fetchBarCodeConfig = async () => {
  try {
    // 调用查询接口
    const res = await getBarCodeConfig({
      pageNum: 1,
      pageSize: 10,
      offset: 0,
      keyword: ""
    });
    if (res.code === 200 && res.data?.records?.length) {
      // 接口成功，初始化表单区块
      initFormBlocks(res.data.records);
    }
  } catch (error) {
    console.log(error, "error");
  }
};

//根据id查询结构
const organizationData = ref({});
const getOrganization = () => {
  getPrganizationPageDetails({ id: orgId }).then((res) => {
    if (res.code == 200) {
      organizationData.value = res.data;
      console.log(organizationData.value, "organizationData.value");
    } else {
      organizationData.value = {};
    }
  });
};
// 页面加载时查询数据
onMounted(() => {
  console.log("orgId:", orgId); // 输出: 1
  getOrganization();
  fetchBarCodeConfig();
});

// 清除校验
const clearValidate = (blockKey, prop) => {
  formRefs.value[blockKey]?.clearValidate?.(prop);
};

/**
 * 机构类型下拉框变化时，填充对应的编码值
 * 2 - 机构简码：填充 organizationData.nameShort
 * 1 - 机构编码：填充 organizationData.orgCode
 */
const handleJgTypeChange = (block) => {
  clearValidate(block.key, "orgCode");
  if (block.formData.orgCodeType === "2") {
    // 机构简码
    block.formData.orgCode = organizationData.value?.nameShort || "";
  } else if (block.formData.orgCodeType === "1") {
    // 机构编码
    block.formData.orgCode = organizationData.value?.orgCode || "";
  }
};

// 条码模板预览
const previewBarcode = (type) => {
  const block = formBlocks.find((b) => b.key === type);
  ElMessage.info(`${block?.visitTypeName || type}条码模板预览`);
};

// 保存
const handleSave = async () => {
  try {
    // 校验所有表单
    const validateResults = await Promise.all(formBlocks.map((block) => formRefs.value[block.key]?.validate?.().catch(() => false)));
    if (validateResults.some((r) => r === false)) {
      return;
    }
    // 组装保存数据，转换为接口需要的格式
    const submitData = formBlocks.map((block) => ({
      id: block.formData.id,
      visitType: block.formData.visitType,
      barCodeLength: Number(block.formData.barCodeLength) || 0,
      orgCode: block.formData.orgCode,
      orgCodeType: block.formData.orgCodeType,
      orgCodeSubLength: Number(block.formData.orgCodeSubLength) || 0,
      prefix: block.formData.prefix,
      dateFormat: block.formData.dateFormat,
      seriaNumberLength: Number(block.formData.seriaNumberLength) || 0,
      suffix: block.formData.suffix
    }));
    console.log("保存的数据:", submitData);
    // 调用保存接口
    const res = await getBarCodeConfigSave(submitData);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      // 保存成功后重新查询
      fetchBarCodeConfig();
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存条码规则接口出错:", error);
    // ElMessage.error("保存失败");
  } finally {
  }
};
</script>

<style scoped lang="scss">
:deep(.el-form-item__label) {
  justify-content: flex-end !important;
}
.left,
.center,
.right {
  border-radius: 16px;
  border: 1px solid #fff;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.1) 39.03%, rgba(255, 255, 255, 0.2) 60.11%), radial-gradient(99.2% 100.01% at 100% 3.61%, rgba(227, 233, 254, 0.8) 11.64%, rgba(235, 234, 254, 0.8) 31.01%, rgba(228, 243, 255, 0.8) 64.15%);
  box-shadow: 0 0 10px 0 rgba(0, 82, 217, 0.2);
  backdrop-filter: blur(5px);
}
.center {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.1) 39.03%, rgba(255, 255, 255, 0.2) 60.11%),
    radial-gradient(291.26% 138.35% at 100% 3.61%, rgba(227, 233, 254, 0.8) 11.64%, rgba(234, 247, 254, 0.8) 42.79%, rgba(231, 239, 255, 0.8) 70.91%, rgba(255, 249, 228, 0.8) 95.67%);
}
.title {
  color: var(--text-icon-font-gy-190-primary, rgba(0, 0, 0, 0.9));
  /* Title/Medium */
  font-family: "PingFang SC";
  font-size: 16px;
  font-style: normal;
  font-weight: 600;
  line-height: 24px; /* 150% */
}
.content {
  border-radius: 0 0 16px 16px;
}
</style>