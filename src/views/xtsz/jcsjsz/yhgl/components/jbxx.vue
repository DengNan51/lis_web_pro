<template>
  <div class="jbxx h-full flex flex-col overflow-hidden">
    <div class="flex justify-between items-center mb-3 px-2">
      <div class="text-sm font-semibold leading-[22px]">新增/编辑角色信息</div>
      <el-button type="primary" @click="handleAddRole">保存</el-button>
    </div>
    <div class="flex-1 flex flex-col overflow-y-auto px-2">
      <CustomForm ref="baseFormRef" :form-data="formData" :form-config="baseFormConfig" :form-rules="formRules" label-position="top" label-width="auto" :gutter="12">
        <template #address>
          <div class="w-full flex jtzz">
            <el-select class="pr-2" v-model="formData.province" clearable placeholder="请选择省">
              <el-option v-for="o in options.area" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
            <el-select class="pr-2" v-model="formData.city" clearable placeholder="请选择市">
              <el-option v-for="o in options.area" :key="'c' + o.value" :label="o.label" :value="o.value" />
            </el-select>
            <el-select class="pr-2" v-model="formData.district" clearable placeholder="请选择区">
              <el-option v-for="o in options.area" :key="'d' + o.value" :label="o.label" :value="o.value" />
            </el-select>
            <el-input v-model="formData.address" placeholder="请输入详细地址" clearable />
          </div>
        </template>
        <template #avatar>
          <el-upload class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onAvatarChange">
            <img v-if="formData.photoFile" :src="formData.photoFile" class="w-[120px] h-[120px] object-cover rounded" />
            <div v-else class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
        <template #signature>
          <el-upload class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSignChange">
            <img v-if="formData.signatureFile" :src="formData.signatureFile" class="w-[120px] h-[120px] object-cover rounded" />
            <div v-else class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
      </CustomForm>

      <div class="flex justify-between items-center my-3">
        <div class="text-sm font-semibold leading-[22px]">职位信息</div>
      </div>
      <CustomForm ref="jobFormRef" :form-data="formData" :form-config="jobFormConfig" :form-rules="formRules" label-position="top" label-width="auto" :gutter="12" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive,getCurrentInstance  } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import rules from "@/utils/validatorRules.js";
const { proxy } = getCurrentInstance()
const LOCAL_DICTS = proxy.$LOCAL_DICTS

const formData = reactive({
  staffCode: "",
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
  nativePlace: "",
  medicalInsuranceCode: "",
  province: "",
  city: "",
  district: "",
  address: "",
  photoFile: "",
  signatureFile: "",
  auditorPassword: "",
  org: "",
  deptId: "",
  jobCategory: "",
  professionalTitle: "",
  jobCategory: "",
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

const baseFormConfig = [
  { type: "input", label: "员工编码", prop: "staffCode", span: 8 },
  { type: "input", label: "工号", prop: "username", span: 8, rules: rules.notNull_Change_blur },
  { type: "input", label: "姓名", prop: "name", span: 8, rules: rules.notNull_Change_blur },
  { type: "select", label: "证件类型", prop: "idType", span: 8, options: LOCAL_DICTS.ID_TYPE },
  { type: "input", label: "证件号", prop: "idNumber", span: 8 },
  { type: "select", label: "性别", prop: "gender", span: 8, options: LOCAL_DICTS.SEX },
  { type: "date", label: "出生日期", prop: "birthDate", span: 8, attrs: { type: "date", placeholder: "请选择", style: "width:100%" } },
  { type: "input-number", label: "年龄", prop: "age", span: 8, attrs: { min: 0, max: 150, controls: false } },
  { type: "select", label: "民族", prop: "nation", span: 8, options: options.common },
  { type: "input", label: "专业", prop: "major", span: 8 },
  { type: "select", label: "学历", prop: "education", span: 8, options: options.common },
  { type: "select", label: "学位", prop: "degree", span: 8, options: options.common },
  { type: "input", label: "毕业院校", prop: "graduateSchool", span: 8 },
  { type: "input", label: "手机号", prop: "phone", span: 8, rules: rules.notNull_Change_blur },
  { type: "select", label: "政治面貌", prop: "politicalStatus", span: 8, options: options.common },
  { type: "select", label: "婚姻状况", prop: "maritalStatus", span: 8, options: options.common },
  { type: "select", label: "籍贯", prop: "nativePlace", span: 8, options: options.common },
  { type: "input", label: "国家医保编码", prop: "medicalInsuranceCode", span: 8, rules: rules.notNull_Change_blur },
  { type: "slot", label: "家庭住址", prop: "address", span: 24 },
  { type: "slot", label: "个人照片", prop: "photoFile", span: 3 },
  { type: "slot", label: "电子签名", prop: "signatureFile", span: 3 },
  { type: "input", label: "审核人密码", prop: "auditorPassword", span: 6 }
];

const jobFormConfig = [
  { type: "select", label: "所属机构", prop: "org", span: 8, rules: rules.notNull_Change_blur, options: options.common },
  { type: "select", label: "所属科室", prop: "deptId", span: 16, rules: rules.notNull_Change_blur, options: options.common },
  { type: "select", label: "工种类别", prop: "jobCategory", span: 8, options: options.common },
  { type: "select", label: "职称", prop: "professionalTitle", span: 8, options: options.common },
  { type: "select", label: "岗位角色", prop: "jobCategory", span: 8, options: options.common },
  { type: "select", label: "职务", prop: "position", span: 8, options: options.common },
  { type: "input", label: "医护类别", prop: "medicalCategory", span: 8, rules: rules.notNull_Change_blur },
  { type: "select", label: "在职状态", prop: "employmentStatus", span: 8, rules: rules.notNull_Change_blur, options: options.common },
  { type: "date", label: "入职日期", prop: "entryDate", span: 8, attrs: { type: "date", placeholder: "请选择" } },
  { type: "select", label: "职业资格证", prop: "qualificationType", span: 8, options: options.common },
  { type: "input", label: "执业证号", prop: "practiceCertificate", span: 8 },
  { type: "input", label: "备注", prop: "remark", span: 24 },
  { type: "input", label: "人员简介", prop: "profile", span: 24, attrs: { type: "textarea", rows: 3 } },
  { type: "switch", label: "是否启用", prop: "status", span: 24, attrs: { "active-value": true, "inactive-value": false } }
];

const formRules = reactive({});

const handleAddRole = async () => {
  const ok1 = await baseFormRef.value?.validate?.().catch(() => false);
  const ok2 = await jobFormRef.value?.validate?.().catch(() => false);
  if (ok1 !== false && ok2 !== false) {
    console.log("保存", JSON.parse(JSON.stringify(formData)));
  }
};

const fileToBase64 = (file) =>
  new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file.raw || file);
  });
const onAvatarChange = async (file) => {
  formData.photoFile = await fileToBase64(file);
};
const onSignChange = async (file) => {
  formData.signatureFile = await fileToBase64(file);
};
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