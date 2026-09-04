/**
 * 打印服务 composable
 * 负责打印服务地址管理、打印机查询、打印执行
 */
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { ensurePrintServiceSuccess } from '../../../utils/printServiceResult.js'

// 常量
const PRINT_SERVICE_CACHE_KEY = 'pdf_viewer_print_service_url'
const PRINT_SERVICE_CHECK_TIME_KEY = 'pdf_viewer_print_service_check_time'
const DEFAULT_PRINT_SERVICE_URL = 'http://localhost:32603'
const CHECK_INTERVAL = 5 * 60 * 1000 // 5分钟

export function usePrintService(getPdfBase64Fn) {
  /**
   * 获取打印服务地址
   */
  const getPrintServiceUrl = () => {
    return localStorage.getItem(PRINT_SERVICE_CACHE_KEY) || DEFAULT_PRINT_SERVICE_URL
  }

  /**
   * 保存打印服务地址
   */
  const savePrintServiceUrl = (url) => {
    localStorage.setItem(PRINT_SERVICE_CACHE_KEY, url)
  }

  /**
   * 检查打印服务状态
   */
  const checkPrintServiceStatus = async (serviceUrl) => {
    try {
      const response = await axios.get(`${serviceUrl}/status`, { timeout: 3000 })
      return response.status === 200
    } catch (error) {
      console.error('打印服务状态检查失败:', error)
      return false
    }
  }

  /**
   * 获取打印服务状态信息（/status 响应体），服务不可达时返回 null
   */
  const getPrintServiceInfo = async (serviceUrl) => {
    try {
      const response = await axios.get(`${serviceUrl}/status`, { timeout: 3000 })
      return response.status === 200 ? (response.data || {}) : null
    } catch (error) {
      console.error('获取打印服务状态信息失败:', error)
      return null
    }
  }

  /**
   * 判断打印服务是否支持模板直渲；旧版代理无能力字段时回退 base64 打印
   */
  const supportsTemplatePrint = async (serviceUrl) => {
    const info = await getPrintServiceInfo(serviceUrl)
    if (!info) return false

    const capabilities = Array.isArray(info.capabilities)
      ? info.capabilities
      : Array.isArray(info.types)
        ? info.types
        : []

    if (capabilities.some(capability => String(capability).toLowerCase() === 'template')) {
      return true
    }
    return info.supportsTemplate === true
  }

  /**
   * 检查是否需要重新检查默认地址
   */
  const shouldCheckDefaultUrl = () => {
    const lastCheckTime = localStorage.getItem(PRINT_SERVICE_CHECK_TIME_KEY)
    if (!lastCheckTime) return true

    const elapsed = Date.now() - parseInt(lastCheckTime, 10)
    return elapsed >= CHECK_INTERVAL
  }

  /**
   * 更新检查时间
   */
  const updateCheckTime = () => {
    localStorage.setItem(PRINT_SERVICE_CHECK_TIME_KEY, Date.now().toString())
  }

  /**
   * 智能获取可用的打印服务地址
   */
  const getAvailablePrintServiceUrl = async () => {
    const cachedUrl = localStorage.getItem(PRINT_SERVICE_CACHE_KEY)

    if (!cachedUrl) {
      return DEFAULT_PRINT_SERVICE_URL
    }

    if (cachedUrl === DEFAULT_PRINT_SERVICE_URL) {
      return DEFAULT_PRINT_SERVICE_URL
    }

    if (shouldCheckDefaultUrl()) {
      updateCheckTime()

      const isDefaultAvailable = await checkPrintServiceStatus(DEFAULT_PRINT_SERVICE_URL)
      if (isDefaultAvailable) {
        savePrintServiceUrl(DEFAULT_PRINT_SERVICE_URL)
        return DEFAULT_PRINT_SERVICE_URL
      }
    }

    return cachedUrl
  }

  /**
   * 查询可用打印机
   */
  const getAvailablePrinters = async (serviceUrl, serviceType) => {
    try {
      const response = await axios.get(`${serviceUrl}/printer/available`, {
        params: { service: serviceType },
        timeout: 5000
      })
      return response.data
    } catch (error) {
      console.error('查询可用打印机失败:', error)
      throw new Error('查询可用打印机失败: ' + (error.message || '未知错误'))
    }
  }

  /**
   * 执行打印
   */
  const executePrint = async (serviceUrl, printData) => {
    try {
      const response = await axios.post(`${serviceUrl}/print`, printData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      })
      return ensurePrintServiceSuccess(response.data)
    } catch (error) {
      console.error('执行打印失败:', error)
      throw new Error('执行打印失败: ' + (error.message || '未知错误'))
    }
  }

  /**
   * 提示用户打开打印服务
   */
  const promptPrintServiceUrl = () => {
    // ElMessage.warning('请打开本机打印服务！')
  }

  /**
   * 确保打印服务可用
   */
  const ensurePrintServiceAvailable = async () => {
    let serviceUrl = await getAvailablePrintServiceUrl()
    let isServiceAvailable = await checkPrintServiceStatus(serviceUrl)

    if (!isServiceAvailable) {
      promptPrintServiceUrl()
      throw new Error('请打开本机打印服务！')
    }

    return serviceUrl
  }

  /**
   * 打印文件
   */
  const printFile = async (serviceType) => {
    const serviceUrl = await ensurePrintServiceAvailable()

    const printerResult = await getAvailablePrinters(serviceUrl, serviceType)
    if (!printerResult || !printerResult.available) {
      throw new Error(printerResult?.message || `没有找到支持服务类型 "${serviceType}" 的打印机`)
    }

    const pdfBase64 = await getPdfBase64Fn()

    const printData = {
      service: serviceType,
      type: 'base64',
      data: pdfBase64
    }

    return await executePrint(serviceUrl, printData)
  }

  /**
   * 组装已绑定数据的 pdfme 模板：
   * 用 inputs（示例数据，按 schema name 匹配）替换各元素的 content，
   * 与 C# 打印代理约定：收到的 content 即最终值
   * @param template pdfme 设计器模板对象
   * @param inputs 数据对象数组（取 inputs[0]）
   * @returns 已绑定数据的模板 JSON 字符串
   */
  const assembleBoundTemplate = (template, inputs) => {
    const basePdf = template?.basePdf
    if (!basePdf || typeof basePdf.width !== 'number' || typeof basePdf.height !== 'number') {
      throw new Error('模板直渲打印仅支持空白页面（无背景PDF）的模板')
    }

    const sample = (inputs && inputs[0]) || {}
    const bound = JSON.parse(JSON.stringify(template))
    delete bound.sampledata
    if (Array.isArray(bound.schemas)) {
      bound.schemas.forEach((page) => {
        if (!Array.isArray(page)) return
        page.forEach((field) => {
          if (field && field.name && Object.prototype.hasOwnProperty.call(sample, field.name)) {
            field.content = String(sample[field.name] ?? '')
          }
        })
      })
    }
    return JSON.stringify(bound)
  }

  /**
   * 打印 pdfme 模板（C# 打印代理直渲，type=template）
   * @param serviceType 服务类型
   * @param template pdfme 设计器模板对象
   * @param inputs 数据对象数组（可选，默认使用模板中的字段值）
   */
  const printTemplate = async (serviceType, template, inputs) => {
    const templateJson = assembleBoundTemplate(template, inputs)

    const serviceUrl = await ensurePrintServiceAvailable()

    const printerResult = await getAvailablePrinters(serviceUrl, serviceType)
    if (!printerResult || !printerResult.available) {
      throw new Error(printerResult?.message || `没有找到支持服务类型 "${serviceType}" 的打印机`)
    }

    const printData = {
      service: serviceType,
      type: 'template',
      data: templateJson
    }

    return await executePrint(serviceUrl, printData)
  }

  /**
   * 打印URL
   */
  const printUrl = async (serviceType, url) => {
    if (!url) {
      throw new Error('URL不能为空')
    }

    const serviceUrl = await ensurePrintServiceAvailable()

    const printerResult = await getAvailablePrinters(serviceUrl, serviceType)
    if (!printerResult || !printerResult.available) {
      throw new Error(printerResult?.message || `没有找到支持服务类型 "${serviceType}" 的打印机`)
    }

    const printData = {
      service: serviceType,
      type: 'url',
      data: url
    }

    return await executePrint(serviceUrl, printData)
  }

  /**
   * 更新打印服务地址并重试打印文件
   */
  const updatePrintServiceUrlAndPrint = async (newUrl, serviceType) => {
    savePrintServiceUrl(newUrl)

    const isAvailable = await checkPrintServiceStatus(newUrl)
    if (!isAvailable) {
      throw new Error('新的打印服务地址不可用，请检查地址是否正确')
    }

    return await printFile(serviceType)
  }

  /**
   * 更新打印服务地址并重试打印URL
   */
  const updatePrintServiceUrlAndPrintUrl = async (newUrl, serviceType, targetUrl) => {
    savePrintServiceUrl(newUrl)

    const isAvailable = await checkPrintServiceStatus(newUrl)
    if (!isAvailable) {
      throw new Error('新的打印服务地址不可用，请检查地址是否正确')
    }

    return await printUrl(serviceType, targetUrl)
  }

  return {
    getPrintServiceUrl,
    savePrintServiceUrl,
    checkPrintServiceStatus,
    getPrintServiceInfo,
    supportsTemplatePrint,
    getAvailablePrintServiceUrl,
    getAvailablePrinters,
    ensurePrintServiceAvailable,
    printFile,
    printUrl,
    printTemplate,
    assembleBoundTemplate,
    updatePrintServiceUrlAndPrint,
    updatePrintServiceUrlAndPrintUrl
  }
}
