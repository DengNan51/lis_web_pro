/**
 * Dynamic table defaults and style helpers shared by template printing.
 */

export const DEFAULT_STYLES = {
  COLUMN_WIDTH: 100,
  MIN_COLUMN_WIDTH: 50,
  MAX_COLUMN_WIDTH: 500,
  HEADER_ALIGN: 'center',
  CELL_ALIGN: 'left',
  FONT_SIZE: 12,
  MIN_FONT_SIZE: 8,
  MAX_FONT_SIZE: 24,
  HEADER_BOLD: true,
  CELL_BOLD: false,
  CELL_COLOR: null,
  CELL_BACKGROUND: null,
  CELL_ITALIC: false,
  IS_VISIBLE: true,
  DEFAULT_SORT_ORDER: 999
};

export const FIELD_TYPE_STYLES = {
  NUMERIC: {
    width: 80,
    align: 'right',
    fontSize: 12,
    bold: false
  },
  DATETIME: {
    width: 120,
    align: 'center',
    fontSize: 12,
    bold: false
  },
  STATUS: {
    width: 80,
    align: 'center',
    fontSize: 12,
    bold: false
  },
  NAME: {
    width: 120,
    align: 'left',
    fontSize: 12,
    bold: false
  },
  CODE: {
    width: 60,
    align: 'center',
    fontSize: 12,
    bold: false
  },
  DESCRIPTION: {
    width: 150,
    align: 'left',
    fontSize: 12,
    bold: false
  },
  DEFAULT: {
    width: DEFAULT_STYLES.COLUMN_WIDTH,
    align: DEFAULT_STYLES.CELL_ALIGN,
    fontSize: DEFAULT_STYLES.FONT_SIZE,
    bold: DEFAULT_STYLES.CELL_BOLD
  }
};

export const CONFIG_MODES = {
  DATA_DRIVEN: 'data-driven',
  CONFIG_DRIVEN: 'config-driven',
  MIXED: 'mixed'
};

export const ALIGN_OPTIONS = {
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right'
};

export const DEFAULT_FIELD_CONFIG = {
  LABEL_FIELD: 'columnLabel',
  KEY_FIELD: 'columnKey',
  VISIBLE_FIELD: 'isVisible',
  ORDER_FIELD: 'sortOrder',
  WIDTH_FIELD: 'width',
  ALIGN_FIELD: 'align'
};

export const createDefaultDynamicTableConfig = () => ({
  isDynamic: false,
  config: {
    mode: CONFIG_MODES.MIXED,
    headerConfig: {
      dataSourceName: '',
      labelField: DEFAULT_FIELD_CONFIG.LABEL_FIELD,
      keyField: DEFAULT_FIELD_CONFIG.KEY_FIELD,
      visibleField: DEFAULT_FIELD_CONFIG.VISIBLE_FIELD,
      orderField: DEFAULT_FIELD_CONFIG.ORDER_FIELD,
      widthField: DEFAULT_FIELD_CONFIG.WIDTH_FIELD,
      alignField: DEFAULT_FIELD_CONFIG.ALIGN_FIELD
    },
    dataConfig: {
      dataSourceName: '',
      bindingPath: ''
    },
    defaultStyle: {
      columnWidth: DEFAULT_STYLES.COLUMN_WIDTH,
      headerAlign: DEFAULT_STYLES.HEADER_ALIGN,
      cellAlign: DEFAULT_STYLES.CELL_ALIGN,
      fontSize: DEFAULT_STYLES.FONT_SIZE,
      headerBold: DEFAULT_STYLES.HEADER_BOLD
    },
    fallbackColumns: []
  }
});

export const getFieldTypeStyle = (fieldType) => {
  return FIELD_TYPE_STYLES[fieldType] || FIELD_TYPE_STYLES.DEFAULT;
};

export const FIELD_NAME_PATTERNS = {
  NUMERIC: [
    'value',
    'amount',
    'count',
    'number',
    'price',
    'cost',
    'total',
    'sum',
    'quantity',
    'qty',
    'rate',
    'percent'
  ],
  DATETIME: [
    'date',
    'time',
    'created',
    'updated',
    'modified',
    'timestamp',
    'datetime',
    'start',
    'end',
    'expire'
  ],
  STATUS: [
    'status',
    'state',
    'flag',
    'enabled',
    'active',
    'valid',
    'checked',
    'selected',
    'approved'
  ],
  NAME: [
    'name',
    'title',
    'label',
    'caption',
    'subject',
    'heading',
    'display',
    'text'
  ],
  CODE: [
    'unit',
    'code',
    'short',
    'abbr',
    'symbol',
    'type',
    'id',
    'key',
    'ref',
    'no'
  ],
  DESCRIPTION: [
    'range',
    'desc',
    'remark',
    'comment',
    'note',
    'detail',
    'content',
    'description',
    'memo',
    'info'
  ]
};

export const matchFieldType = (fieldName) => {
  if (!fieldName) return 'DEFAULT';

  const lowerName = String(fieldName).toLowerCase();

  for (const [fieldType, patterns] of Object.entries(FIELD_NAME_PATTERNS)) {
    if (patterns.some((pattern) => lowerName.includes(pattern))) {
      return fieldType;
    }
  }

  return 'DEFAULT';
};

export const CELL_STYLE_RULE_TYPES = {
  VALUE_BASED: 'value-based',
  RANGE_BASED: 'range-based',
  PATTERN_BASED: 'pattern-based',
  CUSTOM: 'custom'
};

export const PREDEFINED_CELL_STYLE_RULES = {
  NEGATIVE_RED: {
    type: CELL_STYLE_RULE_TYPES.VALUE_BASED,
    condition: (value) => {
      const num = parseFloat(value);
      return !Number.isNaN(num) && num < 0;
    },
    style: {
      color: 'rgb(255, 0, 0)',
      bold: true
    }
  },
  ZERO_GRAY: {
    type: CELL_STYLE_RULE_TYPES.VALUE_BASED,
    condition: (value) => {
      const num = parseFloat(value);
      return !Number.isNaN(num) && num === 0;
    },
    style: {
      color: 'rgb(128, 128, 128)'
    }
  },
  STATUS_COLOR: {
    type: CELL_STYLE_RULE_TYPES.PATTERN_BASED,
    rules: [
      {
        pattern: /正常|通过|成功|完成|active|success|normal/i,
        style: { color: 'rgb(0, 128, 0)' }
      },
      {
        pattern: /异常|失败|错误|error|failed|abnormal/i,
        style: { color: 'rgb(255, 0, 0)', bold: true }
      },
      {
        pattern: /警告|待处理|pending|warning/i,
        style: { color: 'rgb(255, 165, 0)' }
      }
    ]
  },
  PERCENTAGE_RANGE: {
    type: CELL_STYLE_RULE_TYPES.RANGE_BASED,
    ranges: [
      { min: 0, max: 60, style: { color: 'rgb(255, 0, 0)' } },
      { min: 60, max: 80, style: { color: 'rgb(255, 165, 0)' } },
      { min: 80, max: 100, style: { color: 'rgb(0, 128, 0)' } }
    ]
  }
};

export const validateStyleValue = (styleKey, value) => {
  switch (styleKey) {
    case 'width':
    case 'columnWidth':
      return typeof value === 'number' &&
        value >= DEFAULT_STYLES.MIN_COLUMN_WIDTH &&
        value <= DEFAULT_STYLES.MAX_COLUMN_WIDTH;
    case 'fontSize':
      return typeof value === 'number' &&
        value >= DEFAULT_STYLES.MIN_FONT_SIZE &&
        value <= DEFAULT_STYLES.MAX_FONT_SIZE;
    case 'align':
    case 'headerAlign':
    case 'cellAlign':
      return Object.values(ALIGN_OPTIONS).includes(value);
    case 'bold':
    case 'headerBold':
      return typeof value === 'boolean';
    case 'visible':
    case 'isVisible':
      return typeof value === 'boolean';
    case 'sortOrder':
      return typeof value === 'number' && value >= 0;
    default:
      return true;
  }
};

export const applyDefaultStyles = (styleObj = {}) => ({
  width: styleObj.width || DEFAULT_STYLES.COLUMN_WIDTH,
  align: styleObj.align || DEFAULT_STYLES.CELL_ALIGN,
  fontSize: styleObj.fontSize || DEFAULT_STYLES.FONT_SIZE,
  bold: styleObj.bold !== undefined ? styleObj.bold : DEFAULT_STYLES.CELL_BOLD,
  ...styleObj
});

const evaluateStyleRule = (rule, value, rowData) => {
  try {
    switch (rule.type) {
      case CELL_STYLE_RULE_TYPES.VALUE_BASED:
        return rule.condition?.(value, rowData) ? rule.style : null;
      case CELL_STYLE_RULE_TYPES.RANGE_BASED: {
        const num = parseFloat(value);
        if (Number.isNaN(num)) return null;
        const matchedRange = rule.ranges?.find((range) => num >= range.min && num <= range.max);
        return matchedRange?.style || null;
      }
      case CELL_STYLE_RULE_TYPES.PATTERN_BASED:
        return rule.rules?.find((patternRule) => patternRule.pattern.test(String(value)))?.style || null;
      case CELL_STYLE_RULE_TYPES.CUSTOM:
        return typeof rule.evaluate === 'function' ? rule.evaluate(value, rowData) : null;
      default:
        return null;
    }
  } catch (error) {
    console.error('[evaluateStyleRule] 评估样式规则失败:', error);
    return null;
  }
};

export const applyCellStyleRules = (value, column, rowData = null) => {
  let style = {
    color: column.color || null,
    background: column.background || null,
    bold: column.bold || false,
    italic: column.italic || false,
    size: column.fontSize || DEFAULT_STYLES.FONT_SIZE
  };

  if (!Array.isArray(column.styleRules)) {
    return style;
  }

  for (const rule of column.styleRules) {
    const appliedStyle = evaluateStyleRule(rule, value, rowData);
    if (appliedStyle) {
      style = { ...style, ...appliedStyle };
      if (rule.stopPropagation) break;
    }
  }

  return style;
};

export const parseStyleRulesFromConfig = (columnConfig = {}) => {
  const rules = [];

  if (columnConfig.styleRule && PREDEFINED_CELL_STYLE_RULES[columnConfig.styleRule]) {
    rules.push(PREDEFINED_CELL_STYLE_RULES[columnConfig.styleRule]);
  }

  if (Array.isArray(columnConfig.customStyleRules)) {
    rules.push(...columnConfig.customStyleRules);
  }

  return rules;
};
