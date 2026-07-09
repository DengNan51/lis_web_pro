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

export const isAuditedReport = (sample) => {
  return String(sample?.status) === "4";
};

export const canGenerateReportAfterAudit = (sample) => {
  return hasCanGenerateReportFlag(sample);
};

export const canPrintReport = (sample) => {
  return isAuditedReport(sample) && hasCanGenerateReportFlag(sample);
};

export const canAccessGeneratedReport = (sample) => {
  return canPrintReport(sample);
};

export const getReportPreviewDecision = (sample) => {
  const reportUrl = getReportUrl(sample);
  const isAudited = isAuditedReport(sample);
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
