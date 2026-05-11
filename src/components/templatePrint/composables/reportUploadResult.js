/**
 * 从上传检验报告接口响应中提取可用于预览的 PDF 地址。
 * 兼容后端 Result.code 为 0 或 200 的成功格式。
 */
export const getFirstUploadReportUrl = (response, targetId) => {
  if (!response || (response.code !== 0 && response.code !== 200)) {
    return '';
  }

  const rows = Array.isArray(response.data) ? response.data : [];
  if (rows.length === 0) {
    return '';
  }

  const matchedRow = targetId === undefined || targetId === null
    ? rows[0]
    : rows.find((row) => `${row.id}` === `${targetId}`);

  return matchedRow?.reportUrl || '';
};
