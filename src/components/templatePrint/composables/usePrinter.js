import { ElMessage } from 'element-plus';
import { composeTopHalfA4Images, isHorizontalPrint } from './printBookletLayout.js';
import { createBrowserImagePrinter } from './browserImagePrinter.js';

const executeWithPrintImages = async (instance, options, printImages) => {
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

    await printImages(base64List);
    return base64List.length;
  } finally {
    const latestOptions = instance.command.getOptions();
    if (latestOptions.scale !== options.scale) {
      instance.command.executePageScale(options.scale);
    }
  }
};

/**
 * 打印 Composable
 * 负责触发浏览器原生打印
 */
export function usePrinter() {
  const { printNativeImages, printPortraitImages } = createBrowserImagePrinter();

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
            console.log('[print-native] start', {
              paperDirection: options.paperDirection,
              width: options.width,
              height: options.height,
              printPixelRatio: options.printPixelRatio
            });

            try {
              const pageCount = await executeWithPrintImages(
                instance,
                options,
                (base64List) => printNativeImages(base64List, options)
              );
              console.log('[print-native] done', { pageCount });
            } catch (error) {
              console.error('[print-native] error', error);
              error.printUserMessage = '原生打印失败，请重试';
              throw error;
            }
            continue;
          }

          console.log('[print-compose] start', {
            paperDirection: options.paperDirection,
            width: options.width,
            height: options.height,
            printPixelRatio: options.printPixelRatio
          });

          try {
            const pageCount = await executeWithPrintImages(
              instance,
              options,
              async (base64List) => {
                const composedBase64List = await composeTopHalfA4Images(base64List);
                await printPortraitImages(composedBase64List);
              }
            );
            console.log('[print-compose] done', { pageCount });
          } catch (error) {
            console.error('[print-compose] error', error);
            error.printUserMessage = '横向模板小册子打印失败，请重试';
            throw error;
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
