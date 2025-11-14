<template>
    <div class="w-full h-full flex flex-col">
        <div class="flex-shrink-0">
            <TitleShaw title="明细信息" class="mb-[12px]" />
        </div>
        <div class="flex-1 overflow-hidden pb-3">
            <el-table :data="props.detailData.orderDTOS" border height="100%" v-loading="loading" element-loading-text="正在加载明细信息...">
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

const loading = ref(false);

</script>

<style lang="scss" scoped></style>
