import { getToken } from "@/utils/auth";
import host from "@/api/host";

/**
 * WebSocket 客户端类
 * 支持心跳保活、自动重连、消息类型处理
 */
class WebSocketClient {
  ws = null;
  enableReconnect = true; // 是否启用自动重连
  reconnectTimeout = null;
  heartbeatInterval = null;
  messageHandlers = {}; // 消息类型处理器
  testGroupId = null; // 检验组ID

  /**
   * @param {Object} options 配置选项
   * @param {string} options.testGroupId - 检验组ID（必填）
   * @param {Function} options.onMessage - 消息处理回调（可选）
   * @param {Object} options.handlers - 消息类型处理器映射（可选）
   */
  constructor(options = {}) {
    // 使用传入的 testGroupId
    this.testGroupId = options.testGroupId;
    this.messageHandlers = options.handlers || {};
    this.customOnMessage = options.onMessage;

    // console.log("=== WebSocket 初始化 ===");
    // console.log("TestGroupId:", this.testGroupId);

    if (!this.testGroupId) {
      // console.warn("WebSocket: 未提供 testGroupId，可能无法接收到消息");
    }

    try {
      this.init();
    } catch (err) {
      // console.error("WebSocket 初始化失败:", err);
    }
  }

  /**
   * 初始化 WebSocket 连接
   */
  init = () => {
    const tokenData = getToken();
    if (!tokenData || !tokenData.accessToken) {
      // console.error("WebSocket: 未找到有效的 token");
      return;
    }

    this.clearTimers();
    this.enableReconnect = true;

    // 构建 WebSocket URL，只携带 testGroupId
    // 从环境变量动态获取 host，自动替换 http/https 为 ws/wss
    const wsHost = host.replace("http://", "ws://").replace("https://", "wss://");
    const testGroupParam = this.testGroupId ? `testGroupId=${this.testGroupId}` : "";
    const wsUrl = `${wsHost}lis/ws?${testGroupParam}`;

    // console.log("=== WebSocket 连接信息 ===");
    // console.log("Host:", host);
    // console.log("WS Host:", wsHost);
    // console.log("URL:", wsUrl);
    // console.log("TestGroupId:", this.testGroupId);
    // console.log("Token 长度:", tokenData.accessToken.length);

    // Token 作为子协议传入（第二个参数）
    this.ws = new WebSocket(wsUrl, [tokenData.accessToken]);
    // this.ws = new WebSocket(wsUrl, tokenData.accessToken);
    this.ws.onopen = this.onopen;
    this.ws.onmessage = this.onmessage;
    this.ws.onclose = this.onclose;
    this.ws.onerror = this.onerror;
  };

  /**
   * 关闭连接
   */
  close = () => {
    try {
      this.enableReconnect = false;
      this.clearTimers();
      if (this.ws) {
        this.ws.close();
      }
    } catch (err) {
      // console.error("WebSocket 关闭失败:", err);
    }
  };

  /**
   * 清除定时器
   */
  clearTimers = () => {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  };

  /**
   * 启动心跳机制（每30秒发送一次）
   */
  startHeartbeat = () => {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send("ping");
        // console.log("WebSocket: 发送心跳");
      }
    }, 30000); // 30秒
  };

  /**
   * 连接建立成功
   */
  onopen = () => {
    // console.log("WebSocket 连接已建立");
    this.startHeartbeat();
  };

  /**
   * 注册消息处理器
   * @param {string} type - 消息类型
   * @param {Function} handler - 处理函数
   */
  on = (type, handler) => {
    this.messageHandlers[type] = handler;
  };

  /**
   * 移除消息处理器
   * @param {string} type - 消息类型
   */
  off = (type) => {
    delete this.messageHandlers[type];
  };

  /**
   * 收到服务器消息
   */
  onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      // console.log("WebSocket 收到消息:", message);

      // 调用自定义消息处理回调
      if (this.customOnMessage) {
        this.customOnMessage(message);
      }

      // 根据消息类型分发处理
      this.handleMessage(message);
    } catch (err) {
      // console.error("WebSocket 消息处理失败:", err);
    }
  };

  /**
   * 处理不同类型的消息
   */
  handleMessage = (message) => {
    const { type, data } = message;

    switch (type) {
      case "MICROBE_DATA_UPDATE":
        // console.log("微生物检验数据更新通知:", data);
        this.executeHandler("MICROBE_DATA_UPDATE", data);
        break;

      case "SAMPLE_IMAGE_UPDATE":
        // console.log("样本图片更新通知:", data);
        this.executeHandler("SAMPLE_IMAGE_UPDATE", data);
        break;

      case "GENERAL_DATA_UPDATE":
        // console.log("常规检验数据更新通知:", data);
        this.executeHandler("GENERAL_DATA_UPDATE", data);
        break;

      case "TAT_TIMEOUT":
        // console.log("TAT超时通知:", data);
        this.executeHandler("TAT_TIMEOUT", data);
        break;

      case "HEARTBEAT":
        // console.log("收到心跳消息", data);
        // 心跳响应，无需处理
        break;

      default:
        // console.warn("未知的消息类型:", type);
        this.executeHandler("UNKNOWN", message);
    }
  };

  /**
   * 执行注册的处理器
   */
  executeHandler = (type, data) => {
    const handler = this.messageHandlers[type];
    if (handler && typeof handler === "function") {
      try {
        handler(data);
      } catch (err) {
        // console.error(`消息处理器执行失败 [${type}]:`, err);
      }
    }
  };

  /**
   * 连接关闭
   */
  onclose = () => {
    // console.log("WebSocket 连接已关闭");
    this.clearTimers();

    // 自动重连
    if (this.enableReconnect) {
      this.reconnectTimeout = setTimeout(() => {
        // console.log("WebSocket 尝试重新连接...");
        this.init();
      }, 3000); // 3秒后重连
    }
  };

  /**
   * 连接错误
   */
  onerror = (event) => {
    // console.error("WebSocket 连接出现错误:", event);
  };

  /**
   * 更新检验组ID并重新连接（用户切换检验组时调用）
   * @param {string} newTestGroupId - 新的检验组ID
   */
  updateTestGroupId = (newTestGroupId) => {
    if (this.testGroupId !== newTestGroupId) {
      // console.log(`切换检验组: ${this.testGroupId} -> ${newTestGroupId}`);
      this.testGroupId = newTestGroupId;
      this.close();
      setTimeout(() => {
        this.enableReconnect = true;
        this.init();
      }, 100);
    }
  };
}

export default WebSocketClient;
