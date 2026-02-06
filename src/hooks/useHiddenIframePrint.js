import { ref } from 'vue';
import { ElMessage } from 'element-plus';

/**
 * 隐藏 iframe 打印 Hook
 */
export function useHiddenIframePrint() {
    const isLoading = ref(false);
    const currentIframe = ref(null);

    /**
     * 通过隐藏 iframe 调用打印
     * @param {Object} options - 配置选项
     * @param {string} options.url - 打印页面 URL
     * @param {string} options.methodName - iframe 内部方法名
     * @param {number} options.timeout - 超时时间（毫秒），默认 10000
     * @param {Function} options.onSuccess - 成功回调
     * @param {Function} options.onError - 失败回调
     */
    const printWithIframe = async (options = {}) => {
        const {
            url,
            methodName = 'print',
            timeout = 10000,
            onSuccess,
            onError
        } = options;

        if (!url) {
            ElMessage.error('打印 URL 不能为空');
            return;
        }

        isLoading.value = true;

        // 构建完整 URL
        const urlObj = new URL(url, window.location.origin);
        const fullUrl = urlObj.toString();

        console.log(fullUrl,111111111111);
        

        return new Promise((resolve, reject) => {
            // 创建隐藏的 iframe
            const iframe = document.createElement('iframe');
            iframe.style.cssText = `
        display: none;
        position: absolute;
        width: 0;
        height: 0;
        border: none;
        visibility: hidden;
      `;

            currentIframe.value = iframe;

            // 设置超时
            const timeoutId = setTimeout(() => {
                cleanup();
                const error = new Error('iframe 加载超时');
                onError?.(error);
                reject(error);
                ElMessage.error('打印页面加载超时');
            }, timeout);

            // 清理函数
            const cleanup = () => {
                clearTimeout(timeoutId);
                isLoading.value = false;
                if (iframe.parentNode) {
                    // 延迟移除，确保打印对话框已打开
                    setTimeout(() => {
                        document.body.removeChild(iframe);
                        currentIframe.value = null;
                    }, 1000);
                }
            };

            // iframe 加载完成
            iframe.onload = () => {
                clearTimeout(timeoutId);

                try {
                    const iframeWindow = iframe.contentWindow;

                    if (!iframeWindow) {
                        throw new Error('无法访问 iframe contentWindow');
                    }

                    // 等待 iframe 内部完全准备好（可选）
                    setTimeout(() => {
                        try {
                            // 调用 iframe 内部的方法
                            if (typeof iframeWindow[methodName] === 'function') {
                                iframeWindow[methodName]();
                                ElMessage.success('打印预览已打开');
                                onSuccess?.();
                                resolve();
                            } else if (methodName === 'print') {
                                // 如果是调用原生打印
                                iframeWindow.print();
                                ElMessage.success('打印预览已打开');
                                onSuccess?.();
                                resolve();
                            } else {
                                throw new Error(`iframe 中未找到方法: ${methodName}`);
                            }
                        } catch (error) {
                            onError?.(error);
                            reject(error);
                            ElMessage.error(error.message || '调用打印方法失败');
                        } finally {
                            cleanup();
                        }
                    }, 100);

                } catch (error) {
                    cleanup();
                    onError?.(error);
                    reject(error);
                    ElMessage.error(error.message || '打印失败');
                }
            };

            // iframe 加载失败
            iframe.onerror = () => {
                cleanup();
                const error = new Error('iframe 加载失败');
                onError?.(error);
                reject(error);
                ElMessage.error('打印页面加载失败');
            };

            // 添加到 DOM 并设置 URL
            document.body.appendChild(iframe);
            iframe.src = fullUrl;
        });
    };

    /**
     * 取消当前打印
     */
    const cancelPrint = () => {
        if (currentIframe.value && currentIframe.value.parentNode) {
            document.body.removeChild(currentIframe.value);
            currentIframe.value = null;
            isLoading.value = false;
        }
    };

    return {
        isLoading,
        printWithIframe,
        cancelPrint
    };
}
