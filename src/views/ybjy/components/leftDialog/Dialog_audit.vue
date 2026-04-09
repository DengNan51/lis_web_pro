<template>
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" :close-on-click-modal="false"
    @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <!-- 审核人下拉选择 -->
      <el-form-item label="审核人" prop="username" class="relative">
        <searchSelectVal v-model="form.username" placeholder="请选择" clearable :httpFn="getUserListByGroup"
          :sendData="{ status: 1 }" label="name" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum"
          :includeKeyword="true" :defaults="reviewerDefaults" />
      </el-form-item>

      <!-- 审核人密码 -->
      <el-form-item label="审核人密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="请输入审核人密码" show-password clearable />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleConfirm">确认{{ auditTypeText }}</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- TemplatePrint 组件 -->
  <DialogTemplatePrint ref="templatePrintRef" />
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import {
  getUserListByGroup, // 获取当前检验组下的用户
  ybjy_left_firstCheck, // 初审
  ybjy_left_secondCheck // 复审
} from "@/api/server/ybjy/ybjy_left_yb.js";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import { ybjy_left_checkSettingQuery } from "@/api/server/ybjy/ybjy_left_yb.js";


const props = defineProps({
  groupId: {
    type: [String, Number],
    required: true
  },
  // 审核类型：firstCheck-初审，audit-审核
  auditType: {
    type: String,
    default: "firstCheck",
    validator: (value) => ["firstCheck", "audit"].includes(value)
  }
});

const emit = defineEmits(["success"]);

// 初始化 TemplatePrint hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

const dialogVisible = ref(false);
const formRef = ref();
const loading = ref(false);

// 当前选中的样本数据
const currentSampleData = ref(null);

// 弹框标题
const dialogTitle = computed(() => {
  return props.auditType === "firstCheck" ? "初审" : "审核";
});

// 审核类型文本
const auditTypeText = computed(() => {
  return props.auditType === "firstCheck" ? "初审" : "审核";
});

// 读取当前登录用户，默认带出审核人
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

// 表单数据
const form = reactive({
  username: "",
  password: ""
});

// 表单验证规则
const rules = {
  username: [{ required: true, message: "请选择审核人", trigger: "change" }],
  password: [{ required: true, message: "请输入审核人密码", trigger: "blur" }]
};

// 给下拉补默认项，避免初始化后只选中 id 不显示姓名
const reviewerDefaults = computed(() => {
  const currentUser = getCurrentUser();

  if (!currentUser.id || !currentUser.name) {
    return [];
  }

  if (`${form.username}` !== `${currentUser.id}`) {
    return [];
  }

  return [{ id: currentUser.id, name: currentUser.name }];
});

/**
 * 打开弹框
 * @param {Object} sampleData - 样本数据
 */
const open = (sampleData) => {
  if (!sampleData) {
    ElMessage.warning("请先选择样本");
    return;
  }
  currentSampleData.value = sampleData;
  dialogVisible.value = true;

  // 重置表单，并默认选中当前登录用户
  resetForm();
};

/**
 * 关闭弹框
 */
const handleClose = () => {
  dialogVisible.value = false;
  resetForm();
};

/**
 * 重置表单
 */
const resetForm = () => {
  const currentUser = getCurrentUser();

  form.username = currentUser.id || "";
  form.password = "";
  formRef.value?.clearValidate();
};

/**
 * 确认审核
 */
const handleConfirm = async () => {
  try {
    // 验证表单
    await formRef.value?.validate();

    loading.value = true;

    // 构建请求参数
    const requestData = {
      id: currentSampleData.value.id,
      username: form.username,
      password: form.password,
      groupId: props.groupId
    };

    // 根据审核类型调用不同的接口
    let res;
    if (props.auditType === "firstCheck") {
      res = await ybjy_left_firstCheck(requestData);
    } else {
      res = await ybjy_left_secondCheck(requestData);
    }

    if (res.code === 200) {
      ElMessage.success(`${auditTypeText.value}成功`);

      if (props.auditType !== "firstCheck") {
        // 审核成功后执行静默打印
        try {
          await openTemplatePrint({
            rowData: currentSampleData.value,
            silent: true,
            silentAction: "upload",
            showLoading: false,
            idField: 'id',
          });
        } catch (printError) {
          console.error("审核报告渲染失败:", printError);
          // 打印失败不影响审核流程，只记录错误
        }
      } else {
        // 初审调接口判断是否审核按钮2合1
        try {
          const res = await ybjy_left_checkSettingQuery({
            groupId: props.groupId
          });

          if (res?.code === 0 || res?.code === 200) {
            const data = res.data || {};
            if (data.isAuditSame === 1) {
              try {
                await openTemplatePrint({
                  rowData: currentSampleData.value,
                  silent: true,
                  silentAction: "upload",
                  showLoading: false,
                  idField: 'id',
                });
              } catch (printError) {
                console.error("审核报告渲染失败:", printError);
              }
            }
          }
        } catch (error) {
          console.error("加载审核设置失败:", error);
        }
      }

      handleClose();
      emit("success");
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

// 暴露方法供父组件调用
defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
