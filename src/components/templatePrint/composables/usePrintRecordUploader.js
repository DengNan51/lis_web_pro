import { ElMessage } from 'element-plus';
import { updateTemplatePrintStatus, reportPassInHIS } from "@/api/server/print";
import { PDFDocument } from 'pdf-lib';
import {
  buildUploadReportParams,
  convertImagesToPDF
} from "./reportPdfUpload.js";

/**
 * 打印记录上传 Composable
 * 负责上传打印记录到服务器
 */
export function usePrintRecordUploader() {

  /**
   * 批量上传打印记录
   * @param {Object} canvasInstanceMap - Canvas 实例映射
   * @param {Object} options - 上传选项
   * @param {Boolean} options.pushHis - 上传成功后是否回传 HIS，默认 true
   * @returns {Promise<Object|null>} 上传接口响应
   */
  const uploadPrintRecords = async (canvasInstanceMap, options = {}) => {
    const { pushHis = true } = options;
    console.log('开始上传打印记录');

    try {
      const params = await buildUploadReportParams(canvasInstanceMap);

      if (params.length === 0) {
        throw new Error('没有可上传的报告内容');
      }

      console.log('准备上传打印记录:', params);
      const res = await updateTemplatePrintStatus(params);

      if (res.code === 0 || res.code === 200) {
        console.log('批量打印记录上传成功:', res);
        // ElMessage.success(`成功保存 ${params.length} 个打印记录`);

        // 打印和审核场景保持原有行为；预览生成 PDF 时可关闭 HIS 回传。
        if (pushHis) {
          const hisRes = await reportPassInHIS(params.map(e => e.id));
          if (hisRes.code === 200) {
            console.log('报告传HIS成功:', hisRes);
          } else {
            console.error('报告传HIS失败:', hisRes);
            throw new Error(hisRes?.message || '报告传HIS失败');
          }
        }

        return res;
      }

      console.error('批量打印记录上传失败:', res);
      ElMessage.error('保存打印记录失败');
      throw new Error(res?.message || '保存打印记录失败');
    } catch (error) {
      console.error('保存打印记录失败：', error);
      ElMessage.error(error?.message || '保存打印记录失败');
      throw error;
    }
  };

  /**
   * 合并多个 PDF 文件为单个 PDF
   * @param {string[]} pdfUrls - PDF 文件 URL 数组
   * @returns {Promise<string>} 合并后的 PDF Blob URL
   */
  const mergePDFs = async (pdfUrls) => {
    try {
      if (!pdfUrls || pdfUrls.length === 0) {
        throw new Error('没有可合并的 PDF');
      }

      // 如果只有一个 PDF，直接返回
      if (pdfUrls.length === 1) {
        const response = await fetch(pdfUrls[0]);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
      }

      // 创建新的 PDF 文档
      const mergedPdf = await PDFDocument.create();

      // 逐个加载并合并 PDF
      for (const url of pdfUrls) {
        try {
          const response = await fetch(url);
          const arrayBuffer = await response.arrayBuffer();
          const pdf = await PDFDocument.load(arrayBuffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => {
            mergedPdf.addPage(page);
          });
        } catch (error) {
          console.error(`加载 PDF 失败: ${url}`, error);
        }
      }

      // 保存合并后的 PDF
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('合并 PDF 失败:', error);
      throw error;
    }
  };

  return {
    buildUploadReportParams,
    uploadPrintRecords,
    convertImageToPDF: convertImagesToPDF,
    mergePDFs
  };
}
