/**
 * PDF预览器工具函数
 */

// 全局字体缓存，避免重复加载
let fontsDataCache = null
let fontsDataPromise = null

/**
 * 获取字体数据（带缓存）
 */
export const getFontsData = async () => {
  // 已有缓存，直接返回
  if (fontsDataCache) {
    return fontsDataCache
  }

  // 正在加载中，等待完成
  if (fontsDataPromise) {
    return fontsDataPromise
  }

  // 开始加载
  fontsDataPromise = (async () => {
    const fontUrl = '/font/SourceHanSansCN-Medium.ttf'
    const fontBuffer = await fetch(fontUrl).then(res => res.arrayBuffer())

    fontsDataCache = {
      SourceHanSansCN: {
        data: fontBuffer,
        fallback: true
      }
    }

    return fontsDataCache
  })()

  return fontsDataPromise
}

/**
 * 读取文件
 */
export const readFile = (file, type) => {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader()
    
    fileReader.addEventListener('load', (e) => {
      if (e?.target?.result) {
        resolve(e.target.result)
      } else {
        reject(new Error('读取文件失败'))
      }
    })
    
    fileReader.addEventListener('error', () => {
      reject(new Error('读取文件失败'))
    })
    
    if (type === 'text') {
      fileReader.readAsText(file)
    } else if (type === 'dataURL') {
      fileReader.readAsDataURL(file)
    } else if (type === 'arrayBuffer') {
      fileReader.readAsArrayBuffer(file)
    }
  })
}

/**
 * 下载JSON文件
 */
export const downloadJsonFile = (json, title) => {
  const blob = new Blob([JSON.stringify(json, null, 2)], {
    type: 'application/json'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title}.json`
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * 验证JSON字符串
 */
export const isJsonString = (str) => {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}
