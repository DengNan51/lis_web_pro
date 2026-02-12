import { ElMessage } from 'element-plus';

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
          instance.command.executePrint();
        }
      }
      
      // 延迟执行上传
      setTimeout(() => {
        console.log('批量打印操作已触发，延迟执行 handleAfterPrint');
        onAfterPrint?.();
      }, 1000);
      
    } catch (error) {
      console.error('打印失败:', error);
      ElMessage.error('打印失败');
    }
  };

  return {
    executePrint
  };
}
