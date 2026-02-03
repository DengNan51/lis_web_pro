<template>
    <div class="flex items-center gap-3 flex-wrap mb-[12px] w-full">
        <div class="flex items-center gap-[12px] flex-wrap w-full" v-for="(_, idx) in 5" :key="idx">
            <el-select v-model="visitTypes[idx]" placeholder="请选择就诊类型" class="flex-1" clearable>
                <el-option v-for="(option, index) in visitTypeOptions" :key="index" :label="option.name"
                    :value="option.value" :disabled="isOptionDisabled(option.value, idx)" />
            </el-select>
            <el-input v-model="keywords[idx]" class="w-[160px]" type="number">
                <template #append>分钟</template>
            </el-input>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
    visitTypeOptions: {
        type: Array,
        default: () => []
    }
});

const emit = defineEmits(["change"]);

// 存储5个select的值
const visitTypes = ref(Array(5).fill(""));
// 存储5个input的值
const keywords = ref(Array(5).fill(""));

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

// 暴露数据供父组件访问
defineExpose({
    visitTypes,
    keywords
});
</script>
