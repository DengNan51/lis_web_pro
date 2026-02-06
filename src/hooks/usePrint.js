import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { usePdfPrint } from '@/hooks/usePdfPrint';
import { useHiddenIframePrint } from '@/hooks/useHiddenIframePrint';
import { fetchPrintConfig, extractBarcodes, PRINT_BUTTON_TYPE } from '@/utils/printHelper';

/**
 * 打印 Hook
 * 封装打印的通用逻辑，支持条码打印（PDF模式）和打印预览（iframe模式）
 */
export function usePrint() {
    const { pdfViewerRef, pdfPrintConfig, printPdf, handlePdfReady, handlePdfError } = usePdfPrint();
    const { printWithIframe, isLoading: isPrintLoading, cancelPrint } = useHiddenIframePrint();
    const currentBarcodes = ref([]);

    /**
     * 条码打印（PDF模式）
     * @param {Array|Object} sampleData - 样本数据，可以是数组或单个对象
     * @param {Object} options - 可选配置
     * @param {string} options.barcodeField - 条码字段名，默认为 'barCode'
     * @param {Object} options.preParams - 前置接口参数
     * @param {Function} options.preApiHandler - 自定义前置接口处理函数
     * @param {Function} options.onSuccess - 成功回调
     * @param {Function} options.onError - 失败回调
     */
    const printBarcode = async (sampleData, options = {}) => {
        const {
            barcodeField = 'barCode',
            preParams = {},
            preApiHandler,
            onSuccess,
            onError
        } = options;

        try {
            // 提取条码
            const barcodes = extractBarcodes(sampleData, barcodeField);

            if (barcodes.length === 0) {
                ElMessage.warning('未找到有效的条码');
                return;
            }

            const barCodesStr = barcodes.join(',');

            // 保存条码供 handlePdfReady 使用
            currentBarcodes.value = barcodes;

            // 获取打印配置（传入按钮类型和前置参数）
            const config = await fetchPrintConfig({
                btnType: PRINT_BUTTON_TYPE.BARCODE,
                preParams: {
                    ...preParams,
                },
                preApiHandler
            });

            // 调用 PDF 打印
            printPdf({
                serverUrl: config.serverUrl,
                token: config.token,
                projectCode: config.projectCode,
                templateId: config.templateId,
                queryParams: {
                    barcode: barCodesStr
                }
            });

            onSuccess?.();
        } catch (error) {
            console.error('打印条码失败:', error);
            ElMessage.error(error?.message || '打印条码失败');
            onError?.(error);
        }
    };

    /**
     * 打印预览（通过隐藏 iframe）
     * @param {Array|Object} sampleData - 样本数据，可以是数组或单个对象
     * @param {Object} options - 可选配置
     * @param {string} options.methodName - iframe 内部方法名，默认 'print'
     * @param {number} options.timeout - 超时时间（毫秒），默认 10000
     * @param {Object} options.preParams - 前置接口参数
     * @param {Function} options.preApiHandler - 自定义前置接口处理函数
     * @param {Function} options.onSuccess - 成功回调
     * @param {Function} options.onError - 失败回调
     */
    const printPreview = async (sampleData, options = {}) => {
        const {
            methodName = 'print',
            timeout = 10000,
            preParams = {},
            preApiHandler,
            onSuccess,
            onError
        } = options;

        try {
            // 获取打印配置（调用前置接口）
            const config = await fetchPrintConfig({
                btnType: PRINT_BUTTON_TYPE.PREVIEW,
                preParams: {
                    ...preParams,
                    barcodes,
                    barCodesStr
                },
                preApiHandler
            });

            let printUrl = ''

            // 通过隐藏 iframe 打开打印预览
            await printWithIframe({
                url: printUrl,
                methodName,
                timeout,
                params: {
                    // 可以传递配置信息到 iframe
                    ...(config.preData || {})
                },
                onSuccess: () => {
                    console.log('打印预览成功');
                    onSuccess?.();
                },
                onError: (error) => {
                    console.error('打印预览失败:', error);
                    onError?.(error);
                }
            });

        } catch (error) {
            console.error('打印预览失败:', error);
            ElMessage.error(error?.message || '打印预览失败');
            onError?.(error);
        }
    };

    /**
     * PDF 打印方法配置
     */
    const pdfPrintMethods = {
        setRef: (el) => (pdfViewerRef.value = el),
        onReady: () => handlePdfReady(currentBarcodes.value),
        onError: handlePdfError
    };

    return {
        // PDF 打印相关
        pdfViewerRef,
        pdfPrintConfig,
        pdfPrintMethods,
        currentBarcodes,

        // 打印方法
        printBarcode,   // 条码打印（PDF模式）
        printPreview,   // 打印预览（iframe模式）

        // iframe 打印控制
        isPrintLoading, // 打印加载状态
        cancelPrint,    // 取消打印

        // 导出常量
        PRINT_BUTTON_TYPE
    };
}
