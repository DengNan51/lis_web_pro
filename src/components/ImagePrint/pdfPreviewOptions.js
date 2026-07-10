export const normalizePdfPreviewOptions = (titleOrOptions = "报告预览", maybeOptions = {}) => {
  const options = typeof titleOrOptions === "object" && titleOrOptions !== null
    ? titleOrOptions
    : {
        ...maybeOptions,
        title: titleOrOptions || maybeOptions.title
      };

  return {
    title: options.title || "报告预览",
    showPrintBtn: options.showPrintBtn !== false
  };
};

export const buildPdfPreviewIframeSrc = (pdfUrl, options = {}) => {
  if (!pdfUrl || options.showPrintBtn !== false) {
    return pdfUrl;
  }

  const [baseUrl, hash = ""] = String(pdfUrl).split("#");
  const hashParams = new URLSearchParams(hash);
  hashParams.set("toolbar", "0");
  hashParams.set("navpanes", "0");

  return `${baseUrl}#${hashParams.toString()}`;
};
