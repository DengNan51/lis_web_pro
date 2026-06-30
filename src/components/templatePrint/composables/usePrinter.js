import { ElMessage } from 'element-plus';
import { getTopHalfA4ImagePlacement } from './printBookletLayout.js';

const isHorizontalPrint = (options = {}) => {
  return options?.paperDirection === 'horizontal';
};

const loadPrintImage = (base64) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('print image load failed'));
    image.src = base64;
  });
};

const composeTopHalfA4Image = async (base64) => {
  const image = await loadPrintImage(base64);
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const placement = getTopHalfA4ImagePlacement({ imageWidth, imageHeight });
  const canvas = document.createElement('canvas');
  canvas.width = placement.pageWidth;
  canvas.height = placement.pageHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('print compose canvas context unavailable');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, placement.pageWidth, placement.pageHeight);
  ctx.drawImage(image, placement.drawX, placement.drawY, placement.drawWidth, placement.drawHeight);

  console.log('[print-compose] top-half', placement);

  return canvas.toDataURL('image/png');
};

const waitForPrintImages = (doc) => {
  const images = Array.from(doc.images || []);
  return Promise.all(images.map((image) => {
    if (image.complete) return Promise.resolve();

    return new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
  }));
};

const printPortraitImages = async (base64List) => {
  const iframe = document.createElement('iframe');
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
    iframe.remove();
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
        <style>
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
        </style>
      </head>
      <body>${imageHtml}</body>
    </html>
  `);
  doc.close();

  await waitForPrintImages(doc);

  const cleanup = () => {
    iframe.remove();
  };

  contentWindow.addEventListener('afterprint', cleanup, { once: true });
  window.addEventListener('focus', () => {
    setTimeout(cleanup, 1000);
  }, { once: true });
  setTimeout(cleanup, 60000);

  contentWindow.focus();
  contentWindow.print();
};

/**
 * 打印 Composable
 * 负责触发浏览器原生打印
 */
export function usePrinter() {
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
        const { instance } = canvasInstanceMap[id];
        if (instance) {
          console.log(`执行打印 id: ${id}`);
          const options = instance.command.getOptions();
          if (!isHorizontalPrint(options)) {
            instance.command.executePrint();
            continue;
          }

          console.log('[print-compose] start', {
            paperDirection: options.paperDirection,
            width: options.width,
            height: options.height,
            printPixelRatio: options.printPixelRatio
          });

          const { scale, printPixelRatio = 3 } = options;
          try {
            if (scale !== 1) {
              instance.command.executePageScale(1);
            }

            const imageResult = await instance.command.getImage({
              pixelRatio: printPixelRatio,
              mode: 'print'
            });
            const base64List = Array.isArray(imageResult)
              ? imageResult.filter(Boolean)
              : [imageResult].filter(Boolean);

            if (base64List.length === 0) {
              throw new Error('print image list is empty');
            }

            const composedBase64List = await Promise.all(
              base64List.map((base64) => composeTopHalfA4Image(base64))
            );

            await printPortraitImages(composedBase64List);
            console.log('[print-compose] done', { pageCount: composedBase64List.length });
          } catch (error) {
            console.error('[print-compose] error', error);
            error.printUserMessage = '横向模板小册子打印失败，请重试';
            throw error;
          } finally {
            const latestOptions = instance.command.getOptions();
            if (latestOptions.scale !== options.scale) {
              instance.command.executePageScale(options.scale);
            }
          }
        }
      }
      
      // 延迟执行上传
      setTimeout(() => {
        console.log('批量打印操作已触发，延迟执行 handleAfterPrint');
        onAfterPrint?.();
      }, 1000);
      
    } catch (error) {
      console.error('打印失败:', error);
      ElMessage.error(error.printUserMessage || '打印失败');
    }
  };

  return {
    executePrint
  };
}
