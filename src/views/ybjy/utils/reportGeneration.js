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
