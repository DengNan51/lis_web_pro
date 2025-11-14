<template>
    <div class="w-full h-full flex flex-col">
        <div class="flex-shrink-0">
            <TitleShaw title="诊断信息" class="mb-[12px]" />
        </div>
        <div class="flex-1 overflow-hidden pb-3">
            <el-table :data="props.detailData.diagnoseDTOS" border height="100%" v-loading="loading" element-loading-text="正在加载诊断信息...">
                <el-table-column type="index" label="序号" width="60" />
                <el-table-column prop="mdtrt_id" label="就诊ID" min-width="120" show-overflow-tooltip />
                <el-table-column prop="dise_codg" label="诊断编码" min-width="120" show-overflow-tooltip />
                <el-table-column prop="dise_name" label="诊断名称" min-width="150" show-overflow-tooltip />
                <el-table-column prop="dise_date" label="诊断日期" min-width="120" show-overflow-tooltip />
                <el-table-column prop="maindise_flag" label="诊断类型" min-width="120" show-overflow-tooltip>
                    <template #default="{ row }">
                        <div v-if="row.maindise_flag === '1'">主诊断</div>
                        <div v-else-if="row.maindise_flag === '0'">其他</div>
                    </template>
                </el-table-column>
                <el-table-column prop="dias_srt_no" label="诊断排序号" min-width="120" show-overflow-tooltip />
                <el-table-column prop="inout_dise_type" label="出入诊断类别" min-width="120" show-overflow-tooltip>
                    <template #default="{ row }">
                        <span v-if="row.inout_dise_type === '1'">出院诊断</span>
                        <span v-else-if="row.inout_dise_type === '4'">入院诊断</span>
                        <span v-else-if="row.inout_dise_type === '6'">修正诊断</span>
                        <span v-else>{{ row.inout_dise_type || "——" }}</span>
                    </template>
                </el-table-column>
                <template #empty>
                    <el-empty class="h-full" :description="loading ? '正在加载中...' : '暂无诊断信息'" />
                </template>
            </el-table>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { queryDiagnoses } from "@/api/shgl/sqtx";

// Props
const props = defineProps({
    detailData: {
        type: Object,
        required: true,
        default: () => ({})
    },
    source: {
        type: String,
        default: ""
    }
});
// console.log('========================',props.detailData);


const loading = ref(false);

</script>

<style lang="scss" scoped></style>
