import Editor from '@hufe921/canvas-editor';
import { cloneDeep } from 'lodash-es';
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

/**
 * Canvas 渲染 Composable
 * 负责 Canvas Editor 的渲染和实例管理
 */
export function useCanvasRenderer() {
  const canvasInstanceMap = ref({}); // id → { instance, canvas, templateId }

  /**
   * 判断表格行是否为动态行
   * @param {Object} tr - 表格行对象
   * @returns {boolean} 是否为动态行
   */
  const isDynamicTr = (tr) => {
    for (const td of tr.tdList) {
      for (const value of td.value) {
        if (value.type === 'control') {
          const valueType = value.control.extension.extend.bindAttr.valueType;
          if (valueType === '2') {
            return true;
          }
        }
      }
    }
    return false;
  };

  /**
   * 获取动态行属性
   * @param {Object} tr - 表格行对象
   * @returns {Object} 动态行属性
   */
  const dynamicTrAttr = (tr) => {
    let dataSource = "";
    let mainKey = "";
    let minRows = 0;
    let itemKeys = [];
    let itemTds = [];
    let isFirst = true;
    let isFlatArray = false;
    
    for (const td of tr.tdList) {
      let cloneTd = cloneDeep(td);
      
      if (td.value.length > 0) {
        for (const value of td.value) {
          if (value.type === 'control') {
            const bindAttr = value.control.extension.extend.bindAttr;
            const valueType = bindAttr.valueType;
            
            if (valueType === '2') {
              if (isFirst) {
                if (bindAttr.minRows) minRows = parseInt(bindAttr.minRows);
              }
              isFirst = false;
              dataSource = bindAttr.dataSourceName;
              
              const bindingPath = bindAttr.bindingPath;
              if (bindingPath.includes('.')) {
                mainKey = bindingPath.split('.')[0];
                isFlatArray = false;
              } else {
                mainKey = '';
                isFlatArray = true;
              }
              
              itemKeys.push(bindingPath);
              cloneTd.value[0].control.extension = {};
              break;
            } else {
              itemKeys.push("");
            }
          } else {
            itemKeys.push("");
          }
        }
      } else {
        itemKeys.push("");
      }
      
      itemTds.push(cloneTd);
    }
    
    return {
      dataSource,
      mainKey,
      itemKeys,
      itemTds,
      minRows,
      isFlatArray
    };
  };

  /**
   * 渲染模板到指定容器
   * @param {Object} editorData - 模板数据
   * @param {Object} dataObj - 业务数据
   * @param {HTMLElement} container - 容器元素
   * @param {Function} setControlValueList - 设置控件值的函数
   * @param {Function} traverse - 遍历函数
   * @param {Function} replaceImage - 替换图片的函数
   * @returns {Promise<Editor>} 编辑器实例
   */
  const renderTemplateToContainer = async (
    editorData, 
    dataObj, 
    container,
    setControlValueList,
    traverse,
    replaceImage
  ) => {
    const tplData = editorData.data;
    
    // 处理表格动态行
    const mainReList = [];
    for (const item of tplData.main) {
      if (item.type === 'table') {
        const colneTable = cloneDeep(item);
        colneTable.trList = [];
        
        for (const tr of item.trList) {
          const isDynamic = isDynamicTr(tr);
          
          if (isDynamic) {
            const trAttr = dynamicTrAttr(tr);
            const dataSet = dataObj[trAttr.dataSource];
            let dataList = trAttr.isFlatArray 
              ? (dataSet || []) 
              : ((dataSet && dataSet.length > 0) ? (dataSet[0][trAttr.mainKey] || []) : []);
            
            // 遍历数据生成行
            for (const record of dataList) {
              const cloneTr = cloneDeep(tr);
              cloneTr.tdList = [];
              
              for (let i = 0; i < trAttr.itemKeys.length; i++) {
                const path = trAttr.itemKeys[i];
                const key = path.includes('.') ? path.split(".")[1] : path;
                const td = trAttr.itemTds[i];
                const cloneTd = cloneDeep(td);
                
                if (td.value[0] && key) {
                  cloneTd.value[0].control.value.push({
                    value: record[key] === null ? '' : record[key]
                  });
                }
                
                cloneTr.tdList.push(cloneTd);
              }
              
              colneTable.trList.push(cloneTr);
            }
            
            // 填充空行
            const minRows = trAttr.minRows || 0;
            if (minRows > 0 && dataList.length < minRows) {
              const need = minRows - dataList.length;
              for (let i = 0; i < need; i++) {
                colneTable.trList.push(cloneDeep(tr));
              }
            }
          } else {
            colneTable.trList.push(tr);
          }
        }
        
        mainReList.push(colneTable);
      } else {
        mainReList.push(item);
      }
    }
    
    tplData.main = mainReList;
    
    // 替换二维码/条码
    traverse(tplData, replaceImage, dataObj, true);
    
    // 创建编辑器实例
    const instance = new Editor(container, tplData, editorData.option);
    setControlValueList(instance, dataObj);
    instance.command.executeMode('print');
    
    return instance;
  };

  /**
   * 处理模板分组渲染
   * @param {Object} params - 渲染参数
   * @returns {Promise<void>}
   */
  const handleTemplateGroupsRender = async ({
    templateGroups,
    baseUrl,
    token,
    projectCode,
    editorContainer,
    mainId,
    getTplTemplate,
    getDataSetData,
    setControlValueList,
    traverse,
    replaceImage
  }) => {
    console.log('开始渲染模板分组:', templateGroups, '主记录ID:', mainId);
    
    editorContainer.innerHTML = '';
    canvasInstanceMap.value = {};
    
    // 遍历每个模板
    for (const templateId in templateGroups) {
      const ids = templateGroups[templateId];
      
      console.log(`处理模板 ${templateId}，包含 ${ids.length} 个 id:`, ids);
      
      // 1. 获取模板配置
      const templateResponse = await getTplTemplate(templateId, baseUrl, token);
      if (!templateResponse || templateResponse.code !== 200) {
        console.error(`获取模板 ${templateId} 失败`);
        continue;
      }
      
      const dataSetId = templateResponse.data.dataSetId;
      const jsonContent = templateResponse.data.jsonContent;
      const editorData = JSON.parse(jsonContent);
      
      if (!dataSetId) {
        console.warn(`模板 ${templateId} 没有数据集ID`);
        continue;
      }
      
      // 2. 遍历每个 id，获取数据并渲染
      for (const itemId of ids) {
        console.log(`渲染 id: ${itemId}`);
        
        try {
          // 获取数据
          const dataObj = await getDataSetData(
            baseUrl,
            projectCode,
            dataSetId,
            {
              tplId: templateId,
              id: mainId,
              labId: itemId
            },
            token
          );
          
          if (!dataObj) {
            console.error(`获取 id ${itemId} 的数据失败`);
            continue;
          }
          
          console.log(`id ${itemId} 的数据:`, dataObj);
          
          // 3. 为每个 id 创建独立的容器
          const canvasDiv = document.createElement('div');
          canvasDiv.className = `canvas-editor-item canvas-editor-${itemId}`;
          canvasDiv.style.cssText = 'margin-bottom: 20px; border: 1px solid #e4e7ed; padding: 10px;';
          editorContainer.appendChild(canvasDiv);
          
          // 4. 渲染模板到独立容器
          const instance = await renderTemplateToContainer(
            cloneDeep(editorData),
            dataObj,
            canvasDiv,
            setControlValueList,
            traverse,
            replaceImage
          );
          
          // 5. 保存 id → canvas 实例的映射
          if (instance) {
            canvasInstanceMap.value[itemId] = {
              instance,
              canvas: canvasDiv.querySelector('canvas'),
              templateId
            };
            console.log(`已保存 id ${itemId} 的 canvas 实例`);
          }
          
        } catch (error) {
          console.error(`渲染 id ${itemId} 失败:`, error);
        }
      }
    }
    
    console.log('所有模板渲染完成，canvas 实例映射:', canvasInstanceMap.value);
    ElMessage.success(`成功渲染 ${Object.keys(canvasInstanceMap.value).length} 个样本`);
  };

  /**
   * 清理所有编辑器实例
   */
  const cleanupInstances = () => {
    for (const id in canvasInstanceMap.value) {
      try {
        canvasInstanceMap.value[id].instance?.destroy?.();
      } catch (error) {
        console.warn(`销毁编辑器实例 ${id} 失败:`, error);
      }
    }
    canvasInstanceMap.value = {};
  };

  return {
    canvasInstanceMap,
    isDynamicTr,
    dynamicTrAttr,
    renderTemplateToContainer,
    handleTemplateGroupsRender,
    cleanupInstances
  };
}
