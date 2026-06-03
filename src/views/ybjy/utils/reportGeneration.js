export const hasCanGenerateReportFlag = (sample) => {
  return String(sample?.canGenerateReport) === "1";
};

export const canGenerateReportAfterAudit = (sample) => {
  return hasCanGenerateReportFlag(sample);
};

export const canAccessGeneratedReport = (sample) => {
  return String(sample?.status) === "4" && hasCanGenerateReportFlag(sample);
};
