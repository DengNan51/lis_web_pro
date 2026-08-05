import { ref } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import { getPrintConfigApi } from "@/api/server/print"
import { buildDataSetSearchParams } from '@/components/templatePrint/composables/dataSetQueryParams.js'

/**
 * 模板打印 Hook
 * @returns {Object} 包含打印配置获取和打印方法
 */
export function useTemplatePrint() {
    const templatePrintRef = ref(null)
    const printConfig = ref(null)
    const isLoading = ref(false)

    /**
     * 获取打印配置
     * @param {Boolean} needBeforeAction - 是否需要执行前置操作，默认 false
     * @param {Object} configParams - 获取配置的参数（可选）
     * @returns {Promise<Object>} 返回打印配置
     */
    const getPrintConfig = async (needBeforeAction = false, configParams = {}) => {
        if (isLoading.value) {
            console.log('配置获取中，请勿重复调用')
            return printConfig.value
        }

        isLoading.value = true

        try {
            // 执行前置接口（如果需要）
            if (needBeforeAction) {
                ElMessage.info('正在执行前置操作...')
                // TODO: 在这里调用统一的前置接口方法
                // await executeBeforeAction(configParams)
            }

            // 获取打印配置
            const res = await getPrintConfigApi(configParams)

            if (!res) {
                throw new Error('获取打印配置失败：接口返回为空')
            }

            // 缓存配置
            printConfig.value = {
                templateId: configParams.printTemplate,
                projectCode: res.projectCode || 'area-lis',
                token: res.token,
                serverUrl: res.serverUrl
            }

            return printConfig.value
        } catch (error) {
            console.error('获取打印配置失败:', error)
            ElMessage.error(error.message || '获取打印配置失败')
            throw error
        } finally {
            isLoading.value = false
        }
    }

    /**
     * 将行数据按模板分组，并提取对应的 ids
     * @param {Object|Array} rowData - 单个行对象或行对象数组
     * @param {String} templateField - 模板字段名，默认 'printTemplate'
     * @param {String} idField - id 字段名，默认 'microbeIds'，如果不存在则使用 'id'
     * @returns {Object} 模板分组格式 { templateId1: [id1, id2], templateId2: [id3, id4] }
     */
    const convertRowsToTemplateGroups = (rowData, templateField = 'printTemplate', idField = 'microbeIds') => {
        // 1. 标准化为数组
        const rows = Array.isArray(rowData) ? rowData : [rowData]

        if (rows.length === 0) {
            console.warn('没有可处理的行数据')
            return {}
        }

        console.log('开始处理行数据:', rows)
        console.log('模板字段名:', templateField, '| id字段名:', idField)

        // 2. 按模板 ID 分组
        const templateGroups = {}

        rows.forEach((row, index) => {
            console.log(`处理第 ${index + 1} 行数据:`, row)

            const templateId = row[templateField]

            // 优先使用指定的 idField，如果不存在则回退到 'id' 字段
            let ids = row[idField]
            let actualIdField = idField

            if (ids === undefined || ids === null || ids === '') {
                console.log(`  - 字段 "${idField}" 不存在或为空，尝试使用 "id" 字段`)
                ids = row['id']
                actualIdField = 'id'
            }

            console.log(`  - 模板ID (${templateField}):`, templateId)
            console.log(`  - IDs (${actualIdField}):`, ids)

            if (!templateId) {
                console.warn(`  ⚠️ 行数据缺少模板字段 "${templateField}"`, row)
                return
            }

            if (ids === undefined || ids === null || ids === '') {
                console.warn(`  ⚠️ 行数据既没有 "${idField}" 也没有 "id" 字段，或字段值为空`, row)
                return
            }

            // 初始化模板分组
            if (!templateGroups[templateId]) {
                templateGroups[templateId] = []
            }

            // 处理 ids（可能是字符串、数组或逗号分隔）
            let idsArray = []
            if (typeof ids === 'string') {
                idsArray = ids.includes(',') ? ids.split(',').map(id => id.trim()) : [ids]
            } else if (Array.isArray(ids)) {
                idsArray = ids.map(id => String(id))
            } else {
                idsArray = [String(ids)]
            }

            console.log(`  - 解析后的 IDs 数组:`, idsArray)

            // 合并到对应模板分组（去重）
            templateGroups[templateId].push(...idsArray)
            templateGroups[templateId] = [...new Set(templateGroups[templateId])]
        })

        console.log('✅ 最终模板分组结果:', templateGroups)
        return templateGroups
    }

    /**
     * 打开模板打印弹窗（支持单选和多选，自动按模板分组）
     * @param {Object} options - 打印选项
     * @param {Object|Array} options.rowData        - 单个行对象或行对象数组（必填）
     * @param {String}  options.templateId          - 可选，直接写死的模板 ID。传入时跳过从 rowData 读取模板字段，所有行数据共用此模板
     * @param {String}  options.templateField       - 模板字段名，默认 'printTemplate'（templateId 存在时忽略）
     * @param {String}  options.idField             - id 字段名，默认 'microbeIds'
     * @param {String}  options.model               - 模式 (print/preview)，默认 print
     * @param {Boolean} options.needBeforeAction    - 是否需要执行前置操作，默认 false
     * @param {Boolean} options.showLoading         - 是否显示全局 loading，默认 true（静默模式下自动忽略）
     * @param {String}  options.loadingText         - loading 提示文本，默认 '正在加载打印预览...'
     * @param {String}  options.title               - 弹窗标题，默认 '打印预览'
     * @param {Boolean} options.showPrintBtn        - 是否显示打印按钮，默认 true
     * @param {Boolean} options.silent              - 是否静默模式（不显示弹窗），默认 false
     * @param {String}  options.silentAction        - 静默行为：'print' 自动调起浏览器打印 | 'upload' 只截图上传，默认 'print'
     * @param {Boolean} options.uploadPrintRecord   - 是否上传打印记录，默认 true
     * @param {Boolean} options.uploadPushHis       - 上传成功后是否回传 HIS，默认 true
     * @param {Object}  options.searchParams        - 额外的查询参数，会传递给 getDataSetData
     */
    const openTemplatePrint = async (options = {}) => {
        const {
            rowData,
            templateId = null,      // 直接写死的模板 ID（优先级高于 templateField）
            templateField = 'printTemplate',
            idField = 'microbeIds',
            model = 'print',
            needBeforeAction = false,
            showLoading = true,
            loadingText = '正在加载打印预览...',
            title = '打印预览',
            showPrintBtn = true,
            silent = false,         // 是否静默模式
            silentAction = 'print', // 静默行为：'print' | 'upload'
            uploadPrintRecord = true, // 是否上传打印记录
            uploadPushHis = true,   // 上传成功后是否回传 HIS
            searchParams = {}       // 额外的查询参数
        } = options

        if (!templatePrintRef.value) {
            ElMessage.error('模板打印组件未初始化')
            return
        }

        if (!rowData) {
            ElMessage.warning('请传入行数据')
            return
        }

        // 显式开启 showLoading 时展示全局加载，用于首次生成 PDF 预览等等待较长的场景。
        let loading = null
        if (showLoading) {
            loading = ElLoading.service({
                lock: true,
                text: loadingText,
                background: 'rgba(0, 0, 0, 0.7)',
            })
        }

        try {
            // 1. 将行数据按模板分组
            //    - 若外部直接传入 templateId（写死），则跳过从 rowData 字段提取模板 ID 的逻辑，
            //      直接用该 ID + 行数据中的 ids 构建分组
            //    - 否则走原有逻辑：从 rowData[templateField] 提取
            let templateGroups
            if (templateId) {
                // 写死模板 ID 模式：提取行数据中的 ids，全部归入同一个模板分组
                const rows = Array.isArray(rowData) ? rowData : [rowData]
                const ids = []
                rows.forEach(row => {
                    let rowIds = row[idField]
                    if (rowIds === undefined || rowIds === null || rowIds === '') {
                        rowIds = row['id']
                    }
                    if (rowIds !== undefined && rowIds !== null && rowIds !== '') {
                        if (typeof rowIds === 'string') {
                            ids.push(...(rowIds.includes(',') ? rowIds.split(',').map(id => id.trim()) : [rowIds]))
                        } else if (Array.isArray(rowIds)) {
                            ids.push(...rowIds.map(id => String(id)))
                        } else {
                            ids.push(String(rowIds))
                        }
                    }
                })
                templateGroups = { [templateId]: [...new Set(ids)] }
                console.log(`✅ 写死模板 ID 模式 (${templateId})，分组结果:`, templateGroups)
            } else {
                templateGroups = convertRowsToTemplateGroups(rowData, templateField, idField)
            }

            if (Object.keys(templateGroups).length === 0) {
                ElMessage.warning('没有可打印的数据')
                return
            }

            // 2. 获取第一个模板的配置（用于获取 token 和 serverUrl）
            const firstTemplateId = Object.keys(templateGroups)[0]
            const config = await getPrintConfig(needBeforeAction, {
                printTemplate: firstTemplateId
            })

            if (!config) {
                ElMessage.error('获取打印配置失败')
                return
            }

            // 3. 打开模板打印弹窗，静默上传场景会返回上传接口响应。
            const rowBarCode = Array.isArray(rowData) ? rowData[0]?.barCode : rowData?.barCode
            const requestSearchParams = buildDataSetSearchParams(searchParams, rowBarCode)
            const openResult = await templatePrintRef.value.open({
                projectCode: config.projectCode,
                token: config.token,
                baseUrl: config.serverUrl,
                model,
                title,
                showPrintBtn,
                silent,        // 透传静默模式
                silentAction,  // 透传静默行为
                uploadPrintRecord, // 透传打印记录上传设置
                uploadPushHis  // 透传上传后回传 HIS 设置
            }, {
                templateGroups,  // 传入按模板分组的数据
                // 保留原始行数据的第一个 id（用于兼容旧逻辑）
                id: Array.isArray(rowData) ? rowData[0]?.id : rowData?.id,
                searchParams: requestSearchParams
            })

            if (silent) {
                console.log(`🖨️ 静默打印已触发，行为: ${silentAction}，分组数据:`, templateGroups)
            } else {
                console.log('打开模板打印，分组数据:', templateGroups)
            }

            return openResult

        } catch (error) {
            console.error('打开模板打印失败:', error)
            ElMessage.error(error.message || '打开模板打印失败')
        } finally {
            // 关闭 loading
            if (loading) {
                loading.close()
            }
        }
    }

    /**
     * 清除缓存的配置
     */
    const clearPrintConfig = () => {
        printConfig.value = null
    }

    return {
        templatePrintRef,
        printConfig,
        isLoading,
        getPrintConfig,
        openTemplatePrint,
        clearPrintConfig
    }
}
