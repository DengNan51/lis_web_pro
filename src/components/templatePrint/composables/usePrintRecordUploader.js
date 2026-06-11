import { ElMessage } from 'element-plus';
import { updateTemplatePrintStatus, reportPassInHIS } from "@/api/server/print";
import { jsPDF } from 'jspdf';
import { PDFDocument } from 'pdf-lib';

/**
 * 打印记录上传 Composable
 * 负责上传打印记录到服务器
 */
export function usePrintRecordUploader() {
  /**
   * 将 PNG 图片通过 Canvas 转换为 JPEG 格式以大幅减小体积
   * @param {string} base64PNG - base64 格式的 PNG 图片
   * @param {number} quality - JPEG 压缩质量 (0-1)，默认 0.75
   * @returns {Promise<string>} JPEG 的 base64 字符串（带 data:image/jpeg 前缀）
   */
  const convertToJPEG = (base64PNG, quality = 0.75) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        // 填充白色背景（JPEG 不支持透明通道）
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = base64PNG.startsWith('data:') ? base64PNG : `data:image/png;base64,${base64PNG}`;
    });
  };

  const convertImageToPDF = async (base64Image) => {
    try {
      // 创建临时图片对象获取尺寸
      const img = new Image();
      img.src = base64Image.startsWith('data:') ? base64Image : `data:image/png;base64,${base64Image}`;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // 计算 PDF 页面尺寸（单位：mm）
      // A4 纸张：210mm x 297mm
      const imgWidth = img.width;
      const imgHeight = img.height;
      const aspectRatio = imgWidth / imgHeight;

      // 根据图片比例调整 PDF 尺寸
      let pdfWidth = 210; // A4 宽度
      let pdfHeight = pdfWidth / aspectRatio;

      // 如果高度超过 A4，则按高度缩放
      if (pdfHeight > 297) {
        pdfHeight = 297;
        pdfWidth = pdfHeight * aspectRatio;
      }

      // 先将 PNG 转为 JPEG 以大幅减小体积（PNG 无损 → JPEG 有损压缩）
      const jpegDataUrl = await convertToJPEG(base64Image, 0.75);
      const jpegBase64Data = jpegDataUrl.replace(/^data:image\/\w+;base64,/, '');

      // 创建 PDF 文档
      const pdf = new jsPDF({
        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });

      // 使用 JPEG 格式添加图片到 PDF，配合 FAST 压缩
      pdf.addImage(jpegBase64Data, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // 获取 PDF 的 base64 字符串（不带前缀）
      const pdfBase64 = pdf.output('datauristring').split(',')[1];

      return pdfBase64;
    } catch (error) {
      console.error('转换图片为 PDF 失败:', error);
      throw error;
    }
  };
  /**
   * 根据 Canvas 实例生成上传报告接口所需的参数。
   * @param {Object} canvasInstanceMap - Canvas 实例映射
   * @returns {Promise<Array>} 上传报告参数
   */
  const buildUploadReportParams = async (canvasInstanceMap) => {
    const uploadPromises = [];

    for (const id in canvasInstanceMap) {
      const { instance } = canvasInstanceMap[id];

      if (instance) {
        const promise = (async () => {
          try {
            const options = instance.command.getOptions();
            const base64Images = await instance.command.getImage({
              pixelRatio: options.printPixelRatio || 2
            });

            if (base64Images && base64Images[0]) {
              // 后端统一存 PDF，因此先将 Canvas 截图转成 PDF base64。
              const pdfBase64 = await convertImageToPDF(base64Images[0]);

              return {
                id,
                content: pdfBase64
              };
            }
          } catch (error) {
            console.error(`获取 id ${id} 的图片失败:`, error);
            return null;
          }
        })();

        uploadPromises.push(promise);
      }
    }

    const results = await Promise.all(uploadPromises);
    return results.filter(item => item !== null);
  };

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
    convertImageToPDF,
    mergePDFs
  };
}
