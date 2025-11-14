import _ from "lodash";

/**
 * { key: "radio", value: "单选" },
 * { key: "checkbox", value: "多选" },
 * { key: "dropdown", value: "下拉框" },
 * { key: "text", value: "文本" },
 * { key: "big_number", value: "大数值" },
 * { key: "middle_number", value: "数值" },
 * { key: "small_number", value: "数值" },
 * { key: "date", value: "时间" }
 *
 * 选择的文本类型，对应组件转化
 */
const typeToCom = {
  radio: "radio",
  checkbox: "checkbox",
  dropdown: "select",
  text: "input",
  big_number: "input",
  middle_number: "input",
  small_number: "input",
  date: "date"
};

const getChildren = (data) => {
  if (!data) return [];
  const fieldDetail = _.cloneDeep(data);
  fieldDetail.options =
    fieldDetail.items?.map(({ itemName: label, itemCode: value, description }) => ({
      label,
      value,
      description
    })) || [];

  delete fieldDetail.items;

  return [fieldDetail];
};

const serviceToLocal = (data) => {
  return {
    ...data,
    scene: data.scene || [], // 适用场景
    analysisTarget: data.analysisTarget || [], // 分析对象
    analysisDimensions: data.analysisDimensions || [], // 分析维度
    violationContent: data.violationContent?.map((item, index) => ({ ...item, itemCode: index })) || [], // 输出设置-违规内容
    violationAmount: data.violationAmount?.map((item, index) => ({ ...item, itemCode: index })) || [], // 输出设置-违规金额
    thresholdParam:
      data.thresholdParam?.map((item) => {
        const obj = _.cloneDeep(item);
        // fieldDetail放到children内部
        obj.children = getChildren(obj.fieldDetail, []);
        delete obj.fieldDetail;
        return obj;
      }) || [],
    tables:
      data.tables?.map((item) => {
        const obj = _.cloneDeep(item);
        // 设置不可编辑的字段
        obj.disabledKeys = ["tableName"];
        obj.children = obj.children?.map((item_1) => {
          const obj_1 = _.cloneDeep(item_1);
          // 设置不可编辑的字段
          obj_1.fieldDetail.disabledKeys = ["code", "fieldType", "maxLength"]; // // 设置不可编辑的字段
          // fieldDetail放到children内部
          obj_1.children = getChildren(obj_1.fieldDetail);
          delete obj_1.fieldDetail;
          return obj_1;
        });
        return obj;
      }) || []
  };
};

export { typeToCom, serviceToLocal };
