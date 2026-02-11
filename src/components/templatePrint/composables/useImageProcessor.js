import JsBarcode from 'jsbarcode';
import QRious from 'qrious';
import { ref } from 'vue';

/**
 * 图片处理 Composable
 * 负责处理二维码、条码、签名图片
 */
export function useImageProcessor() {
  const localForm = ref({
    value: 'ry',
    imageType: 'qrcode',
    size: 100,
    level: 'L',
    background: '#ffffff',
    foreground: '#000000'
  });

  /**
   * 遍历对象树，查找并处理图片
   * @param {*} value - 要遍历的值
   * @param {Function} callback - 回调函数
   * @param {Object} dataObj - 数据对象
   * @param {boolean} fromDatasourceFlag - 是否从数据源获取
   */
  const traverse = (value, callback, dataObj, fromDatasourceFlag) => {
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
  };

  /**
   * 替换图片（二维码、条码、签名）
   * @param {Object} orgData - 原始图片数据
   * @param {Object} dataObj - 数据对象
   * @param {boolean} fromDataSourceFlag - 是否从数据源获取
   * @param {Function} getBindingValue - 获取绑定值的函数
   * @param {Function} getValueByPath - 根据路径获取值的函数
   */
  const replaceImage = (orgData, dataObj, fromDataSourceFlag, getBindingValue, getValueByPath) => {
    const bindAttr = orgData.extension.extend.bindAttr;
    const imageOption = orgData.extension.extend.imageOption;
    
    const getImageBindingValue = () => {
      const dataSourceName = bindAttr.dataSourceName;
      const bindingPath = bindAttr.bindingPath;
      
      if (fromDataSourceFlag) {
        return getBindingValue(dataObj, dataSourceName, bindingPath) || '';
      } else {
        return getValueByPath(dataObj, bindingPath) || '';
      }
    };
    
    // 处理签名图片
    if (imageOption.imageType === 'signature') {
      let value = getImageBindingValue();
      if (!value) return;
      
      const isBase64 = /^data:image\/\w+;base64,/.test(value);
      const isHttpUrl = /^https?:\/\//.test(value);
      
      try {
        if (isBase64 || isHttpUrl) {
          orgData.value = value;
          return;
        }
        orgData.value = value;
      } catch (err) {
        console.error("图片处理失败：", err);
        orgData.value = value;
      }
    }
    
    // 处理条码
    if (imageOption.imageType === 'barcode') {
      let value = getImageBindingValue();
      if (!value) return;
      
      const canvas = document.createElement('canvas');
      JsBarcode(canvas, value, imageOption);
      orgData.value = canvas.toDataURL('image/png');
    } 
    // 处理二维码
    else if (imageOption.imageType === 'qrcode') {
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

  return {
    localForm,
    traverse,
    replaceImage
  };
}
