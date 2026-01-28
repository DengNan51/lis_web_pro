/**
 * 模板加载 composable
 * 负责从服务器加载模板、解析模板数据
 */
import { ref } from 'vue'
import axios from 'axios'

export function useTemplateLoader(props, emit) {
  const isLoading = ref(false)
  const template = ref(null)
  const inputs = ref([{}])
  const templateMetadata = ref(null)
  const originalInputs = ref([{}])
  const originalTemplate = ref(null)

  /**
   * 从模板 schemas 中提取字段生成 inputs
   */
  const generateInputsFromTemplate = (templateData) => {
    const inputsObj = {}

    if (templateData.schemas && Array.isArray(templateData.schemas)) {
      templateData.schemas.forEach((pageSchemas) => {
        if (Array.isArray(pageSchemas)) {
          pageSchemas.forEach((field) => {
            if (field.name && field.content) {
              inputsObj[field.name] = field.content
            }
          })
        }
      })
    }

    return [inputsObj]
  }

  /**
   * 从第三方服务器加载模板
   */
  const loadTemplateFromServer = async () => {
    if (!props.templateId || !props.token || !props.serverUrl) {
      const error = new Error('缺少必要的第三方集成参数')
      emit('error', error)
      return false
    }

    isLoading.value = true

    try {
      const response = await axios.get(
        `${props.serverUrl}/tpl/tplTemplate/${props.templateId}`,
        {
          headers: {
            'Authorization': `Bearer ${props.token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.data && response.data.data) {
        const templateData = response.data.data

        // 保存模板元数据
        templateMetadata.value = templateData

        // 解析 jsonContent 字段
        if (templateData.jsonContent) {
          template.value = JSON.parse(templateData.jsonContent)

          // 保存原始模板（深拷贝）
          originalTemplate.value = JSON.parse(JSON.stringify(template.value))

          // 保存原始 inputs
          if (template.value.sampledata && template.value.sampledata.length > 0) {
            originalInputs.value = JSON.parse(JSON.stringify(template.value.sampledata))
          } else {
            originalInputs.value = generateInputsFromTemplate(template.value)
          }

          return true
        } else {
          throw new Error('模板数据为空')
        }
      } else {
        throw new Error(response.data.msg || '模板数据格式错误')
      }
    } catch (error) {
      console.error('加载模板失败:', error)
      emit('error', error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  /**
   * 更新模板
   */
  const updateTemplate = (newTemplate) => {
    template.value = JSON.parse(JSON.stringify(newTemplate))
  }

  /**
   * 更新 inputs
   */
  const updateInputs = (newInputs) => {
    if (Array.isArray(newInputs)) {
      inputs.value = JSON.parse(JSON.stringify(newInputs))
    } else {
      inputs.value = [JSON.parse(JSON.stringify(newInputs))]
    }
  }

  /**
   * 基于原始 inputs 合并新数据
   */
  const mergeInputs = (newInputs) => {
    const baseInputs = JSON.parse(JSON.stringify(originalInputs.value))

    if (Array.isArray(newInputs)) {
      const mergedInputs = baseInputs.map((baseItem, index) => {
        const newItem = newInputs[index] || {}
        return { ...baseItem, ...newItem }
      })

      if (newInputs.length > baseInputs.length) {
        mergedInputs.push(...newInputs.slice(baseInputs.length))
      }

      return mergedInputs
    } else if (typeof newInputs === 'object' && newInputs !== null) {
      return baseInputs.map((baseItem, index) => {
        if (index === 0) {
          return { ...baseItem, ...newInputs }
        }
        return baseItem
      })
    }

    return baseInputs
  }

  return {
    isLoading,
    template,
    inputs,
    templateMetadata,
    originalInputs,
    originalTemplate,
    generateInputsFromTemplate,
    loadTemplateFromServer,
    updateTemplate,
    updateInputs,
    mergeInputs
  }
}
