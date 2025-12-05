// utils/dictUtils.js

import { LOCAL_DICTS } from '@/stores/localDicts.js'

/**
 * 根据字典类型和value获取label
 * @param {string} dictName 字典名称，如 'PROFESSIONAL_TITLE'
 * @param {string|number} value 字典值
 * @returns {string} 对应的label
 */
export function getDictLabel(dictName, value) {
  if (value === undefined || value === null || value === '') return ''
  
  const dict = LOCAL_DICTS[dictName]
  if (!dict) {
    console.warn(`字典 ${dictName} 不存在`)
    return value
  }
  
  const item = dict.find(item => String(item.value) === String(value))
  return item ? item.label : value
}

/**
 * 批量转换字典值
 * @param {Array} dictKeys 需要转换的字段配置数组
 * @param {Object} data 包含字典值的数据对象
 * @returns {Object} 转换后的数据对象
 */
export function transformDictValues(dictKeys, data) {
  const result = { ...data }
  
  dictKeys.forEach(({ field, dictName, originalField = field }) => {
    if (result[originalField] !== undefined) {
      result[field] = getDictLabel(dictName, result[originalField])
    }
  })
  
  return result
}