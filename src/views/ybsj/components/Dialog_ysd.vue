<!--
 * @Description: 运送单弹框
-->
<template>
  <el-dialog v-model="dialogVisible" title="运送单" width="1384px" :close-on-click-modal="false" @close="handleClose" top="8vh">
    <!-- 顶部搜索框 -->
    <div class="flex items-center gap-3 mb-[12px] bg-[#F9FAFB] px-[12 px] py-[12px] box-sizing-border-box">
      <el-input 
        v-model="searchKeyword" 
        placeholder="扫描包裹码查询送检信息" 
        clearable 
        class="w-[349px]" 
        @keyup.enter="handleSearch"
      >
        <template #suffix>
          <el-icon class="cursor-pointer" @click="handleSearch">
            <Search />
          </el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </div>

    <!-- 包裹列表循环 -->
    <el-scrollbar max-height="864px">
      <div v-for="(packageItem, index) in packageList" :key="packageItem.id" class="mb-6 overflow-hidden ml-[12px] mr-[12px]">
        <!-- 包裹标题 -->
        <div class="flex items-center justify-between bg-[#F2F3FF] px-4 py-2 rounded-t-[8px]">
          <span class="font-medium">包裹{{ index + 1 }}（总计{{ packageItem.samples.length }}）</span>
          <span class="text-sm text-gray-600">已送状态：{{ packageItem.status }}</span>
        </div>

        <!-- 包裹样本表格 -->   
        <div class="h-[200px] mb-[12px]">
          <ShowTable
            :ref="(el) => setTableRef(el, index)"
            :columns="columns"
            :highlight-current-row="false"
            :pagination-is-show="false"
            :get-list-api="() => getSampleListApi(packageItem)"
            :index-type="true"
          />
        </div>

        <!-- 外送信息表单 -->
        <div class="rounded">
          <div class="text-sm font-bold mb-3">外送信息</div>
          <CustomForm 
            :ref="(el) => setFormRef(el, index)"
            :form-data="packageItem.formData" 
            :form-config="getFormConfig(index).value" 
          >
        
            <template #resampler="{ formData }">
              <el-select 
                v-model="formData.resampler" 
                placeholder="请选择或输入采样人" 
                filterable 
                allow-create 
                clearable
                :filter-method="filterSamplerOptions"
                @change="handleSamplerChange"
              >
                <el-option 
                  v-for="item in samplerOptions" 
                  :key="item.value" 
                  :label="item.label" 
                  :value="item.value" 
                />
              </el-select>
            </template>
        </CustomForm>
        </div>
      </div>
    </el-scrollbar>

    <!-- 底部操作区域 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleSkip">暂不填写</el-button>
        <el-button type="primary" @click="handleSaveAndPrint">保存并打送</el-button>
        <zy-button type="primary" @click="handleConfirm">保存</zy-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emits = defineEmits(["refresh"]);

const dialogVisible = ref(false);
const formRefs = ref([]);
const tableRefs = ref([]);
const selectedIds = ref([]);
const searchKeyword = ref("");
// 采样人选项列表（支持搜索和自定义录入）
const samplerOptions = ref([
  { label: "张医生", value: "张医生" },
  { label: "李医生", value: "李医生" },
  { label: "王护士", value: "王护士" },
  { label: "赵护士", value: "赵护士" },
  { label: "刘技师", value: "刘技师" }
]);

// 过滤采样人选项
const filterSamplerOptions = (query) => {
  // el-select的filterable和allow-create会自动处理过滤逻辑
  return true;
};

// 采样人变更事件
const handleSamplerChange = (value) => {
  // 如果是自定义输入的新值，可以在这里保存到历史记录
  if (value && !samplerOptions.value.some(item => item.value === value)) {
    // 可选：将新输入的值添加到选项列表中
    samplerOptions.value.push({ label: value, value: value });
  }
};

// ==================== 数据定义 ====================

// 包裹列表数据
const packageList = ref([]);

// Mock包裹数据示例
const mockPackageData = [
  {
    id: 1,
    packageNo: "MC323325346",
    status: "已送出",
    samples: [
      { id: 1, barcode: "MC323325346", sampleType: "血浆", testItem: "血常规", patientName: "张三丰", gender: "男", age: "17岁", orgName: "黑玉维吉尔医院", dept: "心内科", diagnosis: "" },
      { id: 2, barcode: "MC323325346", sampleType: "血浆", testItem: "血常规", patientName: "张三丰", gender: "男", age: "17岁", orgName: "黑玉维吉尔医院", dept: "心内科", diagnosis: "" }
    ],
    formData: {
      externalOrg: "",
      deliveryMethod: "",
      expressCompany: "",
      expressNo: "",
      deliveryTime: "",
      receiver: ""
    }
  },
  {
    id: 2,
    packageNo: "MC323325348",
    status: "已送出",
    samples: [
      { id: 3, barcode: "MC323325348", sampleType: "血浆", testItem: "血常规", patientName: "张三丰", gender: "男", age: "17岁", orgName: "黑玉维吉尔医院", dept: "心内科", diagnosis: "" },
      { id: 4, barcode: "MC323325348", sampleType: "血浆", testItem: "血常规", patientName: "张三丰", gender: "男", age: "17岁", orgName: "黑玉维吉尔医院", dept: "心内科", diagnosis: "" }
    ],
    formData: {
      externalOrg: "",
      deliveryMethod: "",
      expressCompany: "",
      expressNo: "",
      deliveryTime: "",
      receiver: ""
    }
  }
];

// 设置表单引用
const setFormRef = (el, index) => {
  if (el) {
    formRefs.value[index] = el;
  }
};

// 设置表格引用
const setTableRef = (el, index) => {
  if (el) {
    tableRefs.value[index] = el;
  }
};

// 表格列定义
const columns = [
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "testItem", label: "检验项目", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 80 },
  { prop: "orgName", label: "所属机构", minWidth: 140 },
  { prop: "dept", label: "所属科室", minWidth: 100 },
  { prop: "diagnosis", label: "诊断", minWidth: 120, showOverflowTooltip: true }
];

// 获取样本列表数据
const getSampleListApi = (packageItem) => {
  return async () => {
    return {
      code: 200,
      data: {
        list: packageItem.samples || [],
        total: packageItem.samples?.length || 0
      }
    };
  };
};

// ==================== 监听器 ====================

// 监听包裹列表中每个包裹的isResample变化
watch(
  () => packageList.value.map(pkg => pkg.formData?.isResample),
  (newValues, oldValues) => {
    if (!oldValues || newValues.length === 0) return;
    
    // 遍历检查每个包裹的isResample是否改变
    newValues.forEach((newVal, index) => {
      if (oldValues[index] !== undefined && newVal !== oldValues[index]) {
        const pkg = packageList.value[index];
        if (newVal === "0") {
          // 选择"否"时，清空重新采样相关字段
          pkg.formData.resampleTime = "";
          pkg.formData.resampler = "";
          
          // 关键：清除这两个字段的验证状态
          setTimeout(() => {
            formRefs.value[index]?.clearValidate(['resampleTime', 'resampler']);
          }, 50);
        }
      }
    });
  },
  { deep: true }
);

// ==================== 表单配置 ====================

// 表单配置（根据UI图精简）- 使用函数返回computed以支持动态required
const getFormConfig = (index) => computed(() => [
  {
    type: "select",
    label: "选择外送机构",
    prop: "externalOrg",
    span: 8,
    options: [
      { label: "机构组织机构1", value: "1" },
      { label: "机构组织机构2", value: "2" },
      { label: "机构组织机构3", value: "3" }
    ],
    attrs: { placeholder: "请选择外送机构", clearable: true }
  },
  {
    type: "select",
    label: "送达方式",
    prop: "deliveryMethod",
    span: 8,
    options: [
      { label: "快递配送", value: "express" },
      { label: "专人送达", value: "person" },
      { label: "自取", value: "self" }
    ],
    attrs: { placeholder: "请选择送达方式", clearable: true }
  },
  {
    type: "select",
    label: "快递公司",
    prop: "expressCompany",
    span: 8,
    options: [
      { label: "快递配送", value: "express" },
      { label: "顺丰速运", value: "SF" },
      { label: "中通快递", value: "ZTO" },
      { label: "圆通速递", value: "YTO" }
    ],
    attrs: { placeholder: "快递配送", clearable: true }
  },
  {
    type: "input",
    label: "快递单号",
    prop: "expressNo",
    span: 8,
    attrs: { placeholder: "请输入单号", clearable: true }
  },
  {
    type: "date",
    label: "签收时间",
    prop: "deliveryTime",
    span: 8,
    attrs: {
      type: "date",
      placeholder: "请选择时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "input",
    label: "签收人",
    prop: "receiver",
    span: 8,
    attrs: { placeholder: "请输入签收人", clearable: true }
  },
  {
    type: "input",
    label: "外送人",
    prop: "sender",
    span: 8,
    rules: [{ required: true, message: "请输入外送人", trigger: "blur" }],
    attrs: { placeholder: "请输入外送人", clearable: true }
  },
  {
    type: "date",
    label: "外送时间",
    prop: "sendTime",
    span: 8,
    rules: [{ required: true, message: "请选择外送时间", trigger: "change" }],
    attrs: {
      type: "datetime",
      placeholder: "请选择时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "radio",
    label: "是否重新采样",
    prop: "isResample",
    span: 8,
    rules: [{ required: true, message: "请选择是否重新采样", trigger: "change" }],
    options: [
      { label: "是", value: "1" },
      { label: "否", value: "0" }
    ]
  },
  {
    type: "date",
    label: "重新采样时间",
    prop: "resampleTime",
    span: 8,
    rules: packageList.value[index]?.formData?.isResample === "1" 
      ? [{ required: true, message: "请选择重新采样时间", trigger: "change" }]
      : [],
    attrs: {
      type: "datetime",
      placeholder: "请选择时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "slot",
    label: "采样人",
    prop: "resampler",
    span: 8,
    rules: packageList.value[index]?.formData?.isResample === "1"
      ? [{ required: true, message: "请选择或输入采样人", trigger: "change" }]
      : []
  }
]);

// ==================== 事件处理 ====================

// 搜索包裹
const handleSearch = () => {
  if (!searchKeyword.value) {
    ElMessage.warning("请输入包裹码");
    return;
  }
  
  // 这里调用搜索接口
  // await searchPackageApi({ keyword: searchKeyword.value });
  ElMessage.info("搜索功能待接入接口");
};

// 打开弹框
const open = (ids = []) => {
  dialogVisible.value = true;
  selectedIds.value = ids;
  formRefs.value = [];
  tableRefs.value = [];
  
  // 加载包裹数据（使用mock数据）
  if (ids && ids.length > 0) {
    packageList.value = mockPackageData.slice(0, Math.min(ids.length, mockPackageData.length));
  } else {
    packageList.value = [...mockPackageData];
  }
  
  // 初始化每个包裹的表单数据
  packageList.value.forEach(pkg => {
    pkg.formData = {
      externalOrg: "",
      deliveryMethod: "",
      expressCompany: "",
      expressNo: "",
      deliveryTime: "",
      receiver: "",
      sender: "",
      sendTime: "",
      isResample: "0",
      resampleTime: "",
      resampler: ""
    };
  });
  
  // 刷新所有表格
  setTimeout(() => {
    tableRefs.value.forEach(tableRef => {
      tableRef?.getList?.();
    });
  }, 100);
};

// 暂不填写
const handleSkip = () => {
  dialogVisible.value = false;
};

// 保存并打送
const handleSaveAndPrint = async () => {
  try {
    // 验证所有表单
    const validForms = formRefs.value.filter(ref => ref && ref.validate);
    if (validForms.length === 0) {
      ElMessage.warning("表单未正确加载，请稍后再试");
      return;
    }
    
    const validations = validForms.map(formRef => formRef.validate());
    await Promise.all(validations);
    
    // 收集所有包裹数据
    const allData = packageList.value.map(pkg => ({
      packageNo: pkg.packageNo,
      samples: pkg.samples,
      ...pkg.formData
    }));
    
    // 这里调用保存并打印接口
    // await saveAndPrintDeliveryApi({ packages: allData, ids: selectedIds.value });
    
    ElMessage.success("保存并打印成功");
    dialogVisible.value = false;
    emits("refresh");
  } catch (error) {
    if (error !== false) {
      console.error("保存失败:", error);
      // ElMessage.error(error?.message || "请完善表单信息");
    }
  }
};

// 保存
const handleConfirm = async () => {
  try {
    // 验证所有表单
    const validForms = formRefs.value.filter(ref => ref && ref.validate);
    if (validForms.length === 0) {
      ElMessage.warning("表单未正确加载，请稍后再试");
      return;
    }
    
    const validations = validForms.map(formRef => formRef.validate());
    await Promise.all(validations);
    
    // 收集所有包裹数据
    const allData = packageList.value.map(pkg => ({
      packageNo: pkg.packageNo,
      samples: pkg.samples,
      ...pkg.formData
    }));
    
    // 这里调用保存运送单接口
    // await saveDeliveryApi({ packages: allData, ids: selectedIds.value });
    
    ElMessage.success("保存成功");
    dialogVisible.value = false;
    emits("refresh");
  } catch (error) {
    if (error !== false) {
      console.error("保存失败:", error);
      // ElMessage.error(error?.message || "请完善表单信息");
    }
  }
};

// 关闭弹框
const handleClose = () => {
  searchKeyword.value = "";
  packageList.value = [];
  formRefs.value = [];
  tableRefs.value = [];
};

defineExpose({ open });
</script>

<style scoped>

:deep(.el-table .el-table__header-wrapper th, .el-table .el-table__fixed-header-wrapper th) {
  background-color: transparent !important;
}
:deep(.el-table .el-table__body-wrapper tr) {
  background-color: transparent !important;
}
</style>
