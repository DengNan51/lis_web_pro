<template>
    <el-dialog top="10vh" v-model="props.show" append-to-body :title="props.title" :width="props.dialogWidth"
        @close="handleClose">
        <div>
            <sjzpxmhgl v-if="props.type === 'sjzpxmhgl'" ref="qualityControlRef" />
            <jyxmtdpjffsyl v-if="props.type === 'jyxmtdpjffsyl'" ref="qualityControlRef" />
            <sjzpxmcjl v-if="props.type === 'sjzpxmcjl'" ref="qualityControlRef" />
            <snzpxmkzl v-if="props.type === 'snzpxmkzl'" ref="qualityControlRef" />
            <wjztbsj v-if="props.type === 'wjztbjsl'" ref="visitTypeTimeRef" :visit-type-options="dicts.visitType" />
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="handleClose">取消</el-button>
                <el-button type="primary" @click="handleSave">保存</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import sjzpxmhgl from "./sjzpxmhgl.vue";
import jyxmtdpjffsyl from "./jyxmtdpjffsyl.vue";
import sjzpxmcjl from "./sjzpxmcjl.vue";
import snzpxmkzl from "./snzpxmkzl.vue";
import wjztbsj from "./wjztbsj.vue";
import { ref } from "vue";
import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import {
    snzkxmkzl_save,
    jyxmtdpjffsyl_save,
    sjzpxmcjl_save,
    sjzpxmhgl_save,
} from "@/api/server/zlzb"
import { wjztbjsl_save } from "@/api/server/zlzb/index"
import dayjs from "dayjs";


const emit = defineEmits(["close", "sure"]);

const props = defineProps({
    show: {
        type: Boolean,
        default: false
    },
    data: {
        type: Object,
        default: () => { },
    },
    dialogWidth: {
        type: String,
        default: "85%"
    },
    title: {
        type: String,
        default: '设置统计信息'
    },
    type: {
        type: String,
        default: 'lis_web_pro'
    }
})

const { dicts } = useDicts([
    "visitType" //就诊类型
]);

// 组件引用
const qualityControlRef = ref(null);
const visitTypeTimeRef = ref(null);


const handleSave = async () => {
    let data = {};

    if (
        props.type === 'sjzpxmhgl' ||
        props.type === 'snzpxmkzl' ||
        props.type === 'sjzpxmcjl' ||
        props.type === 'jyxmtdpjffsyl'
    ) {
        // 获取质控统计项目组件的数据
        if (qualityControlRef.value) {
            // 获取左侧表格数据（如果是函数则调用，否则直接使用）
            const leftData = typeof qualityControlRef.value.leftTableData === 'function'
                ? qualityControlRef.value.leftTableData()
                : qualityControlRef.value.leftTableData;

            const rightData = typeof qualityControlRef.value.rightTableData === 'function'
                ? qualityControlRef.value.rightTableData()
                : qualityControlRef.value.rightTableData;

            data = {
                leftTableData: leftData.map(e => {
                    return {
                        ...e,
                        isSyncActive: Number(e.isSyncActive),
                        isActive: Number(e.isActive)
                    }
                }),
                rightTableData: rightData,
                query: qualityControlRef.value.query,
                query2: qualityControlRef.value.query2
            };

            save(data.leftTableData)
        }
    } else if (props.type === 'wjztbjsl') {
        // 获取就诊类型时间配置组件的数据
        if (visitTypeTimeRef.value) {
            const result = visitTypeTimeRef.value.getFormattedData();

            // 检查是否有校验错误
            if (!result.success) {
                ElMessage.error(result.errors.join('；'));
                return;
            }

            console.log('格式化后的数据:', result.data);

            // 调用保存接口
            const res = await wjztbjsl_save(result.data);
            if (res.code === 200) {
                ElMessage.success('保存成功');
                emit('close');
            } else {
                ElMessage.error(res.msg || '保存失败');
            }
        }
    }

    // emit("sure", data);
};

// 保存
const save = async (tableList) => {
    // API 映射表
    const apiMap = {
        snzpxmkzl: snzkxmkzl_save,
        sjzpxmhgl: sjzpxmhgl_save,
        sjzpxmcjl: sjzpxmcjl_save,
        jyxmtdpjffsyl: jyxmtdpjffsyl_save,
    }

    // 字段映射配置
    const fieldMappings = {
        snzpxmkzl: (item) => ({
            ...item,
            isActive: Number(item.isActive),
            isSyncActive: Number(item.isSyncActive),
        }),
        sjzpxmhgl: (item) => item,
        sjzpxmcjl: (item) => ({
            ...item,
            isOrgItem: Number(item.isOrgItem),
            isPart: Number(item.isPart)
        }),
        jyxmtdpjffsyl: (item) => ({
            ...item,
            isSyncNoEqa: Number(item.isSyncNoEqa),
            isAltEval: Number(item.isAltEval)
        })
    }

    try {
        // 格式化日期并映射字段
        const params = tableList.map(item => {
            const formattedItem = {
                ...item,
                startTime: item.startTime ? dayjs(item.startTime).format('YYYY-MM-DD') : '',
                endTime: item.endTime ? dayjs(item.endTime).format('YYYY-MM-DD') : ''
            }

            // 应用对应类型的字段映射
            const mapper = fieldMappings[props.type]
            return mapper ? mapper(formattedItem) : formattedItem
        })

        // 调用对应的 API
        const api = apiMap[props.type]
        if (!api) {
            console.error(`未找到类型 ${props.type} 对应的 API`)
            return
        }

        const res = await api(params)

        if (res.code === 200) {
            ElMessage.success('保存成功')
        } else {
            ElMessage.error(res.msg || '保存失败')
        }
    } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败，请稍后重试')
    }
}

const handleClose = () => {
    emit('close');
};
</script>

<style></style>
