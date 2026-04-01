<template>
  <div ref="containerRef" class="w-full h-full">
    <IFrame :src="url" :loading="loading" :key="iframeKey" />

    <Dialog v-model:show="flag" v-if="flag" :data="data" :width="dialogWidth" :type="dialogType" :title="dialogTitle"
      @close="flag = false" @sure="handleSure" />
  </div>
</template>

<script setup>
import IFrame from "@/components/iFrame/index.vue";
import Dialog from "./components/dialog.vue"

import { getBiAuth } from "@/api/public";
import { ref, watch, onMounted, computed, onUnmounted, nextTick } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";

// 接收 props（优先级高于 route.query）
const props = defineProps({
  pageId: { type: String, default: "" },
  host: { type: String, default: "" },
  layout: { type: String, default: "waterfall" },
  waterfallMode: { type: String, default: "" }
});

const route = useRoute();
const loading = ref(true);
const url = ref("");
const iframeKey = ref(0);

const data = ref()
const flag = ref(false)
const dialogWidth = ref()
const dialogType = ref()
const dialogTitle = ref()

// 容器引用和尺寸
const containerRef = ref(null);
const containerSize = ref({ width: 0, height: 0 });

// 合并 props 和 route.query，props 优先
const queryParams = computed(() => ({
  pageId: props.pageId || route.query.pageId,
  host: props.host || route.query.host,
  layout: props.layout || route.query.layout,
  waterfallMode: props.waterfallMode || route.query.waterfallMode
}));

/**
 * 获取完整的 host URL
 * 如果 host 已包含协议（http:// 或 https://），直接返回
 * 否则默认添加 http:// 前缀
 * @param {string} host - 配置的 host，格式可能是 "10.0.15.33:32660" 或 "http://10.0.15.33:32660"
 * @returns {string} - 完整的 URL（带协议），例如 "http://10.0.15.33:32660"
 */
function getFullHostUrl(host) {
  if (host.startsWith('http://') || host.startsWith('https://')) {
    return host;
  }
  return `http://${host}`;
}

/**
 * 更新容器尺寸
 */
const updateContainerSize = () => {
  if (containerRef.value) {
    containerSize.value = {
      width: containerRef.value.offsetWidth,
      height: containerRef.value.offsetHeight
    };
    console.log('容器尺寸:', containerSize.value);
  }
};

/**
 * 获取BI系统的认证码并设置iframe的URL
 */
const getAuthCode = async () => {
  console.log('=== getAuthCode 开始执行 ===');

  // 获取容器尺寸
  await nextTick();
  updateContainerSize();

  const { width, height } = containerSize.value;
  console.log('当前容器宽度:', width, '高度:', height);

  // 测试：使用本地测试页面
  // url.value = '/test-iframe.html';
  loading.value = false;
  console.log('使用测试页面:', url.value);
  try {
    const res = await getBiAuth();

    const environment = import.meta.env.VITE_APP_ENV;
    console.log('环境变量 VITE_APP_ENV:', environment);
    console.log('queryParams:', queryParams.value);

    let originUrl;

    if (environment === "development") {
      // 开发环境：使用固定地址
      originUrl = "http://10.0.15.33:32006";
      // originUrl = "http://localhost";
      // originUrl = "http://192.168.3.227:80";
      console.log('开发环境，使用固定地址:', originUrl);
    } else {
      // 生产环境
      if (queryParams.value.host) {
        // 使用配置的 host
        originUrl = getFullHostUrl(queryParams.value.host);
        console.log('生产环境，使用配置的 host:', originUrl);
      }
    }

    console.log('最终 originUrl:', originUrl);

    if (queryParams.value.layout === "waterfall" && queryParams.value.waterfallMode === "form" || queryParams.value.layout === "form") {
      // 报表PC模式
      url.value = `${originUrl}/report/preview/${queryParams.value.pageId}?iframeParams={"authToken":"${res.token}"}&width=${width}&height=${height}&orgId=${res.orgId}`;
      console.log('使用报表PC模式');
    } else if (queryParams.value.layout === "waterfall") {
      url.value = `${originUrl}/bi/preview/new/${queryParams.value.pageId}?iframeParams={"authToken":"${res.token}"}&width=${width}&height=${height}&orgId=${res.orgId}`;
      console.log('使用新BI预览模式');
    } else if (queryParams.value.layout === "mobile") {
      url.value = `${originUrl}/mobile/preview/${queryParams.value.pageId}?iframeParams={"authToken":"${res.token}"}&width=${width}&height=${height}&orgId=${res.orgId}`;
      console.log('使用移动端预览模式');
    } else {
      url.value = `${originUrl}/bi/preview/${queryParams.value.pageId}?iframeParams={"authToken":"${res.token}"}&width=${width}&height=${height}&orgId=${res.orgId}`;
      console.log('使用老BI预览模式');
    }

    console.log('=== 最终生成的 iframe URL ===');
    console.log(url.value);
    console.log('=== URL 长度:', url.value.length, '字符 ===');

    loading.value = false;
  } catch {
    console.error('=== getAuthCode 执行失败 ===');
    loading.value = false;
  }
};

// 监听bi发送的iframe回调
const handleBiIframeCallback = (event) => {
  // 这里可以处理BI系统发送给iframe的消息
  console.log("收到BI iframe 回调:", event.data);

  // 检查消息类型
  if (event.data && event.data.type === 'BI_GROUP_BUTTON_DIALOG') {
    const dialogData = event.data.data

    console.log('收到 BI 按钮弹窗消息:', dialogData)
    dialogType.value = event.data.data.projectInfo
    if (
      dialogType.value === 'sjzpxmhgl' ||
      dialogType.value === 'snzpxmkzl' ||
      dialogType.value === 'sjzpxmcjl' ||
      dialogType.value === 'jyxmtdpjffsyl'
    ) {
      dialogWidth.value = '85%'
      dialogTitle.value = '设置统计信息'

    } else if (dialogType.value === 'wjztbjsl') {
      dialogTitle.value = '危急值通报事件'
      dialogWidth.value = '25%'
    } else {
      ElMessage.warning('未收到【智绘系统】传递的项目信息')
      return
    }

    data.value = dialogData
    flag.value = true
  }
};

const handleSure = (data) => {
  flag.value = false;

  // 向 iframe 发送消息
  const iframeElement = document.querySelector('iframe');
  if (iframeElement && iframeElement.contentWindow) {
    const message = {
      type: 'LIS_IFRAME_SAVE',
      data: {} // 可以传递需要的数据
    };

    // 发送消息到 iframe
    // targetOrigin 应该设置为 iframe 的实际域名，'*' 表示任意域名（生产环境建议指定具体域名）
    iframeElement.contentWindow.postMessage(message, '*');

    console.log('向 iframe 发送消息:', message);
  } else {
    console.error('未找到 iframe 元素');
  }
}

// 监听路由参数和 props 变化
watch(
  () => [queryParams.value.pageId, props.pageId],
  () => {
    loading.value = true;
    iframeKey.value++; // 增加key值强制组件重新渲染
    getAuthCode();
  }
);

onMounted(() => {
  getAuthCode();

  window.addEventListener("message", handleBiIframeCallback);

  // 监听窗口大小变化
  window.addEventListener("resize", updateContainerSize);
});

onUnmounted(() => {
  window.removeEventListener("message", handleBiIframeCallback);
  window.removeEventListener("resize", updateContainerSize);
})
</script>

<style scoped></style>
