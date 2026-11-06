<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { getParamsPage, getParamsValue } from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

const parameters = ref([]);
const saving = ref(false);

// 查询试剂管理系统参数，使用接口返回的参数名称和当前值。
const getParameters = async () => {
  const res = await getParamsPage({ keyword: "", paramType: "试剂管理", pageNum: 1, pageSize: 20 });
  if (res.code == 200) {
    parameters.value = res.data.records.filter((item) => item.paramCode != 'sjgl_006');
  }
};

// 参数变更后只保存当前项，提交期间禁用编辑以避免请求交错。
const handleSave = async (item) => {
  saving.value = true;
  try {
    const res = await getParamsValue([{ id: item.id, paramValue: item.paramValue }]);
    if (res.code == 200) {
      ElMessage.success("保存成功");
    }
  } finally {
    saving.value = false;
  }
};

onMounted(getParameters);
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <!-- 基础数据页标题栏统一高度、间距和文字行高。 -->
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <span class="text-[14px] font-bold text-[#303133]">系统参数</span>
    </div>
    <div class="flex-1 overflow-auto px-[16px] py-[8px]">
      <div class="max-w-[900px]">
        <div v-for="item in parameters" :key="item.id" class="flex items-center justify-between gap-[24px] min-h-[56px] py-[12px] border-b border-[#ebeef5]">
          <span class="text-[14px] text-[#303133] leading-[22px]">{{ item.paramName }}</span>
          <!-- check 类型使用字符串 1/0，input 类型直接绑定接口参数值。 -->
          <el-radio-group v-if="item.valueType == 'check'" v-model="item.paramValue" :aria-label="item.paramName" :disabled="saving" class="shrink-0" @change="handleSave(item)">
            <el-radio value="1">是</el-radio>
            <el-radio value="0">否</el-radio>
          </el-radio-group>
          <div v-else-if="item.valueType == 'input'" class="flex items-center gap-[8px] shrink-0">
            <span v-if="item.inputPosition == 'before'">{{ item.inputDescription }}</span>
            <el-input v-model="item.paramValue" :aria-label="item.paramName" :disabled="saving" class="w-[120px]" @change="handleSave(item)" />
            <span v-if="item.inputPosition == 'after'">{{ item.inputDescription }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
