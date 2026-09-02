/**
 * 数据处理 composable
 * 负责处理表格分页、循环数据、特殊输入等
 */
import axios from 'axios'

export function useDataProcessor(props, templateLoader, emit) {
  const {
    template,
    inputs,
    templateMetadata,
    originalInputs,
    originalTemplate,
    generateInputsFromTemplate
  } = templateLoader

  /**
   * 解析 maxRows 配置
   */
  const parseMaxRowsConfig = () => {
    if (!templateMetadata.value || !templateMetadata.value.maxRows) {
      return {}
    }
    try {
      return JSON.parse(templateMetadata.value.maxRows)
    } catch (error) {
      console.warn('解析 maxRows 配置失败:', error)
      return {}
    }
  }

  /**
   * 获取字段的 maxRows 配置
   */
  const getFieldMaxRowsConfig = (fieldName) => {
    const maxRowsConfig = parseMaxRowsConfig()
    return maxRowsConfig[fieldName] || maxRowsConfig['default'] || null
  }

  /**
   * 应用特殊输入参数（处理 code128 类型和 printTime 字段）
   */
  const applySpecialInputs = (inputsObj) => {
    if (!props.specialInputs) return

    if (template.value.schemas) {
      template.value.schemas.forEach((pageSchemas) => {
        if (Array.isArray(pageSchemas)) {
          pageSchemas.forEach((field) => {
            const fieldType = field.type
            const fieldName = field.name

            // 处理 code128 类型的字段
            if (fieldType === 'code128' && props.specialInputs.code128 !== undefined) {
              inputsObj[fieldName] = String(props.specialInputs.code128)
            }

            // 处理包含 printTime 的字段
            if (fieldName && fieldName.includes('printTime') && props.specialInputs.printTime !== undefined) {
              inputsObj[fieldName] = String(props.specialInputs.printTime)
            }
          })
        }
      })
    }
  }

  /**
   * 处理 table 类型字段（支持 maxRows 分页）
   */
  const processTableField = (field, dataObj, pageIndex = 0) => {
    const fieldName = field.name
    const content = field.content

    if (!content) {
      console.warn(`table 字段 ${fieldName} 没有 content`)
      return { data: null, hasMore: false, totalRows: 0 }
    }

    try {
      const contentTemplate = JSON.parse(content)
      if (!Array.isArray(contentTemplate) || contentTemplate.length === 0) {
        console.warn(`table 字段 ${fieldName} 的 content 格式不正确`)
        return { data: null, hasMore: false, totalRows: 0 }
      }

      const originalRowCount = contentTemplate.length
      const templateRow = contentTemplate[0]

      if (!Array.isArray(templateRow)) {
        console.warn(`table 字段 ${fieldName} 的模板行格式不正确`)
        return { data: null, hasMore: false, totalRows: 0 }
      }

      // 提取占位符中的字段名
      const fieldKeys = templateRow.map(cell => {
        const match = String(cell).match(/^\{(.+)\}$/)
        return match ? match[1] : null
      })

      // 解析 fieldName，格式为 datasetId.bindPath
      const match = fieldName.match(/^([^.]+)\.(.+)$/)
      if (!match) {
        console.warn(`table 字段 ${fieldName} 的 name 格式不正确`)
        return { data: null, hasMore: false, totalRows: 0 }
      }

      const [, datasetId, bindPath] = match
      const datasetData = dataObj[datasetId]

      if (!datasetData || !Array.isArray(datasetData) || datasetData.length === 0) {
        console.warn(`table 字段 ${fieldName} 没有对应的数据集数据`)
        return { data: null, hasMore: false, totalRows: 0 }
      }

      const tableData = datasetData[0][bindPath]
      if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
        console.warn(`table 字段 ${fieldName} 的 bindPath ${bindPath} 没有数据`)
        return { data: null, hasMore: false, totalRows: 0 }
      }

      const maxRowsConfig = getFieldMaxRowsConfig(fieldName)
      const groupLine = maxRowsConfig?.groupLine || originalRowCount

      const startIndex = pageIndex * groupLine
      const endIndex = Math.min(startIndex + groupLine, tableData.length)
      const currentPageData = tableData.slice(startIndex, endIndex)
      const hasMore = endIndex < tableData.length

      // 生成表格数据行
      const tableRows = currentPageData.map(dataItem => {
        return fieldKeys.map(key => {
          if (key && dataItem[key] !== undefined) {
            return String(dataItem[key] ?? '')
          }
          return ''
        })
      })

      // 用空内容填充满原始表格行数
      const columnCount = fieldKeys.length
      while (tableRows.length < originalRowCount) {
        tableRows.push(new Array(columnCount).fill(''))
      }

      return {
        data: JSON.stringify(tableRows),
        hasMore,
        totalRows: tableData.length,
        groupLine,
        originalRowCount
      }
    } catch (error) {
      console.error(`处理 table 字段 ${fieldName} 失败:`, error)
      return { data: null, hasMore: false, totalRows: 0 }
    }
  }

  /**
   * 还原因循环/分页展开过的模板
   */
  const restoreOriginalTemplate = () => {
    if (originalTemplate.value) {
      template.value = JSON.parse(JSON.stringify(originalTemplate.value))
    }
  }

  /**
   * 处理普通数据（无循环字段，支持表格分页）
   */
  const handleNormalData = async (dataObj, reinitViewer) => {
    // 上次查询可能展开过模板（循环/分页），先还原再按原始 schemas 处理
    restoreOriginalTemplate()

    // 检查是否有表格需要分页
    let tableFieldsInfo = []

    if (template.value.schemas && Array.isArray(template.value.schemas)) {
      template.value.schemas.forEach((pageSchemas) => {
        if (Array.isArray(pageSchemas)) {
          pageSchemas.forEach((field) => {
            const fieldType = field.type?.toLowerCase()
            if (fieldType === 'table') {
              const result = processTableField(field, dataObj, 0)
              if (result.totalRows > 0 && result.groupLine && result.totalRows > result.groupLine) {
                const totalPages = Math.ceil(result.totalRows / result.groupLine)
                tableFieldsInfo.push({ field, totalPages, groupLine: result.groupLine })
              }
            }
          })
        }
      })
    }

    // 如果有表格需要分页，复制页面
    if (tableFieldsInfo.length > 0) {
      const maxPages = Math.max(...tableFieldsInfo.map(t => t.totalPages))
      await handleTablePagination(dataObj, maxPages, reinitViewer)
      return
    }

    // 无需分页，普通处理
    const inputsObj = originalInputs.value.length > 0
      ? JSON.parse(JSON.stringify(originalInputs.value[0]))
      : {}

    if (template.value.schemas && Array.isArray(template.value.schemas)) {
      template.value.schemas.forEach((pageSchemas) => {
        if (Array.isArray(pageSchemas)) {
          pageSchemas.forEach((field) => {
            const fieldName = field.name
            const fieldType = field.type?.toLowerCase()

            if (fieldType === 'table') {
              const result = processTableField(field, dataObj, 0)
              if (result.data) {
                inputsObj[fieldName] = result.data
              }
              return
            }

            const match = fieldName.match(/^([^.]+)\.(.+)$/)
            if (match) {
              const [, datasetId, fieldKey] = match

              if (dataObj[datasetId] && Array.isArray(dataObj[datasetId]) && dataObj[datasetId].length > 0) {
                const dataItem = dataObj[datasetId][0]
                const value = String(dataItem[fieldKey] ?? '')

                if (fieldType === 'multivariabletext') {
                  inputsObj[fieldName] = JSON.stringify({ value: value })
                } else {
                  inputsObj[fieldName] = value
                }
              }
            }
          })
        }
      })
    }

    // 合并附加数据
    if (props.additionalData) {
      Object.keys(props.additionalData).forEach((key) => {
        if (key in inputsObj) {
          inputsObj[key] = String(props.additionalData[key] ?? '')
        }
      })
    }

    applySpecialInputs(inputsObj)
    inputs.value = [inputsObj]

    if (reinitViewer) {
      await reinitViewer()
    }
  }

  /**
   * 处理表格纵向分组
   */
  const handleTablePagination = async (dataObj, totalGroups, reinitViewer) => {
    const inputsObj = originalInputs.value.length > 0
      ? JSON.parse(JSON.stringify(originalInputs.value[0]))
      : {}

    const originalPageSchemas = JSON.parse(JSON.stringify(originalTemplate.value.schemas[0]))
    const newPageSchemas = []

    originalPageSchemas.forEach((field) => {
      const fieldName = field.name || ''
      const fieldType = field.type?.toLowerCase()

      if (fieldType !== 'table') {
        newPageSchemas.push({ ...field })

        const match = fieldName.match(/^([^.]+)\.(.+)$/)
        if (match) {
          const [, datasetId, fieldKey] = match
          if (dataObj[datasetId] && Array.isArray(dataObj[datasetId]) && dataObj[datasetId].length > 0) {
            const dataItem = dataObj[datasetId][0]
            const value = String(dataItem[fieldKey] ?? '')
            if (fieldType === 'multivariabletext') {
              inputsObj[fieldName] = JSON.stringify({ value: value })
            } else {
              inputsObj[fieldName] = value
            }
          }
        }
        return
      }

      const result = processTableField(field, dataObj, 0)
      if (!result.groupLine || result.totalRows <= result.groupLine) {
        newPageSchemas.push({ ...field })
        if (result.data) {
          inputsObj[fieldName] = result.data
        }
        return
      }

      delete inputsObj[fieldName]

      const originalWidth = field.width || 200
      const originalX = field.position?.x || 0
      const originalY = field.position?.y || 0
      const groupCount = Math.ceil(result.totalRows / result.groupLine)
      const newWidth = originalWidth / groupCount

      for (let groupIndex = 0; groupIndex < groupCount; groupIndex++) {
        const newFieldName = `${fieldName}_g${groupIndex}`
        const newX = originalX + (groupIndex * newWidth)

        const newField = {
          ...field,
          name: newFieldName,
          width: newWidth,
          position: { x: newX, y: originalY }
        }
        newPageSchemas.push(newField)

        const groupResult = processTableField(field, dataObj, groupIndex)
        if (groupResult.data) {
          inputsObj[newFieldName] = groupResult.data
        }
      }
    })

    if (props.additionalData) {
      Object.keys(props.additionalData).forEach((key) => {
        if (key in inputsObj) {
          inputsObj[key] = String(props.additionalData[key] ?? '')
        }
      })
    }

    applySpecialInputs(inputsObj)

    const newTemplate = {
      ...originalTemplate.value,
      schemas: [newPageSchemas]
    }

    template.value = newTemplate
    inputs.value = [inputsObj]

    if (reinitViewer) {
      await reinitViewer()
    }
  }


  /**
   * 处理循环数据（数据集有多条数据）
   */
  const handleLoopData = async (dataObj, loopDatasetId, loopData, reinitViewer) => {
    const newSchemas = []
    const inputsObj = {}
    const originalPageSchemas = originalTemplate.value.schemas[0]
    const originalFieldByName = new Map(originalPageSchemas.map((f) => [f.name, f]))

    loopData.forEach((dataItem, pageIndex) => {
      const newPageSchemas = []

      originalPageSchemas.forEach((field) => {
        const newFieldName = `${field.name}_page${pageIndex}`
        const fieldName = field.name || ''

        const newField = { ...field, name: newFieldName }
        newPageSchemas.push(newField)

        const match = fieldName.match(/^([^.]+)\.(.+)$/)
        if (match) {
          const [, datasetId, fieldKey] = match

          if (datasetId === loopDatasetId) {
            inputsObj[newFieldName] = String(dataItem[fieldKey] ?? '')
          } else if (dataObj[datasetId] && Array.isArray(dataObj[datasetId]) && dataObj[datasetId].length > 0) {
            const otherDataItem = dataObj[datasetId][0]
            inputsObj[newFieldName] = String(otherDataItem[fieldKey] ?? '')
          }
        }
      })

      // 合并附加数据到每个页面
      if (props.additionalData) {
        Object.keys(props.additionalData).forEach((key) => {
          const additionalFieldName = `${key}_page${pageIndex}`
          if (additionalFieldName in inputsObj) {
            inputsObj[additionalFieldName] = String(props.additionalData[key] ?? '')
          }
        })
      }

      // 应用特殊输入参数到当前页面
      if (props.specialInputs) {
        const pageSuffix = `_page${pageIndex}`
        newPageSchemas.forEach((field) => {
          const originalField = originalFieldByName.get(field.name.slice(0, -pageSuffix.length))
          const fieldType = originalField?.type
          const fieldName = field.name

          if (fieldType === 'code128' && props.specialInputs.code128 !== undefined) {
            inputsObj[fieldName] = String(props.specialInputs.code128)
          }

          if (originalField?.name && originalField.name.includes('printTime') && props.specialInputs.printTime !== undefined) {
            inputsObj[fieldName] = String(props.specialInputs.printTime)
          }
        })
      }

      newSchemas.push(newPageSchemas)
    })

    const newTemplate = {
      ...originalTemplate.value,
      schemas: newSchemas
    }

    template.value = newTemplate
    inputs.value = [inputsObj]

    if (reinitViewer) {
      await reinitViewer()
    }
  }

  /**
   * 实时渲染模式：查询数据集数据
   */
  const handleRealtimeQuery = async (queryParams, reinitViewer) => {
    if (!template.value || !templateMetadata.value) {
      throw new Error('模板未加载')
    }

    if (!templateMetadata.value.dataSetId) {
      console.warn('当前模板未配置数据集，使用默认值')
      restoreOriginalTemplate()
      inputs.value = generateInputsFromTemplate(template.value)
      return
    }

    try {
      const datasetIds = templateMetadata.value.dataSetId.split(',').filter((id) => id.trim())

      if (datasetIds.length === 0) {
        console.warn('当前模板未配置数据集')
        restoreOriginalTemplate()
        inputs.value = generateInputsFromTemplate(template.value)
        return
      }

      const dataSetCode = datasetIds[0]

      const response = await axios.post(
        `${props.serverUrl}/${props.projectCode}/dataSetMap/${dataSetCode}`,
        null,
        {
          params: queryParams,
          headers: {
            'Authorization': `Bearer ${props.token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.data && response.data.data) {
        const dataObj = response.data.data

        // 检查是否需要循环处理
        let needLoop = false
        let loopDatasetId = null
        let loopData = []

        for (const datasetId in dataObj) {
          if (Array.isArray(dataObj[datasetId]) && dataObj[datasetId].length > 1) {
            needLoop = true
            loopDatasetId = datasetId
            loopData = dataObj[datasetId]
            break
          }
        }

        if (!needLoop) {
          await handleNormalData(dataObj, reinitViewer)
        } else {
          await handleLoopData(dataObj, loopDatasetId, loopData, reinitViewer)
        }

        emit('data-loaded', { data: dataObj, inputs: inputs.value })
      } else {
        console.warn('未查询到数据，使用默认值')
        restoreOriginalTemplate()
        inputs.value = generateInputsFromTemplate(template.value)
      }
    } catch (error) {
      console.error('查询数据失败:', error)
      emit('error', error)
      restoreOriginalTemplate()
      inputs.value = generateInputsFromTemplate(template.value)
    }
  }

  return {
    applySpecialInputs,
    processTableField,
    handleNormalData,
    handleTablePagination,
    handleLoopData,
    handleRealtimeQuery
  }
}
