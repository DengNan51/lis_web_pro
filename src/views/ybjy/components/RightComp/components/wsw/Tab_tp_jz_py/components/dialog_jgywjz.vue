
<template>
  <el-dialog v-model="visible" title="发送危急值" width="700px" append-to-body :close-on-click-modal="false">
    <div class="pb-2">
      <div class="flex justify-start items-center gap-4 text-sm mx-3 p-3 mb-4 bg-[#EBF2FF] rounded-[4px]">
        <div class="font-semibold">{{form.patientName?form.patientName:''}}</div>
        <div>{{form.patientSexName?form.patientSexName:''}}/{{form.age?form.age:''}}{{form.ageUnitName?form.ageUnitName:''}}</div>
        <div>申请科室：{{form.applyDeptName?form.applyDeptName:''}}</div>
        <div>申请医生：{{form.applyUserName?form.applyUserName:''}}</div>
        <div>样本类型：{{form.sampleTypeName?form.sampleTypeName:''}}</div>
      </div>
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="84px" />
      <div class="pl-[84px] pt-1 text-sm">
        <span class="text-[#666]">状态：</span>
        <span class="text-[#f56c6c]">{{ form.statusName }}</span>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button type="primary" @click="handleSend">发送危急值</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { jgywjz_query, jgywjz_save, jgywjz_sent } from "@/api/server/ybjy/ybjy_right_wsw.js";

const emit = defineEmits(["save", "send"]);

const visible = ref(false);
const formRef = ref();
const form = reactive({
  // 接口字段：
  // - dateType: 报警数据类型（TP/JZ/PYGC/YM/JD...）
  // - itemResultId: 结果值id（本页面传涂片选中行 id）
  id: null,
  dateType: "TP",
  itemResultId: null,
  alertContent: "",
  status: null,
  statusName: "",
  patientName:'',
  patientSexName:'',
  age:'',
  ageUnitName:'',
  applyDeptName:'',
  sampleTypeName:'',
  applyUserName:''
});

//表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: "详细信息",
    prop: "alertContent",
    span: 24,
    labelPosition: "right",
    attrs: { type: "textarea", rows: 5, placeholder: "请输入" }
  }
]);

//查询
const fetchDetail = async () => {
  try {
    const res = await jgywjz_query({ dateType: form.dateType, itemResultId: form.itemResultId });
    if (!(res?.code === 0 || res?.code === 200)) {
      ElMessage.error(res?.message || "查询失败");
      return;
    }
    form.id = res?.data?.id ?? null;
    form.dateType = res?.data?.dateType ?? form.dateType;
    form.itemResultId = res?.data?.itemResultId ?? form.itemResultId;
    form.alertContent = res?.data?.alertContent ?? "";
    form.status = res?.data?.status ?? null;
    form.statusName = res?.data?.statusName ?? "";
    form.patientName = res?.data?.patientName ?? "";
    form.patientSexName = res?.data?.patientSexName ?? "";
    form.age = res?.data?.age ?? "";
    form.ageUnitName = res?.data?.ageUnitName ?? "";
    form.applyDeptName = res?.data?.applyDeptName ?? "";
    form.applyUserName = res?.data?.applyUserName ?? "";
    form.sampleTypeName = res?.data?.sampleTypeName ?? "";
  } catch (e) {
    console.error("警告与危急值查询失败:", e);
    ElMessage.error("查询失败");
  }
};

// 打开弹框时由父页面传入：{ dateType: 'TP', itemResultId: 选中涂片id }
const open = async (payload = {}) => {
  getFixedDictDataFunc()
  const { dateType = "TP", itemResultId = 0 } = payload || {};
  if (!itemResultId) {
    ElMessage.warning("请选择一条结果后再操作");
    return;
  }

  form.id = null;
  form.dateType = dateType;
  form.itemResultId = itemResultId;
  form.alertContent = "";
  form.status = null;
  form.statusName = "";
  form.patientName = "";
  form.patientSexName = "";
  form.age = "";
  form.ageUnitName = "";
  form.applyDeptName = "";
  form.sampleTypeName = "";
  form.applyUserName = "";


  visible.value = true;
  await fetchDetail();
};
//警告级别
const warningLevelEnumList = ref([]);
//获取字典值
const getFixedDictDataFunc = async () => {
  const res = await getFixedDictData([
    "MicrobeProcessWarningLevelEnum" //警告级别
  ]);
  warningLevelEnumList.value = res.data.MicrobeProcessWarningLevelEnum
         .map((item) => ({
        label: item?.name ?? "",
        value: item?.value ?? ""
      }))
  console.log(warningLevelEnumList.value,'warningLevelEnumList.value');
};
//关闭弹框
const handleCancel = () => {
  visible.value = false;
};

//保存
const handleSave = () => {
  formRef.value?.validate?.();
  (async () => {
    try {
      const payload = {
        id: form.id ?? null,
        dateType: form.dateType,
        itemResultId: form.itemResultId,
        alertContent: form.alertContent
      };
      const res = await jgywjz_save(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "保存失败");

      ElMessage.success("保存成功");
      emit("save", payload);
      visible.value = false;
    } catch (e) {
      console.error("警告与危急值保存失败:", e);
      ElMessage.error("保存失败");
    }
  })();
};

//发送
const handleSend = () => {
  formRef.value?.validate?.();
  (async () => {
    try {
      const payload = {
        id: form.id ?? null,
        dateType: form.dateType,
        itemResultId: form.itemResultId,
        alertContent: form.alertContent
      };
      const res = await jgywjz_sent(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "发送失败");

      ElMessage.success("发送成功");
      emit("send", payload);
      visible.value = false;
    } catch (e) {
      console.error("警告与危急值发送失败:", e);
      ElMessage.error("发送失败");
    }
  })();
};

defineExpose({ open });
</script>
