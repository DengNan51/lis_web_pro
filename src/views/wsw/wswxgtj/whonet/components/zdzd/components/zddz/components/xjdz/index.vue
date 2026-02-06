<template>
    <div class="w-full h-full flex">
        <div class="flex flex-col overflow-hidden min-w-0" style="flex: 2;">
            <div class="flex-shrink-0 text-[14px] font-bold mb-[12px]">本地系统</div>
            <div class="flex-shrink-0">
                <CustomForm ref="formRef" :form-data="query" :form-config="queryConfig" />
            </div>
            <div class="flex-1 overflow-hidden min-h-0">
                <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false"
                    :index-type="false" />
            </div>
        </div>

        <div class="flex items-center justify-center flex-col flex-shrink-0 mx-[16px]">
            <div class="w-[160px] flex flex-col items-center">
                <div class="db w-full">
                    字段匹配
                </div>
                <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
                <img src="../../images/left.png" class="mb-[24px] w-[123px]" alt="">
                <img src="../../images/right.png" class="w-[123px]" alt="">
            </div>
        </div>

        <div class="flex-1 flex flex-col overflow-hidden min-w-0">
            <div class="flex-shrink-0 text-[14px] font-bold mb-[12px]">WHONET</div>
            <div class="flex-shrink-0">
                <CustomForm ref="formRef" :form-data="query" :form-config="query2Config" />
            </div>
            <div class="flex-1 overflow-hidden min-h-0">
                <ShowTable ref="tableRef" class="w-full h-full" :columns="columns2" :pagination-is-show="false"
                    :index-type="false" />
            </div>
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

import { reactive, computed, ref } from 'vue'

// 表格列配置
const columns = [
    { prop: "tname", label: "编码", showOverflowTooltip: true },
    { prop: "nameShort", label: "细菌名称", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "英文名称", showOverflowTooltip: true },
    { prop: "status", label: "快捷码", showOverflowTooltip: true, },
    { prop: "status", label: "革兰类型", showOverflowTooltip: true, },
    { prop: "status", label: "已维护WHONET", minWidth: 110, showOverflowTooltip: true, },
    { prop: "status", label: "WHONET代码", minWidth: 110, showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
    { prop: "status", label: "WHONET名称", minWidth: 110, showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
    { prop: "status", label: "WHONET英文名称", minWidth: 120, showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
    { prop: "status", label: "革兰类型", showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
];

// 表格列配置
const columns2 = [
    { prop: "tname", label: "WHONET名称", showOverflowTooltip: true },
    { prop: "nameShort", label: "英文名称", showOverflowTooltip: true },
    { prop: "nameShort", label: "中文名称", showOverflowTooltip: true },
    { prop: "nameShort", label: "革兰类型", showOverflowTooltip: true },
];

const form = reactive({
    tname: '',
});

//  表单配置 
const formConfig = computed(() => [
    {
        type: "radio",
        label: "",
        span: 30,
        prop: "tname",
        labelWidth: 0,
        options: [
            { label: "中文", value: "1" },
            { label: "英文", value: "2" },
            { label: "代码", value: "3" },
        ]
    },
]);

const query = reactive({
    keyword: "",
});

// 处理输入事件
const handleInput = (value, prop) => {
    console.log(`${prop} 输入值:`, value);
    // 这里可以添加你的业务逻辑
};

//  表单配置 
const queryConfig = computed(() => [
    {
        type: "input",
        label: "英文名称",
        span: 8,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "英文名称")
        }
    },
    {
        type: "input",
        label: "中文名称",
        span: 8,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "中文名称")
        }
    },
    {
        type: "input",
        label: "快捷码",
        span: 8,
        prop: "tname",
        labelWidth: 60,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "快捷码")
        }
    },
    {
        type: "input",
        label: "简称",
        span: 8,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "简称")
        }
    },
    {
        type: "input",
        label: "革兰类型",
        span: 8,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "革兰类型")
        }
    },
]);

//  表单配置 
const query2Config = computed(() => [
    {
        type: "input",
        label: "英文名称",
        span: 12,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "英文名称")
        }
    },
    {
        type: "input",
        label: "中文名称",
        span: 12,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "中文名称")
        }
    },
    {
        type: "input",
        label: "代码",
        span: 12,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "代码")
        }
    },
    {
        type: "input",
        label: "革兰类型",
        span: 12,
        prop: "tname",
        labelWidth: 70,
        labelPosition: "right",
        attrs: {
            placeholder: "请输入"
        },
        events: {
            input: (value) => handleInput(value, "革兰类型")
        }
    },
]);
</script>

<style lang="scss" scoped>
.db {
    padding: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid rgba(40, 83, 213, 0.00);
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.30) -4.05%, rgba(181, 199, 255, 0.30) 49.28%, rgba(255, 255, 255, 0.30) 101.85%);
    font-size: 14px;
    color: rgba(0, 0, 0, 0.90);
    font-weight: 600;
}

:deep(.el-table) {

    // 表头背景色
    th.orange-header {
        background-color: #FFD9C2 !important;
    }

    // 单元格背景色
    td.orange-cell {
        background-color: #FFF1E9 !important;
    }
}

// CustomForm 居中对齐
:deep(.custom-form-wrapper) {
    .el-radio-group {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
    }

    .el-radio {
        margin-right: 0;
    }

    // 调整表单项间距
    .el-form-item {
        margin-bottom: 12px;
    }
}
</style>