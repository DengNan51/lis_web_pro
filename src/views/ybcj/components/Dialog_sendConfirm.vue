<!--
 * @Description: 确认采样送检弹窗
-->
<template>
  <el-dialog v-model="visible" title="送检" width="500px" :close-on-click-modal="false" destroy-on-close>
    <CustomForm ref="formRef" :form-config="formConfig" :form-data="form" :form-rules="rules" label-width="100px">
      <template #username>
        <el-select v-model="form.username" placeholder="请选择" filterable>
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
import dayjs from "dayjs";
import CustomForm from "@/components/CustomForm/index.vue";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";

const visible = ref(false);
const formRef = ref();
const loading = ref(false);
const userList = ref([]);
const selectedRows = ref([]);

// 读取当前登录用户，送检人默认使用当前用户工号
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
    name: userData.name ?? userData.nickname ?? userData.username ?? "",
    username: userData.username ?? ""
  };
};

const currentUser = ref(getCurrentUser());

// 根据当前登录用户匹配送检人工号
const matchCurrentUserUsername = () => {
  const matchedUser = userList.value.find((item) => `${item.id}` == `${currentUser.value.id}`);
  return matchedUser?.username || currentUser.value.username || "";
};

const form = reactive({
  username: "",
  sendTime: dayjs().format("YYYY-MM-DD HH:mm:ss")
});

const rules = {
  username: [{ required: true, message: "请选择送检人", trigger: "change" }],
  sendTime: [{ required: true, message: "请选择送检时间", trigger: "change" }]
};

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "送检人",
    prop: "username",
    span: 24,
    attrs: {
      placeholder: "请选择送检人",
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
      disabledDate: (time) => {
        let maxSampleTime = 0;
        selectedRows.value.forEach((item) => {
          if (item.sampleTime) {
            const sampleTime = dayjs(item.sampleTime).valueOf();
            if (sampleTime > maxSampleTime) {
              maxSampleTime = sampleTime;
            }
          }
        });
        if (!maxSampleTime) {
          return false;
        }
        return time.getTime() < maxSampleTime;
      }
    }
  }
]);

const emit = defineEmits(["confirm"]);

// 打开弹窗时初始化送检信息
const open = async (rows) => {
  currentUser.value = getCurrentUser();
  selectedRows.value = rows || [];
  await getUserList();
  form.username = matchCurrentUserUsername();
  form.sendTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
  visible.value = true;
};

// 获取送检人列表
const getUserList = async () => {
  const res = await getUserPage({
    status: 1,
    pageNum: 1,
    pageSize: 999
  });
  if (res.code == 200) {
    userList.value = res.data.records || [];
    return;
  }
  userList.value = [];
};

const handleClose = () => {
  visible.value = false;
  loading.value = false;
  formRef.value?.resetFields?.();
};

// 确认送检后将表单数据回传给父组件
const handleConfirm = async () => {
  try {
    await formRef.value?.validate?.();
    loading.value = true;
    emit("confirm", {
      sendUser: form.username,
      sendTime: form.sendTime
    });
    handleClose();
  } catch (error) {
    loading.value = false;
    console.error("确认送检校验失败:", error);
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
