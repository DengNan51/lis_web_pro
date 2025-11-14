<template>
    <div class="w-full h-full flex flex-col">
        <div class="flex-shrink-0">
            <TitleShaw title="明细信息" class="mb-[12px]" />
        </div>
        <div class="flex-1 overflow-hidden pb-3">
            <el-table :data="orderData" border height="100%" v-loading="loading" element-loading-text="正在加载明细信息...">
                <el-table-column type="index" label="序号" width="60" />
                <el-table-column prop="hilist_code" label="项目代码" min-width="120" show-overflow-tooltip />
                <el-table-column prop="hilist_name" label="项目名称" min-width="150" show-overflow-tooltip />
                <el-table-column prop="cnt" label="数量" min-width="80" show-overflow-tooltip>
                    <template #default="{ row }">
                        <span>{{ row.cnt || "" }}</span>
                    </template>
                </el-table-column>
                <el-table-column prop="spec_unt" label="数量单位" min-width="100" show-overflow-tooltip />
                <el-table-column prop="pric" label="单价" min-width="100" show-overflow-tooltip />
                <el-table-column prop="sumamt" label="总费用" min-width="100" show-overflow-tooltip />
                <el-table-column prop="drord_begn_date" label="医嘱开始日期" min-width="140" show-overflow-tooltip />
                <el-table-column prop="rx_id" label="类型" min-width="100" show-overflow-tooltip>
                    <template #default="{ row }">
                        <span>{{ {1: '违规项', 2: '正常明细'}?.[row.vola_flag] || '' }}</span>
                    </template>
                </el-table-column>
                <template #empty>
                    <el-empty class="h-full" :description="loading ? '正在加载中...' : '暂无明细信息'" />
                </template>
            </el-table>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { queryOrders } from "@/api/shgl/sqtx";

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

// 响应式数据
const orderData = ref([]);
const loading = ref(false);

// 计算属性：从详情数据中获取就诊ID
const mdtrtId = computed(() => {
    return props.detailData?.auditBeforeDO?.mdtrt_id || "";
});
// 计算属性
const taskId = computed(() => {
    return props.detailData?.auditBeforeDO?.task_id || "";
});


// 获取全量明细数据
const getOrderData = async (mdtrt_id, task_id) => {
    if (!mdtrt_id || !task_id) {
        // console.log("就诊ID为空，无法获取全量明细");
        orderData.value = [];
        return;
    }

    loading.value = true;

    try {
        const params = {
            mdtrt_id: mdtrt_id,
            task_id: task_id,
        };

        // console.log("查询全量明细参数:", params);

        const response = await queryOrders(params);

        // console.log("全量明细查询结果:", response);

        if (response.code === 0 && response.data?.list) {
            orderData.value = response.data.list;
            //   console.log("全量明细数据:", orderData.value);
        } else {
            console.error("全量明细查询失败:", response.message);
            orderData.value = [];
        }
    } catch (error) {
        console.error("全量明细查询接口调用失败:", error);
        orderData.value = [];
    } finally {
        loading.value = false;
    }
};

// 监听就诊ID变化，自动获取全量明细
watch(
    () => [mdtrtId, taskId],
    (val) => {
        if (val[0].value && val[1].value) {
            //   console.log("检测到就诊ID变化，获取全量明细:", val);
            getOrderData(val[0].value, val[1].value);
        } else {
            orderData.value = [];
        }
    },
    { immediate: true }
);
</script>

<style lang="scss" scoped></style>
