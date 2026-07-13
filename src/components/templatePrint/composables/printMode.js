export const PRINT_MODE = Object.freeze({
  NATIVE: "native",
  IMAGE: "image"
});

export const getTemplatePrintOption = (editorData = {}) =>
  editorData?.options?.print || editorData?.option?.print;

export const resolveTemplatePrintMode = (canvasOptions = {}, printOption) => {
  const configuredMode = printOption?.mode || canvasOptions?.print?.mode;
  if (configuredMode === PRINT_MODE.NATIVE || configuredMode === PRINT_MODE.IMAGE) {
    return configuredMode;
  }

  return canvasOptions?.paperDirection === "horizontal"
    ? PRINT_MODE.IMAGE
    : PRINT_MODE.NATIVE;
};

export const shouldUseBookletLayout = (canvasOptions = {}, printOption) =>
  canvasOptions?.paperDirection === "horizontal" &&
  resolveTemplatePrintMode(canvasOptions, printOption) !== PRINT_MODE.NATIVE;

export const resolveNativePrintOrientation = (canvasOptions = {}) =>
  canvasOptions?.paperDirection === "horizontal" ? "landscape" : "portrait";
