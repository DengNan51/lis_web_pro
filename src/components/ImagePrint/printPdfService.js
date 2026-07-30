export const DEFAULT_PRINT_SERVICE_TYPE = "tpl-print";

export const printPdfUrlsByService = async (pdfUrls, deps = {}) => {
  const {
    mergePDFs,
    setPrintablePdfUrl,
    printFileByService,
    serviceType = DEFAULT_PRINT_SERVICE_TYPE
  } = deps;

  if (!Array.isArray(pdfUrls) || pdfUrls.length === 0) {
    throw new Error("没有可打印的 PDF");
  }

  if (typeof mergePDFs !== "function") {
    throw new Error("缺少 PDF 合并方法");
  }

  if (typeof setPrintablePdfUrl !== "function") {
    throw new Error("缺少打印文件设置方法");
  }

  if (typeof printFileByService !== "function") {
    throw new Error("缺少 LIS 打印方法");
  }

  const printUrl = await mergePDFs(pdfUrls);

  if (!printUrl) {
    throw new Error("生成打印 PDF 失败");
  }

  setPrintablePdfUrl(printUrl);
  const printResult = await printFileByService(serviceType);

  return {
    printUrl,
    printResult
  };
};
