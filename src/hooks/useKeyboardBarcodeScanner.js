import { ref, onMounted, onBeforeUnmount } from "vue";
import KeyboardBarcodeScanner from "@point-of-sale/keyboard-barcode-scanner";

/**
 * 扫码枪监听 Hook
 * @param {Object} options 配置项
 * @param {Function} options.onScan 扫码成功回调
 * @returns {Object} 扫码枪实例
 */
export const useKeyboardBarcodeScanner = (options = {}) => {
  const { onScan } = options;
  const scanner = ref();

  // 统一处理扫码结果，页面只关心业务回调
  const handleBarcode = (event) => {
    if (!event?.value) {
      return;
    }

    onScan?.(event);
  };

  // 初始化扫码枪监听
  const connect = () => {
    scanner.value = new KeyboardBarcodeScanner();
    scanner.value.addEventListener("barcode", handleBarcode);
    scanner.value.connect();
  };

  // 组件销毁时断开监听，避免事件残留
  const disconnect = () => {
    scanner.value?.disconnect();
    scanner.value = void 0;
  };

  onMounted(() => {
    connect();
  });

  onBeforeUnmount(() => {
    disconnect();
  });

  return {
    scanner,
    connect,
    disconnect
  };
};
