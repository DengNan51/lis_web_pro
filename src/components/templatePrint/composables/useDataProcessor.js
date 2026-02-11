/**
 * 数据处理 Composable
 * 负责数据绑定、路径解析等
 */
export function useDataProcessor() {
  /**
   * 根据路径从对象中获取值
   * @param {Object} dataObj - 数据对象
   * @param {string} path - 路径（支持点分隔）
   * @returns {*} 值
   */
  const getValueByPath = (dataObj, path) => {
    if (!dataObj || !path) return undefined;
    
    const keys = path.split('.');
    let result = dataObj;
    
    for (const key of keys) {
      if (result === null || result === undefined) return undefined;
      result = result[key];
    }
    
    return result;
  };

  /**
   * 从数据集中获取绑定值
   * @param {Object} data - 完整数据对象
   * @param {string} dataSourceName - 数据源名称
   * @param {string} bindingPath - 绑定路径
   * @returns {*} 绑定值
   */
  const getBindingValue = (data, dataSourceName, bindingPath) => {
    if (!data || !bindingPath) return undefined;
    
    let targetData = data;
    
    if (dataSourceName) {
      targetData = data[dataSourceName];
      if (!targetData) return undefined;
      
      // 如果数据源是数组，取第一条记录
      if (Array.isArray(targetData)) {
        if (targetData.length === 0) return undefined;
        targetData = targetData[0];
      }
    }
    
    return getValueByPath(targetData, bindingPath);
  };

  /**
   * 设置控件值列表
   * @param {Object} editorInstance - 编辑器实例
   * @param {Object} data - 数据对象
   */
  const setControlValueList = (editorInstance, data) => {
    const controlList = editorInstance.command.getControlList();
    
    controlList.forEach(item => {
      if (item.control && item.control.extension && item.control.extension.extend) {
        let dataSourceName = item.control?.extension.extend.bindAttr.dataSourceName;
        let bindingPath = item.control?.extension.extend.bindAttr.bindingPath;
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

  return {
    getValueByPath,
    getBindingValue,
    setControlValueList
  };
}
