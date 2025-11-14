import host from "@/api/host";
import { getToken } from "@/utils/auth";
import { webSocketStore } from "../stores/webSocket";
import { v4 as uuidv4 } from "uuid";

const severApiRoute = {
  listBySzPatient: "vitalSign/patient/listBySz", // 生命体征-术中检测总览-患者列表
  detailBySzMonitorPatient: "vitalSign/patient/detailBySzMonitor", // 生命体征-术中检测总览-患者监护仪
};

class wsCs {
  ws = null;
  siResize = false; // 是否重连
  resizeTimeOut = null;

  constructor(data) {
    // 初始化保存页面
    if (data.hostRoute) {
      const uuid = uuidv4();
      this.sendObj = {
        type: "client",
        action: "connect",
        route: severApiRoute[data.hostRoute],
        uuid: uuid,
        data: data.seachData, //查询条件
      };
    }
    try {
      this.init();
    } catch (err) {
      console.error(err);
    }
  }

  init = () => {
    const tokenData = getToken();
    this.resizeTimeOut = null;
    this.siResize = true;
    this.ws = null;
    let textHost = host.replace("http", "ws") + "public/connect/ws";
    this.ws = new WebSocket(textHost, [tokenData.accessToken]);
    this.ws.onopen = this.onopen;
    this.ws.onmessage = this.onmessage;
    this.ws.onclose = this.onclose;
    this.ws.onerror = this.onerror;
  };

  close = () => {
    try {
      this.siResize = false;
      this.ws.close();
    } catch (err) {}
  };

  // WebSocket建立
  onopen = () => {
    console.log("WebSocket 连接已经建立");
    this.sendPatientId(JSON.stringify(this.sendObj)); // 初始发送参数
  };

  // 手动发送消息
  triggerSend = (data) => {
    let obj = JSON.parse(JSON.stringify(this.sendObj));
    obj.action = "reconnect"; //connect:此一次连接，reconnect：后面发送消息
    // 保存data参数
    obj.data = data;
    this.sendObj = obj;
    this.sendPatientId(JSON.stringify(this.sendObj)); // 发送参数
  };

  // 发送消息
  sendPatientId(sendTest) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      // console.log("发送的消息：", sendTest);
      this.ws.send(sendTest);
    } else {
      console.warn("WebSocket 尚未建立连接，无法发送参数。");
    }
  }

  // 收到服务器消息
  onmessage = (event) => {
    try {
      let data = JSON.parse(event.data);
      // console.log(data.data[1].wvart)
      // console.log(data.data[1].wvecghr)
      // console.log(data.data);
      
      if (data.data) {
        const atStore = webSocketStore(); //数据保存到状态机
        atStore.setDateil(data.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  // 连接关闭
  onclose = () => {
    console.log("WebSocket 连接已经关闭。");
    // this.resizeTimeOut = null;
    // if (this.siResize) {
    //   this.resizeTimeOut = setTimeout(() => {
    //     console.log('WebSocket 尝试重新连接');
    //     this.init();
    //   }, 30000);
    // }
  };

  // 连接错误
  onerror = (event) => {
    console.error("WebSocket 连接出现错误：", event);
  };
}

export default wsCs;
