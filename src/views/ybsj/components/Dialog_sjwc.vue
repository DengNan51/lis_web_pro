<!--
 * @Description: 送检完成弹窗
-->
<template>
  <el-dialog v-model="visible" title="送检" width="500px" :close-on-click-modal="false" destroy-on-close>
    <CustomForm ref="formRef" :form-config="formConfig" :form-data="form" :form-rules="rules" label-width="100px">
      <template #sendUser>
     <el-select v-model="form.sendUser" placeholder="请选择" filterable>
      <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.name" />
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
    name: userData.name ?? userData.nickname ?? userData.username ?? ""
  };
};
const currentUser = ref(getCurrentUser());

// 根据当前登录用户id匹配送检人姓名
const matchCurrentUserName = () => {
  const matchedUser = userList.value.find((item) => `${item.id}` == `${currentUser.value.id}`);
  return matchedUser?.name || "";
};

const form = reactive({
  sendUser: "",
  sendTime: dayjs().format("YYYY-MM-DD HH:mm:ss") //默认当前时间
});

const rules = {
  sendUser: [{ required: true, message: "请输入送检人", trigger: "blur" }],
  sendTime: [{ required: true, message: "请选择送检时间", trigger: "change" }]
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
      // 设置时间可选范围 时间不能早于采样时间sampleTime 如果sampleTime没值就不限制范围
      disabledDate: (time) => {
        //selectedRows为list，需要遍历查出时间最大的sampleTime 然后可选范围必须大于这个最大时间
        let maxSampleTime = dayjs().valueOf();// 最大采样时间
        selectedRows.value.forEach((item) => {
          if (item.sampleTime && dayjs(item.sampleTime).valueOf() > maxSampleTime) {
            maxSampleTime = dayjs(item.sampleTime).valueOf();
          }
        });
        return time.getTime() < maxSampleTime;
      }
    }
  }
]);

const emit = defineEmits(["confirm", "success"]);

// 打开弹窗
const open = async (ids, rows) => {
  currentUser.value = getCurrentUser();
  await getUserList();
  selectedIds.value = ids || [];
  selectedRows.value = rows;
  // 送检人默认取用户列表中与当前登录用户id匹配的姓名
  form.sendUser = matchCurrentUserName();
  form.sendTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
  visible.value = true;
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
