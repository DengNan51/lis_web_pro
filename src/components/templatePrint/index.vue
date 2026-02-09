<template>
  <el-dialog v-model="dialogVisible" title="打印预览" :close-on-click-modal="false" :close-on-press-escape="false"
    @close="handleClose">
    <div class="template-print-container">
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
import { ElMessage } from 'element-plus';

const dialogVisible = ref(false);
const currentInstance = ref(null);
const printConfig = ref({});
const queryParams = ref({});

const localForm = ref({
  value: 'ry',
  imageType: 'qrcode',
  size: 100,
  level: 'L',
  background: '#ffffff',
  foreground: '#000000'
});

/**
 * 打开弹窗并初始化编辑器
 */
const open = (config = {}, params = {}) => {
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
 * 渲染模板
 */
const renderTemplate = (editorData, dataObj, baseUrl) => {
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
          const dataSet = dataObj[trAttr.dataSource];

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
                  value: record[key]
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
 * 初始化编辑器
 */
const initEditor = async () => {

  console.log('templatePrint组件接收到的printConfig：', printConfig.value,);
  const { baseUrl, templateId, token, projectCode } = printConfig.value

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

    // if (model === 'preview') {
    //   const tplData = editorData.data;

    //   let dataObj = {}
    //   dataObj[valuePath] = value;

    //   // 替换二维码/条码
    //   traverse(tplData, replaceImage, dataObj, true);

    //   const instance = new Editor(document.querySelector('.canvas-editor'), tplData, editorData.option);
    //   currentInstance.value = instance;
    //   //图片不是controller
    //   instance.command.executeMode('print');
    //   return;
    // }

    if (!dataSetId) {
      const tplData = editorData.data;
      const instance = new Editor(document.querySelector('.canvas-editor'), tplData, editorData.option);
      currentInstance.value = instance;
      return;
    }

    const resp = await axios.post(
      `${baseUrl}/${projectCode}/dataSetMap/${dataSetId}`,
      {
        tplId: templateId
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      },
    )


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
    if (!shouldSwitchTemplate && maxRows && totalRows > 0) {
      try {
        const maxRowsConfig = typeof maxRows === 'string' ? JSON.parse(maxRows) : maxRows;
        console.log('maxRows 配置:', maxRowsConfig);

        if (maxRowsConfig.autoGroup === true && maxRowsConfig.groupLine && maxRowsConfig.changeId) {
          console.log('配置的最大行数:', maxRowsConfig.groupLine);

          // 如果总行数大于 groupLine,则切换模板
          if (totalRows > maxRowsConfig.groupLine) {
            shouldSwitchTemplate = true;
            newTemplateId = maxRowsConfig.changeId;
            console.log('数据行数超过限制,切换到模板:', newTemplateId);
          }
        }
      } catch (error) {
        console.error('解析 maxRows 配置失败:', error);
      }
    }

    // 如果需要切换模板,重新获取新模板并渲染
    if (shouldSwitchTemplate && newTemplateId) {
      try {
        const newResponse = await getTplTemplate(newTemplateId, baseUrl);
        if (newResponse && newResponse.code === 200) {
          const newJsonContent = newResponse.data.jsonContent;
          const newEditorData = JSON.parse(newJsonContent);
          renderTemplate(newEditorData, dataObj, baseUrl);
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
      // 使用原模板渲染
      renderTemplate(editorData, dataObj, baseUrl);
    }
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
      background:  localForm.value.background,
      foreground:  localForm.value.foreground,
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
  let isFirst = true;
  let overMinRowsStrategy = "auto";
  let isFlatArray = false; // 新增：标识是否为平铺数组模式

  for (const td of tr.tdList) {

    let cloneTd = cloneDeep(td);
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
          const strategyTemp = bindAttr.overMinRowsStrategy;    // 新增字段

          if (valueType === '2') {

            if (isFirst) {
              if (minRowsTemp) minRows = parseInt(minRowsTemp);
              if (strategyTemp) overMinRowsStrategy = strategyTemp;
            }

            isFirst = false;
            dataSource = dataSourceName1;
            
            // 判断绑定路径是否包含点号，区分平铺模式和嵌套模式
            if (bindingPath.includes('.')) {
              // 嵌套模式：路径格式为 "parentKey.fieldName"
              mainKey = bindingPath.split('.')[0];
              isFlatArray = false;
            } else {
              // 平铺模式：路径直接是字段名，数据源本身就是要遍历的数组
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
    overMinRowsStrategy,
    isFlatArray  // 新增返回值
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
  // 移除打印监听
  removePrintListener();
  dialogVisible.value = false;
  currentInstance.value = null;
};

/**
 * 获取 Canvas 的 Base64 图片
 * @returns {string|string[]} 单页返回字符串，多页返回数组
 */
const getCanvasBase64 = () => {
  if (!currentInstance.value) {
    ElMessage.warning('编辑器未初始化');
    return null;
  }

  const options = currentInstance.value.command.getOptions();
  // 使用打印分辨率获取高清图片
  return currentInstance.value.command.getImage({
    pixelRatio: options.printPixelRatio || 2
  });
};

/**
 * 打印完成后的回调
 */
const handleAfterPrint = async () => {
  console.log('用户完成打印操作');

  // 获取 canvas 的 base64 图片
  const base64Images = getCanvasBase64();

  if (!base64Images) {
    return;
  }

  console.log('打印预览canvas转换成图片：', base64Images);

  return

  try {
    const { baseUrl, token, projectCode } = printConfig.value;

    // 调用你的接口，传递 base64 图片
    const response = await axios.post(
      `${baseUrl}/${projectCode}/your-print-api-endpoint`, // 替换成你的接口地址
      {
        images: Array.isArray(base64Images) ? base64Images : [base64Images],
        ...queryParams.value // 其他参数
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.code === 200) {
      ElMessage.success('打印记录已保存');
    }
  } catch (error) {
    console.error('保存打印记录失败：', error);
    ElMessage.error('保存打印记录失败');
  }
};

/**
 * 监听打印事件
 */
const setupPrintListener = () => {
  // 监听打印完成事件（用户点击打印或取消后触发）
  window.addEventListener('afterprint', handleAfterPrint);
};

/**
 * 移除打印监听
 */
const removePrintListener = () => {
  window.removeEventListener('afterprint', handleAfterPrint);
};

/**
 * 打印
 */
const handlePrint = () => {
  if (!currentInstance.value) {
    ElMessage.warning('编辑器未初始化');
    return;
  }

  // 设置打印监听
  setupPrintListener();

  // 执行打印
  currentInstance.value.command.executePrint();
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
  // height: 70vh;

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
