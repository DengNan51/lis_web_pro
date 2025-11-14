import host from "@/api/host";
import { getToken } from "@/utils/auth";
//store
import { useAnesthesiaStore } from "@/stores/anesthesiaStore";

class wsCs {
  ws = null;
  siResize = false; //是否重连
  resizeTimeOut = null;
  constructor(data: { url: string }) {
    try {
      this.init();
    } catch (err) { }
  }
  init = () => {
    const tokenData = getToken();
    this.resizeTimeOut = null;
    this.siResize = true;
    this.ws = null;
    this.ws = new WebSocket(
      host.replace("http", "ws") + "patient/ws/anesthesiaRecord/ws",
      [tokenData.accessToken]
    );
    this.ws.onopen = this.onopen;
    this.ws.onmessage = this.onmessage;
    this.ws.onclose = this.onclose;
    this.ws.onerror = this.onerror;
    // console.log("开始长连接");
  };
  send = (data) => {
    this.ws.send("ddd");
  };
  close = () => {
    try {
      this.siResize = false;
      this.ws.close();
    } catch (err) { }
  };
  //WebSocket建立
  onopen = () => {
    console.log("WebSocket 连接已经建立。");
  };
  //收到服务器消息
  onmessage = (event) => {
    try {
      let datastr = JSON.parse(event.data).data;
      let data = JSON.parse(datastr) || null;
      if (data) {
        const atStore = useAnesthesiaStore();
        atStore.setUrgentData(data);
        console.log("去做实时更新");
      }
    } catch (err) {
      console.log(err);
    }
  };
  //连接关闭
  onclose = () => {
    console.log("WebSocket 连接已经关闭。");
    this.resizeTimeOut = null;
    if (this.siResize) {
      this.resizeTimeOut = setTimeout(() => {
        this.init();
      }, 30000);
    }
  };
  //连接错误
  onerror = (event) => {
    console.error("WebSocket 连接出现错误：", event);
  };
}
export default wsCs;
