<template>
  <el-dialog v-model="visible" title="新增项目" width="900px" :close-on-click-modal="false" @close="handleClose">
    <div class="mb-4">
      <el-input v-model="searchKeyword" placeholder="项目名称/编码/简码/英文名称" clearable class="w-full" @input="handleSearch" @keyup.enter="handleSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>
    <div v-loading="listLoading" class="h-[500px]">
      <el-table ref="tableRef" :data="tableData" border height="100%" highlight-current-row @current-change="handleCurrentChange">
        <el-table-column type="index" width="60" label="序号" />
        <el-table-column prop="code" label="项目编码" min-width="120" show-overflow-tooltip />
        <el-table-column prop="tname" label="项目名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="nameShort" label="简码" min-width="110" show-overflow-tooltip />
        <el-table-column prop="enName" label="英文名称" min-width="120" show-overflow-tooltip />
      </el-table>
    </div>
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="confirmLoading" @click="handleConfirm">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import { ybjy_ty_ybjg_unsetList } from "@/api/server/ybjy/ybjy_right_ljz";
import { ybjg_unsetList } from "@/api/server/ybjy/ybjy_right_wsw";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  }
});

const emits = defineEmits(["confirm"]);

const visible = ref(false);
const listLoading = ref(false);
const confirmLoading = ref(false);
const searchKeyword = ref("");
const selectedRows = ref([]);
const tableData = ref([]);
const tableRef = ref();

// 根据类型选择查询接口
const getUnsetListApi = () => {
  return props.groupType == 2 ? ybjg_unsetList : ybjy_ty_ybjg_unsetList;
};

// 打开弹框并加载项目
const open = () => {
  visible.value = true;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];
  tableRef.value?.setCurrentRow?.(null);
  loadItemList();
};

// 查询待选项目
const loadItemList = async (keyword = "") => {
  if (!props.groupId) {
    ElMessage.warning("检验组信息不完整");
    return;
  }
  try {
    listLoading.value = true;
    const unsetListApi = getUnsetListApi();
    const res = await unsetListApi({ testGroupId: props.groupId, keyword: keyword });
    if (res?.code == 200 && res?.data) {
      tableData.value = res.data;
      tableRef.value?.setCurrentRow?.(null);
    } else {
      tableData.value = [];
    }
  } catch (error) {
    console.error("查询项目列表失败:", error);
    tableData.value = [];
  } finally {
    listLoading.value = false;
  }
};

// 搜索占位
const handleSearch = () => {
  loadItemList(searchKeyword.value);
};

// 单选项目：只保留当前高亮行，结构仍保持数组
const handleCurrentChange = (row) => {
  selectedRows.value = row ? [row] : [];
};

// 提交选择结果
const handleConfirm = () => {
  if (selectedRows.value.length == 0) {
    ElMessage.warning("请至少选择一个项目");
    return;
  }
  confirmLoading.value = true;
  // 根据项目类型组装提交数据：单独透传外层 id
  const submitList = selectedRows.value.flatMap((row) => {
    if (row.typeFlag == 1) {
      return [{ ...row, outerId: row.id }];
    }
    return row.itemList?.map((item) => ({ ...item, outerId: row.id }));
  });
  emits("confirm", submitList);
  confirmLoading.value = false;
  visible.value = false;
};

// 关闭弹框
const handleClose = () => {
  visible.value = false;
  searchKeyword.value = "";
  selectedRows.value = [];
  tableData.value = [];
  listLoading.value = false;
  confirmLoading.value = false;
  tableRef.value?.setCurrentRow?.(null);
};

defineExpose({
  open
});
</script>
