import { ref } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import { getPrintConfigApi } from "@/api/server/print"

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
     * 打开模板打印弹窗
     * @param {Object} options - 打印选项
     * @param {Object} options.params - 业务参数（必填）
     * @param {String} options.model - 模式 (print/preview)，默认 print
     * @param {Boolean} options.needBeforeAction - 是否需要执行前置操作，默认 false
     * @param {Object} options.configParams - 获取配置的参数（可选）
     * @param {Boolean} options.useCache - 是否使用缓存的配置，默认 false
     * @param {Boolean} options.showLoading - 是否显示全局 loading，默认 true
     * @param {String} options.loadingText - loading 提示文本，默认 '正在加载打印预览...'
     */
    const openTemplatePrint = async (options = {}) => {
        const {
            params = {},
            model = 'print',
            needBeforeAction = false,
            configParams = {},
            useCache = false,
            showLoading = true,
            loadingText = '正在加载打印预览...'
        } = options

        if (!templatePrintRef.value) {
            ElMessage.error('模板打印组件未初始化')
            return
        }

        // 显示全局 loading
        let loading = null
        if (showLoading) {
            loading = ElLoading.service({
                lock: true,
                text: loadingText,
                background: 'rgba(0, 0, 0, 0.7)',
            })
        }

        try {
            let config = printConfig.value

            // 如果不使用缓存或缓存为空，则重新获取配置
            if (!useCache || !config) {
                config = await getPrintConfig(needBeforeAction, configParams)
            }

            if (!config || !config.templateId) {
                ElMessage.error('打印配置无效')
                return
            }

            // 打开模板打印弹窗
            templatePrintRef.value.open({
                templateId: config.templateId,
                projectCode: config.projectCode,
                token: config.token,
                baseUrl: config.serverUrl,
                model
            }, params)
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
