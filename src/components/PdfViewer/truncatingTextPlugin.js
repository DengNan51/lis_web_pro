import { b64toUint8Array, getDefaultFont, getFallbackFontName, mm2pt } from '@pdfme/common'
import { multiVariableText, text } from '@pdfme/schemas'

const TRUNCATE_OVERFLOW_KEY = 'truncateOverflow'
const TRUNCATE_MAX_LINES = 2

const isTruncateOverflowEnabled = (schema = {}) => schema[TRUNCATE_OVERFLOW_KEY] === true

const UseTruncateOverflow = (props) => {
  const { rootElement, changeSchemas, activeSchema } = props

  const checkbox = document.createElement('input')
  checkbox.type = 'checkbox'
  checkbox.checked = Boolean(activeSchema?.[TRUNCATE_OVERFLOW_KEY])
  checkbox.onchange = (e) => {
    const checked = e.target.checked
    changeSchemas([
      { key: TRUNCATE_OVERFLOW_KEY, value: checked, schemaId: activeSchema.id },
      ...(checked
        ? [{ key: 'dynamicFontSize', value: undefined, schemaId: activeSchema.id }]
        : []),
    ])
  }

  const label = document.createElement('label')
  const span = document.createElement('span')
  span.innerText = '超出文本框时截断'
  span.style.cssText = 'margin-left: 0.5rem'
  label.style.cssText = 'display: flex; width: 100%;'
  label.appendChild(checkbox)
  label.appendChild(span)
  rootElement.appendChild(label)
}

const getPropPanelSchema = (plugin, props) => {
  const schema =
    typeof plugin.propPanel.schema === 'function'
      ? plugin.propPanel.schema(props)
      : { ...plugin.propPanel.schema }

  return {
    ...schema,
    [TRUNCATE_OVERFLOW_KEY]: {
      type: 'boolean',
      widget: 'UseTruncateOverflow',
      bind: false,
      span: 24,
    },
  }
}

const withTruncateOverflowPropPanel = (plugin) => ({
  ...plugin.propPanel,
  schema: (props) => getPropPanelSchema(plugin, props),
  widgets: {
    ...(plugin.propPanel.widgets || {}),
    UseTruncateOverflow,
  },
  defaultSchema: {
    ...plugin.propPanel.defaultSchema,
    [TRUNCATE_OVERFLOW_KEY]: false,
  },
})

const applyTruncateOverflowUi = ({ schema, rootElement }) => {
  if (!isTruncateOverflowEnabled(schema)) return

  const container = rootElement.firstElementChild
  const textBlock = rootElement.querySelector(`#text-${schema.id}`)

  if (container) {
    Object.assign(container.style, {
      overflow: 'visible',
    })
  }

  if (textBlock) {
    Object.assign(textBlock.style, {
      display: 'block',
      flex: '0 0 auto',
      height: 'auto',
      maxWidth: '100%',
      width: '100%',
      overflow: 'hidden',
      textOverflow: 'clip',
      whiteSpace: 'normal',
      wordBreak: 'break-word',
      display: '-webkit-box',
      WebkitBoxOrient: 'vertical',
      WebkitLineClamp: String(TRUNCATE_MAX_LINES),
    })
  }
}

const getFontData = async (fontData) => {
  if (typeof fontData === 'string') {
    return fontData.startsWith('http')
      ? await fetch(fontData).then((res) => res.arrayBuffer())
      : b64toUint8Array(fontData)
  }

  return fontData
}

const getPdfFont = async ({ schema, options, pdfDoc, cache }) => {
  const font = options?.font || getDefaultFont()
  const fontName = schema.fontName || getFallbackFontName(font)
  const cacheKey = `truncate-overflow-pdf-font-${fontName}`

  if (cache?.has(cacheKey)) {
    return cache.get(cacheKey)
  }

  const fallbackFontName = getFallbackFontName(font)
  const currentFont = font[fontName] || font[fallbackFontName] || Object.values(font)[0]
  const fontData = await getFontData(currentFont?.data)
  const pdfFont = await pdfDoc.embedFont(fontData, {
    subset: typeof currentFont?.subset === 'undefined' ? true : currentFont.subset,
  })

  cache?.set(cacheKey, pdfFont)
  return pdfFont
}

const getTextWidth = ({ value, pdfFont, fontSize, characterSpacing }) => {
  if (!value) return 0

  return pdfFont.widthOfTextAtSize(value, fontSize) + Math.max(value.length - 1, 0) * characterSpacing
}

const truncateLineToWidth = ({ value, pdfFont, fontSize, characterSpacing, boxWidthInPt }) => {
  if (!value || boxWidthInPt <= 0) return ''

  const widthArgs = { pdfFont, fontSize, characterSpacing }
  if (getTextWidth({ ...widthArgs, value }) <= boxWidthInPt) {
    return value
  }

  const chars = Array.from(value)
  let low = 0
  let high = chars.length

  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    const current = chars.slice(0, mid).join('')

    if (getTextWidth({ ...widthArgs, value: current }) <= boxWidthInPt) {
      low = mid
    } else {
      high = mid - 1
    }
  }

  return chars.slice(0, low).join('').trimEnd()
}

const splitTextToLimitedLines = ({ value, pdfFont, fontSize, characterSpacing, boxWidthInPt }) => {
  if (!value || boxWidthInPt <= 0) return []

  const lines = []
  let remaining = String(value ?? '').replace(/\r\n|\r|\n|\f|\u000B/g, '')

  while (remaining && lines.length < TRUNCATE_MAX_LINES) {
    const line = truncateLineToWidth({
      value: remaining,
      pdfFont,
      fontSize,
      characterSpacing,
      boxWidthInPt,
    })

    if (!line) break

    lines.push(line)
    remaining = remaining.slice(Array.from(line).length).trimStart()
  }

  return lines
}

const truncateValueToBox = async ({ value, schema, options, pdfDoc, cache }) => {
  const pdfFont = await getPdfFont({ schema, options, pdfDoc, cache })

  return splitTextToLimitedLines({
    value,
    pdfFont,
    fontSize: schema.fontSize || 12,
    characterSpacing: schema.characterSpacing || 0,
    boxWidthInPt: mm2pt(schema.width || 0),
  }).join('\n')
}

const substituteVariables = (textValue, variablesIn) => {
  if (!textValue) return ''

  let substitutedText = textValue
  let variables = {}

  if (variablesIn) {
    variables = typeof variablesIn === 'string' ? JSON.parse(variablesIn || '{}') : variablesIn
  }

  Object.keys(variables).forEach((variableName) => {
    const escapedVariableName = variableName.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&')
    const regex = new RegExp(`\\{${escapedVariableName}\\}`, 'g')
    substitutedText = substitutedText.replace(regex, variables[variableName])
  })

  return substitutedText.replace(/{[^{}]+}/g, '')
}

const validateVariables = (value, schema) => {
  if (!schema.variables || schema.variables.length === 0) return true

  const values = value ? JSON.parse(value) : {}
  for (const variable of schema.variables) {
    if (!values[variable]) {
      if (schema.required) {
        throw new Error(`[@pdfme/generator] variable ${variable} is missing for field ${schema.name}`)
      }
      return false
    }
  }

  return true
}

export const truncatingText = {
  ...text,
  ui: async (arg) => {
    const effectiveSchema = isTruncateOverflowEnabled(arg.schema)
      ? { ...arg.schema, dynamicFontSize: undefined }
      : arg.schema
    await text.ui({ ...arg, schema: effectiveSchema })
    applyTruncateOverflowUi(arg)
  },
  pdf: async (arg) => {
    if (!isTruncateOverflowEnabled(arg.schema)) {
      return text.pdf(arg)
    }

    const value = await truncateValueToBox({
      value: arg.value,
      schema: { ...arg.schema, dynamicFontSize: undefined },
      options: arg.options,
      pdfDoc: arg.pdfDoc,
      cache: arg._cache,
    })

    return text.pdf({ ...arg, value })
  },
  propPanel: withTruncateOverflowPropPanel(text),
}

export const truncatingMultiVariableText = {
  ...multiVariableText,
  ui: async (arg) => {
    const effectiveSchema = isTruncateOverflowEnabled(arg.schema)
      ? { ...arg.schema, dynamicFontSize: undefined }
      : arg.schema
    await multiVariableText.ui({ ...arg, schema: effectiveSchema })
    applyTruncateOverflowUi(arg)
  },
  pdf: async (arg) => {
    if (!isTruncateOverflowEnabled(arg.schema)) {
      return multiVariableText.pdf(arg)
    }

    if (!validateVariables(arg.value, arg.schema)) {
      return
    }

    const substitutedValue = substituteVariables(arg.schema.text || '', arg.value)
    const value = await truncateValueToBox({
      value: substitutedValue,
      schema: { ...arg.schema, dynamicFontSize: undefined },
      options: arg.options,
      pdfDoc: arg.pdfDoc,
      cache: arg._cache,
    })

    return text.pdf({ ...arg, value })
  },
  propPanel: withTruncateOverflowPropPanel(multiVariableText),
}
