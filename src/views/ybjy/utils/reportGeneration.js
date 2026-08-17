export const hasCanGenerateReportFlag = (sample) => {
  return String(sample?.canGenerateReport) === "1";
};

export const getReportUrl = (sample) => {
  return typeof sample?.reportUrl === "string"
    ? sample.reportUrl.trim()
    : sample?.reportUrl || "";
};

export const hasReportUrl = (sample) => {
  return Boolean(getReportUrl(sample));
};

export const getPrintReportUrl = (sample) => {
  return typeof sample?.printReportUrl === "string"
    ? sample.printReportUrl.trim()
    : sample?.printReportUrl || "";
};

const getSampleNoListText = (samples) => {
  return samples
    .map((sample) => sample?.sampleNo ?? sample?.id)
    .filter((sampleNo) => sampleNo !== undefined && sampleNo !== null && sampleNo !== "")
    .join("、");
};

export const validateReportPrintRows = (samples) => {
  const rows = Array.isArray(samples) ? samples : [];
  const unauditedRows = rows.filter((sample) => String(sample?.status) !== "4");
  const reportMissingRows = rows.filter((sample) => !hasCanGenerateReportFlag(sample) || !getPrintReportUrl(sample));
  const errorMessages = [];

  if (unauditedRows.length) {
    errorMessages.push(`样本号 ${getSampleNoListText(unauditedRows)} 未审核，不能打印`);
  }

  if (reportMissingRows.length) {
    errorMessages.push(`样本号 ${getSampleNoListText(reportMissingRows)} 未生成报告，不能打印`);
  }

  return {
    isValid: errorMessages.length === 0,
    message: errorMessages.join("；"),
    printReportUrls: errorMessages.length ? [] : rows.map(getPrintReportUrl)
  };
};

export const isAuditedReport = (sample, hasAuditedPermission = false) => {
  return hasAuditedPermission || String(sample?.status) == "4";
};

export const canGenerateReportAfterAudit = (sample) => {
  return hasCanGenerateReportFlag(sample);
};

export const canPrintReport = (sample, hasAuditedPermission = false) => {
  return isAuditedReport(sample, hasAuditedPermission) && hasCanGenerateReportFlag(sample);
};

export const canAccessGeneratedReport = (sample, hasAuditedPermission = false) => {
  return canPrintReport(sample, hasAuditedPermission);
};

export const getReportPreviewDecision = (sample, hasAuditedPermission = false) => {
  const reportUrl = getReportUrl(sample);
  const isAudited = isAuditedReport(sample, hasAuditedPermission);
  const canGenerate = hasCanGenerateReportFlag(sample);
  const canPrint = isAudited && canGenerate;
  const shouldGenerateReport = canPrint && !reportUrl;

  return {
    reportUrl,
    hasReportUrl: Boolean(reportUrl),
    isAudited,
    canGenerate,
    canPrint,
    shouldGenerateReport,
    shouldUseTemplatePreview: !reportUrl && !shouldGenerateReport
  };
};
