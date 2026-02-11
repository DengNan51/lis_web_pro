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
    console.log('[getValueByPath] 开始按路径获取值');
    console.log('[getValueByPath] 数据对象:', dataObj);
    console.log('[getValueByPath] 路径:', path);
    
    if (!dataObj || !path) {
      console.log('[getValueByPath] 数据对象或路径为空，返回 undefined');
      return undefined;
    }
    
    const keys = path.split('.');
    console.log('[getValueByPath] 路径分割后:', keys);
    
    let result = dataObj;
    
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      console.log(`[getValueByPath] 第 ${i + 1} 层，键名:`, key);
      console.log(`[getValueByPath] 当前对象:`, result);
      
      if (result === null || result === undefined) {
        console.log(`[getValueByPath] 第 ${i + 1} 层对象为空，返回 undefined`);
        return undefined;
      }
      
      result = result[key];
      console.log(`[getValueByPath] 第 ${i + 1} 层获取到的值:`, result);
    }
    
    console.log('[getValueByPath] 最终结果:', result);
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
    console.log('[getBindingValue] 开始获取绑定值');
    console.log('[getBindingValue] 数据源名称:', dataSourceName);
    console.log('[getBindingValue] 绑定路径:', bindingPath);
    
    if (!data || !bindingPath) {
      console.log('[getBindingValue] 数据或绑定路径为空，返回 undefined');
      return undefined;
    }
    
    let targetData = data;
    
    // 如果有数据源名称，先获取数据源
    if (dataSourceName) {
      console.log('[getBindingValue] 从数据中获取数据源:', dataSourceName);
      targetData = data[dataSourceName];
      console.log('[getBindingValue] 数据源内容:', targetData);
      
      if (!targetData) {
        console.log('[getBindingValue] 数据源不存在，返回 undefined');
        return undefined;
      }
      
      // 如果数据源是数组，取第一条记录
      if (Array.isArray(targetData)) {
        console.log('[getBindingValue] 数据源是数组，长度:', targetData.length);
        if (targetData.length === 0) {
          console.log('[getBindingValue] 数组为空，返回 undefined');
          return undefined;
        }
        targetData = targetData[0];
        console.log('[getBindingValue] 取数组第一条记录:', targetData);
      }
    }
    
    // 根据绑定路径获取值
    console.log('[getBindingValue] 根据路径获取值:', bindingPath);
    const result = getValueByPath(targetData, bindingPath);
    console.log('[getBindingValue] 获取到的值:', result);
    console.log('[getBindingValue] 值的类型:', typeof result);
    if (typeof result === 'string') {
      console.log('[getBindingValue] 值的长度:', result.length);
      console.log('[getBindingValue] 值的前50个字符:', result.substring(0, 50));
    }
    
    return result;
  };

  /**
   * 设置控件值列表
   * @param {Object} editorInstance - 编辑器实例
   * @param {Object} data - 数据对象
   */
  const setControlValueList = (editorInstance, data) => {
    console.log('[setControlValueList] 开始处理控件列表');
    console.log('[setControlValueList] 数据对象:', data);
    
    const controlList = editorInstance.command.getControlList();
    console.log('[setControlValueList] 控件总数:', controlList.length);

    controlList.forEach((item, index) => {
      console.log(`[setControlValueList] 处理控件 ${index + 1}/${controlList.length}`);
      console.log(`[setControlValueList] 控件ID:`, item.controlId);
      console.log(`[setControlValueList] 控件类型:`, item.control?.type);

      if (item.control && item.control.extension && item.control.extension.extend) {

        let dataSourceName = item.control?.extension.extend.bindAttr.dataSourceName;
        let bindingPath = item.control?.extension.extend.bindAttr.bindingPath;
        let valueType = item.control?.extension.extend.bindAttr.valueType;

        console.log(`[setControlValueList] 控件 ${index + 1} - 数据源名称:`, dataSourceName);
        console.log(`[setControlValueList] 控件 ${index + 1} - 绑定路径:`, bindingPath);
        console.log(`[setControlValueList] 控件 ${index + 1} - 值类型:`, valueType);

        // 如果值类型是 base64 图片（valueType === '3'），跳过处理
        // 因为控件不支持显示图片，图片应该使用 image 元素，由 replaceImage 函数处理
        if (valueType === '3') {
          console.log(`[setControlValueList] 控件 ${index + 1} - 检测到 base64 图片类型，跳过处理`);
          console.warn(`[setControlValueList] 警告：控件不支持显示图片！`);
          console.warn(`[setControlValueList] 建议：应该使用图片元素（image element）而不是控件（control）`);
          console.warn(`[setControlValueList] 解决方法：在模板编辑时插入图片元素，而不是插入控件`);
          return;
        }

        // 使用新的获取值方法，支持数组类型数据集和嵌套路径
        let value = getBindingValue(data, dataSourceName, bindingPath);
        console.log(`[setControlValueList] 控件 ${index + 1} - 获取到的值:`, value);
        console.log(`[setControlValueList] 控件 ${index + 1} - 值的类型:`, typeof value);

        if (value !== undefined && value !== null) {
          // 普通值类型，直接设置
          console.log(`[setControlValueList] 控件 ${index + 1} - 普通值类型，直接设置`);
          editorInstance.command.executeSetControlValue({
            id: item.controlId,
            value: String(value),
          });
          console.log(`[setControlValueList] 控件 ${index + 1} - 设置成功`);
        } else {
          console.log(`[setControlValueList] 控件 ${index + 1} - 值为空，跳过`);
        }
      } else {
        console.log(`[setControlValueList] 控件 ${index + 1} - 没有 extension 结构，跳过`);
      }
    });
    
    console.log('[setControlValueList] 处理完成');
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
