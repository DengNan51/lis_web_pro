import { getFirstUploadReportUrl } from "../../../components/templatePrint/composables/reportUploadResult.js";
import { canGenerateReportAfterAudit } from "./reportGeneration.js";

const isSuccessResponse = (response) => {
  const code = Number(response?.code);
  return code === 0 || code === 200;
};

const getReportId = (sampleData) => {
  const id = sampleData?.id;

  if (id === undefined || id === null || id === "") {
    throw new Error("报告ID不能为空");
  }

  return String(id);
};

const pushHisById = async (id, reportPassInHIS) => {
  if (typeof reportPassInHIS !== "function") {
    throw new Error("缺少HIS回传方法");
  }

  const response = await reportPassInHIS([id]);

  if (!isSuccessResponse(response)) {
    throw new Error(response?.message || "报告回传HIS失败");
  }

  return response;
};

export const pushReportToHisAfterAudit = async (sampleData, deps = {}) => {
  const id = getReportId(sampleData);

  if (!canGenerateReportAfterAudit(sampleData)) {
    return {
      skipped: true,
      reason: "canGenerateReportDisabled",
      id
    };
  }

  const { openTemplatePrint, reportPassInHIS } = deps;
  const existingReportUrl = sampleData?.reportUrl || "";

  if (existingReportUrl) {
    await pushHisById(id, reportPassInHIS);

    return {
      skipped: false,
      uploaded: false,
      pushed: true,
      id,
      reportUrl: existingReportUrl
    };
  }

  if (typeof openTemplatePrint !== "function") {
    throw new Error("缺少报告生成方法");
  }

  const uploadResponse = await openTemplatePrint({
    rowData: sampleData,
    silent: true,
    silentAction: "upload",
    uploadPushHis: false,
    showLoading: false,
    idField: "id"
  });

  if (!isSuccessResponse(uploadResponse)) {
    throw new Error(uploadResponse?.message || "报告生成或上传失败");
  }

  const reportUrl = getFirstUploadReportUrl(uploadResponse, id);

  await pushHisById(id, reportPassInHIS);

  return {
    skipped: false,
    uploaded: true,
    pushed: true,
    id,
    reportUrl
  };
};
