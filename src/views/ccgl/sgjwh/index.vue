<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] whitespace-nowrap">
        <div class="flex justify-between items-center gap-2 mb-[12px]">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <el-input class="w-[180px]" v-model="query.keyword" placeholder="试管架名称/编码/简码" clearable @change="refreshTable(true)" @keyup.enter="refreshTable(true)" :suffix-icon="Search" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <!-- 架子类型插槽 -->
            <template #rackSpec="{ row }">
              {{ rackSpecMap[row.rackSpec] || row.rackSpec }}
            </template>
            <!-- 存储时间插槽 -->
            <template #storageTime="{ row }">
              {{ row.storageTime ? `${row.storageTime}天` : '' }}
            </template>
            <!-- 自动销毁时间插槽 -->
            <template #autoDisposalTime="{ row }">
              {{ row.autoDisposalTime ? `${row.autoDisposalTime}天` : '' }}
            </template>
            <!-- 状态插槽 -->
            <template #status="{ row }">
              <el-tag :type="Number(row.status) === 1 ? 'success' : 'danger'" size="small">{{ Number(row.status) === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-3 pb-[30px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex flex-col pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold mb-3">试管架详情</div>
          <div class="flex justify-end gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
            <!-- <el-button plain @click="resetForm">重置</el-button> -->
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
              <!-- 存储时间插槽 -->
              <template #storageTime>
                <div class="w-full flex items-center">
                  <el-input v-model="form.storageTime" placeholder="请输入" clearable class="mr-3" type="number" :min="0" />
                  <span class="mr-3">天</span>
                </div>
              </template>
              <!-- 自动销毁时间插槽 -->
              <template #autoDisposalTime>
                <div class="w-full flex items-center">
                  <span class="w-[85px]">存入时间超过</span>
                  <el-input v-model="form.autoDisposalTime" placeholder="请输入" clearable class="flex-1" type="number" :min="0" />
                  <span class="w-[100px]">天自动销毁</span>
                </div>
              </template>
            </CustomForm>
          </el-scrollbar>
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  sgjwh_getTableList, //列表
  sgjwh_getTableDetails, //详情
  sgjwh_save //保存
} from "@/api/server/ccgl/ccgl.js";
import {
  bxwh_getTableList, //列表
} from "@/api/server/ccgl/ccgl.js";
//  搜索与分页 
const query = reactive({ keyword: "" }); // 搜索关键字
const tableRef = ref(); // 表格组件ref
const selectedRow = ref(null); // 当前选中行
const isAdding = ref(false); // 是否新增状态

//  表单相关 
const formRef = ref();
// 空表单模板，字段与接口对应
const emptyForm = {
  id: null, // 主键ID
  tname: "", // 试管架名称
  code: "", // 编码
  nameShort: "", // 简码
  rackSpec: null, // 架子类型（1-5×5, 2-10×10, 3-15×15）
  pubFridgeId: null, // 所属冰箱ID
  storageTime: null, // 存储时间（天）
  autoDisposalFlag: 0, // 启动自动销毁（0-否，1-是）
  autoDisposalTime: null, // 自动销毁时间（天）
  status: 1, // 状态（0-停用，1-启用）
  savedTubeNumber: 0 // 已存放试管数
};
const form = reactive({ ...emptyForm });

//  架子类型选项 
// rackSpec: 1-5×5, 2-10×10, 3-15×15
const rackSpecOptions = ref([
  { value: '1', label: "5×5" },
  { value: '2', label: "10×10" },
  { value: '3', label: "15×15" }
]);
// 架子类型映射，用于表格显示
const rackSpecMap = {
  1: "5×5",
  2: "10×10",
  3: "15×15"
};

//  冰箱选项（TODO: 需要从接口获取） 
const fridgeOptions = ref([]);
const getfridgeOptions = () => {
  bxwh_getTableList({
      pageNum: 1,
      pageSize:999,
      keyword: "",
      status:1
  }).then((res) => {
 if (res.code === 200) {
      fridgeOptions.value = res.data.records;
    }else{
      fridgeOptions.value = [];
    }
  })
}
// 表单配置
const beforeStatusChange = () => {
  const isEditing = !isAdding.value && !!(selectedRow.value && selectedRow.value.id);

  // 只限制编辑时的“启用 -> 停用”
  if (isEditing && Number(form.status) === 1 && Number(form.savedTubeNumber) > 0) {
    ElMessage.warning("该冰箱已存放试管，不能停用");
    return false;
  }

  return true;
};
//  表单配置 
const formConfig = computed(() => [
  { type: "input", label: "试管架名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入试管架名称", trigger: "blur" }] },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入编码", trigger: "blur" }] },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "select", label: "架子类型", span: 12, prop: "rackSpec", options: rackSpecOptions.value, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "label" }, rules: [{ required: true, message: "请选择架子类型", trigger: "change" }] },
  { type: "select", label: "选择冰箱", span: 12, prop: "pubFridgeId", options: fridgeOptions.value, attrs: { placeholder: "请选择", valueKey: "id", labelKey: "tname" } },
  { type: "slot", label: "存储时间", span: 12, prop: "storageTime" },
  { type: "switch", label: "启用自动销毁", span: 12, prop: "autoDisposalFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "slot", label: "自动销毁时间", span: 12, prop: "autoDisposalTime" },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0,beforeChange: beforeStatusChange } }
]);

//  表格列配置 
const columns = [
  { prop: "code", label: "编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "试管架名称", minWidth: 100, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "rackSpec", label: "架子类型", minWidth: 100 },
  { prop: "storageTime", label: "存储时间", width: 100 },
  { prop: "autoDisposalTime", label: "自动销毁时间", width: 120 },
  { prop: "pubFridgeName", label: "所属冰箱", width: 120 },
  { prop: "status", label: "是否启用", width: 100 }
];

//  列表查询接口 
const getListApi = async (params) => {
  try {
    // 调用列表查询接口
    const res = await sgjwh_getTableList({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 20,
      offset: 0,
      keyword: query.keyword || ""
    });
    if (res.code === 200) {
      return {
        code: 200,
        data: {
          records: res.data?.records || [],
          total: res.data?.total || 0
        }
      };
    }
    return { code: 200, data: { records: [], total: 0 } };
  } catch (error) {
    console.error("查询试管架列表失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

//  刷新表格 
const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset);
  selectedRow.value = null;
};

//  重置表单 
const resetForm = () => {
  Object.assign(form, emptyForm);
  formRef.value?.clearValidate?.();
};

//  行点击事件 
const onRowClick = async (row) => {
  if (row && row.id) {
    selectedRow.value = row;
    isAdding.value = false;
    try {
      // 调用详情接口获取完整数据
      const res = await sgjwh_getTableDetails({id:row.id});
      if (res.code === 200 && res.data) {
        // 填充表单数据
        Object.assign(form, {
          ...emptyForm,
          id: res.data.id,
          tname: res.data.tname || "",
          code: res.data.code || "",
          nameShort: res.data.nameShort || "",
          rackSpec: res.data.rackSpec,
          pubFridgeId: res.data.pubFridgeId,
          storageTime: res.data.storageTime,
          autoDisposalFlag: res.data.autoDisposalFlag || 0,
          autoDisposalTime: res.data.autoDisposalTime,
          status: res.data.status ?? 1,
          savedTubeNumber: res.data.savedTubeNumber || 0
        });
      }
    } catch (error) {
      console.error("查询试管架详情失败:", error);
      // ElMessage.error("获取详情失败");
    }
  }
};

//  新增 
const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

//  保存 
const handleSave = async () => {
  try {
    // 表单校验
    await formRef.value?.validate?.();
    // 组装保存参数
    const payload = {
      id: form.id || undefined, // 新增时不传id
      tname: form.tname,
      code: form.code,
      nameShort: form.nameShort,
      rackSpec: form.rackSpec,
      pubFridgeId: form.pubFridgeId,
      storageTime: form.storageTime ? Number(form.storageTime) : null,
      autoDisposalFlag: form.autoDisposalFlag,
      autoDisposalTime: form.autoDisposalTime ? Number(form.autoDisposalTime) : null,
      status: form.status
    };
    // 新增时删除id字段
    if (!payload.id) {
      delete payload.id;
    }
    // 调用保存接口
    const res = await sgjwh_save(payload);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      isAdding.value = false;
      refreshTable(true);
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存试管架失败:", error);
  }
};

// 可由父级传入当前树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

//  监听父级传入的typeId变化 
watch(
  () => props.typeId,
  (val) => {
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    Object.assign(form, emptyForm);
  }
);

//  页面加载 
onMounted(() => {
  refreshTable(true);
  getfridgeOptions()
});
</script>

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>