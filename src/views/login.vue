<script setup>
import { ref, reactive, onMounted, computed, onBeforeUnmount } from "vue";
import { login, basic_baseOrg_getOptionByJobNo, getQrCode, getQrType } from "@/api/api";
import { ElMessage } from "element-plus";
import JSEncrypt from "jsencrypt";
import { useSso } from "@/stores/sso";
import { setRouter, setToken } from "@/utils/auth";
import router from "@/router";

const hospitalName = import.meta.env.VITE_PUBLIC_NAME;
const qrPlaceholder = "/assets/image/scanCode.jpg";
// 调试和qa环境注入默认登录信息
const isDebug = ["development", "qa"].includes(import.meta.env.MODE);
const sign = new JSEncrypt();
const PUBLIC_KEY = "MIGJAoGBAJ6+M8xt58isp+AbpvRLxZ8AnhI3LeLL6kw1mCVE7P1+U+Dp7IX0XBinuz2/vZO3YOASoK1lpDjUsnpPWp0uzHXgQ2OCZjiMBXxS/XY0DzC6QDwH4G8do5ncv1ZCIo1te+SAZ93/kSiy+MlKkJBOAO3ZYFNWkmNFUP1iLQJvwt/bAgMBAAE=";
sign.setPublicKey(PUBLIC_KEY);

const store_sso = useSso();
const isLogin = computed(() => {
  return !!store_sso.ssoData.accessToken;
});
const state = reactive({
  getQrTypeInterval: null,
  loginType: 1, // 1-密码登录 2-二维码登录
  caData: {
    hospital_code: "",
    objectId: "",
    base64: ""
  },
  jgList: [],
  loginData: {
    password: isDebug ? "123456" : "",
    username: isDebug ? "51000" : "",
    org_id: ""
  }
});

const loginFn = () => {
  if (!state.loginData.password) {
    ElMessage({ type: "warning", message: "请输入密码" });
    return;
  }
  if (!state.loginData.username) {
    ElMessage({ type: "warning", message: "请输入工号" });
    return;
  }
  if (!state.loginData.org_id) {
    ElMessage({ type: "warning", message: "请选择院区" });
  }
  login({
    password: state.loginData.password,
    username: state.loginData.username,
    orgId: state.loginData.org_id
  });
};

// 停止扫码轮询
const stopQrPoll = () => {
  if (state.getQrTypeInterval) {
    clearInterval(state.getQrTypeInterval);
    state.getQrTypeInterval = null;
  }
};
const handleChangeLoginType = (type) => {
  if (type == 1) {
    stopQrPoll();
    state.loginType = 1;
    state.caData.hospital_code = "";
    state.caData.objectId = "";
    state.caData.base64 = "";
    state.loginData.org_id = "";
    state.jgList = [];
    if (state.loginData.username) {
      basic_baseOrg_getOptionByJobNo({ username: state.loginData.username }).then((data) => {
        state.jgList = data.data || [];
      });
    }
  }
  if (type == 2) {
    state.loginType = type;
    getCaOrgList();
  }
};
// 当前选中院区的机构名称
const getCaOrgName = () => {
  const item = state.jgList.find((row) => row.id == state.caData.hospital_code);
  return item ? item.orgName : "";
};
// 格式化二维码 base64 地址
const formatQrImg = (qrCode) => {
  if (!qrCode) return "";
  if (qrCode.indexOf("data:") == 0) return qrCode;
  return `data:image/png;base64,${qrCode}`;
};
// 二维码加载失败时回退占位图
const onQrImgError = (e) => {
  if (e.target.src.indexOf(qrPlaceholder) == -1) {
    state.caData.base64 = "";
    e.target.src = qrPlaceholder;
  }
};
const handleSelectYq = async () => {
  if (!state.caData.hospital_code) return ElMessage.warning("请选择院区");
  const orgName = getCaOrgName();

  state.caData.objectId = "";
  state.caData.base64 = "";

  stopQrPoll();

  await getQrCode({ hospitalCode: state.caData.hospital_code, orgName })
    .then((res) => {
      const { objectId, qrCode } = res.data;
      if (objectId && qrCode) {
        state.caData.objectId = objectId;
        state.caData.base64 = formatQrImg(qrCode);
      }
    })
    .catch(() => {});

  if (state.caData.objectId && state.caData.base64) {
    state.getQrTypeInterval = setInterval(getQrTypeFn, 2000);
  }
};

const getQrTypeFn = () => {
  if (state.loginType != 2) return;
  getQrType({
    objectId: state.caData.objectId,
    hospitalCode: state.caData.hospital_code
  })
    .then((res) => {
      if (state.loginType != 2) return;
      if (res.code == 200 && res.data) {
        stopQrPoll();
        setToken({ ...res.data, access_token: res.data.access_token || res.data.token });
        setRouter().then(() => {
          router.push({ path: "/" });
        });
      }
    })
    .catch((err) => {
      console.error("二维码验证失败:", err);
    });
};
// 密码登录：按工号获取院区
const getOrgList = () => {
  if (!state.loginData.username) {
    ElMessage({ type: "warning", message: "请输入工号" });
    return;
  }
  basic_baseOrg_getOptionByJobNo({ username: state.loginData.username }).then((data) => {
    state.jgList = data.data || [];
    state.caData.hospital_code = data.data[0]?.id;
  });
};
// 扫码登录：切换时获取全部院区
const getCaOrgList = () => {
  basic_baseOrg_getOptionByJobNo({}).then((data) => {
    state.jgList = data.data || [];
    state.caData.hospital_code = data.data[0]?.id;
    if (state.caData.hospital_code) handleSelectYq();
  });
};
onMounted(() => {
  if (isLogin) {
    router.push({ path: "/" });
  }
});
onBeforeUnmount(() => {
  stopQrPoll();
});
</script>

<template>
  <div class="login-container">
    <div class="login-spacer"></div>

    <div class="logo-title">
      <img src="/assets/image/login_logo.png" alt="logo" />
      {{ hospitalName }}
    </div>

    <div class="login-form-wrapper">
      <!-- 密码登录 -->
      <div v-if="state.loginType == 1" class="login-form password-login">
        <img src="/assets/image/scanCode.jpg" alt="扫码登录" style="position: absolute; top: 16px; right: 16px; width: 48px; cursor: pointer" @click="handleChangeLoginType(2)" />
        <div class="login-header">
          <img src="/assets/image/logo.png" alt="系统logo" />
          区域检验系统
        </div>

        <el-input @blur="getOrgList" size="large" placeholder="请输入工号" v-model="state.loginData.username" class="form-input" />
        <el-input size="large" placeholder="请输入密码" type="password" v-model="state.loginData.password" show-password class="form-input" />
        <el-select filterable size="large" v-model="state.loginData.org_id" placeholder="请选择院区" clearable class="form-input">
          <el-option v-for="(item, ind) in state.jgList" :key="ind" :label="item.orgName" :value="item.id" />
        </el-select>

        <div class="login-button-wrapper">
          <el-button size="large" type="primary" @click="loginFn" class="login-button">
            登录
            <el-icon :size="18"><Right /></el-icon>
          </el-button>
        </div>
      </div>

      <!-- 二维码登录 -->
      <div v-if="state.loginType == 2" class="login-form qrcode-login">
        <el-select v-model="state.caData.hospital_code" @change="handleSelectYq" class="mb-5" placeholder="请选择院区">
          <el-option v-for="(item, ind) in state.jgList" :key="ind" :label="item.orgName" :value="item.id" />
        </el-select>
        <img class="qrcode-image" :src="state.caData.base64 || qrPlaceholder" alt="二维码" @error="onQrImgError" />
        <el-button @click="handleChangeLoginType(1)" type="primary" class="back-button">返回密码登录</el-button>
      </div>
    </div>

    <div class="footer-text">技术支持：新疆众友信息科技有限公司</div>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 12px 24px 18px;
  background: url("/assets/image/loginbg_ls.png") center center no-repeat;
  background-size: 100% auto;

  .login-spacer {
    flex: 1;
  }

  .logo-title {
    position: fixed;
    left: 32px;
    top: 32px;
    display: flex;
    align-items: center;
    color: rgba(0, 0, 0, 0.9);
    font-family: "PingFang SC";
    font-size: 20px;
    font-weight: 600;
    line-height: 28px;

    img {
      width: 28px;
      margin-right: 12px;
    }
  }

  .login-form-wrapper {
    position: fixed;
    right: 11%;
    top: 0;
    display: flex;
    align-items: center;
    height: 100%;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    border-radius: 14px;
    position: relative;
    overflow: hidden;

    &.password-login {
      width: 482px;
      padding: 92px 36px 117px;
      background: linear-gradient(165.52deg, rgba(255, 255, 255, 0.72) -0.18%, rgba(255, 255, 255, 0.81) 47.11%, rgba(255, 255, 255, 0.72) 60.8%, rgba(255, 255, 255, 0.8) 89.1%);

      .login-header {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-bottom: 77px;
        color: #333;
        text-align: center;
        font-family: "PingFang SC";
        font-size: 24px;
        font-style: normal;
        font-weight: 500;
        line-height: 32px; /* 133.333% */
        letter-spacing: 1px;

        img {
          width: 40px;
          height: 30px;
        }
      }

      .form-input {
        margin-bottom: 12px;
      }

      .login-button-wrapper {
        text-align: center;
        margin-top: 48px;
      }

      .login-button {
        width: 100%;
        font-size: 16px;

        :deep(span) {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
      }
    }

    &.qrcode-login {
      width: 442px;
      padding: 40px 60px 140px;
      background: white;

      .qrcode-image {
        width: 100%;
      }

      .back-button {
        margin-top: 22px;
      }
    }
  }

  :deep(.el-select__wrapper),
  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    border-bottom: 1px solid var(--el-border-color) !important;
    background: transparent;
  }

  .footer-text {
    color: #333;
    text-align: center;
    font-family: "PingFang SC";
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: 20px; /* 125% */
  }
}
</style>
