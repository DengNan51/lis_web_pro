import { jsPDF } from 'jspdf';
import { ElMessage, ElLoading } from 'element-plus';

/**
 * PDF 打印 Composable
 * 负责生成 PDF 并触发打印
 */
export function usePdfPrinter() {
  /**
   * 计算纸张尺寸（像素转毫米）
   * @param {number} widthPx - 宽度（像素）
   * @param {number} heightPx - 高度（像素）
   * @returns {Object} { widthMm, heightMm, orientation }
   */
  const calculatePaperSize = (widthPx, heightPx) => {
    // 像素转毫米：1 inch = 25.4mm, 96 DPI
    const widthMm = (widthPx / 96) * 25.4;
    const heightMm = (heightPx / 96) * 25.4;
    const orientation = widthMm < heightMm ? 'portrait' : 'landscape';
    
    return { widthMm, heightMm, orientation };
  };

  /**
   * 生成 PDF 并打印
   * @param {Object} canvasInstanceMap - Canvas 实例映射
   * @param {Function} onAfterPrint - 打印后回调
   * @returns {Promise<void>}
   */
  const generateAndPrintPdf = async (canvasInstanceMap, onAfterPrint) => {
    const instanceCount = Object.keys(canvasInstanceMap).length;
    
    if (instanceCount === 0) {
      ElMessage.warning('没有可打印的内容');
      return;
    }
    
    console.log(`准备打印 ${instanceCount} 个样本，使用 PDF 方式`);
    
    try {
      const loading = ElLoading.service({
        lock: true,
        text: '正在生成 PDF...',
        background: 'rgba(0, 0, 0, 0.7)',
      });
      
      // 1. 获取第一个实例的配置，确定纸张尺寸
      const firstId = Object.keys(canvasInstanceMap)[0];
      const firstInstance = canvasInstanceMap[firstId].instance;
      const options = firstInstance.command.getOptions();
      
      // 2. 计算纸张尺寸
      const pageWidthPx = options.width || 794;
      const pageHeightPx = options.height || 1123;
      const { widthMm, heightMm, orientation } = calculatePaperSize(pageWidthPx, pageHeightPx);
      
      console.log(`纸张尺寸: ${widthMm.toFixed(2)}mm x ${heightMm.toFixed(2)}mm, 方向: ${orientation}`);
      
      // 3. 创建 PDF 文档
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [widthMm, heightMm]
      });
      
      let isFirstPage = true;
      
      // 4. 遍历所有 id，将图片添加到 PDF
      for (const id in canvasInstanceMap) {
        const { instance } = canvasInstanceMap[id];
        
        if (instance) {
          console.log(`添加 id ${id} 到 PDF`);
          
          const instanceOptions = instance.command.getOptions();
          const images = await instance.command.getImage({
            pixelRatio: instanceOptions.printPixelRatio || 2
          });
          
          for (const imgBase64 of images) {
            if (!isFirstPage) {
              pdf.addPage();
            }
            pdf.addImage(imgBase64, 'PNG', 0, 0, widthMm, heightMm);
            isFirstPage = false;
          }
        }
      }
      
      loading.close();
      
      // 5. 打开 PDF 打印对话框
      console.log('PDF 生成完成，打开打印对话框');
      pdf.autoPrint();
      const pdfBlob = pdf.output('bloburl');
      window.open(pdfBlob, '_blank');
      
      // 6. 延迟执行上传
      setTimeout(() => {
        console.log('执行打印记录上传');
        onAfterPrint?.();
      }, 1000);
      
    } catch (error) {
      console.error('生成 PDF 失败:', error);
      ElMessage.error('生成 PDF 失败');
    }
  };

  return {
    calculatePaperSize,
    generateAndPrintPdf
  };
}
