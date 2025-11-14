<!--科室部门配置-->
<template>
  <el-dialog :model-value="true" width="500" :title="title" @close="emits('close')">
    <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig"></CustomForm>
    <div class="flex justify-center">
      <el-button @click="emits('close')">取消</el-button>
      <el-button @click="handleSave" type="primary">保存</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { computed, ref } from "vue";
import { deptTreeList, saveOrUpdate } from "@/api/server/xtsz/ksgl.js";
import { useSso } from "@/stores/sso.js";

const props = defineProps(['medinsId'])

const ssoStore = useSso();

const emits = defineEmits(["close", "success"]);

// 获取对应状态值
const getStatus = (status) => ({ true: "1", false: "0" })[status];

const formData = ref({
  status: getStatus(true) // 正常
});
const formConfig = computed(() => [
  {
    type: "tree-select",
    label: "上级组织",
    prop: "parentId",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20,
      disabled: ["edit", "addChild"].includes(formData.value.editType), // 编辑 || 新增子菜单 时禁用
      "check-strictly": true,
      props: {
        value: "deptId",
        label: "deptName",
        children: "children"
      }
    },
    events: {},
    options: parentOptions.value
  },
  {
    type: "input",
    label: "科室组织",
    prop: "deptName",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入科室组织名称",
      maxlength: 20
    },
    events: {}
  },
  {
    type: "input-number",
    label: "显示排序",
    prop: "orderNo",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20,
      min: 0
    },
    events: {}
  },
  {
    type: "input",
    label: "组织编码",
    prop: "deptCode",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入科室组织名称",
      maxlength: 20
    },
    events: {}
  },
  {
    type: "select",
    label: "科室分类",
    prop: "deptType",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    options: [
      { label: "临床科室", value: "0" },
      { label: "收费科室", value: "1" },
      { label: "医保科室", value: "2" },
      { label: "管理部门", value: "3" },
      { label: "其他", value: "4" }
    ],
    attrs: {
      placeholder: "请输入",
      maxlength: 20
    },
    events: {}
  },
  // {
  //   type: "switch",
  //   label: "状态",
  //   prop: "status",
  //   rules: [{ required: false, message: "请输入", trigger: "blur" }],
  //   attrs: {
  //     placeholder: "请输入",
  //     maxlength: 20,
  //     "active-value": getStatus(true), // 正常
  //     "inactive-value": getStatus(false) // 停用
  //   },
  //   events: {}
  // }
]);

const parentOptions = ref([]);

// 获取上级菜单列表
const getParentOptions = async () => {
  const res = await deptTreeList({
    // status: getStatus(false)
    medinsId: props.medinsId
  });
  parentOptions.value = res.data;
};

getParentOptions();

const formRef = ref();

const handleSave = async () => {
  try {
    await formRef.value.getRef().validate();
    console.log("校验成功");

    const data = { ...formData.value };

    // 一级菜单时，parentId为0
    if (data.menuType == "0") {
      data.parentId = "0";
    }

    // 账号为admin时需要传机构id
    if (ssoStore.ssoData.data.is_admin) {
      data.medinsId = ssoStore.ssoData.data.medinsId;
    }

    // 新增
    if (!formData.value.editType) {
      console.log("新增");
    }

    // 编辑
    if (formData.value.editType == "edit") {
      console.log("编辑");
    }

    // 新增子菜单
    if (formData.value.editType == "addChild") {
      console.log("新增子菜单");
    }

    await saveOrUpdate(data);

    emits("success");
    emits("close");
  } catch (e) {
    console.log("校验失败", e);
  }
};

const title = computed(() => {
  if (!formData.value.editType) return "科室部门配置";
  if (formData.value.editType == "edit") return "科室部门配置";
  if (formData.value.editType == "addChild") return "科室部门配置";
});

const setDefaultData = (data) => {
  console.log(data);
  if (!data) return;
  for (const dataKey in data) {
    formData.value[dataKey] = data[dataKey];
  }
};

defineExpose({
  setDefaultData
});
</script>

<style scoped lang="scss"></style>
