<script setup>
import { ref, reactive, onMounted, computed, onBeforeUnmount } from "vue";
import {
  login,
  basic_baseOrg_getOptionByJobNo,
  getQrCode,
  getQrType,
} from "@/api/api";
import { ElMessage } from "element-plus";
import JSEncrypt from "jsencrypt";
import { useSso } from "@/stores/sso";
import { setRouter } from "@/utils/auth";
import router from "@/router";
var hospitalName = import.meta.env.VITE_PUBLIC_NAME;
var sign = new JSEncrypt();
//公钥
var PUBLIC_KEY =
  "MIGJAoGBAJ6+M8xt58isp+AbpvRLxZ8AnhI3LeLL6kw1mCVE7P1+U+Dp7IX0XBinuz2/vZO3YOASoK1lpDjUsnpPWp0uzHXgQ2OCZjiMBXxS/XY0DzC6QDwH4G8do5ncv1ZCIo1te+SAZ93/kSiy+MlKkJBOAO3ZYFNWkmNFUP1iLQJvwt/bAgMBAAE=";
//加密
sign.setPublicKey(PUBLIC_KEY);
const store_sso = useSso();
let isLogin = computed(() => {
  return !!store_sso.ssoData.accessToken;
});
const state = reactive({
  getQrTypeInterval: null,
  loginType: 1, //1 密码 2 二维码
  caData: {
    hospital_code: "",
    objectId: "",
    base64: "",
  },
  jgList: [],
  loginData: {
    password: "admin123",
    username: "admin",
    org_id: "",
  },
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
    return;
  }
  login({
    password: state.loginData.password, // sign.encrypt(state.loginData.password),
    username: state.loginData.username,
    medinsId: state.loginData.org_id.split("&")[0],
  });
};
// const setHospitCode = (data) => {
//   let hospitalCode = data.split("&")[1];
//   localStorage.setItem("hospitalCode", hospitalCode);
// };
const handleChangeLoginType = (type) => {
  if (type == 1) {
    clearInterval(state.getQrTypeInterval);
    state.loginType = 1;
    state.caData.hospital_code = ''
    state.caData.objectId = ''
    state.caData.base64 = ''
  }
  if (type == 2) {
    state.loginType = type
    if (!state.caData.hospital_code) return ElMessage.warning("请选择院区");
    handleSelectYq()
  }
}
const handleSelectYq = async () => {
  console.log('state.caData.hospital_code',state.caData.hospital_code)
  if (!state.caData.hospital_code) return ElMessage.warning("请选择院区");
  // 清空二维码
  state.caData.objectId = ''
  state.caData.base64 = ''
  // 清空定时器
  if (state.getQrTypeInterval) clearInterval(state.getQrTypeInterval);
  // 生成二维码
  await getQrCode({ hospitalCode: state.caData.hospital_code }).then((res) => {
    state.caData.objectId = res.data.object_id;
    state.caData.base64 = `data:image/png;base64,${res.data.qr_code}`;
  });

  if (state.caData.objectId && state.caData.base64) {
    state.getQrTypeInterval = setInterval(getQrTypeFn, 2000);
  }
};
const getQrTypeFn = () => {
  getQrType({
    // hospitalId:import.meta.env.VITE_CA_HOSPITAL_ID,
    object_id: state.caData.objectId,
    hospitalCode: state.caData.hospital_code,
  })
    .then((res) => {
      if (res.code == 200) {
        clearInterval(state.getQrTypeInterval);
        console.log(res.result);
      }
    })
    .catch((err) => {
      console.log(err);
    });
};
const getOrgList = () => {
  if (!state.loginData.username) {
    ElMessage({ type: "warning", message: "请输入工号" });
    return;
  }
  basic_baseOrg_getOptionByJobNo({username:state.loginData.username}).then((data) => {
    console.log(data)
    state.jgList = data.data || [];
    state.caData.hospital_code=data.data[0]?.medinsId
  });
};
onMounted(() => {
  if (isLogin) {
    router.push({ path: "/sy" });
  }
  getOrgList();
});
onBeforeUnmount(() => {
  clearInterval(state.getQrTypeInterval);
});
</script>

<template>
  <div class="ssmz_login_out ">
    <!-- <div class="ui-flex ui-cont-center">
      <span class="ui-size-22 ui-font-bold ui-mgr-12">{{ hospitalName }}</span>
      <span style="color: #666666">XINJIANG </span>
      <span
        style="
          width: 6px;
          height: 6px;
          background: #d9d9d9;
          border-radius: 6px;
          margin: 0 8px;
        "
      ></span>
    </div> -->
    <!-- <div
      class="ui-flex ui-flex-1 ui-cont-center"
      style="width: 60%; margin-left: 20px"
    >
      <div class="ui-flex-7 ssmz_login_bgimg">
       
      </div>
    </div> -->
    <div class="ui-flex ui-flex-1 ui-cont-center" ></div>
    <div
      class="ui-flex ui-cont-center"
      style="position: fixed; right: 15%; height: 100%;top:0;"
    >
      <div
        v-if="state.loginType == 1"
        class="ui-flex-column"
        style="
          width: 482px;
          background: linear-gradient(165.52deg, rgba(255, 255, 255, 0.72) -0.18%, rgba(255, 255, 255, 0.81) 47.11%, rgba(255, 255, 255, 0.72) 60.8%, rgba(255, 255, 255, 0.8) 89.1%);
          padding: 92px 26px 117px 26px;
          border-radius: 14px;
          position: relative;
          overflow: hidden;
        "
      >
        <!-- <img
          @click="handleChangeLoginType(2)"
          src="/assets/image/scanCode.jpg"
          width="50px"
          class="ui-cous"
          style="position: absolute; right: 5px; top: 5px"
        /> -->
        <div style="font-size: 24px; color: #333333; text-align: center; margin-bottom: 59px;display: flex;justify-content: center;align-items: center;">
          <img src="/assets/image/logo.png" alt="" style="width: 40px; height: 30px;">
          医保智能审核平台
        </div>
        <!-- <div
          style="
            font-size: 20px;
            color: #3562ec;
            text-align: center;
            margin-bottom: 30px;
            margin-top: 10px;
          "
        >
          登录
        </div> -->
        <el-input
          @blur="getOrgList"
          size="large"
          placeholder="请输入工号"
          style="margin-bottom: 12px"
          v-model="state.loginData.username"
        ></el-input>
        <el-input
          size="large"
          placeholder="请输入密码"
          type="password"
          style="margin-bottom: 12px"
          v-model="state.loginData.password"
        ></el-input>
        <el-select
          filterable
          size="large"
          v-model="state.loginData.org_id"
          placeholder="请选择院区"
          clearable
       
        >
          <el-option
            v-for="(item, ind) in state.jgList"
            :key="ind"
            :label="item.medinsName"
            :value="item.medinsId"
          ></el-option>
        </el-select>
        <div style="text-align: center; margin-top: 48px">
          <el-button
            size="large"
            type="primary"
            @click="loginFn"
            style="width: 100%; display: flex"
            class="btnloginout"
          >
            登录<el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
      <div
        v-if="state.loginType == 2"
        class="ui-flex-column"
        style="
          width: 442px;
          background: white;
          padding: 40px 60px 140px 60px;
          border-radius: 14px;
          position: relative;
          overflow: hidden;
        "
      >
        <el-select
          v-model="state.caData.hospital_code"
          @change="handleSelectYq"
          class="mb-5"
          placeholder="请选择院区"
        >
          <el-option
            v-for="(item, ind) in state.jgList"
            :key="ind"
            :label="item.medinsName"
            :value="item.medinsId"
          ></el-option>
        </el-select>
        <img
          width="100%"
          :src="
            state.caData.base64
              ? state.caData.base64
              : '/assets/image/scanCode.jpg'
          "
        />
        <el-button
          @click="handleChangeLoginType(1)"
          type="primary"
          class="mt-[22px]"
          >返回密码登录</el-button
        >
      </div>
    </div>
    <div class="ui-font-center ui-size-14" style="color: #262626">
       技术支持：新疆众友信息科技有限公司
    </div>
  </div>
</template>

<style lang="scss">
.ssmz_login_out {
  margin: 0;
  display: flex;
  flex-direction: column;

  width: 100%;
  height: 100%;
  padding: 12px 24px 18px 24px;

  background: url("/assets/image/login.png") center center no-repeat;
  background-size: 100% auto;
  .btnloginout {
    span {
      display: flex;
      justify-content: space-between;
      width: 100%;
    }
  }
  .el-select__wrapper,
  .el-input__wrapper {
    box-shadow: 0 0 0 0 inset !important;
    border-bottom: 1px solid var(--el-border-color) !important;
    background: rgba(1,1,1,0);
  }
  // .ssmz_login_bgimg {
  //   height: 100%;
  //   background: url("/assets/image/login.png") center center no-repeat;
  //   background-size: 100% auto;
  // }
}
</style>
