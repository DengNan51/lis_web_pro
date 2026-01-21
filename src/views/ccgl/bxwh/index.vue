<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px] whitespace-nowrap">
        <div class="flex justify-between items-center gap-2 mb-[12px]">
          <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
          <el-input class="w-[180px]" v-model="query.keyword" placeholder="冰箱名称/编码/简码" clearable @change="refreshTable(true)" :suffix-icon="Search" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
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
          <div class="flex-1 text-[#333] text-[14px] font-semibold mb-3">详情</div>
          <div class="flex justify-end gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            {{ form.savedTubeNumber  }}
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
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
import { ElMessage } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  bxwh_getTableList, //列表
  bxwh_getTableDetails, //详情
  bxwh_save //保存
} from "@/api/server/ccgl/ccgl.js";

// 可由父级传入当前树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

// 搜索与分页
const query = reactive({ keyword: "" }); // 搜索关键字
const tableRef = ref(); // 表格组件ref
const selectedRow = ref(null); // 当前选中行
const isAdding = ref(false); // 是否新增状态

// 表单相关
const formRef = ref();
// 空表单模板，字段与接口对应
const emptyForm = {
  id: null, // 主键ID
  tname: "", // 冰箱名称
  code: "", // 编码
  nameShort: "", // 简码
  rackCapacity: null, // 可存架子数
  status: 1, // 状态（0-停用，1-启用）
  remark: "", // 备注
  savedTubeNumber: 0 ,// 已存放试管数
};
const form = reactive({ ...emptyForm });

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

const formConfig = computed(() => [
  { type: "input", label: "冰箱名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入冰箱名称", trigger: "blur" }] },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入编码", trigger: "blur" }] },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "可存架子数", span: 12, prop: "rackCapacity", attrs: { type: "number", min: 0, placeholder: "请输入" }, rules: [{ required: true, message: "请输入可存架子数", trigger: "blur" }] },
  { type: "switch", label: "是否启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0, beforeChange: beforeStatusChange } },
  { type: "input", label: "备注", span: 12, prop: "remark", attrs: { placeholder: "请输入备注" } }
]);

// 表格列配置
const columns = [
  { prop: "code", label: "编码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "冰箱名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "rackCapacity", label: "可存架子数", width: 100 },
  { prop: "status", label: "是否启用", width: 100 }
];

// 列表查询接口
const getListApi = async (params) => {
  try {
    // 调用列表查询接口
    const res = await bxwh_getTableList({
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
    console.error("查询冰箱列表失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

// 刷新表格
const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset);
  selectedRow.value = null;
};

// 重置表单
const resetForm = () => {
  Object.assign(form, emptyForm);
  formRef.value?.clearValidate?.();
};

// 行点击事件
const onRowClick = async (row) => {
  if (row && row.id) {
    selectedRow.value = row;
    isAdding.value = false;
    try {
      // 调用详情接口获取完整数据
      const res = await bxwh_getTableDetails({id:row.id});
      if (res.code === 200 && res.data) {
        // 填充表单数据
        Object.assign(form, {
          ...emptyForm,
          id: res.data.id,
          tname: res.data.tname || "",
          code: res.data.code || "",
          nameShort: res.data.nameShort || "",
          rackCapacity: res.data.rackCapacity,
          status: res.data.status ?? 1,
          remark: res.data.remark || "",
          savedTubeNumber: res.data.savedTubeNumber || 0
        });
      }
    } catch (error) {
      console.error("查询冰箱详情失败:", error);
      // ElMessage.error("获取详情失败");
    }
  }
};

// 新增
const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

// 保存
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
      rackCapacity: form.rackCapacity ? Number(form.rackCapacity) : null,
      status: form.status,
      remark: form.remark
    };
    // 新增时删除id字段
    if (!payload.id) {
      delete payload.id;
    }
    // 调用保存接口
    const res = await bxwh_save(payload);
    if (res.code === 200) {
      ElMessage.success("保存成功");
      isAdding.value = false;
      refreshTable(true);
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存冰箱失败:", error);
  }
};

// 监听父级传入的typeId变化
watch(
  () => props.typeId,
  (val) => {
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    Object.assign(form, emptyForm);
  }
);

// 页面加载
onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>