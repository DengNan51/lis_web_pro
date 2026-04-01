<template>
    <div class="flex items-center gap-3 flex-wrap mb-[12px] w-full">
        <!-- 固定的第一行：通用 -->
        <div class="flex items-center gap-[12px] flex-wrap w-full">
            <el-input v-model="generalKeyword" class="flex-1" readonly>
            </el-input>
            <el-input v-model="generalTime" class="w-[160px]" type="number" :min="1">
                <template #append>分钟</template>
            </el-input>
        </div>

        <!-- 动态添加的行 -->
        <div class="flex items-center gap-[12px] flex-wrap w-full" v-for="(_, idx) in dynamicItems.length" :key="idx">
            <el-select v-model="visitTypes[idx]" placeholder="请选择检验组" class="flex-1" clearable
                @change="handleVisitTypeChange(idx)">
                <el-option v-for="(option, index) in visitTypeOptions" :key="index" :label="option.name"
                    :value="option.value" :disabled="isOptionDisabled(option.value, idx)" />
            </el-select>
            <el-input v-model="timeValues[idx]" class="w-[160px]" type="number" :min="1">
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
import { wjztbjsl_list } from "@/api/server/zlzb/index"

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
const generalId = ref(null); // 通用项的ID

// 动态项目数组（初始为空，由getConfig填充）
const dynamicItems = ref([]);
// 存储select的值
const visitTypes = ref([]);
// 存储时间值
const timeValues = ref([]);
// 存储每项的ID
const itemIds = ref([]);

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
    itemIds.value.push(null); // 新增项没有ID
    emitChange();
};

// 删除项目
const removeItem = (index) => {
    if (dynamicItems.value.length > 1) {
        dynamicItems.value.splice(index, 1);
        visitTypes.value.splice(index, 1);
        timeValues.value.splice(index, 1);
        itemIds.value.splice(index, 1); // 同步删除ID
        emitChange();
    }
};

// 判断选项是否应该被禁用（其他select已选中）
const isOptionDisabled = (optionValue, currentIndex) => {
    return visitTypes.value.some((val, idx) => idx !== currentIndex && val === optionValue);
};

// 选择检验组时自动赋值时间为1
const handleVisitTypeChange = (index) => {
    if (visitTypes.value[index] && !timeValues.value[index]) {
        timeValues.value[index] = "1";
    }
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

const getConfig = async () => {
    try {
        const res = await wjztbjsl_list({
            pageNum: 1,
            pageSize: 1000,
        });

        if (res.data && res.data.records && res.data.records.length > 0) {
            const records = res.data.records;
            
            // 分离通用项和检验组项
            const commonItem = records.find(item => item.isCommon === 1);
            const testGroupItems = records.filter(item => item.isCommon === 0);

            // 回显通用项
            if (commonItem) {
                generalTime.value = String(commonItem.criNotifyMin || '');
                generalId.value = commonItem.id || null; // 保存通用项的ID
            }

            // 回显检验组项
            if (testGroupItems.length > 0) {
                // 清空默认数据
                dynamicItems.value = [];
                visitTypes.value = [];
                timeValues.value = [];
                itemIds.value = [];

                // 填充返回的数据
                testGroupItems.forEach(item => {
                    dynamicItems.value.push(null);
                    visitTypes.value.push(item.testGroupId || '');
                    timeValues.value.push(String(item.criNotifyMin || ''));
                    itemIds.value.push(item.id || null); // 保存每项的ID
                });
            } else {
                // 如果没有检验组项，保持默认3个空行
                dynamicItems.value = Array(3).fill(null);
                visitTypes.value = Array(3).fill('');
                timeValues.value = Array(3).fill('');
                itemIds.value = Array(3).fill(null);
            }
        } else {
            // 如果返回为空，默认3个空行
            dynamicItems.value = Array(3).fill(null);
            visitTypes.value = Array(3).fill('');
            timeValues.value = Array(3).fill('');
            itemIds.value = Array(3).fill(null);
        }
    } catch (error) {
        console.error('获取配置失败:', error);
        // 出错时也保持默认3个空行
        dynamicItems.value = Array(3).fill(null);
        visitTypes.value = Array(3).fill('');
        timeValues.value = Array(3).fill('');
        itemIds.value = Array(3).fill(null);
    }
}

// 组件挂载时获取数据
onMounted(async () => {
    await getVisitTypeOptions();
    await getConfig();
});

// 监听字典数据变化
watch(() => dicts.value.visitType, (newVal) => {
    if (newVal && newVal.length > 0) {
        visitTypeOptions.value = newVal;
    }
}, { deep: true });

// 监听数据变化
watch([visitTypes, timeValues, generalKeyword, generalTime], emitChange, { deep: true });

// 获取格式化后的数据
const getFormattedData = () => {
    const result = [];
    const errors = [];
    
    // 如果通用项有时间值，添加通用项
    if (generalTime.value) {
        const commonData = {
            testGroupId: null, // 通用项没有检验组ID
            criNotifyMin: Number(generalTime.value),
            isDelete: 0,
            isCommon: 1
        };
        
        // 如果通用项有ID，则添加ID
        if (generalId.value) {
            commonData.id = generalId.value;
        }
        
        result.push(commonData);
    }
    
    // 添加动态选择的检验组项
    visitTypes.value.forEach((visitType, index) => {
        const timeValue = timeValues.value[index];
        
        // 检验：检验组和时间必须同时存在
        if (visitType && !timeValue) {
            errors.push(`第 ${index + 1} 行：已选择检验组但未填写时间`);
        } else if (!visitType && timeValue) {
            errors.push(`第 ${index + 1} 行：已填写时间但未选择检验组`);
        } else if (visitType && timeValue) {
            // 两者都存在才添加
            const itemData = {
                testGroupId: visitType,
                criNotifyMin: Number(timeValue),
                isDelete: 0,
                isCommon: 0
            };
            
            // 如果该项有ID，则添加ID
            if (itemIds.value[index]) {
                itemData.id = itemIds.value[index];
            }
            
            result.push(itemData);
        }
    });
    
    // 如果有错误，返回错误信息
    if (errors.length > 0) {
        return {
            success: false,
            errors: errors
        };
    }
    
    return {
        success: true,
        data: result
    };
};

// 暴露数据供父组件访问
defineExpose({
    generalKeyword,
    generalTime,
    visitTypes,
    timeValues,
    dynamicItems,
    visitTypeOptions,
    getFormattedData
});
</script>
