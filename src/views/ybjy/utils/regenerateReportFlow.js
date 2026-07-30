import {
  hasCanGenerateReportFlag,
  isAuditedReport
} from "./reportGeneration.js";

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
  return code === 0 || code === 200;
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
  for (const selectedSample of selectedSamples) {
    if (selectedSample.id === "" || selectedSample.id === null || selectedSample.id === undefined || !Number.isInteger(Number(selectedSample.id))) {
      throw createFlowError("preflight", selectedSample, "报告ID必须为整数");
    }
  }

  const completed = [];

  for (const selectedSample of selectedSamples) {
    let clearResponse;

    try {
      clearResponse = await deps.clearReport([Number(selectedSample.id)]);
    } catch (error) {
      throw createFlowError(
        "clear",
        selectedSample,
        `清除原报告失败${getErrorDetail(error)}`,
        completed,
        error
      );
    }

    if (!isSuccessResponse(clearResponse)) {
      throw createFlowError(
        "clear",
        selectedSample,
        `清除原报告失败${getErrorDetail(clearResponse)}`,
        completed,
        clearResponse
      );
    }

    let latestSample;

    try {
      latestSample = await deps.fetchLatestSample(selectedSample);
    } catch (error) {
      throw createFlowError(
        "query",
        selectedSample,
        `原报告已清除，但查询最新状态失败${getErrorDetail(error)}`,
        completed,
        error
      );
    }

    if (!latestSample || `${latestSample.id}` !== `${selectedSample.id}`) {
      throw createFlowError(
        "query",
        selectedSample,
        "原报告已清除，但未查询到匹配的最新报告数据",
        completed,
        latestSample
      );
    }

    const sample = {
      ...selectedSample,
      ...latestSample
    };

    if (!isAuditedReport(sample, deps.hasAuditedPermission)) {
      throw createFlowError(
        "preflight",
        sample,
        "原报告已清除，但样本未审核，无法重新生成报告",
        completed
      );
    }

    if (!hasCanGenerateReportFlag(sample)) {
      throw createFlowError(
        "preflight",
        sample,
        "原报告已清除，但样本不允许生成报告",
        completed
      );
    }

    let generated;

    try {
      generated = await deps.generateReport({
        ...sample,
        reportUrl: ""
      });
    } catch (error) {
      throw createFlowError(
        "generate",
        sample,
        `原报告已清除，但重新生成失败${getErrorDetail(error)}`,
        completed,
        error
      );
    }

    const reportUrl = typeof generated?.reportUrl === "string"
      ? generated.reportUrl.trim()
      : generated?.reportUrl;

    if (!reportUrl) {
      throw createFlowError(
        "generate",
        sample,
        "原报告已清除，但重新生成失败：未获取到新报告地址",
        completed,
        generated
      );
    }

    let hisResponse;

    try {
      hisResponse = await deps.pushReportToHis([String(sample.id)]);
    } catch (error) {
      throw createFlowError(
        "his",
        sample,
        `新报告已生成，但回传HIS失败${getErrorDetail(error)}`,
        completed,
        error
      );
    }

    if (!isSuccessResponse(hisResponse)) {
      throw createFlowError(
        "his",
        sample,
        `新报告已生成，但回传HIS失败${getErrorDetail(hisResponse)}`,
        completed,
        hisResponse
      );
    }

    completed.push({
      id: sample.id,
      barCode: sample.barCode,
      reportUrl
    });
  }

  return completed;
};
