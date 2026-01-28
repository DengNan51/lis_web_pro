/**
 * 缩放控制 composable
 * 负责 Viewer 的缩放操作
 */
import { ref } from 'vue'

export function useZoomControl(initialZoom, reinitViewerFn) {
  const currentZoom = ref(initialZoom)

  /**
   * 设置缩放级别
   */
  const setZoom = async (zoom) => {
    currentZoom.value = zoom
    if (reinitViewerFn) {
      await reinitViewerFn(zoom)
    }
  }

  /**
   * 放大
   */
  const zoomIn = async () => {
    const newZoom = Math.min(currentZoom.value + 0.25, 2.5)
    await setZoom(newZoom)
  }

  /**
   * 缩小
   */
  const zoomOut = async () => {
    const newZoom = Math.max(currentZoom.value - 0.25, 0.5)
    await setZoom(newZoom)
  }

  /**
   * 重置缩放
   */
  const resetZoom = async () => {
    await setZoom(1)
  }

  return {
    currentZoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom
  }
}
