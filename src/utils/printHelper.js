import { getPrintConfigApi } from '@/api/server/print';

// 按钮类型常量
export const PRINT_BUTTON_TYPE = {
  BARCODE: 'barcode',        // 条码打印
  PREVIEW: 'preview'         // 打印预览
};

/**
 * 获取打印配置
 * @param {Object} options - 配置选项
 * @param {string} options.btnType - 按钮类型 ('barcode' | 'preview')
 * @param {Object} options.preParams - 前置接口需要的参数
 * @param {Function} options.preApiHandler - 自定义前置接口处理函数
 * @returns {Promise<Object>} 打印配置对象
 */
export async function fetchPrintConfig(options = {}) {
  const { btnType, preParams = {}, preApiHandler } = options;

  try {
    let preData = null;

    // 根据按钮类型调用不同的前置接口
    if (btnType) {
      if (preApiHandler && typeof preApiHandler === 'function') {
        // 使用自定义前置接口处理函数
        preData = await preApiHandler(btnType, preParams);
      } else {
        // 使用默认前置接口处理
        preData = await handlePreApi(btnType, preParams);
      }
    }

    // 调用打印配置接口
    const res = await getPrintConfigApi(preData);

    return {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId,
      preData // 返回前置数据，可能在后续使用
    };
  } catch (error) {
    console.error('获取打印配置失败:', error);
    throw error;
  }
}

/**
 * 默认前置接口处理
 * @param {string} btnType - 按钮类型
 * @param {Object} params - 接口参数
 * @returns {Promise<Object>} 前置接口返回数据
 */
async function handlePreApi(btnType, params) {
  switch (btnType) {
    case PRINT_BUTTON_TYPE.BARCODE:
      // 条码打印前置接口
      return await fetchBarcodePreData(params);

    case PRINT_BUTTON_TYPE.PREVIEW:
      // 打印预览前置接口
      return await fetchPreviewPreData(params);

    default:
      return null;
  }
}

/**
 * 条码打印前置接口
 * @param {Object} params - 接口参数
 * @returns {Promise<Object>}
 */
async function fetchBarcodePreData(params) {
  try {
    // TODO: 替换为实际的条码打印前置接口
    // 示例：const res = await getBarcodePreDataApi(params);
    console.log('调用条码打印前置接口:', params);
    
    // 临时返回，实际应该调用真实接口
    return {
      // 前置接口返回的数据
      ...params
    };
  } catch (error) {
    console.error('条码打印前置接口失败:', error);
    throw error;
  }
}

/**
 * 打印预览前置接口
 * @param {Object} params - 接口参数
 * @returns {Promise<Object>}
 */
async function fetchPreviewPreData(params) {
  try {
    // TODO: 替换为实际的打印预览前置接口
    // 示例：const res = await getPreviewPreDataApi(params);
    console.log('调用打印预览前置接口:', params);
    
    // 临时返回，实际应该调用真实接口
    return {
      // 前置接口返回的数据
      ...params
    };
  } catch (error) {
    console.error('打印预览前置接口失败:', error);
    throw error;
  }
}

/**
 * 提取样本条码
 * @param {Array|Object} sampleData - 样本数据
 * @param {string} barcodeField - 条码字段名
 * @returns {Array<string>} 条码数组
 */
export function extractBarcodes(sampleData, barcodeField = 'barCode') {
  const samples = Array.isArray(sampleData) ? sampleData : [sampleData];
  return samples.map((e) => e[barcodeField]).filter(Boolean);
}
