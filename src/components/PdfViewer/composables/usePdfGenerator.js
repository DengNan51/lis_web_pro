/**
 * PDF 生成 composable
 * 负责 PDF 生成和下载
 */
import { ref } from 'vue'
import { generate } from '@pdfme/generator'
import { getFontsData } from '../utils'
import { getPlugins } from '../plugins'

export function usePdfGenerator(templateLoader, emit) {
  const { template, inputs } = templateLoader
  const isGenerating = ref(false)

  /**
   * 生成 PDF（内部方法）
   */
  const generatePDF = async () => {
    const font = await getFontsData()
    const plugins = getPlugins()
    
    const data = JSON.parse(JSON.stringify({
      template: template.value,
      inputs: inputs.value,
      options: {
        font: {},
        lang: 'zh',
        title: 'pdfme'
      },
      plugins: {}
    }))
    
    data.options.font = font
    data.plugins = plugins
    
    return await generate(data)
  }

  /**
   * 获取 PDF 的 base64 数据
   */
  const getPdfBase64 = async () => {
    if (isGenerating.value) {
      throw new Error('PDF 正在生成中，请稍后再试')
    }
    
    isGenerating.value = true
    
    try {
      const pdf = await generatePDF()
      
      const uint8Array = new Uint8Array(pdf.buffer)
      let binary = ''
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i])
      }
      const base64 = btoa(binary)
      
      return base64
    } catch (error) {
      console.error('获取 PDF base64 失败:', error)
      emit('error', error)
      throw error
    } finally {
      isGenerating.value = false
    }
  }

  /**
   * 下载 PDF
   */
  const downloadPDF = async () => {
    if (isGenerating.value) return
    
    isGenerating.value = true
    
    try {
      const pdf = await generatePDF()
      
      const blob = new Blob([pdf.buffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `document-${Date.now()}.pdf`
      link.click()
      URL.revokeObjectURL(url)
      
      emit('download', pdf)
    } catch (error) {
      console.error('生成PDF失败:', error)
      emit('error', error)
    } finally {
      isGenerating.value = false
    }
  }

  return {
    isGenerating,
    generatePDF,
    getPdfBase64,
    downloadPDF
  }
}
