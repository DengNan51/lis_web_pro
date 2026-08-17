import { http } from "@/api/index";

// 查询外送样本明细
export const ybws_getDeliveryList = (data) => {
  return http.request("post", "/delivery/list", {
    data: data
  });
};

// 查询外送包裹列表
export const ybws_getDeliveryPackageList = (data) => {
  return http.request("post", "/delivery/packageList", {
    data: data
  });
};

// 查询接收包裹列表
export const ybws_getReceivePackageList = (data) => {
  return http.request("post", "/delivery/receivePackageList", {
    data: data
  });
};

// 查询打包弹窗样本明细
export const ybws_getDeliveryPackageQuery = (data) => {
  return http.request("post", "/delivery/packageQuery", {
    data: data
  });
};

// 根据打包检索条码号查询样本
export const ybws_getDeliveryPackageQueryByBar = (data) => {
  return http.request("post", "/delivery/packageQueryByBar", {
    data: data
  });
};

// 确认样本打包
export const ybws_saveDeliveryPackage = (data) => {
  return http.request("post", "/delivery/packageSave", {
    data: data
  });
};

// 取消包裹打包
export const ybws_cancelDeliveryPackage = (data) => {
  return http.request("post", "/delivery/packageCancel", {
    data: data
  });
};

// 批量取消样本外送
export const ybws_cancelDelivery = (data) => {
  return http.request("post", "/delivery/deliveryCancel", {
    data: data
  });
};

// 查询运送单详情
export const ybws_getDeliveryDeliveryList = (data) => {
  return http.request("post", "/delivery/deliveryList", {
    data: data
  });
};

// 根据条码号查询并添加运送单
export const ybws_getDeliveryDeliveryListAdd = (data) => {
  return http.request("post", "/delivery/deliveryListAdd", {
    data: data
  });
};

// 保存外送单
export const ybws_saveDelivery = (data) => {
  return http.request("post", "/delivery/deliverySave", {
    data: data
  });
};

// 保存并确认外送
export const ybws_saveDeliverySend = (data) => {
  return http.request("post", "/delivery/deliverySaveSend", {
    data: data
  });
};

// 查询样本接收列表
export const ybws_getReceiveList = (data) => {
  return http.request("post", "/delivery/receiveList", {
    data: data
  });
};

// 确认签收
export const ybws_receiveSave = (data) => {
  return http.request("post", "/delivery/receiveSave", {
    data: data
  });
};

// 拒收样本查询
export const ybws_rejectList = (data) => {
  return http.request("post", "/delivery/rejectList", {
    data: data
  });
};

// 分发
export const ybws_dispatch = (data) => {
  return http.request("post", "/delivery/dispatch", {
    data: data
  });
};

// 查询样本分发列表
export const ybws_listDistribution = (data) => {
  return http.request("post", "/sampleSign/listDistribution", {
    data: data
  });
};

// 拒收样本
export const ybws_reject = (data) => {
  return http.request("post", "/delivery/reject", {
    data: data
  });
};
