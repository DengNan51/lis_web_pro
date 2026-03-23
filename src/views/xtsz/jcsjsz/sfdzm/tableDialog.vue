<template>
  <el-dialog v-model="visible" title="复制对照" width="720px" append-to-body destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <div class="flex items-center gap-2 mb-3">
      <el-input class="flex-1" v-model="keyword" placeholder="请输入项目名称/编码" clearable @change="loadCopyData" />
      <el-select v-model="dateSourceId" class="w-[140px]" placeholder="选择系统" @change="loadCopyData">
        <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
      <el-select v-model="targetDateSourceIds" class="w-[140px]" placeholder="复制至"  multiple>
        <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
    </div>
    <el-table :data="dialogTableData" height="360px" border @selection-change="onCopySelectionChange" :header-cell-style="{ background: '#f7f8fa', color: '#333' }">
      <el-table-column type="selection" width="50" />
      <el-table-column type="index" label="序号" width="70" />
      <el-table-column prop="thrAppName" label="选择系统类型" min-width="160" show-overflow-tooltip />
      <el-table-column prop="tname" label="项目名称" min-width="160" show-overflow-tooltip />
      <el-table-column prop="code" label="项目编码" width="120" />
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="applyCopy">复制</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from "vue";
import { ElMessage } from "element-plus";
import {
  getByDataSource, // 按数据源系统查询对照码（复制对照弹框中的表数据）
  getCopyMatchcode, //  复制对照
} from "@/api/server/xtsz/jcsjsz/sfdzm.js";
import {
  getDataSource, // 分页查询(复制对照弹框中系统下拉框取这个接口的值)
} from "@/api/server/xtsz/jcsjsz/sjypz.js";

// Props 定义
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  tableData: {
    type: Array,
    default: () => []
  }
});

// Emits 定义
const emit = defineEmits(['update:modelValue', 'copy-applied']);

// 弹框可见性（双向绑定）
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

// 弹框内部状态
const keyword = ref("");
const dateSourceId = ref(""); // 初始为空，等待系统选项加载
const targetDateSourceIds = ref([]);
const dialogTableData = ref([]);
const selection = ref([]);

// 系统选项
const systemOptions = ref([]);

// 加载数据源系统选项（下拉框）
const loadSystemOptions = async () => {
  try {
    const response = await getDataSource({ pageNum: 1, pageSize: 999 });
    if (response.code === 200 && response.data?.records) {
      systemOptions.value = response.data.records.map(item => ({
        label: item.tname,
        value: String(item.id) // 使用ID作为值
      }));
      targetDateSourceIds.value = systemOptions.value.map((item) => item.value)
       dateSourceId.value = systemOptions.value[0]?.value || "";
      console.log(targetDateSourceIds.value);
    }
  } catch (error) {
    console.error('获取数据源系统失败:', error);
    // 使用模拟数据作为后备
    systemOptions.value = [];
  }
};

// 加载复制对照数据（table）
const loadCopyData = async () => {
  try {  
    const params = {
      pageNum: 1,
      pageSize: 999,
      keyword: keyword.value,
      dateSourceId: dateSourceId.value // 使用数据源ID
    };
    
    const response = await getByDataSource(params);
    if (response.code === 200 && response.data?.records) {
      console.log(response.data?.records,'response.data?.records');
      dialogTableData.value = response.data.records || [];
    
    } else{
        dialogTableData.value = [];
    }
  } catch (error) {
   dialogTableData.value = [];
  }
};
// 选择变化处理
const onCopySelectionChange = (rows) => {
  selection.value = rows;
};

// 应用复制
const applyCopy = async () => {
  if (!dateSourceId.value) {
    ElMessage.warning("请选择来源系统");
    return;
  }
   if (!targetDateSourceIds.value.length) {
    ElMessage.warning("请选择复制至哪个系统系统");
    return;
  }
  if (!selection.value?.length) {
    ElMessage.warning("请选择要复制的数据");
    return;
  }
  try {
    // 调用复制对照API
    const params = {
      dateSourceId: parseInt(dateSourceId.value),
      targetDateSourceIds: targetDateSourceIds.value,
      ids: selection.value.map(item => item.id)
    };
    
    const response = await getCopyMatchcode(params);
    if (response.code === 200) {
      ElMessage.success("复制成功");
      // 通知父组件刷新数据
      emit('copy-applied', []);
      handleClose();
    } else {
      ElMessage.error(response.message || "复制失败");
    }
  } catch (error) {
    console.error('复制对照失败:', error);
    // ElMessage.error("复制失败");
  }
};

// 关闭弹框
const handleClose = () => {
  visible.value = false;
  // 重置状态
  keyword.value = "";
  dateSourceId.value = systemOptions.value[0]?.value || "";
  targetDateSourceIds.value = [];
  selection.value = [];
};

// 监听弹框打开，加载数据
watch(visible, (newVal) => {
  if (newVal) {
    loadSystemOptions();
    // 等待系统选项加载完成后再加载复制数据
    nextTick(() => {
      // if (dateSourceId.value) {
        loadCopyData();
      // }
    });
  }
});

// 监听源系统变化，重新加载数据
watch(dateSourceId, (newVal) => {
  if (visible.value && newVal) {
    loadCopyData();
  }
});
</script>

<style scoped>
.el-table {
  --el-table-border: 1px solid #e5e6eb;
}
</style>