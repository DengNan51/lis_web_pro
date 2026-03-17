<template>
    <el-dialog top="10vh" v-model="props.show" append-to-body :title="props.title" :width="props.dialogWidth" @close="handleClose">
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


const handleSave = () => {
    let data = {};

    if (
        props.type === 'sjzpxmhgl' ||
        props.type === 'snzpxmkzl' ||
        props.type === 'sjzpxmcjl' ||
        props.type === 'jyxmtdpjffsyl'
    ) {
        // 获取质控统计项目组件的数据
        if (qualityControlRef.value) {
            data = {
                leftTableData: qualityControlRef.value.leftTableData,
                rightTableData: qualityControlRef.value.rightTableData,
                query: qualityControlRef.value.query,
                query2: qualityControlRef.value.query2
            };
        }
    } else if (props.type === 'wjztbjsl') {
        // 获取就诊类型时间配置组件的数据
        if (visitTypeTimeRef.value) {
            data = {
                visitTypes: visitTypeTimeRef.value.visitTypes,
                keywords: visitTypeTimeRef.value.keywords
            };
        }
    }

    emit("sure", data);
};

const handleClose = () => {
    emit('close');
};
</script>

<style></style>