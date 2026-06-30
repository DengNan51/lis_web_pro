<!--
 * @Description: 退回标本弹窗
-->
<template>
    <el-dialog v-model="visible" title="拒收退回" width="1000px" :close-on-click-modal="false" @close="handleClose">
        <!-- 顶部搜索框 -->
        <div class="flex items-center gap-3 mb-4">
            <el-input v-model="searchKeyword" placeholder="请输入标本条码" clearable class="w-[300px]" :loading="loading"
                @keyup.enter="handleSearch" />
            <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
        </div>

        <!-- 表格区域 -->
        <div class="h-[300px] mb-4">
            <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false"
                :data="tableData" :index-type="true" />
        </div>

        <!-- 底部表单 -->
        <div class="mb-4">
            <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" />
        </div>

        <!-- 底部按钮 -->
        <template #footer>
            <div class="flex items-center justify-end gap-2">
                <el-button @click="handleClear">清屏</el-button>
                <el-button type="primary" :loading="loading" @click="handleConfirmReject">确认拒收</el-button>
                <el-button @click="handleClose">关闭</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {
    ybjy_left_getInProgressAndReceived,//拒收退回弹窗查询
    ybjy_left_ybjs,//确认拒收
}from "@/api/server/ybjy/ybjy_left_yb.js"
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts(["reject_type"]); // 拒收类型

const emits = defineEmits(["refresh"]);
const props = defineProps({
    status: {
        type: [Number, String],
        default: ""
    }
});

const visible = ref(false);
const tableRef = ref();
const formRef = ref();
const searchKeyword = ref("");
const loading = ref(false); // 添加 loading 状态

// 表格数据
const tableData = ref([]);

// 表单数据
const formData = reactive({
    rejectType: "",
    returnReason: "",
    returnOpinion: ""
});

// 表单配置
const formConfig = computed(() => [
    {
        type: "select",
        label: "拒收类型",
        span: 8,
        prop: "rejectType",
        rules: [{ required: true, message: "请选择拒收类型", trigger: "change" }],
        options: dicts.value.reject_type,
        attrs: { placeholder: "取拒收原因配置项", clearable: true, labelKey: "name", valueKey: "value", filterable: true }
    },
    {
        type: "input",
        label: "拒收原因",
        span: 8,
        prop: "returnReason",
        attrs: { placeholder: "请输入拒收原因", clearable: true }
    },
    {
        type: "input",
        label: "处理意见",
        span: 8,
        prop: "returnOpinion",
        attrs: { placeholder: "请输入处理意见", clearable: true }
    }
]);

// 表格列定义
const columns = [
    { prop: "barCode", label: "条码号", minWidth: 140 },
    { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
    { prop: "appliedItems", label: "检验项目", minWidth: 150, showOverflowTooltip: true },
    { prop: "patientName", label: "姓名", minWidth: 100 },
    { prop: "genderName", label: "性别", minWidth: 60 },
    { prop: "age", label: "年龄", minWidth: 80 },
    { prop: "externalOrgName", label: "所属机构", minWidth: 140 },
    { prop: "sendDeptName", label: "所属科室", minWidth: 120 },
    // { prop: "sampleNo", label: "检验号", minWidth: 120 }
];

/**
 * 重置所有数据
 * @param {boolean} clearTable - 是否清空表格数据
 */
const resetData = (clearTable = false) => {
    searchKeyword.value = "";
    if (clearTable) {
        tableData.value = [];
    }
    // 重置表单数据
    Object.assign(formData, {
        rejectType: "",
        returnReason: "",
        returnOpinion: ""
    });
    // resetFields 已经包含了清除验证的功能
    formRef.value?.resetFields();
};

/**
 * 打开弹窗
 * @param {Array} data - 仅左侧「勾选」的样本行；可为空数组（仅打开弹窗并 reset，表格不预填，由用户查询添加）
 */
const open = async (data = []) => {
    visible.value = true;
    resetData(true);

    const rows = Array.isArray(data) ? data.filter(Boolean) : [];
    const barCodes = [
        ...new Set(
            rows
                .map((r) => String(r?.barCode ?? r?.barcode ?? "").trim())
                .filter(Boolean)
        )
    ];
    if (!barCodes.length) {
        return;
    }

    loading.value = true;
    try {
        const results = await Promise.all(
            barCodes.map((barCode) =>
                ybjy_left_getInProgressAndReceived({ barCode, status: props.status }).catch(() => null)
            )
        );
        results.forEach((res) => {
            if ((res?.code === 200 || res?.code === 0) && res.data) {
                if (!tableData.value.some((item) => item.barCode === res.data.barCode)) {
                    tableData.value.push({
                        ...res.data,
                        labApplyId: res.data.labApplyId || res.data.id
                    });
                }
            }
        });
        if (tableData.value.length === 0) {
            ElMessage.warning("未能根据条码查询到可拒收样本");
        }
    } catch (error) {
        console.error("拒收弹窗带入样本失败:", error);
    } finally {
        loading.value = false;
    }
};

/**
 * 查询标本
 * 支持扫码查询，自动添加到表格
 */
const handleSearch = async () => {
    if (!searchKeyword.value?.trim()) {
        ElMessage.warning("请输入标本条码");
        return;
    }

    // 去除首尾空格
    const barCode = searchKeyword.value.trim();

    // 检查是否已存在
    if (tableData.value.some((item) => item.barCode === barCode)) {
        ElMessage.warning("该条码已存在列表中");
        searchKeyword.value = "";
        return;
    }

    loading.value = true;
    try {
        // 根据条码查询样本信息
        const res = await ybjy_left_getInProgressAndReceived({
            barCode,
            status: props.status
        });

        if (res?.data) {
            // 确保有 labApplyId
            tableData.value.push({
                ...res.data,
                labApplyId: res.data.labApplyId || res.data.id
            });
            searchKeyword.value = "";
            ElMessage.success("添加成功");
        } else {
            // ElMessage.warning("未查询到该条码的样本信息");
        }
    } catch (error) {
        console.error("查询标本失败:", error);
        // ElMessage.error(error?.message || "查询失败");
    } finally {
        loading.value = false;
    }
};

/**
 * 清屏
 * 清空所有数据（表格 + 表单）
 */
const handleClear = () => {
    resetData(true);
    ElMessage.success("已清空");
};

/**
 * 确认拒收
 * 验证表单后调用拒收接口
 */
const handleConfirmReject = async () => {
    if (tableData.value.length === 0) {
        ElMessage.warning("请添加样本");
        return;
    }

    try {
        // 验证表单
        await formRef.value?.validate();

        loading.value = true;

        // 提取所有 labApplyId
        const labApplyIds = tableData.value.map((item) => item.labApplyId);

        // 调用退回接口
        await ybjy_left_ybjs({
            labApplyIds,
            rejectType: formData.rejectType,
            returnReason: formData.returnReason,
            returnOpinion: formData.returnOpinion
        });

        ElMessage.success("拒收成功");
        visible.value = false;
        emits("refresh");
    } catch (error) {
        // 表单验证失败会被 catch 捕获，但不需要提示（Element Plus 会自动提示）
        if (error?.message) {
            console.error("拒收失败:", error);
            // ElMessage.error(error.message || "拒收失败");
        }
    } finally {
        loading.value = false;
    }
};

/**
 * 关闭弹窗
 * 清空所有数据但不触发刷新
 */
const handleClose = () => {
    resetData(true);
    visible.value = false;
    // 注意：关闭时不应该触发 refresh，只有确认操作才需要
};

defineExpose({
    open
});
</script>

<style scoped lang="scss"></style>
