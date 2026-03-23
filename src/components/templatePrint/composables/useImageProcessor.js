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
   * 替换图片（二维码、条码、签名、数据集图片）
   * @param {Object} orgData - 原始图片数据
   * @param {Object} dataObj - 数据对象
   * @param {boolean} fromDataSourceFlag - 是否从数据源获取
   * @param {Function} getBindingValue - 获取绑定值的函数
   * @param {Function} getValueByPath - 根据路径获取值的函数
   */
  const replaceImage = (orgData, dataObj, fromDataSourceFlag, getBindingValue, getValueByPath) => {
    console.log('[replaceImage] 开始处理图片元素');
    console.log('[replaceImage] 图片元素:', orgData);

    const bindAttr = orgData.extension?.extend?.bindAttr;
    const imageOption = orgData.extension?.extend?.imageOption;

    console.log('[replaceImage] bindAttr:', bindAttr);
    console.log('[replaceImage] imageOption:', imageOption);

    /**
     * 获取图片绑定的值
     * @returns {string} 绑定的值
     */
    const getImageBindingValue = () => {
      const dataSourceName = bindAttr?.dataSourceName;
      const bindingPath = bindAttr?.bindingPath;
      
      console.log('[replaceImage] 获取图片绑定值 - 数据源:', dataSourceName);
      console.log('[replaceImage] 获取图片绑定值 - 路径:', bindingPath);
      
      if (fromDataSourceFlag) {
        // 使用统一的获取值方法，支持数组类型数据集和嵌套路径
        const value = getBindingValue(dataObj, dataSourceName, bindingPath) || '';
        console.log('[replaceImage] 从数据源获取到的值:', value);
        return value;
      } else {
        // 直接从 dataObj 中按路径获取
        const value = getValueByPath(dataObj, bindingPath) || '';
        console.log('[replaceImage] 从路径获取到的值:', value);
        return value;
      }
    };

    // 简化方案：如果没有 imageOption，但有 bindAttr，自动当作 dataset 类型处理
    if (!imageOption && bindAttr && bindAttr.dataSourceName && bindAttr.bindingPath) {
      console.log('[replaceImage] 自动检测到数据绑定，当作 dataset 类型处理');
      
      let value = getImageBindingValue();
      
      if (!value) {
        console.warn('[replaceImage] 图片数据为空，隐藏图片:', bindAttr);
        // 将图片设置为透明的 1x1 像素图片，这样就不会显示占位图
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
        return;
      }

      console.log('[replaceImage] 图片数据长度:', String(value).length);
      console.log('[replaceImage] 图片数据前50字符:', String(value).substring(0, 50));

      try {
        // 检查是否为 base64 格式（带前缀）
        const isBase64 = /^data:image\/\w+;base64,/.test(value);
        // 检查是否为 base64 格式（不带前缀）
        const isBase64WithoutPrefix = /^[A-Za-z0-9+/=]+$/.test(value) && value.length > 100;
        // 检查是否为 HTTP/HTTPS URL
        const isHttpUrl = /^https?:\/\//.test(value);

        console.log('[replaceImage] isBase64:', isBase64);
        console.log('[replaceImage] isBase64WithoutPrefix:', isBase64WithoutPrefix);
        console.log('[replaceImage] isHttpUrl:', isHttpUrl);

        if (isBase64) {
          console.log('[replaceImage] 使用完整 base64 URI');
          orgData.value = value;
          return;
        }

        if (isBase64WithoutPrefix) {
          console.log('[replaceImage] 添加 base64 前缀');
          orgData.value = `data:image/png;base64,${value}`;
          return;
        }

        if (isHttpUrl) {
          console.log('[replaceImage] 使用 HTTP URL');
          orgData.value = value;
          return;
        }

        console.warn('[replaceImage] 无法识别的图片数据格式，隐藏图片:', value.substring(0, 50));
        // 无法识别的格式，也隐藏图片
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
        
      } catch (err) {
        console.error('[replaceImage] 处理图片数据失败:', err);
        // 出错时也隐藏图片
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
      }
      
      return;
    }

    // 处理 dataset 类型的图片
    if (imageOption && imageOption.imageType === 'dataset') {
      console.log('[replaceImage] 处理 dataset 类型图片');
      
      let value = getImageBindingValue();
      
      if (!value) {
        console.warn('[replaceImage] 图片数据为空，隐藏图片:', bindAttr);
        // 将图片设置为透明的 1x1 像素图片，这样就不会显示占位图
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
        return;
      }

      try {
        // 检查是否为 base64 格式（带前缀）
        const isBase64 = /^data:image\/\w+;base64,/.test(value);
        // 检查是否为 base64 格式（不带前缀）- 纯 base64 字符串通常很长且只包含 base64 字符
        const isBase64WithoutPrefix = /^[A-Za-z0-9+/=]+$/.test(value) && value.length > 100;
        // 检查是否为 HTTP/HTTPS URL
        const isHttpUrl = /^https?:\/\//.test(value);

        if (isBase64) {
          // 已经是完整的 base64 data URI
          orgData.value = value;
          return;
        }

        if (isBase64WithoutPrefix) {
          // base64 字符串但没有前缀，添加默认前缀
          orgData.value = `data:image/png;base64,${value}`;
          return;
        }

        if (isHttpUrl) {
          // HTTP/HTTPS URL
          // 注意：由于跨域限制，可能需要代理或使用 CORS
          orgData.value = value;
          return;
        }

        // 如果都不是，隐藏图片
        console.warn('[replaceImage] 无法识别的图片数据格式，隐藏图片:', value.substring(0, 50));
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
        
      } catch (err) {
        console.error('[replaceImage] 处理图片数据失败:', err);
        // 出错时也隐藏图片
        orgData.value = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
        orgData.width = 0;
        orgData.height = 0;
      }
      
      return;
    }

    if (imageOption && imageOption.imageType === 'signature') {
      console.log('[replaceImage] 处理 signature 类型图片');
      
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
        console.error("[replaceImage] 同步图片处理失败：", err);
        orgData.value = value;
      }
    }

    if (imageOption && imageOption.imageType === 'barcode') {
      console.log('[replaceImage] 处理 barcode 类型图片');
      
      let value = getImageBindingValue();

      if (!value) return;
      
      const canvas = document.createElement('canvas');
      JsBarcode(canvas, value, imageOption);
      orgData.value = canvas.toDataURL('image/png');
    } else if (imageOption && imageOption.imageType === 'qrcode') {
      console.log('[replaceImage] 处理 qrcode 类型图片');
      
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
    
    console.log('[replaceImage] 图片处理完成');
  };

  return {
    localForm,
    traverse,
    replaceImage
  };
}
