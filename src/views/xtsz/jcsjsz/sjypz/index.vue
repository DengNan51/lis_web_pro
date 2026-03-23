<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部操作栏：新增按钮 -->
    <div class="p-3 pb-0">
      <el-button type="primary" @click="onAdd">新增</el-button>
    </div>

    <!-- 列表区域：使用通用 ShowTable 组件渲染数据源列表 -->
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full border border-[#e5e6eb] rounded-md overflow-hidden">
        <ShowTable ref="tableRef" class="h-full" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi">
          <!-- 操作列插槽：编辑/删除 -->
          <template #actions="{ row }">
            <el-button type="primary" link @click="onEdit(row)">修改</el-button>
            <el-button type="danger" link @click="onDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- 新增/编辑弹框：表单使用项目中的 CustomForm 组件 -->
    <el-dialog v-model="dlg.visible" :title="dlg.mode === 'add' ? '新增数据源' : '编辑数据源'" width="60vw" append-to-body destroy-on-close :close-on-click-modal="false">
      <!-- 说明：CustomForm 由 form-data + form-config 共同驱动 -->
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dlg.visible = false">取消</el-button>
          <zy-button type="primary" @click="onSave">保存</zy-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 说明：页面由一个使用 ShowTable 的列表和一个使用 CustomForm 的弹框组成
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getDataSource, // 分页查询
  getDataSourceDetails, //  根据ID查询数据源详情
  addDataSource, //  新增/修改 保存
  deleteDataSource //  删除数据源
} from "@/api/server/xtsz/jcsjsz/sjypz.js";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
   "DataBaseTypeEnum", //数据库类型
   "DataBaseDriverEnum", //数据库驱动
   "DateSourceConnectTypeEnum",//连接方式
]);
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

// 列表引用与查询参数
const tableRef = ref();

// ShowTable 列配置（与截图字段一致）
const columns = [
  { type: "index", label: "编码", minWidth: 80 },
  { prop: "tname", label: "数据源名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "dataBaseTypeName", label: "数据库类型", minWidth: 120 },
  { prop: "connectTypeName", label: "连接方式", minWidth: 120 },
  { prop: "hostName", label: "主机名", minWidth: 160, showOverflowTooltip: true },
  { prop: "userName", label: "用户名", minWidth: 120 },
  { prop: "dataBaseName", label: "数据库", minWidth: 140 },
  { prop: "readColName", label: "数据源识别字段", minWidth: 160 },
  { prop: "actions", label: "操作", width: 140, slot: true }
];

// ShowTable 数据获取方法（调用真实后端API）
const getListApi = async (params) => {
  try {
    const response = await getDataSource(params);
    return response;
  } catch (error) {
    console.error("获取数据源列表失败:", error);
    return { code: 500, data: { records: [], total: 0 } };
  }
};

// 弹框与表单
const dlg = reactive({ visible: false, mode: "add" });
const formRef = ref();

// 表单绑定数据（CustomForm 自动根据 formConfig 生成控件）
const form = reactive({
  id: null,
  tname: "",
  dataBaseType: "",
  connectType: "",
  hostName: "",
  userName: "",
  password: "",
  dataBaseName: "",
  driverClass: "",
  readCol: "",
  address: ""
});

// CustomForm 配置：每项包括类型/字段/key/占位文本/可选项等
const formConfig = computed(() => {
  const baseConfig = [
    {
      type: "select",
      prop: "connectType",
      label: "连接方式",
      span: 12,
      attrs: { placeholder: "请选择连接方式",valueKey: "value",labelKey:'name' },
      options: fixedDicts.value.DateSourceConnectTypeEnum
    }
  ];

  // 如果选择了web连接方式，只显示连接方式和地址
  if (form.connectType == 2) {
    baseConfig.push(
      { type: "input", prop: "tname", label: "数据源名称", span: 12, attrs: { placeholder: "请输入数据源名称" }, rules: [{ required: true, message: "必填", trigger: "blur" }] },
      { type: "input", prop: "address", label: "地址", span: 12, attrs: { placeholder: "请输入地址" }, rules: [{ required: true, message: "请输入地址", trigger: "blur" }] },
         {
        type: "select",
        prop: "readCol",
        label: "读取字段",
        span: 12,
        attrs: { placeholder: "请选择读取字段" },
        options: [
          { label: "CODE_1", value: "CODE_1" },
          { label: "CODE_2", value: "CODE_2" },
          { label: "CODE_3", value: "CODE_3" },
          { label: "CODE_4", value: "CODE_4" },
          { label: "CODE_5", value: "CODE_5" },
        ],
        rules: [{ required: true, message: "请选择", trigger: "change" }]
      }
    );
  } 
  // 如果选择了数据库连接方式，显示所有数据库相关字段
  else if (form.connectType == 1) {
    baseConfig.push(
      { type: "input", prop: "tname", label: "数据源名称", span: 12, attrs: { placeholder: "请输入数据源名称" }, rules: [{ required: true, message: "必填", trigger: "blur" }] },
      { type: "input", prop: "dataBaseName", label: "数据库名称", span: 12, attrs: { placeholder: "请输入数据库名" }, rules: [{ required: true, message: "必填", trigger: "blur" }] },
      { type: "input", prop: "hostName", label: "主机名称", span: 12, attrs: { placeholder: "请输入主机名称" }, rules: [{ required: true, message: "必填", trigger: "blur" }] },
      { type: "input", prop: "userName", label: "用户名", span: 12, attrs: { placeholder: "请输入用户名" }, rules: [{ required: true, message: "必填", trigger: "blur" }] },
      { type: "input", prop: "password", label: "密码", span: 12, attrs: { type: "password", placeholder: "请输入密码" } },
       {
        type: "select",
        prop: "dataBaseType",
        label: "数据库类型",
        span: 12,
        attrs: { placeholder: "请选择",valueKey: "value",labelKey:'name' },
        options: fixedDicts.value.DataBaseTypeEnum
      },
      {
        type: "select",
        prop: "driverClass",
        label: "数据库驱动",
        span: 12,
        attrs: { placeholder: "请选择驱动",valueKey: "value",labelKey:'name' },
        options: fixedDicts.value.DataBaseDriverEnum
      },
      {
        type: "select",
        prop: "readCol",
        label: "读取字段",
        span: 12,
        attrs: { placeholder: "请选择读取字段" },
        options: [
          {label:'CODE_1',value:'CODE_1'},
          {label:'CODE_2',value:'CODE_2'},
          {label:'CODE_3',value:'CODE_3'},
          {label:'CODE_4',value:'CODE_4'},
          {label:'CODE_5',value:'CODE_5'},
          ],
        rules: [{ required: true, message: "请选择", trigger: "change" }]
      },
      { type: "input", prop: "address", label: "地址", span: 12, attrs: { placeholder: "请输入地址" }, rules: [{ required: true, message: "请输入地址", trigger: "blur" }] },
    );
  }
  // 如果没有选择连接方式，只显示连接方式字段
  else {
    // 不添加其他字段
  }

  return baseConfig;
});

// 打开新增弹框
const onAdd = () => {
  dlg.mode = "add";
  Object.assign(form, { id: null, tname: "", dataBaseType: "", connectType: "", hostName: "", userName: "", password: "", dataBaseName: "", driverClass: "", readCol: "", address: "" });
  dlg.visible = true;
};

// 编辑当前行
const onEdit = async (row) => {
  try {
    dlg.mode = "edit";
    // 调用API获取详细信息
    const response = await getDataSourceDetails({id:row.id});
    if (response.code === 200 && response.data) {
      Object.assign(form, response.data);
      dlg.visible = true;
    } else {
      ElMessage.error("获取数据源详情失败");
    }
  } catch (error) {
    console.error("获取数据源详情失败:", error);
    // ElMessage.error("获取数据源详情失败");
  }
};

// 删除行
const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该数据源？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });
    const response = await deleteDataSource({ids:[row.id]});
    if (response.code === 200) {
      ElMessage.success("删除成功");
      tableRef.value?.getList({}, false);
    } else {
      ElMessage.error(response.message || "删除失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除数据源失败:", error);
      // ElMessage.error("删除失败");
    }
  }
};

// 保存（新增或编辑）
const onSave = async () => {
  try {
    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) return;

    const response = await addDataSource(form);
    if (response.code === 200) {
      ElMessage.success(dlg.mode === "add" ? "新增成功" : "修改成功");
      dlg.visible = false;
      tableRef.value?.getList({}, false);
    } else {
      ElMessage.error(response.message || "保存失败");
    }
  } catch (error) {
    console.error("保存数据源失败:", error);
    // ElMessage.error("保存失败");
  }
};
const refreshTable = () => {
  tableRef.value?.getList();
};

onMounted(() => {
  refreshTable();
});
</script>

<style scoped>
</style>