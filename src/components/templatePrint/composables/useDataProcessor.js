/**
 * 数据处理 Composable
 * 负责数据绑定、路径解析等
 */
export function useDataProcessor() {
  /**
   * 根据路径从对象中获取值
   * 支持嵌套路径，如 "item.code" 或 "details.name"
   * @param {Object} dataObj - 数据对象
   * @param {string} path - 绑定路径，支持点分隔的嵌套路径
   * @returns {*} 获取到的值，如果路径不存在则返回 undefined
   */
  const getValueByPath = (dataObj, path) => {
    if (!dataObj || !path) {
      return undefined;
    }
    
    const keys = path.split('.');
    let result = dataObj;
    
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      
      if (result === null || result === undefined) {
        return undefined;
      }
      
      result = result[key];
    }
    
    return result;
  };

  /**
   * 从数据集中获取绑定值
   * 支持数组类型数据集（取第一条记录）和对象类型数据集
   * @param {Object} data - 完整数据对象
   * @param {string} dataSourceName - 数据源名称
   * @param {string} bindingPath - 绑定路径
   * @returns {*} 获取到的值
   */
  const getBindingValue = (data, dataSourceName, bindingPath) => {
    if (!data || !bindingPath) {
      return undefined;
    }
    
    let targetData = data;
    
    // 如果有数据源名称，先获取数据源
    if (dataSourceName) {
      targetData = data[dataSourceName];
      
      if (!targetData) {
        return undefined;
      }
      
      // 如果数据源是数组，取第一条记录
      if (Array.isArray(targetData)) {
        if (targetData.length === 0) {
          return undefined;
        }
        targetData = targetData[0];
      }
    }
    
    // 根据绑定路径获取值
    return getValueByPath(targetData, bindingPath);
  };

  /**
   * 设置控件值列表
   * @param {Object} editorInstance - 编辑器实例
   * @param {Object} data - 数据对象
   */
  const setControlValueList = (editorInstance, data) => {
    const controlList = editorInstance.command.getControlList();

    controlList.forEach((item) => {
      if (item.control && item.control.extension && item.control.extension.extend) {
        let dataSourceName = item.control?.extension.extend.bindAttr.dataSourceName;
        let bindingPath = item.control?.extension.extend.bindAttr.bindingPath;
        let valueType = item.control?.extension.extend.bindAttr.valueType;

        // 如果值类型是 base64 图片（valueType === '3'），跳过处理
        // 因为控件不支持显示图片，图片应该使用 image 元素，由 replaceImage 函数处理
        if (valueType === '3') {
          console.warn('[setControlValueList] 警告：控件不支持显示图片！应该使用图片元素（image element）');
          return;
        }

        // 使用新的获取值方法，支持数组类型数据集和嵌套路径
        let value = getBindingValue(data, dataSourceName, bindingPath);

        if (value !== undefined && value !== null) {
          editorInstance.command.executeSetControlValue({
            id: item.controlId,
            value: String(value),
          });
        }
      }
    });
  };

  /**
   * 按 groupLine 裁剪数据为多列
   * @param {Object} dataObj - 原始数据对象
   * @param {number} groupLine - 每列最大行数
   * @returns {Object} 裁剪后的数据对象，包含原始数据和按列拆分的数据
   */
  const splitDataForColumns = (dataObj, groupLine) => {
    const result = { ...dataObj };
    
    for (const key in dataObj) {
      if (dataObj.hasOwnProperty(key) && Array.isArray(dataObj[key])) {
        const arr = dataObj[key];
        const columns = Math.ceil(arr.length / groupLine);
        
        // 为每一列创建数据切片
        for (let col = 0; col < columns; col++) {
          const start = col * groupLine;
          const end = Math.min(start + groupLine, arr.length);
          result[`${key}_col${col}`] = arr.slice(start, end);
        }
        
        console.log(`数据集 ${key} 裁剪为 ${columns} 列:`, 
          Object.keys(result).filter(k => k.startsWith(`${key}_col`)));
      }
    }
    
    return result;
  };

  return {
    getValueByPath,
    getBindingValue,
    setControlValueList,
    splitDataForColumns
  };
}
