<template>
    <div class="flex items-center gap-3 flex-wrap mb-[12px] w-full">
        <div class="flex w-full pr-[170px]" style="justify-content: space-between;">
            <div>通用</div>
            <div>分钟</div>
        </div>
        <div class="flex items-center gap-[12px] flex-wrap w-full" v-for="(_, idx) in items.length" :key="idx">
            <el-select v-model="visitTypes[idx]" placeholder="请选择就诊类型" class="flex-1" clearable>
                <el-option v-for="(option, index) in visitTypeOptions" :key="index" :label="option.name"
                    :value="option.value" :disabled="isOptionDisabled(option.value, idx)" />
            </el-select>
            <el-input v-model="keywords[idx]" class="w-[160px]" type="number">
                <template #append>分钟</template>
            </el-input>
            <el-button type="danger" @click="removeItem(idx)" v-if="items.length > 1">删除</el-button>
        </div>
        <el-button type="primary" @click="addItem" class="w-full">添加</el-button>
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { useDicts } from "@/hooks/useDicts";

const props = defineProps({
    visitTypeOptions: {
        type: Array,
        default: () => []
    }
});

const emit = defineEmits(["change"]);

// 获取就诊类型字典数据
const { dicts } = useDicts(["visitType"]);

// 动态项目数组，默认4个
const items = ref(Array(4).fill(null));
// 存储select的值
const visitTypes = ref(Array(4).fill(""));
// 存储input的值
const keywords = ref(Array(4).fill(""));

// 就诊类型选项数据
const visitTypeOptions = ref([]);

// 获取下拉数据
const getVisitTypeOptions = async () => {
    try {
        const response = await jyzsz_getTableList({
            pageSize: 100,
            pageNum: 1,
            status: 1
        });

        if (response.data && response.data.records) {
            // 将检验组数据转换为选项格式
            visitTypeOptions.value = response.data.records.map(item => ({
                name: item.tname,
                value: item.id
            }));
        }
    } catch (error) {
        console.error('获取数据失败:', error);
    }
};

// 添加项目
const addItem = () => {
    items.value.push(null);
    visitTypes.value.push("");
    keywords.value.push("");
    emitChange();
};

// 删除项目
const removeItem = (index) => {
    if (items.value.length > 1) {
        items.value.splice(index, 1);
        visitTypes.value.splice(index, 1);
        keywords.value.splice(index, 1);
        emitChange();
    }
};

// 判断选项是否应该被禁用（其他select已选中）
const isOptionDisabled = (optionValue, currentIndex) => {
    return visitTypes.value.some((val, idx) => idx !== currentIndex && val === optionValue);
};

// 监听数据变化并通知父组件
const emitChange = () => {
    emit('change', {
        visitTypes: visitTypes.value,
        keywords: keywords.value
    });
};

// 监听字典数据变化
watch(() => dicts.value.visitType, (newVal) => {
    if (newVal && newVal.length > 0) {
        visitTypeOptions.value = newVal;
    }
}, { deep: true });

// 监听数据变化
watch([visitTypes, keywords], emitChange, { deep: true });

// 组件挂载时获取数据
onMounted(() => {
    getVisitTypeOptions();
});

// 暴露数据供父组件访问
defineExpose({
    visitTypes,
    keywords,
    items,
    visitTypeOptions
});
</script>
