/**
 * PDF Viewer 组件类型定义
 */

/**
 * 字段位置
 */
export interface Position {
  x: number
  y: number
}

/**
 * 字段对齐方式
 */
export type Alignment = 'left' | 'center' | 'right'

/**
 * 字段类型
 */
export type FieldType = 'text' | 'image' | 'qrcode' | 'barcodes' | 'line' | 'rectangle' | 'ellipse' | 'svg'

/**
 * 基础字段配置
 */
export interface BaseField {
  name: string
  type: FieldType
  position: Position
  width: number
  height: number
}

/**
 * 文本字段配置
 */
export interface TextField extends BaseField {
  type: 'text'
  content: string
  fontSize?: number
  fontName?: string
  alignment?: Alignment
  fontColor?: string
  characterSpacing?: number
  lineHeight?: number
}

/**
 * 图片字段配置
 */
export interface ImageField extends BaseField {
  type: 'image'
  content: string // base64 或 URL
}

/**
 * 二维码字段配置
 */
export interface QRCodeField extends BaseField {
  type: 'qrcode'
  content: string
}

/**
 * 条形码字段配置
 */
export interface BarcodeField extends BaseField {
  type: 'barcodes'
  content: string
  barcodeType?: string
}

/**
 * 线条字段配置
 */
export interface LineField extends BaseField {
  type: 'line'
  color?: string
  width?: number
}

/**
 * 矩形字段配置
 */
export interface RectangleField extends BaseField {
  type: 'rectangle'
  borderColor?: string
  borderWidth?: number
  backgroundColor?: string
}

/**
 * 椭圆字段配置
 */
export interface EllipseField extends BaseField {
  type: 'ellipse'
  borderColor?: string
  borderWidth?: number
  backgroundColor?: string
}

/**
 * SVG字段配置
 */
export interface SVGField extends BaseField {
  type: 'svg'
  content: string
}

/**
 * 字段联合类型
 */
export type Field = 
  | TextField 
  | ImageField 
  | QRCodeField 
  | BarcodeField 
  | LineField 
  | RectangleField 
  | EllipseField 
  | SVGField

/**
 * 页面配置
 */
export interface BasePdf {
  width: number
  height: number
  padding: [number, number, number, number] // [top, right, bottom, left]
}

/**
 * PDF 模板配置
 */
export interface Template {
  schemas: Field[][]
  basePdf: BasePdf
  sampledata?: Record<string, any>[]
}

/**
 * 输入数据
 */
export type Inputs = Record<string, any>[]

/**
 * 字体配置
 */
export interface FontConfig {
  data: ArrayBuffer
  fallback?: boolean
}

/**
 * 字体数据
 */
export type FontData = Record<string, FontConfig>

/**
 * 组件 Props
 */
export interface PdfViewerProps {
  template: Template
  inputs?: Inputs
  showToolbar?: boolean
  enableDownload?: boolean
  initialZoom?: number
}

/**
 * 组件 Emits
 */
export interface PdfViewerEmits {
  (e: 'ready', viewer: any): void
  (e: 'error', error: Error): void
  (e: 'download', pdf: any): void
}

/**
 * 组件暴露的方法
 */
export interface PdfViewerExpose {
  updateTemplate: (template: Template) => Promise<void>
  updateInputs: (inputs: Inputs) => void
  setZoom: (zoom: number) => void
  downloadPDF: () => Promise<void>
  getViewer: () => any
}

/**
 * 页面尺寸预设
 */
export const PAGE_SIZES = {
  A4: { width: 210, height: 297 },
  A3: { width: 297, height: 420 },
  A5: { width: 148, height: 210 },
  Letter: { width: 215.9, height: 279.4 },
  Legal: { width: 215.9, height: 355.6 }
} as const

/**
 * 默认配置
 */
export const DEFAULT_CONFIG = {
  fontSize: 12,
  fontName: 'SourceHanSansCN',
  fontColor: '#000000',
  alignment: 'left' as Alignment,
  padding: [10, 10, 10, 10] as [number, number, number, number],
  zoom: 1
} as const
