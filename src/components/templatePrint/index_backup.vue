<template>
  <el-dialog v-model="dialogVisible" title="打印预览" :close-on-click-modal="false" :close-on-press-escape="false"
    @close="handleClose">
    <div class="template-print-container" v-loading="isLoading" element-loading-text="正在加载模板数据...">
      <div class="canvas-editor-wrapper">
        <div class="canvas-editor"></div>
      </div>
    </div>
    <template #footer>
      <div class="toolbar">
        <el-button type="primary" @click="handlePrint">打印</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import Editor from '@hufe921/canvas-editor';
import axios from 'axios';
import JsBarcode from 'jsbarcode';
import QRious from 'qrious';
import { cloneDeep } from 'lodash-es';
import { ref, nextTick } from "vue";
import { ElMessage, ElMessageBox } from 'element-plus';
import { updateTemplatePrintStatus } from "@/api/server/print"

const dialogVisible = ref(false);
const currentInstance = ref(null);
const printConfig = ref({});
const queryParams = ref({});
const isLoading = ref(false); // 添加 loading 状态
const canvasInstanceMap = ref({}); // 新增：id → canvas 实例的映射

const localForm = ref({
  value: 'ry',
  imageType: 'qrcode',
  size: 100,
  level: 'L',
  background: '#ffffff',
  foreground: '#000000'
});

/**
 * 清理编辑器实例和 DOM
 */
const cleanupEditor = () => {
  // 销毁编辑器实例
  if (currentInstance.value) {
    try {
      currentInstance.value.destroy?.();
    } catch (error) {
      console.warn('销毁编辑器实例失败:', error);
    }
    currentInstance.value = null;
  }

  // 清空 canvas-editor 容器
  const editorContainer = document.querySelector('.canvas-editor');
  if (editorContainer) {
    editorContainer.innerHTML = '';
  }
};

/**
 * 打开弹窗并初始化编辑器
 */
const open = (config = {}, params = {}) => {
  // 如果正在加载，阻止重复打开
  if (isLoading.value) {
    console.warn('编辑器正在初始化，请稍候...');
    return;
  }

  // 清理旧的编辑器实例
  cleanupEditor();

  printConfig.value = {
    templateId: config.printTemplate || config.templateId,
    projectCode: config.projectCode || 'area-lis',
    baseUrl: config.baseUrl || localStorage.getItem('API_URL') || import.meta.env.VITE_APP_BASE_API,
    token: config.token
  };

  queryParams.value = params;
  dialogVisible.value = true;

  nextTick(() => {
    initEditor();
  });
};

/**
 * 获取模板数据
 */
const getTplTemplate = async (templateId, baseUrl) => {
  const { token } = printConfig.value;

  try {
    const response = await axios.get(
      `${baseUrl}/tpl/tplTemplate/${templateId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('获取模板失败：', error);
    ElMessage.error('获取模板失败');
    return null;
  }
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

/**
 * 渲染模板
 */
const renderTemplate = (editorData, dataObj, baseUrl, splitConfig = null) => {
  // 如果有 splitConfig，对数据进行多列裁剪
  if (splitConfig && splitConfig.groupLine) {
    dataObj = splitDataForColumns(dataObj, splitConfig.groupLine);
    console.log('裁剪后的数据对象:', Object.keys(dataObj));
  }
  const tplData = editorData.data;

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

  const instance = new Editor(document.querySelector('.canvas-editor'), tplData, editorData.option);

  setControlValueList(instance, dataObj);

  instance.command.executeMode('print');

  currentInstance.value = instance;
};

/**
 * 处理模板分组格式的渲染
 * @param {Object} templateGroups - 模板分组 { templateId1: [id1, id2], templateId2: [id3] }
 * @param {string} baseUrl - API 地址
 * @param {string} token - 认证 token
 * @param {string} projectCode - 项目代码
 * @param {HTMLElement} editorContainer - 编辑器容器
 */
const handleTemplateGroupsRender = async ({ templateGroups, id }, baseUrl, token, projectCode, editorContainer) => {
  // 清空容器
  editorContainer.innerHTML = '';

  // 重置 canvas 实例映射
  canvasInstanceMap.value = {};

  // 遍历每个模板
  for (const templateId in templateGroups) {
    const ids = templateGroups[templateId];

    console.log(`处理模板 ${templateId}，包含 ${ids.length} 个 id:`, ids);

    // 1. 获取模板配置
    const templateResponse = await getTplTemplate(templateId, baseUrl);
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
    for (const itemid of ids) {
      console.log(`渲染 id: ${itemid}`);

      try {
        // 获取数据
        const dataResponse = await axios.post(
          `${baseUrl}/${projectCode}/dataSetMap/${dataSetId}`,
          {
            tplId: templateId,
            id: id,
            labId: itemid  // 当前循环的微生物 id
          },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (dataResponse.data.code !== 200) {
          console.error(`获取 id ${itemid} 的数据失败:`, dataResponse.data.msg);
          continue;
        }

        const dataObj = dataResponse.data.data;
        console.log(`id ${itemid} 的数据:`, dataObj);

        // 3. 为每个 itemid 创建独立的容器
        const canvasDiv = document.createElement('div');
        canvasDiv.className = `canvas-editor-item canvas-editor-${itemid}`;
        canvasDiv.style.cssText = 'margin-bottom: 20px; border: 1px solid #e4e7ed; padding: 10px;';
        editorContainer.appendChild(canvasDiv);

        // 4. 渲染模板到独立容器
        const instance = await renderTemplateToContainer(
          cloneDeep(editorData),
          dataObj,
          baseUrl,
          canvasDiv
        );

        // 5. 保存 itemid → canvas 实例的映射
        if (instance) {
          canvasInstanceMap.value[itemid] = {
            instance,
            canvas: canvasDiv.querySelector('canvas'),
            templateId
          };
          console.log(`已保存 id ${itemid} 的 canvas 实例`);
        }

      } catch (error) {
        console.error(`渲染 id ${itemid} 失败:`, error);
      }
    }
  }

  console.log('所有模板渲染完成，canvas 实例映射:', canvasInstanceMap.value);
  ElMessage.success(`成功渲染 ${Object.keys(canvasInstanceMap.value).length} 个样本`);
};

/**
 * 渲染模板到指定容器
 * @param {Object} editorData - 模板数据
 * @param {Object} dataObj - 业务数据
 * @param {string} baseUrl - API 地址
 * @param {HTMLElement} container - 容器元素
 * @returns {Promise<Editor>} 编辑器实例
 */
const renderTemplateToContainer = async (editorData, dataObj, baseUrl, container) => {
  const tplData = editorData.data;
  const mainReList = [];

  // 处理表格（使用现有的 renderTemplate 逻辑）
  for (const item of tplData.main) {
    if (item.type === 'table') {
      const colneTable = cloneDeep(item);
      colneTable.trList = [];

      for (const tr of item.trList) {
        const isDynamic = isDynamicTr(tr);

        if (isDynamic) {
          const trAttr = dynamicTrAttr(tr);
          let actualDataSource = trAttr.dataSource;

          if (trAttr.columnIndex !== undefined && trAttr.columnIndex !== null) {
            actualDataSource = `${trAttr.dataSource}_col${trAttr.columnIndex}`;
          }

          const dataSet = dataObj[actualDataSource];
          let dataList;

          if (trAttr.isFlatArray) {
            dataList = dataSet || [];
          } else {
            const mainKey = trAttr.mainKey;
            dataList = (dataSet && dataSet.length > 0) ? (dataSet[0][mainKey] || []) : [];
          }

          const minRows = trAttr.minRows || 0;
          const hasMultipleColumns = trAttr.itemColumnIndices.some(idx => idx !== null && idx !== undefined);

          if (hasMultipleColumns) {
            // 多列模式
            const uniqueColumnIndices = [...new Set(trAttr.itemColumnIndices.filter(idx => idx !== null && idx !== undefined))];
            const columnDataLists = {};

            for (const colIdx of uniqueColumnIndices) {
              const colDataSource = `${trAttr.dataSource}_col${colIdx}`;
              const colDataSet = dataObj[colDataSource];
              if (trAttr.isFlatArray) {
                columnDataLists[colIdx] = colDataSet || [];
              } else {
                columnDataLists[colIdx] = (colDataSet && colDataSet.length > 0) ? (colDataSet[0][trAttr.mainKey] || []) : [];
              }
            }

            const maxDataLength = Math.max(...Object.values(columnDataLists).map(list => list.length), 0);
            const effectiveMinRows = Math.max(minRows, maxDataLength);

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
            // 单列模式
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

            if (minRows > 0 && dataList.length < minRows) {
              const need = minRows - dataList.length;
              for (let i = 0; i < need; i++) {
                colneTable.trList.push(cloneDeep(tr));
              }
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
 * 初始化编辑器
 */
const initEditor = async () => {
  // 防止重复初始化
  if (isLoading.value) {
    console.warn('编辑器正在初始化中...');
    return;
  }

  isLoading.value = true; // 开始加载

  try {
    console.log('templatePrint组件接收到的printConfig：', printConfig.value);
    console.log('templatePrint组件接收到的queryParams：', queryParams.value);

    const { baseUrl, templateId, token, projectCode } = printConfig.value;

    // 确保 DOM 容器存在
    const editorContainer = document.querySelector('.canvas-editor');
    if (!editorContainer) {
      throw new Error('编辑器容器不存在');
    }

    // ========== 新增：检查是否为模板分组格式 ==========
    if (queryParams.value.templateGroups) {
      console.log('检测到模板分组格式，开始批量渲染', queryParams.value);
      await handleTemplateGroupsRender(
        queryParams.value,
        baseUrl,
        token,
        projectCode,
        editorContainer,
      );
      return;
    }

    // ========== 原有逻辑：单个模板渲染 ==========
    const response = await axios.get(
      `${baseUrl}/tpl/tplTemplate/${templateId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (response.data.code === 200) {
      const dataSetId = response.data.data.dataSetId;
      const jsonContent = response.data.data.jsonContent;
      const editorData = JSON.parse(jsonContent);
      // 获取 maxRows 和 noneRows 配置
      const maxRows = response.data.data.maxRows;
      const noneRows = response.data.data.noneRows;

      console.log(editorData,22222222);
      
      if (!dataSetId) {
        const tplData = editorData.data;
        const instance = new Editor(document.querySelector('.canvas-editor'), tplData, editorData.option);
        currentInstance.value = instance;
        return;
      }

      const resp = await axios.post(
        `${baseUrl}/${projectCode}/dataSetMap/${dataSetId}`,
        {
          tplId: templateId,
          id: queryParams.value.id,
          labId: queryParams.value.ids  // 微生物id
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        },
      )

      if (resp.data.code !== 200) {
        ElMessage.error(resp.data.msg)
        return
      }


      console.log(resp, "response.data")

      // 检查是否需要切换模板
      const dataObj = resp.data.data;
      let shouldSwitchTemplate = false;
      let newTemplateId = null;

      // 计算所有数据集的总行数(用于两种配置判断)
      let totalRows = 0;
      for (const key in dataObj) {
        if (dataObj.hasOwnProperty(key) && Array.isArray(dataObj[key])) {
          totalRows += dataObj[key].length;
        }
      }

      console.log('总数据行数:', totalRows);

      // 优先检查 noneRows 配置(数据为空时切换)
      if (noneRows && totalRows === 0) {
        try {
          const noneRowsConfig = typeof noneRows === 'string' ? JSON.parse(noneRows) : noneRows;
          console.log('noneRows 配置:', noneRowsConfig);

          if (noneRowsConfig.autoGroup === true && noneRowsConfig.changeId) {
            shouldSwitchTemplate = true;
            newTemplateId = noneRowsConfig.changeId;
            console.log('数据行数为 0,切换到模板:', newTemplateId);
          }
        } catch (error) {
          console.error('解析 noneRows 配置失败:', error);
        }
      }

      // 如果 noneRows 没有触发,检查 maxRows 配置(数据超过阈值时切换)
      // 解析 maxRows 配置并保存 groupLine 用于后续数据裁剪
      let parsedMaxRowsConfig = null;

      // 无论是否切换，都先解析 maxRows 配置以获取 groupLine
      if (maxRows) {
        try {
          parsedMaxRowsConfig = typeof maxRows === 'string' ? JSON.parse(maxRows) : maxRows;
          console.log('maxRows 配置:', parsedMaxRowsConfig);
        } catch (error) {
          console.error('解析 maxRows 配置失败:', error);
        }
      }

      // 检查是否需要切换模板
      if (!shouldSwitchTemplate && parsedMaxRowsConfig && totalRows > 0) {
        if (parsedMaxRowsConfig.autoGroup === true && parsedMaxRowsConfig.groupLine && parsedMaxRowsConfig.changeId) {
          console.log('配置的最大行数:', parsedMaxRowsConfig.groupLine);

          // 如果总行数大于 groupLine,则切换模板
          if (totalRows > parsedMaxRowsConfig.groupLine) {
            shouldSwitchTemplate = true;
            newTemplateId = parsedMaxRowsConfig.changeId;
            console.log('数据行数超过限制,切换到模板:', newTemplateId);
          }
        }
      }

      // 如果需要切换模板,重新获取新模板并渲染
      if (shouldSwitchTemplate && newTemplateId) {
        try {
          const newResponse = await getTplTemplate(newTemplateId, baseUrl);
          if (newResponse && newResponse.code === 200) {
            const newJsonContent = newResponse.data.jsonContent;
            const newEditorData = JSON.parse(newJsonContent);
            // 传递裁剪配置给新模板
            const splitConfig = parsedMaxRowsConfig && parsedMaxRowsConfig.groupLine
              ? { groupLine: parsedMaxRowsConfig.groupLine }
              : null;
            console.log('传递给新模板的裁剪配置:', splitConfig);
            renderTemplate(newEditorData, dataObj, baseUrl, splitConfig);
          } else {
            ElMessage.error('切换模板失败，使用原模板');
            renderTemplate(editorData, dataObj, baseUrl);
          }
        } catch (error) {
          console.error('切换模板失败：', error);
          ElMessage.error('切换模板失败，使用原模板');
          renderTemplate(editorData, dataObj, baseUrl);
        }
      } else {
        // 使用原模板渲染，如果有 groupLine 配置也需要传递
        const splitConfig = parsedMaxRowsConfig && parsedMaxRowsConfig.groupLine
          ? { groupLine: parsedMaxRowsConfig.groupLine }
          : null;
        console.log('原模板裁剪配置:', splitConfig);
        renderTemplate(editorData, dataObj, baseUrl, splitConfig);
      }
    }
  } catch (error) {
    console.error('初始化编辑器失败：', error);
    ElMessage.error('加载模板失败');
  } finally {
    isLoading.value = false; // 结束加载
  }
};

/**
 * 根据绑定路径从数据对象中获取值
 * 支持嵌套路径，如 "item.code" 或 "details.name"
 * @param {Object} dataObj - 数据对象
 * @param {string} path - 绑定路径，支持点分隔的嵌套路径
 * @returns {*} 获取到的值，如果路径不存在则返回 undefined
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
 * 支持数组类型数据集（取第一条记录）和对象类型数据集
 * @param {Object} data - 完整数据对象
 * @param {string} dataSourceName - 数据源名称
 * @param {string} bindingPath - 绑定路径
 * @returns {*} 获取到的值
 */
const getBindingValue = (data, dataSourceName, bindingPath) => {
  if (!data || !bindingPath) return undefined;

  let targetData = data;

  // 如果有数据源名称，先获取数据源
  if (dataSourceName) {
    targetData = data[dataSourceName];
    if (!targetData) return undefined;

    // 如果数据源是数组，取第一条记录
    if (Array.isArray(targetData)) {
      if (targetData.length === 0) return undefined;
      targetData = targetData[0];
    }
  }

  // 根据绑定路径获取值
  return getValueByPath(targetData, bindingPath);
};

function traverse(value, callback, dataObj, fromDatasourceFlag) {
  if (value === null || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    value.forEach(item => traverse(item, callback, dataObj, fromDatasourceFlag));
    return;
  }

  if (typeof value === 'object') {

    if (value.type === 'image') {
      callback(value, dataObj, fromDatasourceFlag);
    }

    for (const key in value) {
      if (!value.hasOwnProperty(key)) continue;
      traverse(value[key], callback, dataObj, fromDatasourceFlag);
    }
  }
}

const setControlValueList = (localEditorInstance, data) => {
  const controlList = localEditorInstance.command.getControlList();

  controlList.forEach(item => {

    if (item.control && item.control.extension && item.control.extension.extend) {

      let dataSourceName = item.control?.extension.extend.bindAttr.dataSourceName;
      let bindingPath = item.control?.extension.extend.bindAttr.bindingPath;

      // 使用新的获取值方法，支持数组类型数据集和嵌套路径
      let value = getBindingValue(data, dataSourceName, bindingPath);

      if (value !== undefined && value !== null) {
        localEditorInstance.command.executeSetControlValue({
          id: item.controlId,
          value: String(value),
        });
      }
    }
  })
};

const replaceImage = (orgData, dataObj, fromDataSourceFlag) => {

  const bindAttr = orgData.extension.extend.bindAttr;
  const imageOption = orgData.extension.extend.imageOption;

  /**
   * 获取图片绑定的值
   * @returns {string} 绑定的值
   */
  const getImageBindingValue = () => {
    const dataSourceName = bindAttr.dataSourceName;
    const bindingPath = bindAttr.bindingPath;

    if (fromDataSourceFlag) {
      // 使用统一的获取值方法，支持数组类型数据集和嵌套路径
      return getBindingValue(dataObj, dataSourceName, bindingPath) || '';
    } else {
      // 直接从 dataObj 中按路径获取
      return getValueByPath(dataObj, bindingPath) || '';
    }
  };

  if (imageOption.imageType === 'signature') {
    let value = getImageBindingValue();

    if (!value) return;

    const isBase64 = /^data:image\/\w+;base64,/.test(value);
    const isHttpUrl = /^https?:\/\//.test(value);

    try {
      if (isBase64) {
        const img = new Image();
        img.src = value;
        orgData.value = value;
        return;
      }

      if (isHttpUrl) {
        const img = new Image();
        img.src = value;
        if (img.complete) {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          orgData.value = canvas.toDataURL('image/png');
          orgData.width = img.width;
          orgData.height = img.height;
        } else {
          orgData.value = value;
        }
        return;
      }

      orgData.value = value;

    } catch (err) {
      console.error("同步图片处理失败：", err);
      orgData.value = value;
    }
  }

  if (imageOption.imageType === 'barcode') {
    let value = getImageBindingValue();

    if (!value) return;

    const canvas = document.createElement('canvas');
    JsBarcode(canvas, value, imageOption);
    orgData.value = canvas.toDataURL('image/png');
  } else if (imageOption.imageType === 'qrcode') {
    let value = getImageBindingValue();

    if (!value) return;

    localForm.value.value = value;

    localForm.value.width = orgData.width;
    localForm.value.level = imageOption.level;
    localForm.value.background = imageOption.background;
    localForm.value.foreground = imageOption.foreground;

    var qr = new QRious({
      background: localForm.value.background,
      foreground: localForm.value.foreground,
      level: localForm.value.level,
      size: localForm.value.width,
      value: localForm.value.value
    });
    orgData.value = qr.toDataURL('image/png');
  }
};

const dynamicTrAttr = (tr) => {

  let dataSource = "";
  let mainKey = "";
  let minRows = 0;
  let itemKeys = [];
  let itemTds = [];
  let itemColumnIndices = [];  // 新增：记录每个单元格的 columnIndex
  let isFirst = true;
  let overMinRowsStrategy = "auto";
  let isFlatArray = false; // 标识是否为平铺数组模式
  let columnIndex = null;  // 保留用于向后兼容

  for (const td of tr.tdList) {

    let cloneTd = cloneDeep(td);
    let tdColumnIndex = null;  // 当前单元格的 columnIndex
    let foundDynamic = false;

    if (td.value.length > 0) {
      for (const value of td.value) {
        if (value.type === 'control') {
          const control = value.control;
          const extend = control.extension.extend;
          const bindAttr = extend.bindAttr;

          const valueType = bindAttr.valueType;
          const dataSourceName1 = bindAttr.dataSourceName;
          const bindingPath = bindAttr.bindingPath;
          const minRowsTemp = bindAttr.minRows;
          const strategyTemp = bindAttr.overMinRowsStrategy;
          const columnIndexTemp = bindAttr.columnIndex;

          if (valueType === '2') {
            foundDynamic = true;

            // 记录当前单元格的 columnIndex
            if (columnIndexTemp !== undefined && columnIndexTemp !== null) {
              tdColumnIndex = parseInt(columnIndexTemp);
            }

            if (isFirst) {
              if (minRowsTemp) minRows = parseInt(minRowsTemp);
              if (strategyTemp) overMinRowsStrategy = strategyTemp;
              columnIndex = tdColumnIndex;  // 保留第一个的兼容性
            }

            isFirst = false;
            dataSource = dataSourceName1;

            // 判断绑定路径是否包含点号，区分平铺模式和嵌套模式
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

const isDynamicTr = (tr) => {

  let dynamicValue = false;

  for (const td of tr.tdList) {
    for (const value of td.value) {
      if (value.type === 'control') {
        const control = value.control;
        const valueType = control.extension.extend.bindAttr.valueType;
        if (valueType === '2') {
          dynamicValue = true;
          break;
        }
      }
    }
    if (dynamicValue) break;
  }

  return dynamicValue;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  // 清理编辑器实例
  cleanupEditor();

  // 重置状态
  dialogVisible.value = false;
  isLoading.value = false;
  printConfig.value = {};
  queryParams.value = {};
  canvasInstanceMap.value = {}; // 清空 canvas 实例映射
};

/**
 * 获取 Canvas 的 Base64 图片
 * @returns {Promise<string|string[]>} 单页返回字符串，多页返回数组
 */
const getCanvasBase64 = async () => {
  if (!currentInstance.value) {
    ElMessage.warning('编辑器未初始化');
    return null;
  }

  const options = currentInstance.value.command.getOptions();
  // 使用打印分辨率获取高清图片
  return await currentInstance.value.command.getImage({
    pixelRatio: options.printPixelRatio || 2
  });
};

/**
 * 打印完成后的回调
 */
const handleAfterPrint = async () => {
  console.log('用户完成打印操作');

  try {
    // 检查是否为批量打印模式
    if (Object.keys(canvasInstanceMap.value).length > 0) {
      // 批量打印模式：为每个 id 上传对应的图片
      console.log('批量打印模式，准备上传多个打印记录');

      const uploadPromises = [];

      for (const id in canvasInstanceMap.value) {
        const { instance } = canvasInstanceMap.value[id];

        if (instance) {
          const promise = (async () => {
            try {
              const options = instance.command.getOptions();
              const base64Images = await instance.command.getImage({
                pixelRatio: options.printPixelRatio || 2
              });

              if (base64Images && base64Images[0]) {
                return {
                  id,
                  content: base64Images[0],
                  contentType: 'png'
                };
              }
            } catch (error) {
              console.error(`获取 id ${id} 的图片失败:`, error);
              return null;
            }
          })();

          uploadPromises.push(promise);
        }
      }

      const results = await Promise.all(uploadPromises);
      const params = results.filter(item => item !== null);

      if (params.length > 0) {
        console.log('准备上传打印记录:', params);
        const res = await updateTemplatePrintStatus(params);

        if (res.code === 200) {
          console.log('批量打印记录上传成功:', res);
          ElMessage.success(`成功保存 ${params.length} 个打印记录`);
        } else {
          console.error('批量打印记录上传失败:', res);
          ElMessage.error('保存打印记录失败');
        }
      }
    } else {
      // 单个打印模式：使用原有逻辑
      const base64Images = await getCanvasBase64();

      if (!base64Images) {
        return;
      }

      console.log('打印预览canvas转换成图片：', base64Images[0]);

      const params = [
        {
          id: queryParams.value.id,
          content: base64Images[0],
          contentType: 'png'
        }
      ];

      console.log('准备上传打印记录:', params);

      const res = await updateTemplatePrintStatus(params);

      if (res.code === 200) {
        console.log('打印记录上传成功:', res);
        ElMessage.success('保存打印记录成功');
      } else {
        console.error('打印记录上传失败:', res);
        ElMessage.error('保存打印记录失败');
      }
    }
  } catch (error) {
    console.error('保存打印记录失败：', error);
    ElMessage.error('保存打印记录失败');
  }
};

/**
 * 打印
 */
const handlePrint = async () => {
  // 检查是否为批量打印模式
  if (Object.keys(canvasInstanceMap.value).length > 0) {
    console.log('批量打印模式，准备打印多个样本');
    
    // 遍历所有实例执行打印
    for (const id in canvasInstanceMap.value) {
      const { instance } = canvasInstanceMap.value[id];
      if (instance) {
        console.log(`执行打印 id: ${id}`);
        instance.command.executePrint();
      }
    }
    
    setTimeout(() => {
      console.log('批量打印操作已触发，延迟执行 handleAfterPrint');
      handleAfterPrint();
    }, 1000);
    
    return;
  }
  
  // 单个打印模式
  if (!currentInstance.value) {
    ElMessage.warning('编辑器未初始化');
    return;
  }

  console.log('准备执行打印...');

  // 执行打印
  currentInstance.value.command.executePrint();

  setTimeout(() => {
    console.log('打印操作已触发，延迟执行 handleAfterPrint');
    handleAfterPrint();
  }, 1000);
};


defineExpose({
  open,
  getCanvasBase64 // 暴露方法供外部调用
});
</script>

<style scoped lang="scss">
.template-print-container {
  display: flex;
  flex-direction: column;
  min-height: 20vh;
  max-height: 65vh;

  .toolbar {
    padding: 10px 0;
    border-bottom: 1px solid #e4e7ed;
    margin-bottom: 10px;
  }

  .canvas-editor-wrapper {
    flex: 1;
    overflow: auto;
  }
}
</style>
