<template>
  <div class="jbxx h-full flex flex-col overflow-hidden">
    <div class="flex justify-between items-center mb-3 px-2">
      <div class="text-sm font-semibold leading-[22px]">新增/编辑角色信息</div>
      <zy-button type="primary" @click="handleAddRole">保存</zy-button>
    </div>
    <div class="flex-1 flex flex-col overflow-y-auto px-2">
      <CustomForm ref="baseFormRef" :form-data="formData" :form-config="baseFormConfig" :form-rules="formRules" label-position="top" label-width="auto" :gutter="12">
        <template #homeAddress>
          <div class="w-full flex jtzz gap-2">
            <el-cascader v-model="formData.homeAddress" :options="regionTreeData" :props="cascaderProps" placeholder="请选择省市区" clearable class="w-full" @change="handleAddressChange" />
            <el-input v-model="formData.address" placeholder="请输入详细地址" clearable />
          </div>
        </template>
        <template #photoFile>
          <div v-if="formData.photoFileUrl" class="flex items-start gap-2">
            <el-image
              :src="formData.photoFileUrl"
              :preview-src-list="[formData.photoFileUrl]"
              fit="cover"
              class="w-[120px] h-[120px] rounded cursor-pointer"
            />
            <el-button type="danger" link @click="removePhoto">删除</el-button>
          </div>
          <el-upload v-else class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onAvatarChange">
            <div class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
        <template #signatureFile>
          <div v-if="formData.signatureFile" class="flex items-start gap-2">
            <el-image
              :src="formData.signatureFile"
              :preview-src-list="[formData.signatureFile]"
              fit="cover"
              class="w-[120px] h-[120px] rounded cursor-pointer"
            />
            <el-button type="danger" link @click="removeSignature">删除</el-button>
          </div>
          <el-upload v-else class="avatar-uploader" action="" :auto-upload="false" :show-file-list="false" accept="image/*" @change="onSignChange">
            <div class="w-[120px] h-[120px] border border-dashed border-[#e5e6eb] rounded flex items-center justify-center text-[#999]">点击上传图片</div>
          </el-upload>
        </template>
        <template #isAuditor>
          <el-checkbox v-model="formData.isAuditor" :true-value="1" :false-value="0">是</el-checkbox>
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
            :sendData="{status: 1}"
            label="roleName"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :multiple="true"
            :collapse-tags="true"
            :collapse-tags-tooltip="true"
            :includeKeyword="true"
            :defaults="formData.roleList"
          />
        </template>
        <template #groupIdList="{ formData }">
          <searchSelectVal
            v-model="formData.groupIdList"
            placeholder="请选择"
            clearable
            class="w-full"
            :httpFn="jyzsz_getTableList"
            :sendData="{status: 1}"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :multiple="true"
            :collapse-tags="true"
            :collapse-tags-tooltip="true"
            :includeKeyword="true"
            :defaults="formData.pubTestGroupVOList"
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
  "hospital_position", //职务
  "gender", //性别
  "dept" //科室
]);
import {
  addUser, //新增用户
  updateUser, //修改用户
  getUploadAndGetName //上传文件并获取文件名称
} from "@/api/server/xtsz/jcsjsz/yhgl.js";
import {
  getRolePage //分页查询角色列表(岗位角色下拉框用)
} from "@/api/server/xtsz/jcsjsz/jsgl.js";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import {
  jyzsz_getTableList //检验小组下拉框用
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({
  params: { type: Object, default: () => ({}) }, // 基础数据参数
  regionTreeData: { type: Array, default: () => [] } //区域选择数据
});
const emit = defineEmits(["refreshRoleList"]);
const formData = reactive({
  id: "",
  employeeCode: "",
  username: "",
  name: "",
  idType: "",
  idNumber: "",
  gender: "",
  birthDate: "",
  age: "",
  nation: "",
  major: "",
  education: "",
  degree: "",
  graduateSchool: "",
  phone: "",
  politicalStatus: "",
  maritalStatus: "",
  medicalInsuranceCode: "",
  isAuditor: 0, // 是否为审核人
  homeAddress: [],
  province: "",
  city: "",
  district: "",
  address: "",
  photoFile: "", // 个人照片文件名称（提交给后端）
  photoFileUrl: "", // 个人照片预览 URL
  signatureFile: "", // 电子签名 base64
  auditorPassword: "",
  org: "",
  deptId: [],
  deptName: "",
  roleIdList: [],
  professionalTitle: "",
  groupIdList: [],
  roleList: [],
  pubTestGroupVOList: [],
  hospitalPosition: "",
  medicalCategory: "",
  employmentStatus: "",
  entryDate: "",
  qualificationType: "",
  practiceCertificate: "",
  remark: "",
  profile: "",
  status: 1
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

// 存储已加载或已选中的科室名称映射表，以科室编码为 Key，规避按 index 匹配时发生错乱
const initDeptMap = ref({});

// 科室下拉默认回显数据（编辑态）
const deptDefaults = computed(() => {
  if (Array.isArray(formData.deptId) && formData.deptId.length) {
    return formData.deptId.map((item) => {
      // 优先从 initDeptMap 中取值
      let name = initDeptMap.value[item];
      // 如果没有取到，从科室字典中进行匹配
      if (!name) {
        const found = dicts.value.dept?.find((d) => String(d.code) === String(item));
        if (found) {
          name = found.name;
        }
      }
      return {
        code: item,
        name: name || item // 如果依然没有名字，则用科室编码占位
      };
    }).filter((item) => item.code && item.name);
  }
  if (!Array.isArray(formData.deptId) && formData.deptId) {
    let name = initDeptMap.value[formData.deptId];
    if (!name) {
      const found = dicts.value.dept?.find((d) => String(d.code) === String(formData.deptId));
      if (found) {
        name = found.name;
      }
    }
    return [{ code: formData.deptId, name: name || formData.deptId }];
  }
  return [];
});

// 科室值转换：后端逗号字符串 <-> 前端多选数组，将可以转换为数字的科室编码统一转换为数字类型，解决与字典数据源类型不一致的问题
const deptStringToArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => (!isNaN(item) && item !== "" ? Number(item) : item));
  }
  return String(value)
    .split(",")
    .filter((item) => item)
    .map((item) => (!isNaN(item) && item !== "" ? Number(item) : item));
};
const deptArrayToString = (value) => {
  if (!value) return "";
  if (Array.isArray(value)) return value.join(",");
  return String(value);
};

// 级联选择器配置
const cascaderProps = {
  value: "code",
  label: "name",
  children: "children"
};

// 处理地址选择变化
const handleAddressChange = (value) => {
  if (value && value.length >= 1) {
    formData.province = value[0];
  } else {
    formData.province = "";
  }

  if (value && value.length >= 2) {
    formData.city = value[1];
  } else {
    formData.city = "";
  }

  if (value && value.length >= 3) {
    formData.district = value[2];
  } else {
    formData.district = "";
  }
};

// 验证身份证号码格式（18位）
const isValidIdCard = (idNumber) => {
  if (!idNumber || idNumber.length !== 18) return false;
  const reg = /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/;
  return reg.test(idNumber);
};

// 从身份证号码解析信息
const parseIdCardInfo = (idNumber) => {
  if (!isValidIdCard(idNumber)) return null;
  // 出生日期：第7-14位
  const birthYear = idNumber.substring(6, 10);
  const birthMonth = idNumber.substring(10, 12);
  const birthDay = idNumber.substring(12, 14);
  const birthDate = `${birthYear}-${birthMonth}-${birthDay}`;
  // 性别：第17位，奇数为男，偶数为女
  const genderCode = parseInt(idNumber.charAt(16), 10);
  const gender = genderCode % 2 === 1 ? "1" : "2"; // 1-男 2-女
  // 年龄：根据出生日期计算
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return { birthDate, gender, age };
};

// 监听证件类型和证件号变化，自动填充性别、出生日期、年龄
watch(
  () => [formData.idType, formData.idNumber],
  ([idType, idNumber]) => {
    // 仅当证件类型为居民身份证（value="1"）时解析
    if (idType === "1" && idNumber) {
      const info = parseIdCardInfo(idNumber);
      if (info) {
        formData.gender = info.gender;
        formData.birthDate = info.birthDate;
        formData.age = info.age;
      }
    }
  }
);

const baseFormConfig = computed(() => [
  { type: "input", label: "员工编码", prop: "employeeCode", span: 8, attrs: { placeholder: "请输入", disabled: true } },
  { type: "input", label: "工号", prop: "username", span: 8, rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "姓名", prop: "name", span: 8, rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "select", label: "证件类型", prop: "idType", span: 8, options: LOCAL_DICTS.ID_TYPE, attrs: { placeholder: "请选择" } },
  { type: "input", label: "证件号", prop: "idNumber", span: 8, attrs: { placeholder: "请输入" } },
  { type: "select", label: "性别", prop: "gender", span: 8, options: dicts.value.gender, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" } },
  { type: "date", label: "出生日期", prop: "birthDate", span: 8, attrs: { type: "date", placeholder: "请选择", style: "width:100%" } },
  { type: "input", label: "年龄", prop: "age", span: 8, attrs: { min: 0, max: 150, controls: false, placeholder: "请输入", disabled: true } },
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
      { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
    ],
    attrs: { placeholder: "请输入" }
  },
  { type: "select", label: "政治面貌", prop: "politicalStatus", span: 8, options: LOCAL_DICTS.POLITICAL_AFFILIATION, attrs: { placeholder: "请选择" } },
  { type: "select", label: "婚姻状况", prop: "maritalStatus", span: 8, options: LOCAL_DICTS.MARITAL_STATUS, attrs: { placeholder: "请选择" } },
  { type: "input", label: "国家医保编码", prop: "medicalInsuranceCode", span: 8, attrs: { placeholder: "请输入" } },
  { type: "slot", label: "是否为审核人", prop: "isAuditor", span: 8 },
  { type: "slot", label: "家庭住址", prop: "homeAddress", span: 24 },
  { type: "slot", label: "个人照片", prop: "photoFile", span: 8 },
  { type: "slot", label: "电子签名", prop: "signatureFile", span: 8 },
  { type: "input", label: "审核人密码", prop: "auditorPassword", span: 8, attrs: { placeholder: "请输入", type: "password", showPassword: true } }
]);

const jobFormConfig = computed(() => [
  {
    type: "search-select-val",
    label: "所属科室",
    prop: "deptId",
    span: 8,
    rules: [{ required: true, message: "请选择", trigger: "blur" }],
    options: [],
    attrs: {
      clearable: true,
      placeholder: "请选择",
      httpFn: getDictList,
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      listName: "records",
      label: "name",
      value: "code",
      multiple: true,
      collapseTags: true,
      collapseTagsTooltip: true,
      includeKeyword: true,
      sendData: { type: "dept", status: 1 },
      defaults: deptDefaults.value
    },
    events: {
      change: (val, datas) => {
        if (Array.isArray(datas)) {
          datas.forEach((item) => {
            if (item && item.code && item.name) {
              initDeptMap.value[item.code] = item.name;
              if (!isNaN(item.code) && item.code !== "") {
                initDeptMap.value[Number(item.code)] = item.name;
              }
            }
          });
        }
      }
    }
  },
  { type: "slot", label: "岗位角色", prop: "roleIdList", span: 8, attrs: { placeholder: "请选择" } },
  { type: "slot", label: "检验小组", prop: "groupIdList", span: 8, attrs: { placeholder: "请选择" } },
  { type: "select", label: "职称", prop: "professionalTitle", span: 8, options: LOCAL_DICTS.PROFESSIONAL_TITLE, attrs: { placeholder: "请选择" } },
  { type: "select", label: "职务", prop: "hospitalPosition", span: 8, options: dicts.value.hospital_position, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" } },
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
  if (ok1 && ok2) {
    // 如果证件类型为居民身份证，校验身份证格式
    if (formData.idType === "1" && formData.idNumber && !isValidIdCard(formData.idNumber)) {
      ElMessage.warning("请输入正确的身份证号码");
      return;
    }
    try {
      // 准备提交数据，电子签名直接提交 base64
      const submitData = { ...formData };
      // 所属科室多选值按后端约定转换为逗号字符串
      submitData.deptId = deptArrayToString(submitData.deptId);
      // 移除临时字段
      delete submitData.photoFileUrl;
      // delete submitData.signatureFile;
      delete submitData.deptName;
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
    formData.append("file", file.raw || file);

    const res = await getUploadAndGetName(formData);
    if (res.code == 200) {
      return res.data; // 返回文件名称
    } else {
      throw new Error(res.message || "上传失败");
    }
  } catch (error) {
    console.error("文件上传失败:", error);
    throw error;
  }
};

const onAvatarChange = async (file) => {
  try {
    // 立即显示图片预览
    const base64 = await fileToBase64(file);
    formData.photoFileUrl = base64;

    // 上传文件并获取文件名称
    const fileName = await uploadFile(file);
    // 将文件名称保存到formData中，提交时使用
    formData.photoFile = fileName;
  } catch (error) {
    // ElMessage.error("个人照片上传失败");
    formData.photoFileUrl = "";
    formData.photoFile = "";
  }
};

// 删除个人照片，清空预览与提交值
const removePhoto = () => {
  formData.photoFileUrl = "";
  formData.photoFile = "";
};

const onSignChange = async (file) => {
  try {
    // 电子签名直接保存 base64 并用于预览
    const base64 = await fileToBase64(file);
    formData.signatureFile = base64;
  } catch (error) {
    ElMessage.error("电子签名处理失败");
    formData.signatureFile = "";
  }
};

// 删除电子签名，清空预览与提交值
const removeSignature = () => {
  formData.signatureFile = "";
};

// 表单初始值，用于重置
const initialFormData = {
  id: "",
  employeeCode: "",
  username: "",
  name: "",
  idType: "",
  idNumber: "",
  gender: "",
  birthDate: "",
  age: "",
  nation: "",
  major: "",
  education: "",
  degree: "",
  graduateSchool: "",
  phone: "",
  politicalStatus: "",
  maritalStatus: "",
  medicalInsuranceCode: "",
  isAuditor: 0, // 是否为审核人
  homeAddress: [],
  province: "",
  city: "",
  district: "",
  address: "",
  photoFile: "",
  photoFileUrl: "",
  signatureFile: "", // 电子签名 base64
  auditorPassword: "",
  org: "",
  deptId: [],
  deptName: "",
  roleIdList: [],
  professionalTitle: "",
  groupIdList: [],
  roleList: [],
  pubTestGroupVOList: [],
  hospitalPosition: "",
  medicalCategory: "",
  employmentStatus: "",
  entryDate: "",
  qualificationType: "",
  practiceCertificate: "",
  remark: "",
  profile: "",
  status: 1
};

// 监听 props.params.currentRow 的变化，自动同步到 formData
watch(
  () => props.params.currentRow,
  (newRow) => {
    if (newRow) {
      baseFormRef.value?.clearValidate?.();
      jobFormRef.value?.clearValidate?.();
      // 先重置为初始值，避免上一条数据残留
      Object.keys(initialFormData).forEach((key) => {
        if (key === 'homeAddress' || key === 'roleIdList' || key === 'groupIdList' || key === 'roleList' || key === 'pubTestGroupVOList') {
          formData[key] = [];
        } else {
          formData[key] = initialFormData[key];
        }
      });
      // 再用新数据覆盖（只覆盖有值的字段）
      Object.keys(formData).forEach((key) => {
        if (newRow[key] !== undefined && newRow[key] !== null) {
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

      // 处理图片回显
      // 个人照片文件名和url
      if (newRow.photoFile) {
        formData.photoFile = newRow.photoFile;
      }
      if (newRow.photoFileUrl) {
        formData.photoFileUrl = newRow.photoFileUrl;
      }
      // 电子签名 base64
      if (newRow.signatureFile) {
        formData.signatureFile = newRow.signatureFile;
      }
      // 解析回显的科室初始映射关系存入 initDeptMap
      if (newRow.deptId && newRow.deptName) {
        const codes = String(newRow.deptId).split(",").filter(Boolean);
        const names = String(newRow.deptName).split(",").filter(Boolean);
        codes.forEach((code, index) => {
          if (names[index]) {
            initDeptMap.value[code] = names[index];
            if (!isNaN(code) && code !== "") {
              initDeptMap.value[Number(code)] = names[index];
            }
          }
        });
      }
      //处理岗位角色和检验小组回显（过滤掉id为null的项）
      // 所属科室改为多选后，兼容后端返回逗号字符串场景
      formData.deptId = deptStringToArray(formData.deptId);
      formData.roleList = newRow?.roleList?.filter((item) => item.id != null) || [];
      formData.pubTestGroupVOList = newRow?.pubTestGroupVOList?.filter((item) => item.id != null) || [];
      formData.roleIdList = formData.roleList.map((item) => item.id);
      formData.groupIdList = formData.pubTestGroupVOList.map((item) => item.id);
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
