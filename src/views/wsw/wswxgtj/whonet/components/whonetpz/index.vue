<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <div class="text-[14px] font-bold mb-[12px]">WHONET版本</div>

        <div class="flex-1">
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
                <template #whonetfilepath>
                    <el-input v-model="form.whonetFilePath" placeholder="WHONET配置文件路径" clearable
                        class="mr-3 w-[825px]" type="text" />
                </template>
                <template #datafilepath>
                    <el-input v-model="form.dataFilePath" placeholder="数据文件路径" clearable class="mr-3 w-[825px]"
                        type="text" />
                </template>
            </CustomForm>

            <div>
                <el-button type="primary" @click="handleSubmit">确定</el-button>
                <el-button type="primary" @click="getWhonetConfig">获取WHONET配置</el-button>
            </div>
        </div>
    </div>
</template>

<script setup>
import CustomForm from "@/components/CustomForm/index.vue";
import { reactive, computed, ref } from 'vue'
import { ElMessage } from 'element-plus'

// 文件输入框引用
const whonetFileInput = ref(null)
const dataFileInput = ref(null)

const form = reactive({
    tname: '1',
    whonetFilePath: '',
    dataFilePath: '',
    storageTime: '',
    autoDisposalFlag: '',
    autoDisposalTime: ''
});

//  表单配置 
const formConfig = computed(() => [
    {
        type: "radio",
        label: "",
        span: 24,
        prop: "tname",
        options: [
            { label: "WHONET5.6", value: "1" },
            { label: "WHONET2024", value: "2" },
        ]
    },
    { type: "slot", label: "WHONET配置文件路径", span: 24, prop: "whonetfilepath", },
    { type: "slot", label: "数据文件路径", span: 24, prop: "datafilepath", },
    { type: "input", label: "国家代码", span: 4, prop: "storageTime" },
    { type: "input", label: "实验室代码", span: 4, prop: "autoDisposalFlag", },
    { type: "input", label: "实验室配置文件名", span: 4, prop: "autoDisposalTime" },
]);
</script>

<style></style>