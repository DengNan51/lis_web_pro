export const ensurePrintServiceSuccess = (result) => {
  if (result?.success === false) {
    throw new Error(result.message || "打印服务返回失败");
  }

  return result;
};

