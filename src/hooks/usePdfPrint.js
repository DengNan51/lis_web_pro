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
    const currentBarCodes = ref('') // 保存当前条码
    const afterPrintCallback = ref(null) // 打印成功后回调（用于页面刷新）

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
        mode: 'realtime',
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
     * @param {Function} options.afterPrint - 打印成功后执行（比如刷新列表）
     */
    const printPdf = (options = {}) => {
        // 重置打印状态
        isPrinting.value = false
        afterPrintCallback.value = options.afterPrint

        // 保存条码（从 queryParams 中提取）
        if (options.queryParams && options.queryParams.barcode) {
            currentBarCodes.value = options.queryParams.barcode
        }

        // 合并优先级: 传入参数 > 默认配置
        Object.assign(pdfPrintConfig, {
            ...defaultBaseConfig,
            ...options,
            show: true
        })

        ElMessage.info('正在准备打印...')
    }

    /**
     * PDF 组件就绪回调（由 @ready 事件自动触发）
     */
    const handlePdfReady = async () => {
        // 防止重复调用
        if (isPrinting.value) {
            console.log('打印正在进行中，忽略重复调用')
            return
        }

        isPrinting.value = true
        let printSuccess = false

        try {
            console.log('PDF Viewer 已就绪, 开始打印...', currentBarCodes.value)

            if (!pdfViewerRef.value) {
                throw new Error('打印组件未初始化')
            }

            if (!currentBarCodes.value) {
                throw new Error('条码数据为空')
            }

            // 等待渲染完成
            await new Promise(resolve => setTimeout(resolve, 500))

            // 执行打印操作
            try {
                const printResult = await pdfViewerRef.value.printFile(pdfPrintConfig.serviceType, currentBarCodes.value)

                // 检查打印结果
                if (printResult === false || (printResult && printResult.success === false)) {
                    throw new Error(printResult?.message || '打印操作失败')
                }

                printSuccess = true
                console.log('打印操作完成')
            } catch (printError) {
                console.error('打印过程出错:', printError)
                throw new Error(`打印失败: ${printError.message || '打印机错误或缺纸'}`)
            }

            // 打印成功后更新状态
            if (printSuccess) {
                try {
                    const res = await updatePrintStatus({ barCodes: currentBarCodes.value.split(',') })
                    console.log('打印状态更新成功:', res)
                    ElMessage.success('打印成功')
                    if (afterPrintCallback.value) {
                        try {
                            afterPrintCallback.value()
                        } catch (callbackError) {
                            console.error('打印成功后回调执行失败:', callbackError)
                        }
                    }
                } catch (statusError) {
                    console.error('更新打印状态失败:', statusError)
                }
            }
        } catch (error) {
            console.error('打印失败:', error)
            ElMessage.error(error.message || '打印失败: 未知错误')

            // 打印失败时可以在这里添加额外的处理逻辑
            // 例如：记录失败日志、回滚操作等
        } finally {
            // ========== 调试模式：注释掉自动关闭 ==========
            // pdfPrintConfig.show = false
            // isPrinting.value = false
            // ========== 调试模式结束 ==========
        }
    }

    /**
     * 按 visitType 分类打印条码
     * @param {Array} selectedRows - 选中的行数据数组
     * @param {Object} baseConfig - 基础配置（serverUrl, token, projectCode）
     * @returns {Object} 返回按 visitType 分类的 templateId 对象和条码字符串
     */
    const printBarcodeByVisitType = async (selectedRows, baseConfig = {}) => {
        if (!selectedRows || selectedRows.length === 0) {
            ElMessage.warning('请选择要打印的数据')
            return null
        }

        try {
            // 检查是否存在条码
            const hasBarcode = selectedRows.some(row => !row.barcode && !row.barCode)
            if (hasBarcode) {
                ElMessage.warning('条码号或打印模板为空，不能打印')
                return null
            }

            // 按 visitType 分类
            const groupedByVisitType = selectedRows.reduce((acc, row) => {
                const visitType = row.visitType
                if (!acc[visitType]) {
                    acc[visitType] = {
                        rows: [],
                        printTemplate: row.barPrintTemplate || row.printTemplate // 获取 barPrintTemplate
                    }
                }
                acc[visitType].rows.push(row)
                return acc
            }, {})

            console.log('按 visitType 分类结果:', groupedByVisitType)

            // 构建 templateId 对象 { 1: 'xxxx', 2: 'xxxx' }
            const templateIdMap = {}
            Object.keys(groupedByVisitType).forEach(visitType => {
                templateIdMap[visitType] = groupedByVisitType[visitType].printTemplate
            })

            console.log('templateId 映射:', templateIdMap)

            // 获取所有 visitType 并排序（1, 2, 3, 4）
            const visitTypes = Object.keys(groupedByVisitType).sort((a, b) => Number(a) - Number(b))

            // ElMessage.info(`共 ${visitTypes.length} 种就诊类型，将依次打印...`)

            // 依次处理每个 visitType
            for (let i = 0; i < visitTypes.length; i++) {
                const visitType = visitTypes[i]
                const group = groupedByVisitType[visitType]
                const barcodes = group.rows.map(row => row.barCode)
                const barCodesStr = barcodes.join(',')

                console.log(`正在处理 visitType: ${visitType}, 条码数量: ${barcodes.length}, templateId: ${group.printTemplate}`)

                // 执行打印
                // ElMessage.info(`正在打印 visitType ${visitType} 的条码...`)

                printPdf({
                    ...baseConfig,
                    templateId: group.printTemplate, // 使用该 visitType 对应的 printTemplate
                    mode: 'realtime',
                    queryParams: {
                        barcode: barCodesStr
                    }
                })

                // 等待 PDF 渲染完成（@ready 事件会自动触发 handlePdfReady）
                // 这里只需要等待足够的时间让组件完成渲染和打印
                await new Promise(resolve => setTimeout(resolve, 2000))

                // 添加延迟，避免打印过快（最后一个不需要延迟）
                if (i < visitTypes.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000))
                }
            }

            // ElMessage.success('所有条码打印完成')

            return {
                templateIdMap,
                totalCount: selectedRows.length
            }
        } catch (error) {
            console.error('打印条码失败:', error)
            ElMessage.error(error.message || '打印条码失败')
            throw error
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
        printBarcodeByVisitType,
        handlePdfReady,
        handlePdfError
    }
}
