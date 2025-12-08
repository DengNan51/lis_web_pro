<script setup>
import { ref, reactive, onBeforeUnmount, onMounted, nextTick } from "vue";
import { removeToken } from "@/utils/auth";
import router from "@/router";
import { loginOut } from "@/api/api";
import { useSso } from "@/stores/sso.js";
import menuComp from "./menu.vue";
import { watch } from "vue";
import { ElMessage } from "element-plus";
import { webSysUserUpdatePassword } from "@/api/server/xtsz/yhgl";

const store_sso = useSso();

const state = reactive({
  xgmm_visible: false,
  isSdTc: false,//是否是手动弹窗

  userInfo: null,
});

const loginOutFn = () => {
  loginOut().then(() => {
    removeToken();
    router.push({ path: "/login" });
  });
};

const ruleFormRef = ref();
const formData = ref({
  originalPassword: null,// 原密码
  currentPassword: null,// 现密码
  currentPasswordDuplicate: null,// 确认密码
});
const rules = {
  originalPassword: [
    { required: true, message: '不能为空', trigger: 'blur' },
    { min: 5, message: '密码长度不能小于5位', trigger: 'blur' }
  ],
  currentPassword: [
    { required: true, message: '不能为空', trigger: 'blur' },
    { min: 5, message: '密码长度不能小于5位', trigger: 'blur' }
  ],
  currentPasswordDuplicate: [
    { required: true, message: '不能为空', trigger: 'blur' },
    { min: 5, message: '密码长度不能小于5位', trigger: 'blur' }
  ],
}
// 修改密码
const xgmm = () => {
  state.isSdTc = true;
  state.xgmm_visible = true;
  nextTick(() => {
    ruleFormRef.value.resetFields();
  });
}
// 修改密码弹窗-确认
const handleSavePassword = async () => {
  await ruleFormRef.value.validate((valid, fields) => {
    if (!valid) {
      console.error('error submit!', fields)
      return
    }
    if (formData.value.currentPassword !== formData.value.currentPasswordDuplicate) {
      return ElMessage.error('两次输入的密码不一致');
    }
    webSysUserUpdatePassword({
      userId: state.userInfo.data.user_id,
      originalPassword: formData.value.originalPassword,
      currentPassword: formData.value.currentPassword,
      currentPasswordDuplicate: formData.value.currentPasswordDuplicate
    }).then((res) => {
      if (res.code === 0 || res.code === 200) {
        ElMessage.success('密码修改成功!请重新登录');
        state.xgmm_visible = false;
        loginOutFn()
      } else {
        ElMessage.error(res.msg);
      }
    });
  })
}
const close = () => {
  state.xgmm_visible = false;
  if (state.isSdTc) {
    ruleFormRef.value.resetFields();
  }
  state.isSdTc = false;
}

watch(
  () => state.userInfo,
  (newVal) => {
    if (newVal) {
      state.xgmm_visible = newVal.data.weakPasswordFlag
    }
  },
  {
    immediate: true,
    deep: true
  }
)

onMounted(() => {
  // 拿到患者数据
  state.userInfo = JSON.parse(localStorage.getItem("user-info"))
});
onBeforeUnmount(() => {
});
</script>

<template>
  <div class="his_dom_header flex items-center box-border">
    <div class="flex items-center h-full pl-4">
      <img src="@/assets/image/login.png" width="34" height="24" />
      <el-text style="font-size: 18px; color: #fff" class="ml-2">区域检验系统</el-text>
    </div>
    <div class="flex flex-1 h-full overflow-hidden ml-[15px]">
      <div class="left-comp-box flex-1">
        <menuComp></menuComp>
      </div>
      <div class="flex h-full items-center">
        <div class="flex items-center p-2 box-border">
          <el-avatar :size="28" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <el-dropdown trigger="click" class="ml-2 cursor-pointer">
            <span class="flex ui-cont-center">
              {{ store_sso.ssoData?.data?.name }}
              <el-icon class="ml-[6px]">
                <arrow-down />
              </el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="xgmm()">修改密码</el-dropdown-item>
                <el-dropdown-item @click="loginOutFn">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
    <el-dialog v-model="state.xgmm_visible" :title="state.isSdTc?'修改密码':'修改初始密码'" width="400" :close-on-click-modal="state.isSdTc"
      :close-on-press-escape="state.isSdTc" :show-close="state.isSdTc" @close="close">
      <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-width="auto">
        <el-form-item label="原密码" prop="originalPassword">
          <el-input v-model="formData.originalPassword" placeholder="请输入" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="currentPassword">
          <el-input v-model="formData.currentPassword" placeholder="请输入" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="currentPasswordDuplicate">
          <el-input v-model="formData.currentPasswordDuplicate" placeholder="请输入" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="handleSavePassword">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.his_dom_header {
  height: 44px;
  background-color: var(--el-color-primary);
  width: 100vw;
}

.left-comp-box {
  min-width: 100px;
  overflow: hidden;
}

.urgentOutClass {
  width: 400px !important;

  // background: red !important;
  .el-notification__group {
    margin: 0;
    width: 100%;
  }

  span {
    word-break: break-all;
  }
}

::v-deep .el-menu--horizontal.el-menu {
  border: 0;
}

::v-deep .el-tooltip__trigger {
  color: #fff;
}

::v-deep .el-menu--horizontal>.el-menu-item {
  color: #fff;
}

::v-deep .el-menu--horizontal .el-menu-item:not(.is-disabled):focus,
.el-menu--horizontal .el-menu-item:not(.is-disabled):hover {
  background-color: var(--el-color-primary) !important;
  color: #fff;
}

::v-deep .el-menu--horizontal .el-menu-item:hover {
  color: var(-el-color-primary) !important;
}

::v-deep .el-menu--horizontal>.el-menu-item.is-active {
  border-bottom: 2px solid #fff;
  color: #fff !important;
}
</style>