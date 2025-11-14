<!--机构管理-->
<template>
  <el-dialog :model-value="true" width="500" :title="title" @close="emits('close')">
    <CustomForm ref="formRef" :form-data="formData" :form-config="getConfig"></CustomForm>
    <div class="flex justify-center">
      <el-button @click="emits('close')">取消</el-button>
      <el-button @click="handleSave" type="primary">保存</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { computed, ref } from "vue";
import { menuTreeList, saveMenuOrUpdate } from "@/api/server/xtsz/cdgl.js";
import { useSso } from "@/stores/sso.js";

const ssoStore = useSso();

const props = defineProps(['medinsId']);

const emits = defineEmits(["close", "success"]);

// 获取对应状态值
const getStatus = (status) => ({ true: "1", false: "0" })[status];

const formData = ref({
  status: getStatus(true) // 正常
});
const formConfig = computed(() => [
  {
    type: "tree-select",
    label: "上级菜单",
    prop: "parentId",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20,
      disabled: ["edit", "addChild"].includes(formData.value.editType), // 编辑 || 新增子菜单 时禁用
      "check-strictly": true,
      props: {
        value: "menuId",
        label: "menuName",
        children: "children"
      }
    },
    events: {},
    options: parentOptions.value
  },
  {
    type: "radio",
    label: "菜单类型",
    prop: "menuType",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20
    },
    events: {},
    options: [
      { label: "一级菜单", value: "0" },
      { label: "二级菜单", value: "1" },
      { label: "按钮", value: "2" }
    ]
  },
  {
    type: "input",
    label: "菜单名称",
    prop: "menuName",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
      maxlength: 20
    },
    events: {}
  },
  {
    type: "input-number",
    label: "显示排序",
    prop: "orderNum",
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
    label: "权限字符",
    prop: "perms",
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "input",
    label: "路径",
    prop: "component",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  // {
  //   type: "switch",
  //   label: "状态",
  //   prop: "status",
  //   rules: [{ required: true, message: "请输入", trigger: "blur" }],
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
  const res = await menuTreeList({
    status: getStatus(true),
    medinsId: props.medinsId
  });
  parentOptions.value = res.data;
};

getParentOptions();

const getConfig = computed(() => {
  // ['上级菜单', '菜单类型', '菜单名称', '显示排序', '权限字符', '路径', '显示', '状态']

  if (!formData.value.menuType) formData.value.menuType = "0";
  // 一级菜单
  if (formData.value.menuType == "0") return formConfig.value?.filter((item) => !["上级菜单", "权限字符"].includes(item.label));
  // 二级菜单
  if (formData.value.menuType == "1") return formConfig.value;
  // 按钮
  if (formData.value.menuType == "2") return formConfig.value?.filter((item) => !["路径"].includes(item.label));
});

const formRef = ref();

const handleSave = async () => {
  try {
    await formRef.value.getRef().validate();
    console.log("校验成功");

    // 根据菜单类型，筛选上传数据
    const allProp = getConfig.value.map((item) => item.prop);
    const data = {};
    for (const prop of allProp) {
      data[prop] = formData.value[prop];
    }

    // 一级菜单时，parentId为0
    if (data.menuType == "0") {
      data.parentId = "0";
    }

    // 账号为admin时需要传机构id
    if (ssoStore.ssoData.data.is_admin) {
      data.medinsId = props.medinsId;
    }

    // 新增
    if (!formData.value.editType) {
      console.log("新增");
    }

    // 编辑
    if (formData.value.editType == "edit") {
      console.log("编辑");
      data.menuId = formData.value.menuId;
    }

    // 新增子菜单
    if (formData.value.editType == "addChild") {
      console.log("新增子菜单");
    }

    const res = await saveMenuOrUpdate(data);

    emits("success");
    emits("close");
  } catch (e) {
    console.log("菜单配置：", e);
  }
};

const title = computed(() => {
  if (!formData.value.editType) return "菜单配置";
  if (formData.value.editType == "edit") return "菜单配置";
  if (formData.value.editType == "addChild") return "菜单配置";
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
