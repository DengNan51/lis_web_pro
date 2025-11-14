<template>
    <div class="w-full h-full flex flex-col">
        <div class="flex-shrink-0">
            <TitleShaw title="诊断信息" class="mb-[12px]" />
        </div>
        <div class="flex-1 overflow-hidden pb-3">
            <el-table :data="diagnosisData" border height="100%" v-loading="loading" element-loading-text="正在加载诊断信息...">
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


// 响应式数据
const diagnosisData = ref([]);
const loading = ref(false);

// 计算属性：从详情数据中获取就诊ID
const mdtrtId = computed(() => {
    return props.detailData?.auditBeforeDO?.mdtrt_id || "";
});
// 计算属性
const taskId = computed(() => {
    return props.detailData?.auditBeforeDO?.task_id || "";
});

// 获取诊断信息数据
const getDiagnosisData = async (mdtrt_id, task_id) => {
    if (!mdtrt_id || !task_id) {
        // console.log("就诊ID为空，无法获取诊断信息");
        diagnosisData.value = [];
        return;
    }

    loading.value = true;

    try {
        const params = {
            mdtrt_id: mdtrt_id,
            task_id: task_id,
        };
        // console.log("查询诊断信息参数:", params);

        const response = await queryDiagnoses(params);

        // console.log("诊断信息查询结果:", response);

        if (response.code === 0 && response.data?.list) {
            diagnosisData.value = response.data.list;
            // diagnosisData.value = Array(666).fill({
            //   dise_id: "1",
            //   mdtrt_id: "1",
            //   inout_dise_type: "1",
            //   maindise_flag: "1",
            //   dias_srt_no: "1",
            //   dise_codg: "1",
            //   dise_name: "1",
            //   dise_date: null,
            //   dise_sys: "1"
            // });
            //  console.log("诊断信息数据:", diagnosisData.value);
        } else {
            console.error("诊断信息查询失败:", response.message);
            diagnosisData.value = [];
        }
    } catch (error) {
        console.error("诊断信息查询接口调用失败:", error);
        diagnosisData.value = [];
    } finally {
        loading.value = false;
    }
};

// 监听就诊ID变化，自动获取诊断信息
watch(
    () => [mdtrtId, taskId],
    (val) => {
        if (val[0].value && val[1].value) {
            //   console.log("检测到就诊ID变化，获取诊断信息:", val);
            getDiagnosisData(val[0].value, val[1].value);
        } else {
            diagnosisData.value = [];
        }
    },
    { immediate: true }
);
</script>

<style lang="scss" scoped></style>
