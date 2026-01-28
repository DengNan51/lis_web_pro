/**
 * PDF Viewer 组件入口文件
 */
import PdfViewer from './index.vue'
import { getFontsData, readFile, downloadJsonFile, isJsonString } from './utils'
import { getPlugins } from './plugins'

// 导出组件
export default PdfViewer

// 导出工具函数
export {
  getFontsData,
  readFile,
  downloadJsonFile,
  isJsonString,
  getPlugins
}

// 导出类型（如果使用 TypeScript）
export * from './types'

// Vue 插件安装方法
export const install = (app) => {
  app.component('PdfViewer', PdfViewer)
}
