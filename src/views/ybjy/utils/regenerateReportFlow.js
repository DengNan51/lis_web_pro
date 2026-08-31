const getSampleLabel = (sample) => {
  return sample?.barCode || sample?.sampleNo || sample?.id || "未知样本";
};

const createFlowError = (stage, sample, message, completed = [], cause) => {
  const error = new Error(`样本 ${getSampleLabel(sample)}：${message}`);
  error.stage = stage;
  error.sample = sample;
  error.completed = [...completed];
  error.cause = cause;
  return error;
};

const isSuccessResponse = (response) => {
  const code = Number(response?.code);
  return code == 0 || code == 200;
};

const getErrorDetail = (errorOrResponse) => {
  const message = errorOrResponse?.message;
  return typeof message === "string" && message.trim() ? `：${message.trim()}` : "";
};

export const createRegenerationSampleSearchParams = (
  sampleData,
  currentSearchParams = {},
  groupId
) => {
  const barCode = typeof sampleData?.barCode === "string"
    ? sampleData.barCode.trim()
    : sampleData?.barCode;
  const hasBarCode = barCode !== null && barCode !== undefined && barCode !== "";

  return {
    keyword: hasBarCode ? barCode : sampleData?.sampleNo,
    queryType: hasBarCode ? 3 : 1,
    fuzzy: 0,
    sampleStatus: currentSearchParams.status,
    timeType: currentSearchParams.timeType,
    startTime: currentSearchParams.startTime,
    endTime: currentSearchParams.endTime,
    groupId,
    sort: currentSearchParams.sort
  };
};

export const regenerateReports = async (selectedSamples, deps = {}) => {
  // 后端接口负责重新生成报告，前端只负责逐条提交并汇总结果。
  for (const selectedSample of selectedSamples) {
    if (!selectedSample.id || !Number.isInteger(Number(selectedSample.id))) {
      throw createFlowError("preflight", selectedSample, "报告ID必须为整数");
    }
  }

  const completed = [];

  for (const selectedSample of selectedSamples) {
    let response;

    try {
      response = await deps.regenerateReport([Number(selectedSample.id)]);
    } catch (error) {
      throw createFlowError(
        "regenerate",
        selectedSample,
        `重新生成报告失败${getErrorDetail(error)}`,
        completed,
        error
      );
    }

    if (!isSuccessResponse(response)) {
      throw createFlowError(
        "regenerate",
        selectedSample,
        `重新生成报告失败${getErrorDetail(response)}`,
        completed,
        response
      );
    }

    completed.push({
      id: selectedSample.id,
      barCode: selectedSample.barCode
    });
  }

  return completed;
};
