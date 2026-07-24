<!--
 * @Description: 送检完成弹窗
-->
<template>
  <el-dialog v-model="visible" title="送检" width="500px" :close-on-click-modal="false" destroy-on-close>
    <CustomForm ref="formRef" :form-config="formConfig" :form-data="form" :form-rules="rules" label-width="100px">
      <template #sendUser>
     <el-select v-model="form.sendUser" placeholder="请选择" filterable>
      <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.username" />
    </el-select>
      </template>
    </CustomForm>
    <template #footer>
      <div class="flex justify-end gap-3">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认送检</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import CustomForm from "@/components/CustomForm/index.vue";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { ybsj_getServerTime } from "@/api/server/ybsj/ybsj.js";
const visible = ref(false);
const formRef = ref();
const loading = ref(false);
const selectedIds = ref([]);
const selectedRows = ref({});
const userList = ref([]);

// 读取当前登录用户，送检人固定为当前用户
const getCurrentUser = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  return {
    id: userData.user_id ?? userData.userId ?? userData.id ?? "",
    username: userData.username ?? ""
  };
};
const currentUser = ref(getCurrentUser());

// 根据当前登录用户id匹配送检人用户名
const matchCurrentUsername = () => {
  const matchedUser = userList.value.find((item) => `${item.id}` == `${currentUser.value.id}`);
  return matchedUser?.username || "";
};

const form = reactive({
  sendUser: "",
  sendTime: ""
});

const rules = {
  sendUser: [{ required: true, message: "请输入送检人", trigger: "blur" }],
  sendTime: [{ required: true, message: "请选择送检时间", trigger: "change" }]
};

// 获取送检时间允许选择的最小时间
const getMinSendTime = () => {
  let minSendTime;
  selectedRows.value.forEach((item) => {
    if (item.sampleTime && (!minSendTime || dayjs(item.sampleTime).valueOf() > minSendTime.valueOf())) {
      minSendTime = dayjs(item.sampleTime);
    }
  });
  return minSendTime;
};

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "送检人",
    prop: "sendUser",
    span: 24,
    attrs: {
      placeholder: "请输入送检人",
      clearable: true
    }
  },
  {
    type: "date",
    label: "送检时间",
    prop: "sendTime",
    span: 24,
    attrs: {
      type: "datetime",
      placeholder: "选择送检时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      // 送检时间不能早于最大采样时间
      disabledDate: (time) => {
        const minSendTime = getMinSendTime();
        return minSendTime && time.getTime() < minSendTime.startOf("day").valueOf();
      },
      disabledHours: () => {
        const minSendTime = getMinSendTime();
        if (!minSendTime || !dayjs(form.sendTime).isSame(minSendTime, "day")) return [];
        return Array.from({ length: minSendTime.hour() }, (_, index) => index);
      },
      disabledMinutes: (hour) => {
        const minSendTime = getMinSendTime();
        if (!minSendTime || !dayjs(form.sendTime).isSame(minSendTime, "day") || hour != minSendTime.hour()) return [];
        return Array.from({ length: minSendTime.minute() }, (_, index) => index);
      },
      disabledSeconds: (hour, minute) => {
        const minSendTime = getMinSendTime();
        if (!minSendTime || !dayjs(form.sendTime).isSame(minSendTime, "day") || hour != minSendTime.hour() || minute != minSendTime.minute()) return [];
        return Array.from({ length: minSendTime.second() }, (_, index) => index);
      }
    }
  }
]);

const emit = defineEmits(["confirm", "success"]);

// 打开弹窗
const open = async (ids, rows) => {
  currentUser.value = getCurrentUser();
  await Promise.all([getUserList(), getServerTime()]);
  selectedIds.value = ids || [];
  selectedRows.value = rows;
  // 送检人默认取用户列表中与当前登录用户id匹配的用户名
  form.sendUser = matchCurrentUsername();
  visible.value = true;
};

// 获取服务器时间作为送检时间默认值
const getServerTime = async () => {
  const res = await ybsj_getServerTime();
  form.sendTime = res.data;
};

// 获取用户列表
const getUserList = async () => {
  const res = await getUserPage({
    status: 1,
    pageNum: 1,
    pageSize: 999
  });
  if (res.code == 200) {
    userList.value = res.data.records || [];
  } else {
    userList.value = [];
  }
};

// 关闭弹窗
const handleClose = () => {
  visible.value = false;
  formRef.value?.resetFields?.();
};

// 确认送检
const handleConfirm = async () => {
  try {
    await formRef.value?.validate?.();
    // 确认送检时间不早于任一采样时间
    if (selectedRows.value.some((item) => item.sampleTime && dayjs(form.sendTime).valueOf() < dayjs(item.sampleTime).valueOf())) {
      ElMessage.warning("送检时间不能小于采样时间");
      return;
    }
    loading.value = true;

    // 触发父组件的确认事件
    emit("confirm", {
      applyIds: selectedIds.value,
      ...form
    });

    loading.value = false;
    handleClose();
  } catch (error) {
    console.error("表单验证失败:", error);
  }
};

defineExpose({
  open
});
</script>

<style scoped>
:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
