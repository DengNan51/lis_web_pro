export const QC_CHART_TYPES = Object.freeze({
  LJ: "LJ",
  Z: "Z",
  QUALITATIVE: "QUALITATIVE"
});

export const QC_CHART_TEMPLATE_IDS = Object.freeze({
  [QC_CHART_TYPES.LJ]: "2033808806496104448",
  [QC_CHART_TYPES.Z]: "2033808806496104450",
  [QC_CHART_TYPES.QUALITATIVE]: "2033808806496104450" //定性图
});

export const isQcChartBatchIdRequired = (chartType) => chartType !== QC_CHART_TYPES.Z;
