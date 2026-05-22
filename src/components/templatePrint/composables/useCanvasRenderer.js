import Editor from '@hufe921/canvas-editor';
import { cloneDeep } from 'lodash-es';
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import {
  getAllDataSetRowCount,
  getRuleRowCount,
  parseTemplateRuleConfig
} from './templateRowRules.js';
import { buildDataSetQueryParams } from './dataSetQueryParams.js';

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
    let itemColumnIndices = [];  // 新增：记录每个单元格的 columnIndex
    let isFirst = true;
    let overMinRowsStrategy = "auto";
    let isFlatArray = false;
    let columnIndex = null;  // 保留用于向后兼容
    
    for (const td of tr.tdList) {
      let cloneTd = cloneDeep(td);
      let tdColumnIndex = null;  // 当前单元格的 columnIndex
      let foundDynamic = false;
      
      if (td.value.length > 0) {
        for (const value of td.value) {
          if (value.type === 'control') {
            const bindAttr = value.control.extension.extend.bindAttr;
            const valueType = bindAttr.valueType;
            const columnIndexTemp = bindAttr.columnIndex;
            
            if (valueType === '2') {
              foundDynamic = true;
              
              // 记录当前单元格的 columnIndex
              if (columnIndexTemp !== undefined && columnIndexTemp !== null) {
                tdColumnIndex = parseInt(columnIndexTemp);
              }
              
              if (isFirst) {
                if (bindAttr.minRows) minRows = parseInt(bindAttr.minRows);
                if (bindAttr.overMinRowsStrategy) overMinRowsStrategy = bindAttr.overMinRowsStrategy;
                columnIndex = tdColumnIndex;  // 保留第一个的兼容性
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
      
      // 记录每个单元格的 columnIndex（动态单元格有值，其他为 null）
      itemColumnIndices.push(foundDynamic ? tdColumnIndex : null);
      itemTds.push(cloneTd);
    }
    
    return {
      dataSource,
      mainKey,
      itemKeys,
      itemTds,
      itemColumnIndices,  // 新增：每个单元格的 columnIndex
      minRows,
      overMinRowsStrategy,
      isFlatArray,
      columnIndex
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
   * @param {Object} splitConfig - 数据裁剪配置 { groupLine }
   * @returns {Promise<Editor>} 编辑器实例
   */
  const renderTemplateToContainer = async (
    editorData, 
    dataObj, 
    container,
    setControlValueList,
    traverse,
    replaceImage,
    splitConfig = null
  ) => {
    // 如果有 splitConfig，对数据进行多列裁剪
    if (splitConfig && splitConfig.groupLine) {
      // 注意：这里不需要重新赋值，因为 splitDataForColumns 已经在外部调用
      console.log('使用裁剪配置:', splitConfig);
    }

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
            
            // 根据 columnIndex 选择对应的数据源
            let actualDataSource = trAttr.dataSource;
            if (trAttr.columnIndex !== undefined && trAttr.columnIndex !== null) {
              actualDataSource = `${trAttr.dataSource}_col${trAttr.columnIndex}`;
              console.log(`列 ${trAttr.columnIndex} 使用数据源: ${actualDataSource}`);
            }
            
            const dataSet = dataObj[actualDataSource];
            
            // 根据 isFlatArray 标志决定如何获取数据列表
            let dataList;
            if (trAttr.isFlatArray) {
              // 平铺模式：数据源本身就是要遍历的数组
              dataList = dataSet || [];
            } else {
              // 嵌套模式：从数组第一条记录中获取子数组
              const mainKey = trAttr.mainKey;
              dataList = (dataSet && dataSet.length > 0) ? (dataSet[0][mainKey] || []) : [];
            }
            
            const minRows = trAttr.minRows || 0;
            
            // ============================
            // 检查是否为多列模式
            // ============================
            const hasMultipleColumns = trAttr.itemColumnIndices.some(idx => idx !== null && idx !== undefined);
            
            if (hasMultipleColumns) {
              // ============================
              // ========== 多列模式 =========
              // ============================
              // 找出所有不同的 columnIndex
              const uniqueColumnIndices = [...new Set(trAttr.itemColumnIndices.filter(idx => idx !== null && idx !== undefined))];
              console.log('多列模式，列索引:', uniqueColumnIndices);
              
              // 获取每列的数据
              const columnDataLists = {};
              for (const colIdx of uniqueColumnIndices) {
                const colDataSource = `${trAttr.dataSource}_col${colIdx}`;
                const colDataSet = dataObj[colDataSource];
                if (trAttr.isFlatArray) {
                  columnDataLists[colIdx] = colDataSet || [];
                } else {
                  const mainKey = trAttr.mainKey;
                  columnDataLists[colIdx] = (colDataSet && colDataSet.length > 0) ? (colDataSet[0][mainKey] || []) : [];
                }
                console.log(`列 ${colIdx} 数据源: ${colDataSource}, 数据量: ${columnDataLists[colIdx].length}`);
              }
              
              // 找出最大行数
              const maxDataLength = Math.max(...Object.values(columnDataLists).map(list => list.length), 0);
              const effectiveMinRows = Math.max(minRows, maxDataLength);
              console.log(`多列模式行数计算: minRows=${minRows}, maxDataLength=${maxDataLength}, effectiveMinRows=${effectiveMinRows}`);
              
              // 按行遍历生成数据
              for (let rowIdx = 0; rowIdx < effectiveMinRows; rowIdx++) {
                const cloneTr = cloneDeep(tr);
                cloneTr.tdList = [];
                
                for (let i = 0; i < trAttr.itemKeys.length; i++) {
                  const path = trAttr.itemKeys[i];
                  const key = path.includes('.') ? path.split(".")[1] : path;
                  const td = trAttr.itemTds[i];
                  const cloneTd = cloneDeep(td);
                  const tdColumnIndex = trAttr.itemColumnIndices[i];
                  
                  if (td.value[0] && key && tdColumnIndex !== null && tdColumnIndex !== undefined) {
                    // 根据该单元格的 columnIndex 获取对应数据
                    const tdDataList = columnDataLists[tdColumnIndex] || [];
                    const record = tdDataList[rowIdx];
                    if (record && record[key] !== undefined) {
                      cloneTd.value[0].control.value.push({
                        value: record[key] === null ? '' : record[key]
                      });
                    }
                  }
                  
                  cloneTr.tdList.push(cloneTd);
                }
                
                colneTable.trList.push(cloneTr);
              }
            } else {
              // ============================
              // ========== 单列模式 =========
              // ============================
              // 遍历所有数据生成行
              for (const record of dataList) {
                console.log("record", record);

                const cloneTr = cloneDeep(tr);
                cloneTr.tdList = [];
                
                for (let i = 0; i < trAttr.itemKeys.length; i++) {
                  const path = trAttr.itemKeys[i];
                  // 根据是否为平铺模式决定如何获取字段名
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
              if (minRows > 0 && dataList.length < minRows) {
                const need = minRows - dataList.length;
                for (let i = 0; i < need; i++) {
                  colneTable.trList.push(cloneDeep(tr));
                }
              }
            }
          } else {
            // 静态行直接添加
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
    searchParams = {},
    getTplTemplate,
    getDataSetData,
    setControlValueList,
    traverse,
    replaceImage,
    splitDataForColumns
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
      const maxRows = templateResponse.data.maxRows;
      const noneRows = templateResponse.data.noneRows;
      
      if (!dataSetId) {
        console.warn(`模板 ${templateId} 没有数据集ID`);
        continue;
      }
      
      // 2. 遍历每个 id，获取数据并渲染
      for (const itemId of ids) {
        console.log(`渲染 id: ${itemId}`);
        
        try {
          // 获取数据
          let dataObj = await getDataSetData(
            baseUrl,
            projectCode,
            dataSetId,
            buildDataSetQueryParams({
              dataSetId,
              templateId,
              mainId,
              itemId,
              searchParams
            }),
            token
          );
          
          if (!dataObj) {
            console.error(`获取 id ${itemId} 的数据失败`);
            continue;
          }
          
          console.log(`id ${itemId} 的数据:`, dataObj);
          
          // 3. 检查是否需要切换模板
          let shouldSwitchTemplate = false;
          let newTemplateId = null;
          let parsedMaxRowsConfig = null;
          
          // 总行数仅作为日志和无 datasetId 配置时的兼容兜底。
          const totalRows = getAllDataSetRowCount(dataObj);
          
          console.log('总数据行数:', totalRows);
          
          // 优先检查 noneRows 配置(数据为空时切换)
          const noneRowsConfig = parseTemplateRuleConfig(noneRows);
          if (noneRowsConfig) {
            const noneRowsCount = getRuleRowCount(dataObj, noneRowsConfig);
            console.log('noneRows 配置:', noneRowsConfig);
            console.log('noneRows 规则行数:', noneRowsCount);

            if (noneRowsCount === 0 && noneRowsConfig.autoGroup === true && noneRowsConfig.changeId) {
              shouldSwitchTemplate = true;
              newTemplateId = noneRowsConfig.changeId;
              console.log('数据行数为 0,切换到模板:', newTemplateId);
            }
          }
          
          // 解析 maxRows 配置
          parsedMaxRowsConfig = parseTemplateRuleConfig(maxRows);
          if (parsedMaxRowsConfig) {
            console.log('maxRows 配置:', parsedMaxRowsConfig);
          }
          
          // 检查是否需要切换模板
          if (!shouldSwitchTemplate && parsedMaxRowsConfig) {
            const maxRowsCount = getRuleRowCount(dataObj, parsedMaxRowsConfig);
            console.log('maxRows 规则行数:', maxRowsCount);

            if (parsedMaxRowsConfig.autoGroup === true && parsedMaxRowsConfig.groupLine && parsedMaxRowsConfig.changeId) {
              console.log('配置的最大行数:', parsedMaxRowsConfig.groupLine);
              
              if (maxRowsCount > parsedMaxRowsConfig.groupLine) {
                shouldSwitchTemplate = true;
                newTemplateId = parsedMaxRowsConfig.changeId;
                console.log('数据行数超过限制,切换到模板:', newTemplateId);
              }
            }
          }
          
          // 4. 如果需要切换模板，重新获取新模板
          let finalEditorData = editorData;
          let splitConfig = null;
          
          if (shouldSwitchTemplate && newTemplateId) {
            const newTemplateResponse = await getTplTemplate(newTemplateId, baseUrl, token);
            if (newTemplateResponse && newTemplateResponse.code === 200) {
              const newJsonContent = newTemplateResponse.data.jsonContent;
              finalEditorData = JSON.parse(newJsonContent);
              console.log('已切换到新模板:', newTemplateId);
            }
          }
          
          // 5. 如果有 groupLine 配置，进行数据裁剪
          if (parsedMaxRowsConfig && parsedMaxRowsConfig.groupLine) {
            splitConfig = { groupLine: parsedMaxRowsConfig.groupLine };
            dataObj = splitDataForColumns(dataObj, parsedMaxRowsConfig.groupLine);
            console.log('裁剪后的数据对象:', Object.keys(dataObj));
          }
          
          // 6. 为每个 id 创建独立的容器
          const canvasDiv = document.createElement('div');
          canvasDiv.className = `canvas-editor-item canvas-editor-${itemId}`;
          canvasDiv.style.cssText = 'margin-bottom: 20px; border: 1px solid #e4e7ed; padding: 10px;';
          editorContainer.appendChild(canvasDiv);
          
          // 7. 渲染模板到独立容器
          const instance = await renderTemplateToContainer(
            cloneDeep(finalEditorData),
            dataObj,
            canvasDiv,
            setControlValueList,
            traverse,
            replaceImage,
            splitConfig
          );
          
          // 8. 保存 id → canvas 实例的映射
          if (instance) {
            canvasInstanceMap.value[itemId] = {
              instance,
              canvas: canvasDiv.querySelector('canvas'),
              templateId: shouldSwitchTemplate && newTemplateId ? newTemplateId : templateId
            };
            console.log(`已保存 id ${itemId} 的 canvas 实例`);
          }
          
        } catch (error) {
          console.error(`渲染 id ${itemId} 失败:`, error);
        }
      }
    }
    
    console.log('所有模板渲染完成，canvas 实例映射:', canvasInstanceMap.value);
    // ElMessage.success(`成功渲染 ${Object.keys(canvasInstanceMap.value).length} 个样本`);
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
