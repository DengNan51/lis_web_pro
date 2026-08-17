<script setup>
import { ref, reactive, onBeforeUnmount, onMounted, nextTick } from "vue";
import { removeToken } from "@/utils/auth";
import router from "@/router";
import { basic_baseOrg_getOptionByJobNo, loginOut } from "@/api/api";
import menuComp from "./menu.vue";
import { watch } from "vue";
import { ElMessage } from "element-plus";
import { webSysUserUpdatePassword } from "@/api/server/xtsz/yhgl";
import { useSso } from "@/stores/sso.js";
import { DialogMessage, ToastMessage } from "./components";
const store_sso = useSso();
const orgName = ref("");

// 根据当前登录用户的院区ID查询并展示院区名称
const loadOrgName = () => {
  basic_baseOrg_getOptionByJobNo({}).then((res) => {
    const orgData = res.data.find((item) => item.id == store_sso.ssoData.data.orgId);
    orgName.value = orgData.orgName;
  });
};

const state = reactive({
  xgmm_visible: false,
  isSdTc: false,//是否是手动弹窗

  userInfo: null,
  dialogVisible: false, // DialogMessage 显示状态
});

const toastRef = ref(); // ToastMessage 引用

const loginOutFn = () => {
  loginOut().then(() => {
    removeToken();
    router.push({ path: "/login" });
  });
};

const ruleFormRef = ref();
const formData = ref({
  currentPassword: null,// 原密码
  newPassword: null,// 现密码
  confirmPassword: null,// 确认密码
});
const rules = {
  currentPassword: [
    { required: true, message: '不能为空', trigger: 'blur' },
    { min: 5, message: '密码长度不能小于5位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '不能为空', trigger: 'blur' },
    { min: 5, message: '密码长度不能小于5位', trigger: 'blur' }
  ],
  confirmPassword: [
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
    if (formData.value.newPassword !== formData.value.confirmPassword) {
      return ElMessage.error('两次输入的密码不一致');
    }
    webSysUserUpdatePassword({
      userId: state.userInfo.data.user_id,
      currentPassword: formData.value.currentPassword,
      newPassword: formData.value.newPassword,
      confirmPassword: formData.value.confirmPassword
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

// 点击铃铛图标显示消息弹窗
const handleBellClick = () => {
  state.dialogVisible = true;
};

onMounted(() => {
  // 拿到患者数据
  state.userInfo = JSON.parse(localStorage.getItem("user-info"))
  loadOrgName();
  
  // Mock 数据：测试 ToastMessage 多消息展示
  // setTimeout(() => {
  //   mockToastMessages();
  // }, 1000);
});

// Mock 多个 Toast 消息
const mockToastMessages = () => {
  const duration = 1000 * 8

  const messages = [
    { type: 'warning', title: '危急值提示', msgType: 'wjz', content: { name: '张三', age: '32', sqks: '申请科室', jyxm: '血常规', xxxx: '详细信息', ckfw: '124-145' }, duration: duration },
    { type: 'warning', title: '质控提示', msgType: 'zk', content: { yq: '仪器', zkw: '质控物', xxxx: '详细信息', bz: '靶值' }, duration: duration },
    { type: 'warning', title: '质控提示', msgType: 'zk', content: { yq: '仪器', zkw: '质控物', xxxx: '详细信息', bz: '靶值' }, duration: duration },
    { type: 'warning', title: '危急值提示', msgType: 'wjz', content: { name: '张三', age: '32', sqks: '申请科室', jyxm: '血常规', xxxx: '详细信息', ckfw: '124-145' }, duration: duration },
    { type: 'warning', title: '危急值提示', msgType: 'wjz', content: { name: '张三', age: '32', sqks: '申请科室', jyxm: '血常规', xxxx: '详细信息', ckfw: '124-145' }, duration: duration },
  ];
  
  messages.forEach((msg, index) => {
    setTimeout(() => {
      toastRef.value?.addMessage(msg);
    }, index * 800);
  });
};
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
          <!-- todo 未完全实现，暂时注释 -->
          <!--<div class="mr-2 pt-2" style="cursor: pointer;" @click="handleBellClick">-->
          <!--  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">-->
          <!--    <path-->
          <!--      d="M17.0932 12.9561C16.9313 12.8894 16.7907 12.7798 16.6866 12.639C16.5825 12.4983 16.5189 12.3317 16.5026 12.1574V8.76997C16.5026 5.56447 13.6015 3.43867 12.3546 2.77158C12.286 2.37378 12.1073 1.77267 11.6407 1.30978C11.4337 1.10912 11.1888 0.951814 10.9203 0.847097C10.6517 0.74238 10.365 0.69236 10.0768 0.699974H10.0227C9.73459 0.692386 9.44781 0.742437 9.17926 0.847187C8.9107 0.951938 8.66578 1.10928 8.45886 1.30997C7.99226 1.77286 7.81345 2.37408 7.74495 2.77189C6.49847 3.43908 3.59716 5.56486 3.59716 8.76997V12.1462C3.58301 12.3225 3.52035 12.4915 3.41611 12.6345C3.31187 12.7774 3.17012 12.8888 3.00653 12.9562C1.86435 13.4762 1.75005 14.46 2.02396 15.2077C2.15755 15.5724 2.45995 15.9284 4.51505 15.9284H6.26146C6.36995 17.8048 8.01536 19.3 10.0227 19.3C12.0301 19.3 13.6757 17.8048 13.7842 15.9283H15.5847C17.6398 15.9283 17.9423 15.5723 18.0758 15.2076C18.35 14.46 18.2355 13.4758 17.0932 12.9561ZM10.0232 18.0147C8.72835 18.0147 7.66376 17.0953 7.55466 15.9283H12.4918C12.3823 17.0953 11.3176 18.0147 10.0227 18.0147L10.0232 18.0147ZM15.5851 14.643H4.51515C4.06986 14.6513 3.62468 14.6212 3.18456 14.553C3.17456 14.3654 3.28456 14.242 3.54105 14.1252C3.92774 13.9571 4.25908 13.6831 4.49688 13.3349C4.73468 12.9867 4.86927 12.5784 4.88515 12.1571V8.76997C4.88515 5.92738 8.01265 4.02267 8.58816 3.78997L8.99075 3.63167V3.19906C8.99335 3.07468 9.04525 1.98558 10.0239 1.98558H10.0682C11.051 1.97898 11.1062 3.07417 11.1089 3.19497V3.62827L11.5115 3.79068C12.0869 4.02286 15.2146 5.92767 15.2146 8.77068V12.1578C15.2304 12.5791 15.365 12.9874 15.6028 13.3356C15.8406 13.6838 16.1719 13.9577 16.5585 14.1259C16.8152 14.2426 16.9249 14.3659 16.915 14.5536C16.475 14.6216 16.0299 14.6515 15.5848 14.643L15.5851 14.643Z"-->
          <!--      fill="white" />-->
          <!--      &lt;!&ndash; 无消息vif circle &ndash;&gt;-->
          <!--    <circle cx="15.8333" cy="2.5" r="2.5" fill="#E57470" />-->
          <!--  </svg>-->
          <!--</div>-->
          <span class="mr-2 text-white">{{ orgName }}</span>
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
    <el-dialog v-model="state.xgmm_visible" :title="state.isSdTc ? '修改密码' : '修改初始密码'" width="400"
      :close-on-click-modal="state.isSdTc" :close-on-press-escape="state.isSdTc" :show-close="state.isSdTc"
      @close="close">
      <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-width="auto">
        <el-form-item label="原密码" prop="currentPassword">
          <el-input v-model="formData.currentPassword" placeholder="请输入" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="formData.newPassword" placeholder="请输入" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="formData.confirmPassword" placeholder="请输入" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="handleSavePassword">确认</el-button>
      </template>
    </el-dialog>

    <!-- DialogMessage 组件测试 -->
    <DialogMessage 
      v-model="state.dialogVisible" 
      title="系统通知" 
      width="500px"
      @confirm="state.dialogVisible = false"
      @cancel="state.dialogVisible = false"
    />

    <!-- ToastMessage 组件测试 -->
    <ToastMessage ref="toastRef" />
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
