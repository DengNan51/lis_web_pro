<template>
    <div class="flex items-center gap-3 flex-wrap mb-[12px] w-full">
        <!-- 固定的第一行：通用 -->
        <div class="flex items-center gap-[12px] flex-wrap w-full">
            <el-input v-model="generalKeyword" class="flex-1" readonly>
            </el-input>
            <el-input v-model="generalTime" class="w-[160px]" type="number">
                <template #append>分钟</template>
            </el-input>
        </div>

        <!-- 动态添加的行 -->
        <div class="flex items-center gap-[12px] flex-wrap w-full" v-for="(_, idx) in dynamicItems.length" :key="idx">
            <el-select v-model="visitTypes[idx]" placeholder="请选择就诊类型" class="flex-1" clearable>
                <el-option v-for="(option, index) in visitTypeOptions" :key="index" :label="option.name"
                    :value="option.value" :disabled="isOptionDisabled(option.value, idx)" />
            </el-select>
            <el-input v-model="timeValues[idx]" class="w-[160px]" type="number">
                <template #append>分钟</template>
            </el-input>
            <el-button type="danger" @click="removeItem(idx)" v-if="dynamicItems.length > 1">删除</el-button>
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

// 固定的第一行数据
const generalKeyword = ref("通用");
const generalTime = ref("");

// 动态项目数组，默认3个（因为第一个固定了）
const dynamicItems = ref(Array(3).fill(null));
// 存储select的值
const visitTypes = ref(Array(3).fill(""));
// 存储时间值
const timeValues = ref(Array(3).fill(""));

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
    dynamicItems.value.push(null);
    visitTypes.value.push("");
    timeValues.value.push("");
    emitChange();
};

// 删除项目
const removeItem = (index) => {
    if (dynamicItems.value.length > 1) {
        dynamicItems.value.splice(index, 1);
        visitTypes.value.splice(index, 1);
        timeValues.value.splice(index, 1);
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
        general: {
            keyword: generalKeyword.value,
            time: generalTime.value
        },
        dynamic: {
            visitTypes: visitTypes.value,
            timeValues: timeValues.value
        }
    });
};

// 监听字典数据变化
watch(() => dicts.value.visitType, (newVal) => {
    if (newVal && newVal.length > 0) {
        visitTypeOptions.value = newVal;
    }
}, { deep: true });

// 监听数据变化
watch([visitTypes, timeValues, generalKeyword, generalTime], emitChange, { deep: true });

// 组件挂载时获取数据
onMounted(() => {
    getVisitTypeOptions();
});

// 暴露数据供父组件访问
defineExpose({
    generalKeyword,
    generalTime,
    visitTypes,
    timeValues,
    dynamicItems,
    visitTypeOptions
});
</script>
