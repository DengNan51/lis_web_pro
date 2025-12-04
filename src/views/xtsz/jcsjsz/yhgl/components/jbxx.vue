<template>
  <div class="jbxx h-full flex flex-col overflow-hidden">
    <div class="flex justify-between items-center mb-3 px-2">
      <div class="text-sm font-semibold leading-[22px]">新增/编辑角色信息</div>
      <el-button type="primary" @click="handleAddRole">保存</el-button>
    </div>
    <div class="flex-1 flex flex-col overflow-y-auto px-2">
      <CustomForm ref="baseFormRef" :form-data="formData" :form-config="baseFormConfig" :form-rules="formRules" label-position="top" label-width="auto" :gutter="12">
        <template #homeAddress>
          <div class="w-full flex jtzz">
            <el-cascader
              v-model="formData.homeAddress"
              :options="regionTreeData"
              :props="cascaderProps"
              placeholder="请选择省市区"
              clearable
              class="w-full"
              @change="handleAddressChange"
            />
            <el-input v-model="formData.address" placeholder="请输入详细地址" clearable />
          </div>
        </template>
        <template #photoFile>
          <el-upload class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onAvatarChange">
            <img v-if="formData.photoFile" :src="formData.photoFile" class="w-[120px] h-[120px] object-cover rounded" />
            <div class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
        <template #signatureFile>
          <el-upload class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSignChange">
            <img v-if="formData.signatureFile" :src="formData.signatureFile" class="w-[120px] h-[120px] object-cover rounded" />
            <div v-else class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
      </CustomForm>
      <div class="flex justify-between items-center my-3">
        <div class="text-sm font-semibold leading-[22px]">职位信息</div>
      </div>
      <CustomForm ref="jobFormRef" :form-data="formData" :form-config="jobFormConfig" :form-rules="formRules" label-position="top" label-width="auto" :gutter="12">
        <template #roleIdList="{ formData }">
          <!-- 改为多选 -->
          <searchSelectVal
            v-model="formData.roleIdList"
            placeholder="请选择"
            clearable
            class="w-full"
            :httpFn="getRolePage"
            :sendData="{}"
            label="roleName"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :multiple="true"
            :collapse-tags="true"
            :collapse-tags-tooltip="true"
            :includeKeyword="true"
            :defaults="[{ id: formData.roleIdList, tname: formData.roleIdListName }]"
          />
        </template>
        <template #groupIdList="{ formData }">
          <searchSelectVal
            v-model="formData.groupIdList"
            placeholder="请选择"
            clearable
            class="w-full"
            :httpFn="jyzsz_getTableList"
            :sendData="{}"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :multiple="true"
            :collapse-tags="true"
            :collapse-tags-tooltip="true"
            :includeKeyword="true"
            :defaults="[{ id: formData.groupIdList, tname: formData.jobCategoryName }]"
          />
        </template>
      </CustomForm>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import rules from "@/utils/validatorRules.js";
import { LOCAL_DICTS } from "@/stores/localDicts";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "dept", //科室下拉框
  "hospital_position", //职务
  "gender" //性别
]);
import {
  addUser, //新增用户
  updateUser, //修改用户
  getUploadAndGetName //上传文件并获取文件名称
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import {
  getRolePage //分页查询角色列表(岗位角色下拉框用)
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import {
  jyzsz_getTableList //检验小组下拉框用
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  params: { type: Object, default: () => ({}) }, // 基础数据参数
  regionTreeData: { type: Array, default: () => ([]) }, //区域选择数据
});
const emit = defineEmits(["refreshRoleList"]);
const formData = reactive({
  id:'',
  employeeCode: "",
  username: "",
  name: "",
  idType: "",
  idNumber: "",
  gender: "",
  birthDate: "",
  age: null,
  nation: "",
  major: "",
  education: "",
  degree: "",
  graduateSchool: "",
  phone: "",
  politicalStatus: "",
  maritalStatus: "",
  medicalInsuranceCode: "",
  homeAddress:[],
  province: "",
  city: "",
  district: "",
  address: "",
  photoFile: "",
  photoFileName: "", // 个人照片文件名称
  signatureFile: "",
  signatureFileName: "", // 电子签名文件名称
  auditorPassword: "",
  org: "",
  deptId: "",
  roleIdList: "",
  professionalTitle: "",
  groupIdList: "",
  position: "",
  medicalCategory: "",
  employmentStatus: "",
  entryDate: "",
  qualificationType: "",
  practiceCertificate: "",
  remark: "",
  profile: "",
  status: true
});

const options = reactive({
  area: [
    { label: "四川省", value: "510000" },
    { label: "成都市", value: "510100" },
    { label: "高新区", value: "510199" }
  ],
  common: [
    { label: "请选择", value: "" },
    { label: "选项11", value: "1" },
    { label: "选项2", value: "2" }
  ]
});

const baseFormRef = ref();
const jobFormRef = ref();

// 级联选择器配置
const cascaderProps = {
  value: 'code',
  label: 'name',
  children: 'children'
};

// 处理地址选择变化
const handleAddressChange = (value) => {
  if (value && value.length >= 1) {
    formData.province = value[0];
  } else {
    formData.province = '';
  }
  
  if (value && value.length >= 2) {
    formData.city = value[1];
  } else {
    formData.city = '';
  }
  
  if (value && value.length >= 3) {
    formData.district = value[2];
  } else {
    formData.district = '';
  }
};

const baseFormConfig = computed(() => [
  { type: "input", label: "员工编码", prop: "employeeCode", span: 8, attrs: { placeholder: "请输入" } },
  { type: "input", label: "工号", prop: "username", span: 8, rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "姓名", prop: "name", span: 8, rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "select", label: "证件类型", prop: "idType", span: 8, options: LOCAL_DICTS.ID_TYPE, attrs: { placeholder: "请选择" } },
  { type: "input", label: "证件号", prop: "idNumber", span: 8, attrs: { placeholder: "请输入" } },
  { type: "select", label: "性别", prop: "gender", span: 8, options: dicts.value.gender, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" } },
  { type: "date", label: "出生日期", prop: "birthDate", span: 8, attrs: { type: "date", placeholder: "请选择", style: "width:100%" } },
  { type: "input-number", label: "年龄", prop: "age", span: 8, attrs: { min: 0, max: 150, controls: false, placeholder: "请输入" } },
  { type: "select", label: "民族", prop: "nation", span: 8, options: LOCAL_DICTS.NATION_LIST, attrs: { placeholder: "请选择" } },
  { type: "input", label: "专业", prop: "major", span: 8, attrs: { placeholder: "请输入" } },
  { type: "select", label: "学历", prop: "education", span: 8, options: LOCAL_DICTS.EDUCATIONAL, attrs: { placeholder: "请选择" } },
  { type: "select", label: "学位", prop: "degree", span: 8, options: LOCAL_DICTS.DEGREE, attrs: { placeholder: "请选择" } },
  { type: "input", label: "毕业院校", prop: "graduateSchool", span: 8, attrs: { placeholder: "请输入" } },
  {
    type: "input",
    label: "手机号",
    prop: "phone",
    span: 8,
    rules: [
      { required: true, message: "请输入", trigger: "blur" },
      { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
    ],
    attrs: { placeholder: "请输入" }
  },
  { type: "select", label: "政治面貌", prop: "politicalStatus", span: 8, options: LOCAL_DICTS.POLITICAL_AFFILIATION, attrs: { placeholder: "请选择" } },
  { type: "select", label: "婚姻状况", prop: "maritalStatus", span: 8, options: LOCAL_DICTS.MARITAL_STATUS, attrs: { placeholder: "请选择" } },
  { type: "input", label: "国家医保编码", prop: "medicalInsuranceCode", span: 8, rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "slot", label: "家庭住址", prop: "homeAddress", span: 24 },
  { type: "slot", label: "个人照片", prop: "photoFile", span: 6 },
  { type: "slot", label: "电子签名", prop: "signatureFile", span: 6 },
  { type: "input", label: "审核人密码", prop: "auditorPassword", span: 6, attrs: { placeholder: "请输入" } }
]);

const jobFormConfig = computed(() => [
  { type: "select", label: "所属科室", prop: "deptId", span: 8, rules: [{ required: true, message: "请选择", trigger: "blur" }], attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" }, options: dicts.value.dept },
  { type: "slot", label: "岗位角色", prop: "roleIdList", span: 8, attrs: { placeholder: "请选择" } },
  { type: "slot", label: "检验小组", prop: "groupIdList", span: 8, attrs: { placeholder: "请选择" } },
  { type: "select", label: "职称", prop: "professionalTitle", span: 8, options: LOCAL_DICTS.PROFESSIONAL_TITLE, attrs: { placeholder: "请选择" } },
  { type: "select", label: "职务", prop: "position", span: 8, options: dicts.value.hospital_position, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" } },
  { type: "select", label: "医护类别", prop: "medicalCategory", span: 8, options: LOCAL_DICTS.USER_TYPE, attrs: { placeholder: "请选择" } },
  { type: "select", label: "在职状态", prop: "employmentStatus", span: 8, rules: [{ required: true, message: "请选择", trigger: "blur" }], attrs: { placeholder: "请选择" }, options: LOCAL_DICTS.EMPLOYMENT_STATUS },
  { type: "date", label: "入职日期", prop: "entryDate", span: 8, attrs: { type: "date", placeholder: "请选择" } },
  { type: "select", label: "职业资格证", prop: "qualificationType", span: 8, options: LOCAL_DICTS.PROFESSIONAL_QUALIFICATION_CERTIFICATE, attrs: { placeholder: "请选择" } },
  { type: "input", label: "执业证号", prop: "practiceCertificate", span: 8, attrs: { placeholder: "请输入" } },
  { type: "input", label: "备注", prop: "remark", span: 16, attrs: { placeholder: "请输入" } },
  { type: "input", label: "人员简介", prop: "profile", span: 24, attrs: { type: "textarea", rows: 3 }, attrs: { placeholder: "请输入" } },
  { type: "switch", label: "是否启用", prop: "status", span: 24, attrs: { "active-value": 1, "inactive-value": 0 } }
]);

const formRules = reactive({});

const handleAddRole = async () => {
  const ok1 = await baseFormRef.value?.validate?.().catch(() => false);
  const ok2 = await jobFormRef.value?.validate?.().catch(() => false);
  if (ok1 && ok2 ) {
    try {
      // 准备提交数据，使用文件名称而不是base64
      const submitData = { ...formData };
      
      // 个人照片：如果有文件名称则使用文件名称，否则清空
      if (submitData.photoFileName) {
        submitData.photoFile = submitData.photoFileName;
      } else {
        submitData.photoFile = '';
      }
      
      // 电子签名：如果有文件名称则使用文件名称，否则清空
      if (submitData.signatureFileName) {
        submitData.signatureFile = submitData.signatureFileName;
      } else {
        submitData.signatureFile = '';
      }
      
      // 移除临时字段
      delete submitData.photoFileName;
      delete submitData.signatureFileName;
      
      if (formData.id) {
        //编辑
        updateUser(submitData).then((res) => {
          if (res.code == "200") {
            ElMessage.success("编辑成功");
            emit("refreshRoleList"); // 通知父级刷新列表
          }
        });
      } else {
        // 新增
        addUser(submitData).then((res) => {
          if (res.code == "200") {
            ElMessage.success("新增成功");
            emit("refreshRoleList"); // 通知父级刷新列表
          }
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
};

const fileToBase64 = (file) =>
  new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file.raw || file);
  });

// 上传文件并获取文件名称
const uploadFile = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file.raw || file);
    
    const res = await getUploadAndGetName(formData);
    if (res.code == 200) {
      return res.data; // 返回文件名称
    } else {
      throw new Error(res.message || '上传失败');
    }
  } catch (error) {
    console.error('文件上传失败:', error);
    throw error;
  }
};

const onAvatarChange = async (file) => {
  try {
    // 立即显示图片预览
    const base64 = await fileToBase64(file);
    formData.photoFile = base64;
    
    // 上传文件并获取文件名称
    const fileName = await uploadFile(file);
    // 将文件名称保存到formData中，提交时使用
    formData.photoFileName = fileName;
  } catch (error) {
    ElMessage.error('个人照片上传失败');
    formData.photoFile = '';
    formData.photoFileName = '';
  }
};

const onSignChange = async (file) => {
  try {
    // 立即显示图片预览
    const base64 = await fileToBase64(file);
    formData.signatureFile = base64;
    
    // 上传文件并获取文件名称
    const fileName = await uploadFile(file);
    // 将文件名称保存到formData中，提交时使用
    formData.signatureFileName = fileName;
  } catch (error) {
    ElMessage.error('电子签名上传失败');
    formData.signatureFile = '';
    formData.signatureFileName = '';
  }
};

// 监听 props.params.currentRow 的变化，自动同步到 formData
watch(
  () => props.params.currentRow,
  (newRow) => {
    if (newRow) {
      Object.keys(formData).forEach((key) => {
        if (newRow[key] !== undefined) {
          formData[key] = newRow[key];
        }
      });
      
      // 处理省市区回显：将省市区字段转换为级联选择器需要的数组格式
      if (newRow.province || newRow.city || newRow.district) {
        const addressArray = [];
        if (newRow.province) addressArray.push(newRow.province);
        if (newRow.city) addressArray.push(newRow.city);
        if (newRow.district) addressArray.push(newRow.district);
        formData.homeAddress = addressArray;
      } else {
        formData.homeAddress = [];
      }
      
      // 处理图片回显：如果后端返回的是文件路径，需要转换为可显示的URL
      if (newRow.photoFile && typeof newRow.photoFile === 'string' && !newRow.photoFile.startsWith('data:')) {
        // 如果是文件路径，需要转换为完整的URL（假设后端有文件访问接口）
        // 这里假设文件路径是相对路径，需要拼接基础URL
        // 具体实现需要根据后端文件访问方式调整
        formData.photoFile = newRow.photoFile; // 直接使用路径，让后端处理访问
      }
      
      if (newRow.signatureFile && typeof newRow.signatureFile === 'string' && !newRow.signatureFile.startsWith('data:')) {
        // 如果是文件路径，需要转换为完整的URL
        formData.signatureFile = newRow.signatureFile; // 直接使用路径，让后端处理访问
      }
    }
  },
  { immediate: true, deep: true }
);

</script>

<style lang="scss" scoped>
::v-deep .jtzz .el-form-item__content {
  flex-wrap: nowrap;
}
::v-deep .date_full .el-input {
  display: flex;
  flex: 1;
}
</style>