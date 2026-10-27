<script setup>
import { ref, onMounted } from "vue";
import { getParamsPage } from "@/api/server/xtsz/jcsjsz/ywqxcs.js";

const parameters = ref([]);

// 查询试剂管理系统参数，使用接口返回的参数名称和当前值。
const getParameters = async () => {
  const res = await getParamsPage({ keyword: "", paramType: "试剂管理", pageNum: 1, pageSize: 20 });
  if (res.code == 200) {
    parameters.value = res.data.records;
  }
};

onMounted(getParameters);
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="px-[16px] py-[8px] border-b border-[#e5e6eb] text-[14px] font-bold text-[#303133]">系统参数</div>
    <div class="flex-1 overflow-auto px-[16px] py-[8px]">
      <div class="max-w-[900px]">
        <div v-for="item in parameters" :key="item.id" class="flex items-center justify-between gap-[24px] min-h-[56px] py-[12px] border-b border-[#ebeef5]">
          <span class="text-[14px] text-[#303133] leading-[22px]">{{ item.paramName }}</span>
          <!-- check 类型使用字符串 1/0，input 类型直接绑定接口参数值。 -->
          <el-radio-group v-if="item.valueType == 'check'" v-model="item.paramValue" :aria-label="item.paramName" class="shrink-0">
            <el-radio value="1">是</el-radio>
            <el-radio value="0">否</el-radio>
          </el-radio-group>
          <div v-else-if="item.valueType == 'input'" class="flex items-center gap-[8px] shrink-0">
            <span v-if="item.inputPosition == 'before'">{{ item.inputDescription }}</span>
            <el-input v-model="item.paramValue" :aria-label="item.paramName" class="w-[120px]" />
            <span v-if="item.inputPosition == 'after'">{{ item.inputDescription }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
