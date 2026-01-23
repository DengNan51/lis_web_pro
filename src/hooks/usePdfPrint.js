import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { updatePrintStatus } from "@/api/server/print"

/**
 * PDF 打印 Hook
 * @returns {Object} 包含打印配置、打印方法和事件处理
 */
export function usePdfPrint() {
    const pdfViewerRef = ref(null)
    const isPrinting = ref(false) // 添加打印状态标志

    // 默认基础配置
    const defaultBaseConfig = {
        serverUrl: 'http://10.0.15.33:32602',
        token: 'eyJhbGciOiJIUzUxMiJ9.eyJsb2dpbl91c2VyX2tleSI6IjI1YTc3ZGYyLTYxMjItNDZlYS05OTMxLTk3MjdhZTM3ZDMxYiJ9.R8nD-mUFDxNjESjF9U2VRQKEkMZscpxnHiQINVdDlexvPaUNYgm6m_8prVqJ9fUV2YQRY3kFPQuMXby4d47lkA',
        projectCode: 'area-lis',
        templateId: '2013799628260175872'
    }

    const pdfPrintConfig = reactive({
        show: false,
        templateId: '',
        token: '',
        serverUrl: '',
        projectCode: '',
        mode: 'preview',
        customInputs: null,
        specialInputs: null,
        serviceType: 'lis-barcode'
    })

    /**
     * 触发 PDF 打印
     * @param {Object} options - 打印选项
     * @param {String} options.serverUrl - 服务器地址
     * @param {String} options.token - 对应服务器地址的 Token
     * @param {String} options.projectCode - 项目编号
     * @param {String} options.templateId - 模板 ID
     * @param {Array} options.customInputs - 自定义数据
     * @param {Object} options.specialInputs - 特殊输入
     * @param {String} options.serviceType - 打印服务类型
     * @param {Object} options.queryParams - 打印查询参数
     */
    const printPdf = (options = {}) => {
        // 重置打印状态
        isPrinting.value = false
        
        // 合并优先级: 传入参数 > 默认配置
        Object.assign(pdfPrintConfig, {
            ...defaultBaseConfig,
            ...options,
            show: true
        })

        ElMessage.info('正在准备打印...')
    }

    /**
     * PDF 组件就绪回调
     * @param {String} barCodes - 条码集合（逗号分隔）
     */
    const handlePdfReady = async (barCodes) => {
        // 防止重复调用
        if (isPrinting.value) {
            console.log('打印正在进行中，忽略重复调用')
            return
        }
        
        isPrinting.value = true
        
        try {
            console.log('PDF Viewer 已就绪, 开始打印...', barCodes)
            // 等待渲染完成
            await new Promise(resolve => setTimeout(resolve, 500))

            if (pdfViewerRef.value) {
                // await pdfViewerRef.value.printFile(pdfPrintConfig.serviceType)

                const res = await updatePrintStatus({ barCodes })
                console.log(res,2222222222);
                
                ElMessage.success('打印成功')
            }
        } catch (error) {
            console.error('打印失败:', error)
            ElMessage.error('打印失败: ' + (error.message || '未知错误'))
        } finally {
            pdfPrintConfig.show = false
            isPrinting.value = false
        }
    }

    /**
     * PDF 组件错误回调
     */
    const handlePdfError = (error) => {
        console.error('渲染失败：', error)
        ElMessage.error('渲染失败： ' + (error.message || '未知错误'))
        pdfPrintConfig.show = false
    }

    return {
        pdfViewerRef,
        pdfPrintConfig,
        printPdf,
        handlePdfReady,
        handlePdfError
    }
}
