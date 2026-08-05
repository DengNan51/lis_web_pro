import { ElMessage } from 'element-plus';
import { composeTopHalfA4Images } from './printBookletLayout.js';
import {
  resolveNativePrintOrientation,
  shouldUseBookletLayout
} from './printMode.js';

const waitForPrintImages = (doc) => {
  const images = Array.from(doc.images || []);
  return Promise.all(images.map((image) => {
    if (image.complete) {
      return image.naturalWidth > 0 && image.naturalHeight > 0
        ? Promise.resolve()
        : Promise.reject(new Error('print image failed to load'));
    }

    return new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
  }));
};

const printImagesInIframe = async (base64List, printStyles) => {
  const iframe = document.createElement('iframe');
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;

    try {
      iframe.remove?.();
    } catch (error) {
      console.error('[print-iframe] cleanup error', error);
    }
  };

  try {
    iframe.style.visibility = 'hidden';
    iframe.style.position = 'absolute';
    iframe.style.left = '0';
    iframe.style.top = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.append(iframe);

    const contentWindow = iframe.contentWindow;
    if (!contentWindow) {
      throw new Error('print iframe window unavailable');
    }

    const doc = contentWindow.document;
    const imageHtml = base64List
      .map((base64, index) => `<img src="${base64}" alt="print-page-${index + 1}" />`)
      .join('');

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>print</title>
          <style>${printStyles}</style>
        </head>
        <body>${imageHtml}</body>
      </html>
    `);
    doc.close();

    await waitForPrintImages(doc);

    contentWindow.addEventListener('afterprint', cleanup, { once: true });
    window.addEventListener('focus', () => {
      setTimeout(cleanup, 1000);
    }, { once: true });
    setTimeout(cleanup, 60000);

    contentWindow.focus();
    contentWindow.print();
  } catch (error) {
    cleanup();
    throw error;
  }
};

const printPortraitImages = (base64List) => printImagesInIframe(base64List, `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { margin: 0; padding: 0; width: 210mm; }
  @page { size: A4 portrait; margin: 0; }
  img {
    width: 210mm;
    height: 297mm;
    display: block;
    page-break-after: always;
  }
  img:last-child { page-break-after: auto; }
`);

const printNativeImages = (base64List, orientation) => printImagesInIframe(base64List, `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; }
  @page { size: ${orientation}; margin: 0; }
  img {
    width: 100vw;
    height: 100vh;
    object-fit: contain;
    display: block;
    page-break-after: always;
    break-after: page;
  }
  img:last-child { page-break-after: auto; break-after: auto; }
`);

const addPrintUserMessage = (error, printUserMessage) => {
  const printError = error instanceof Error
    ? error
    : new Error(String(error || printUserMessage));
  printError.printUserMessage = printUserMessage;
  return printError;
};

/**
 * 打印 Composable
 * 负责触发浏览器原生打印
 */
export function usePrinter() {
  const executeWithPrintImages = async (instance, options, printImages) => {
    const originalScale = options.scale;
    let scaleChanged = false;

    try {
      if (originalScale !== 1) {
        instance.command.executePageScale(1);
        scaleChanged = true;
      }

      const imageResult = await instance.command.getImage({
        pixelRatio: options.printPixelRatio || 3,
        mode: 'print'
      });
      const base64List = Array.isArray(imageResult)
        ? imageResult.filter(Boolean)
        : [imageResult].filter(Boolean);

      if (base64List.length === 0) {
        throw new Error('print image list is empty');
      }

      return await printImages(base64List);
    } finally {
      if (scaleChanged) {
        instance.command.executePageScale(originalScale);
      }
    }
  };

  /**
   * 执行打印
   * @param {Object} canvasInstanceMap - Canvas 实例映射
   * @param {Function} onAfterPrint - 打印后回调
   * @returns {Promise<void>}
   */
  const executePrint = async (canvasInstanceMap, onAfterPrint) => {
    const instanceCount = Object.keys(canvasInstanceMap).length;
    
    if (instanceCount === 0) {
      ElMessage.warning('没有可打印的内容');
      return;
    }
    
    console.log(`准备打印 ${instanceCount} 个样本`);
    
    try {
      // 遍历所有实例执行打印
      for (const id in canvasInstanceMap) {
        const { instance, printOption } = canvasInstanceMap[id];
        if (instance) {
          console.log(`执行打印 id: ${id}`);
          const options = instance.command.getOptions();
          if (shouldUseBookletLayout(options, printOption)) {
            console.log('[print-compose] start', {
              paperDirection: options.paperDirection,
              width: options.width,
              height: options.height,
              printPixelRatio: options.printPixelRatio
            });

            try {
              await executeWithPrintImages(instance, options, async (base64List) => {
                const composedBase64List = await composeTopHalfA4Images(base64List);
                await printPortraitImages(composedBase64List);
                console.log('[print-compose] done', {
                  pageCount: composedBase64List.length
                });
              });
            } catch (error) {
              console.error('[print-compose] error', error);
              throw addPrintUserMessage(
                error,
                '横向模板小册子打印失败，请重试'
              );
            }
            continue;
          }

          const orientation = resolveNativePrintOrientation(options);
          console.log('[print-native] start', {
            orientation,
            printPixelRatio: options.printPixelRatio
          });

          try {
            await executeWithPrintImages(instance, options, (base64List) =>
              printNativeImages(base64List, orientation)
            );
            console.log('[print-native] done');
          } catch (error) {
            console.error('[print-native] error', error);
            throw addPrintUserMessage(error, '原生打印失败，请重试');
          }
        }
      }
      
      // 等待上传完成后再结束打印流程，避免调用方提前清理 Canvas 实例
      if (onAfterPrint) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log('批量打印操作已触发，延迟执行 handleAfterPrint');
        await onAfterPrint();
      }
      
    } catch (error) {
      console.error('打印失败:', error);
      ElMessage.error(error.printUserMessage || '打印失败');
    }
  };

  return {
    executePrint
  };
}
