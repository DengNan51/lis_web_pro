import { ref } from "vue";
import { defineStore } from "pinia";
import { getToken } from "@/utils/auth";
import host from "@/api/host";
import { scanNodeTimeout } from "@/api/server/ybjy/ybjy_left_yb.js";

// 节点超时专用全局连接，与样本检验的检验组连接独立运行。
export const useLisWebSocket = defineStore("lisWebSocket", () => {
  const enabled = ref(false);
  const subscribers = new Set();
  let socket = null;
  let heartbeatTimer = null;
  let reconnectTimer = null;
  let closingForReset = false;
  let sessionVersion = 0;
  let dataVersion = 0;

  // 实时推送与主动扫描使用同一个入口，退出登录后不再投递旧消息。
  const notify = (data) => {
    const messageVersion = sessionVersion;
    subscribers.forEach((handler) => {
      Promise.resolve().then(() => {
        if (!enabled.value || messageVersion != sessionVersion || !subscribers.has(handler)) return;
        return handler(data);
      }).catch((error) => console.error("节点超时消息处理失败:", error));
    });
  };

  // 首次连接和重连成功后扫描，仅展示当前用户所属检验组的超时。
  const scanCurrentTimeouts = async (connectedSocket) => {
    const requestVersion = sessionVersion;
    const requestDataVersion = dataVersion;
    try {
      const res = await scanNodeTimeout();
      if (!enabled.value || requestVersion != sessionVersion || socket != connectedSocket) return;
      // 扫描期间收到更新的 WS 列表后，丢弃较早扫描的结果。
      if (requestDataVersion != dataVersion) return;
      if (res.code != 200) return;
      notify({ records: res.data.records.filter((record) => record.inMyGroup == true) });
    } catch (error) {
      if (enabled.value && requestVersion == sessionVersion) console.error("节点超时扫描失败:", error);
    }
  };

  // 关闭连接或退出登录时同时清理心跳与重连任务。
  const clearTimers = () => {
    clearInterval(heartbeatTimer);
    clearTimeout(reconnectTimer);
    heartbeatTimer = null;
    reconnectTimer = null;
  };

  // 全局地址不携带检验组或用户参数，身份由 Token 子协议确定。
  const connect = () => {
    if (!enabled.value || (socket && socket.readyState != WebSocket.CLOSED)) return;
    const tokenData = getToken();
    if (!tokenData?.accessToken) return;
    clearTimers();
    const wsHost = host.replace("http://", "ws://").replace("https://", "wss://");
    const connectedSocket = new WebSocket(`${wsHost}lis/ws/global`, [tokenData.accessToken]);
    socket = connectedSocket;
    closingForReset = false;
    let scanRequested = false;

    connectedSocket.onopen = () => {
      if (!enabled.value || socket != connectedSocket || closingForReset) return;
      heartbeatTimer = setInterval(() => {
        if (connectedSocket.readyState == WebSocket.OPEN) connectedSocket.send("ping");
      }, 30000);
    };

    connectedSocket.onmessage = (event) => {
      if (!enabled.value || socket != connectedSocket || closingForReset) return;
      try {
        const message = JSON.parse(event.data);
        if (message.type == "CONNECT_SUCCESS" && !scanRequested) {
          scanRequested = true;
          void scanCurrentTimeouts(connectedSocket);
        }
        if (message.type == "NODE_TIMEOUT") {
          dataVersion += 1;
          notify(message.data);
        }
      } catch (error) {
        console.error("全局 WS 消息解析失败:", error);
      }
    };

    connectedSocket.onclose = () => {
      if (socket != connectedSocket) return;
      clearTimers();
      socket = null;
      const wasReset = closingForReset;
      closingForReset = false;
      if (!enabled.value) return;
      // 退出后立即重新登录时，等待旧连接关闭再连接新会话。
      if (wasReset) connect();
      else reconnectTimer = setTimeout(connect, 3000);
    };

    connectedSocket.onerror = (error) => {
      if (enabled.value && socket == connectedSocket) console.error("全局 WS 连接错误:", error);
    };
  };

  // 同一应用内重复启动复用现有全局连接。
  const start = () => {
    enabled.value = true;
    connect();
  };

  // 组件取消订阅不会关闭全局连接。
  const subscribe = (handler) => {
    subscribers.add(handler);
    return () => subscribers.delete(handler);
  };

  // 退出登录使旧扫描请求和消息失效，并禁止自动重连。
  const reset = () => {
    sessionVersion += 1;
    enabled.value = false;
    clearTimers();
    if (socket && socket.readyState != WebSocket.CLOSED) {
      closingForReset = true;
      socket.close();
    }
  };

  return { enabled, start, subscribe, reset };
});
