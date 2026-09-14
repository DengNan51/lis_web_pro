<template>
  <!-- 页面整体：左侧类型（或分类）列表 + 右侧该类型下的业务字典记录列表与操作 -->
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：类型/分类 列表，用于切换右侧数据的筛选范围 -->
      <div class="w-[260px] h-full overflow-hidden flex flex-col min-h-0 bor_right">
        <div class="p-3 border-b border-[#f2f3f5]">
          <el-input v-model="keyword" placeholder="请输入名称/拼音码" clearable @change="getLeftList" />
        </div>
        <div class="flex-1 overflow-auto">
          <el-menu :default-active="String(currentTypeId)" class="w-full left-menu px-2.5 border-none" @select="onSelectLeft">
            <el-menu-item v-for="(item, index) in leftList" :key="index" :index="item.id">{{ item.name }}</el-menu-item>
          </el-menu>
        </div>
      </div>

      <!-- 右侧：工具栏 + 列表（ShowTable） 显示字典项，并可进行新增/编辑/删除/启停用 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar border-b border-[#e5e6eb]">
          <div class="flex">
            <!-- 新增：依赖当前左侧选中的类型（currentTypeId） -->
            <el-button type="primary" :icon="Plus" @click="handleAdd" :disabled="!currentTypeId || currentTypeReadonly">新增</el-button>
            <el-button v-if="currentTypeId == 'dept' || currentTypeId == 'ward'" :icon="Refresh" :loading="syncLoading" @click="handleSync">同步</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <!-- 右侧列表的关键词过滤，仅作用于右侧数据 -->
            <el-input class="w-[280px]" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <!-- ShowTable：通用表格组件，传入列结构与数据获取方法 getListApi -->
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <!-- 列：状态（启用/停用） -->
            <template #status="{ row }">
              <el-tag :type="row.status ? 'success' : 'info'" size="small">{{ row.status ? "启用" : "停用" }}</el-tag>
            </template>
            <template #visitTypeNames="{ row }">
              {{ row.extData?.visitTypeNames?.join("、") || "" }}
            </template>
            <!-- 列：操作（编辑/删除） -->
            <template #operation="{ row }">
              <el-button link type="primary" class="op-link" :disabled="currentTypeReadonly" @click.stop="handleEdit(row)">编辑</el-button>
              <el-button link type="danger" class="op-link" :disabled="currentTypeReadonly" @click.stop="handleDelete(row)">删除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <!-- 弹窗：新增/编辑 字典项表单 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body destroy-on-close :close-on-click-modal="false">
      <!-- CustomForm：统一的表单渲染组件，通过 form + formConfig 驱动 -->
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <zy-button type="primary" :disabled="currentTypeReadonly" @click="handleSave">保存</zy-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 说明：
// 本页面用于“业务字典”的维护。
// 左侧为业务类型（或分类）列表；右侧为当前类型下的字典数据表格，提供新增/编辑/删除/启停用等操作。
// 目前使用本地 MOCK 数据模拟后端返回（USE_MOCK=true）。若接入后端，仅需替换 getLeftList 与 getListApi 的数据来源即可。
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Refresh } from "@element-plus/icons-vue";
import {
  getDictList, //分页查询字典列表
  getDictTypes, //查询所有字典类型列表（返回类型列表和总数）
  getDictPageDetails, //根据ID查询字典
  addDict, //新增字典
  updateUser, //修改字典
  deleteUser, //删除字典
  getDictBatchEnable, //批量启用字典
  getUserBatchDisable, //批量停用字典
  syncDeptTableInfo, //同步科室表（ESB）
  syncDictInfo //同步指定类型字典（ESB）
} from "@/api/server/xtsz/jcsjsz/ywzd.js";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

// 表格/表单组件引用
const tableRef = ref();
const formRef = ref();

// 左侧列表搜索词、数据、当前选中类型ID（用于筛选右侧数据）
const keyword = ref("");
const leftList = ref([]);
const currentTypeId = ref("");
const syncLoading = ref(false);

// 右侧表格查询条件与当前选中行
const query = reactive({ keyword: "" });
const selectedRow = ref(null);

// 弹窗状态：visible 控制显示；title 区分“新增/编辑”
const dialog = reactive({ visible: false, title: "新增" });

// 当前选中的左侧类型，统一从这里读取只读状态
const currentTypeItem = computed(() => leftList.value.find((item) => item.id == currentTypeId.value) || {});
const currentTypeReadonly = computed(() => !!currentTypeItem.value.readonly);

// 表单初始结构与响应式副本
const emptyForm = {
  id: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  name: "",
  status: 1
};
const form = reactive({ ...emptyForm });
// 表单渲染配置：描述每个表单项的类型、校验与占位文案
const formConfig = computed(() => [
  { type: "input", label: "编码", span: 24, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入", disabled: !!form.id } },
  { type: "input", label: "简码", span: 24, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 24, prop: "shortCode", attrs: { placeholder: "请输入"} },
  { type: "input", label: "名称", span: 24, prop: "name", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "switch", label: "是否启用", span: 24, prop: "status", attrs: { placeholder: "请输入内容", "active-value": 1, "inactive-value": 0 } }
]);

// 表格列定义：仅科室字典展示就诊类型权限列
const columns = computed(() => {
  const list = [
    { prop: "code", label: "编码", minWidth: 120 },
    { prop: "name", label: "名称", minWidth: 160, showOverflowTooltip: true },
    { prop: "status", label: "状态", width: 100 }
  ];
  if (currentTypeId.value == "dept") {
    list.push({ prop: "visitTypeNames", label: "就诊类型权限", minWidth: 180, showOverflowTooltip: true });
  }
  list.push({ prop: "operation", label: "操作", width: 120 });
  return list;
});

// 统一处理接口返回的左侧类型结构，直接读取 typeList 内的 readonly
const formatLeftList = (data) => {
  return (data.typeList || []).map((item) => ({
    id: item.type,
    name: item.name,
    readonly: !!item.readonly
  }));
};

// 只读类型禁止新增、编辑、删除
const validateReadonly = () => {
  if (!currentTypeReadonly.value) return false;
  ElMessage.warning("当前字典类型为只读，不可新增、修改、删除");
  return true;
};

// 获取左侧类型列表
// 业务：根据 keyword 过滤；若未选中类型则默认选中第一项；随后刷新右侧表格
const getLeftList = async () => {
  getDictTypes({
    type: "",
    keyword: keyword.value
  }).then((res) => {
    if (res.code == "200") {
      leftList.value = formatLeftList(res.data);
    }
  });
  if (!currentTypeId.value && leftList.value.length) currentTypeId.value = leftList.value[0].id;
  refreshTable(true);
  return;
};

// ShowTable 数据源：按关键词与当前类型ID过滤，并进行分页
// 返回结构需包含 { code: 200, data: { records, total } }
const getListApi = async (params) => {
  const res = await getDictList({
    pageNum: params?.currentPage || params?.pageIndex || 1,
    pageSize: params?.pageSize || 20,
    type: currentTypeId.value,
    name: "",
    keyword: query.keyword
  });
  return res;
};

// 触发表格刷新；reset=true 时重置分页
const refreshTable = (reset = false) => {
  if (currentTypeId.value) {
    tableRef.value?.getList({ keyword: query.keyword, type: currentTypeId.value }, reset);
  }
};

// 表格选中行变化：用于启用/停用、编辑、删除等操作的目标记录
const onRowClick = (row) => {
  selectedRow.value = row;
};

// 新增：清空表单并打开弹窗
const handleAdd = () => {
  if (validateReadonly()) return;
  Object.assign(form, emptyForm);
  console.log(form,'23213');
  dialog.title = "新增";
  dialog.visible = true;
};

// 编辑：将选中行数据填充到表单，打开弹窗
const handleEdit = (row) => {
  if (validateReadonly()) return;
  selectedRow.value = row;
  Object.assign(form, row);
  delete form.extData;
  dialog.title = "编辑";
  dialog.visible = true;
};

// 删除：二次确认后删除（MOCK 场景仅做提示与刷新）
const handleDelete = async (row) => {
  if (validateReadonly()) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    deleteUser({ id: row.id }).then((res) => {
      if (res.code == "200") {
        ElMessage.success("删除成功");
        refreshTable(true);
      }
    });
  } catch (e) {}
};

// 保存：校验表单，组装 payload（包含当前类型ID），模拟保存成功并刷新
const handleSave = async () => {
  if (validateReadonly()) return;
  try {
    await formRef.value?.validate?.();
    const typeName = currentTypeItem.value.name;
    const { extData, ...formData } = form;
    const payload = { ...formData, type: currentTypeId.value, typeName: typeName };
    console.log(payload);
    if (payload.id) {
      //编辑
      updateUser(payload).then((res) => {
        if (res.code == "200") {
          ElMessage.success("编辑成功");
          dialog.visible = false;
          refreshTable();
        }
      });
    } else {
      //新增
      addDict(payload).then((res) => {
        if (res.code == "200") {
          ElMessage.success("新增成功");
          dialog.visible = false;
          refreshTable();
        }
      });
    }
  } catch (e) {}
};

// 同步：从 ESB 拉取科室/病区数据并写入字典
const handleSync = async () => {
  if (currentTypeId.value != "dept" && currentTypeId.value != "ward") return;
  try {
    const syncName = currentTypeId.value == "ward" ? "病区" : "科室";
    await ElMessageBox.confirm(`确认从外部系统同步${syncName}数据？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    syncLoading.value = true;
    const res = currentTypeId.value == "ward" ? await syncDictInfo({ type: "ward" }) : await syncDeptTableInfo();
    if (res.code == "200" || res.code == 200) {
      ElMessage.success(res.message || "同步成功");
      refreshTable(true);
    }
  } catch (e) {
    // 用户取消或请求失败
  } finally {
    syncLoading.value = false;
  }
};

// 左侧切换类型：更新 currentTypeId、清空选中行并重置刷新表格
const onSelectLeft = (idx) => {
  console.log(idx, "idx");
  currentTypeId.value = idx;
  selectedRow.value = null;
  refreshTable(true);
};

// 页面初始化：加载左侧类型列表
onMounted(() => {
  getLeftList();
});
</script>

    <style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0px;
  border-bottom: 1px solid #e5e6eb;
  background: transparent;
}
.left-menu :deep(.el-menu-item) {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
}
.left-menu :deep(.el-menu-item.is-active) {
  border-radius: 8px;
  background: #d7e0fb;
  color: #333333;
}
.left-menu :deep(.el-menu-item:hover) {
  border-radius: 8px;
}
.op-link {
  margin-right: 8px;
}
.bor_right {
  border-right: 1px solid #e5e6eb;
}
</style>
