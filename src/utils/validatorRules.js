
//日期格式化 yyyy-MM-dd HH:ms:ss,new date()
const time_format = (fmt, time) => {
  var o = {
    "M+": time.getMonth() + 1, //月份
    "d+": time.getDate(), //日
    "H+": time.getHours(), //小时
    "m+": time.getMinutes(), //分
    "s+": time.getSeconds(), //秒
    "q+": Math.floor((time.getMonth() + 3) / 3), //季度
    S: time.getMilliseconds() //毫秒
  };
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (time.getFullYear() + "").substr(4 - RegExp.$1.length));
  }
  for (var k in o) {
    if (new RegExp("(" + k + ")").test(fmt)) {
      fmt = fmt.replace(RegExp.$1, RegExp.$1.length == 1 ? o[k] : ("00" + o[k]).substr(("" + o[k]).length));
    }
  }
  return fmt;
}
/*
 *
 * 定义验证规则
 * */
let strategies = {
  //字母和数字
  yz_numberandaz: function (value, msg) {
    let pattern = new RegExp("^[0-9A-Za-z]*$");
    if (!pattern.test(value)) {
      return msg;
    }
  },
  notEmpty_space: function (value, msg) {
    let reg = /^\s+|\s+$/g;
    let valueLength = value.length

    value = value && value.toString().trim();

    if (value == null || !value && !value.toString().replace(reg, "").length && valueLength < 1) {
      return msg;
    }

  },
  notEmpty: function (value, msg) {
    let reg = /^\s+|\s+$/g;
    value = value && value.toString().trim();
    if (value == null || !value && !value.toString().replace(reg, "").length) {
      return msg;
    }
  },
  empty(value, msg) {
    if (value) {
      return msg;
    }
  },
  length: function (value, msg, minLength, maxLength) {
    if (value.toString().length > maxLength || value.toString().length < minLength) {
      return msg;
    }
  },
  //自然数
  naturalNumber: function (val, msg) {
    // var pattern = new RegExp("^[0-9]*[0-9][0-9]\d*|0$");
    var pattern = new RegExp("^\\+?[0-9][0-9]*$");
    if (!pattern.test(val) || val < 0) {
      return msg;
    }
  },
  checkAllTextValid: function (val, msg) {
    var pattern = new RegExp("[`~!@#$^&*=|{}':;',\\[\\].<>/?~！@#￥……&*——|{}【】‘；：”“'。，、？]");
    //var pattern = notNull
    if (pattern.test(val)) {
      return msg;
    }
  },
  //正整数
  positiveInteger: function (val, msg) {
    let pattern = new RegExp("^[0-9]*[1-9][0-9]*$");
    if (!pattern.test(val)) {
      return msg;
    }
  },
  positiveInteger2: function (val, msg) {
    let pattern = new RegExp("^[0-9]*[1-9][0-9]*$");
    if (val == null) {
      val = "";
    }
    if (val.length != 0) {
      if (!pattern.test(val)) {
        return msg;
      }
    }
  },
  date: function (strValue, msg) {
    var objRegExp = /^\d{4}(\-|\/|\.)\d{1,2}\1\d{1,2}$/;

    if (!objRegExp.test(strValue)) {
      return msg;
    }
  },
  dateAndTime(strValue, msg) {
    let reg = /^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1])\s+(20|21|22|23|[0-1]\d):[0-5]\d:[0-5]\d$/,
      time = time_format("yyyy-MM-dd HH:ms:ss", new date())
    if (!reg.test(time)) {
      return msg;
    }
  },
  isIdCard: function (cid, msg) {
    var arrExp = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]; //加权因子
    var arrValid = [1, 0, "X", 9, 8, 7, 6, 5, 4, 3, 2]; //校验码
    if (/^\d{17}\d|x$/i.test(cid)) {
      var sum = 0,
        idx;
      for (var i = 0; i < cid.length - 1; i++) {
        // 对前17位数字与权值乘积求和
        sum += parseInt(cid.substr(i, 1), 10) * arrExp[i];
      }
      // 计算模（固定算法）
      idx = sum % 11;
      // 检验第18为是否与校验码相等
      if (arrValid[idx] != cid.substr(17, 1).toUpperCase()) {
        return msg
      }
    } else {
      return msg;
    }
  },
  // 手机
  // phoneNum: function (val, msg) {
  //   if (!/^1\d{10}$/.test(val) || val.length > 11) {
  //     return msg;
  //   }
  // },
  phoneNum: function (val, msg) {
    if (!/^1[3456789]\d{9}$/.test(val) || val.length > 11) {
      return msg;
    }
  },
  // 座机加手机模糊验证
  telphoneNum: function (val, msg) {
    if (!/^\d+(-|\/)?\d+$/.test(val) || val.length > 13) {
      return msg;
    }
  },
  //正负数
  conquer: function (val, msg) {
    if (!/^((-)?\d+(\.\d+)?)?$/.test(val)) {
      return msg
    }
  },

  // 小数
  decimal(val, msg) {
    let reg = /^\d+(\.\d+)?$/;
    if (!reg.test(val)) {
      return msg;
    }
  },
  // 百分比
  percent(val, msg) {
    let reg = /^100$|^(\d|[1-9]\d)(\.\d+)*$/;
    if (!reg.test(val)) return msg;
  },
  // 中文汉字
  chinese(val, msg) {
    let reg = /^[\u4e00-\u9fa5]$/;
    //
    if (!val) return msg;
    let bool = val.split("").every(char => reg.test(char));
    if (!bool) return msg;
  },
  //不可为中文
  not_chinese(val, msg) {
    let reg = /[\u4e00-\u9fa5]+/;
    if (!val) return msg;
    let bool = reg.test(val);
    if (bool) return msg;
  },
  // 邮箱
  email(val, msg) {
    let reg = /[\w!#$%&'*+/=?^_`{|}~-]+(?:\.[\w!#$%&'*+/=?^_`{|}~-]+)*@(?:[\w](?:[\w-]*[\w])?\.)+[\w](?:[\w-]*[\w])?/;
    if (!reg.test(val)) return msg;
  },
  //  正数
  positiveNumber(val, msg) {
    let valNum = Number(val);
    if (!/^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/.test(valNum)) {
      return msg;
    }
  },
  //  正数不为零
  positiveNumber_notzero(val, msg) {
    let valNum = Number(val);
    if (!/^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/.test(valNum) || valNum === 0) {
      return msg;
    }
  },
  // 排序 1-999
  tsortRange(val, msg) {
    // 正整数
    let pattern = new RegExp("^[0-9]*[1-9][0-9]*$");
    if (pattern.test(val)) {
      if (val > 999 || val <= 0) {
        return msg;
      }
    } else {
      return msg;
    }
  },
  // 排序 1-9999
  tsortRange9999(val, msg) {
    // 正整数
    let pattern = new RegExp("^[0-9]*[1-9][0-9]*$");
    if (pattern.test(val)) {
      if (val > 9999 || val <= 0) {
        return msg;
      }
    } else {
      return msg;
    }
  },
  // 0-9999的自然数
  tsortRange0_9999(val, msg) {
    let pattern = new RegExp("^[0-9]*$");
    if (pattern.test(val)) {
      if (val > 9999 || val < 0) {
        return msg;
      }
    } else {
      return msg;
    }
  },
  // 不超过128个汉字
  max128(val, msg) {
    if (val.length > 128) {
      return msg;
    }
  },
  // 验证是否仅为特殊字符
  notSpecialCharactersOnly(val, msg) {
    const pattern = new RegExp("^[\\s`~!@#$^&*=|{}':;',\\[\\].<>/?~！@#￥……&*——|{}【】‘；：”“'。，、？+-]+$");
    if (pattern.test(val)) {
      return msg
    }
  },
  // 验证是否仅为特殊字符以及数字组成的数据
  notSpecialCharactersAndNumOnly(val, msg) {
    const pattern = new RegExp("^[0-9`~!@#$^&*=|{}':;',\\[\\].<>/?~！@#￥……&*——|{}【】‘；：”“'。，、？+-]+$");
    if (pattern.test(val)) {
      return msg
    }
  },
  //验证oid数据
  oidCode(val, msg) {
    const pattern = new RegExp("^[0-9.]+$");
    if (!pattern.test(val)) {
      return msg
    }
  },
  //只能是数字字母.
  sjyCode(val, msg) {
    const pattern = new RegExp("^[0-9.A-Za-z]+$");
    if (!pattern.test(val)) {
      return msg
    }
  },
  //验证字母和数字 必须以字母开头
  yz_az_to_numberandaz(value, msg) {
    let pattern = new RegExp("^[A-Za-z][0-9A-Za-z]*$");
    if (!pattern.test(value)) {
      return msg;
    }
  },
  //验证字母和数字下划线
  yz_numberandazand_(value, msg) {
    let pattern = new RegExp("^[0-9A-Za-z\_]*$");
    if (!pattern.test(value)) {
      return msg;
    }
  },

};
let rules = {
  numberandaz_NotNull: {
    strategy: "yz_numberandaz",
    errorMsg: "只能为数字和字母"
  },
  notNull_space: {
    strategy: "notEmpty_space",
    errorMsg: "不能为空"
  },
  // 不为空
  notNull: {
    strategy: "notEmpty",
    errorMsg: "不能为空"
  },
  // 为空
  isNull: {
    strategy: "empty",
    errorMsg: "为空"
  },
  // 长度为3到8位
  length: {
    strategy: "length",
    errorMsg: "长度必须在3-8之间",
    minLength: 3,
    maxLength: 8
  },
  // 长度不低于5位
  length5: {
    strategy: "length",
    errorMsg: "长度必须大于5位",
    minLength: 5
  },
  //正负数
  conquer: {
    strategy: "conquer",
    errorMsg: "只能为数字"
  },
  //自然数
  naturalNumber: {
    strategy: "naturalNumber",
    errorMsg: "只能为非负整数"
  },
  // 特殊字符
  specialText: {
    // strategy: "checkAllTextValid",
    strategy: "notEmpty",
    // errorMsg: "不能使用特殊字符"
    errorMsg: "不能为空"
  },
  // 正整数
  posNumber: {
    strategy: "positiveInteger",
    errorMsg: "只能为正整数"
  },
  //  正数
  positiveNumber: {
    strategy: "positiveNumber",
    errorMsg: "只能为正数"
  },
  //  正数
  positiveNumber_notzero: {
    strategy: "positiveNumber_notzero",
    errorMsg: "只能为正数"
  },
  // 日期类型
  date: {
    strategy: "date",
    errorMsg: "不正确"
  },
  // 日期类型 yy-mm-dd hh:mm:ss
  dateAndTime: {
    strategy: "dateAndTime",
    errorMsg: "格式不正确"
  },
  // 身份证
  idCard: {
    strategy: "isIdCard",
    errorMsg: "不正确"
  },
  // 电话号码
  phone: {
    strategy: "phoneNum",
    errorMsg: "不正确"
  },
  // 座机 + 电话号码(模糊验证))
  telphone: {
    strategy: "telphoneNum",
    errorMsg: "不正确"
  },
  // 小数
  decimal: {
    strategy: "decimal",
    errorMsg: "只能为非负数字类型"
  },
  // 百分比
  percent: {
    strategy: "percent",
    errorMsg: "为0-100的百分数"
  },
  // 中文
  chinese: {
    strategy: "chinese",
    errorMsg: "只能为中文"
  },
  // 只能为数字字母符号
  not_chinese: {
    strategy: "not_chinese",
    errorMsg: "只能为数字字母符号"
  },
  // 邮箱
  email: {
    strategy: "email",
    errorMsg: "格式不正确"
  },
  tsortRange: {
    strategy: "tsortRange",
    errorMsg: "1-999以内的整数"
  },
  tsortRange9999: {
    strategy: "tsortRange9999",
    errorMsg: "1-9999以内的整数"
  },
  tsortRange0_9999: {
    strategy: "tsortRange0_9999",
    errorMsg: "0-9999以内的整数"
  },
  max128: {
    strategy: "max128",
    errorMsg: "最多128个字符"
  },
  // 验证是否仅为特殊字符
  notSpecialCharactersOnly: {
    strategy: "notSpecialCharactersOnly",
    errorMsg: "不能只存在符号类型的数据"
  },
  //17417 【演示反馈需求】【门诊医生】门诊病历字段优化
  notSpecialCharactersAndNumOnly: {
    strategy: "notSpecialCharactersAndNumOnly",
    errorMsg: "不能只存在数字和符号类型的数据"
  },

  oidCode: {
    strategy: "oidCode",
    errorMsg: "只能由数字和.组成"
  },
  sjyCode: {
    strategy: "sjyCode",
    errorMsg: "只能由数字字母和.组成"
  },
  az_to_numberandaz: {
    strategy: "yz_az_to_numberandaz",
    errorMsg: "只能为字母开头的字母数字"
  },
  numberandazand_and_Null: {
    strategy: "yz_numberandazand_",
    errorMsg: "只能为数字和字母下划线"
  },

};

//定义
let Validator = function (allSatisfy) {
  this.cache = [];
  this.allSatisfy = allSatisfy;
};
Validator.prototype.add = function (value, rules) {
  let that = this;
  //
  rules.forEach(function (item) {
    (function (rule) {
      let errorMsg = rule.errorMsg;
      let arr = [];
      arr.push(value, errorMsg);
      Object.keys(rule).slice(2).forEach(function (item) {
        arr.push(rule[item]);
      });
      that.cache.push(function () {
        return strategies[rule.strategy].apply(null, arr);
      });
    })(item);
  });
};
Validator.prototype.start = function () {
  let len = this.cache.length;
  let errorMsg = "";
  if (this.allSatisfy) {
    for (let i = 0; i < len; i++) {
      errorMsg = this.cache[i]();
      if (errorMsg) {
        return errorMsg;
      }
    }
    return errorMsg;
  } else {
    for (let i = 0; i < len; i++) {
      let msg = this.cache[i]();
      if (msg) {
        !errorMsg && (errorMsg = msg);
      } else {
        return "";
      }
    }

    return errorMsg;
  }
};

export function validateFunc(rules, allSatisfy) {
  return function (rule, value, callback) {
    let v = new Validator(allSatisfy);
    v.add(value, rules);
    let errorMsg = v.start();
    if (errorMsg) {
      return callback(new Error(errorMsg));
    } else {
      callback();
    }
  };
}

export {
  strategies
}
/**
 * 调用,请按顺序添加规则
 * */
// 必填项


// 不为空 可为空格
let notNull_space = validateFunc([rules.notNull_space], true);
// 不为空
let notNull = validateFunc([rules.notNull], true);
// 输入的长度为3-8位
let length_NotNull = validateFunc([rules.notNull, rules.length], true);
// 输入的长度不低于5位
let length5_NotNull = validateFunc([rules.notNull, rules.length5, rules.notSpecialCharactersOnly], true);
// 自然数
let natural_Number_NotNull = validateFunc([rules.notNull, rules.naturalNumber], true);
let natural_Number_Null = validateFunc([rules.naturalNumber, rules.isNull], false);
//特殊字符
let specialText_NotNull = validateFunc([rules.notNull, rules.specialText], true);
//数字类型的 -- 正整数
let posNumber_NotNull = validateFunc([rules.notNull, rules.posNumber], true);
//date类型 精确到日
let date_NotNull = validateFunc([rules.notNull, rules.date], true);
// date 时分秒
let dateAndTime_NotNull = validateFunc([rules.notNull, rules.dateAndTime], true);
//身份证
let idCard_NotNull = validateFunc([rules.notNull, rules.idCard], true);
// 电话
let mobileNum_NotNull = validateFunc([rules.notNull, rules.phone], true);
// 数字类型 --小数
let decimal_NotNull = validateFunc([rules.notNull, rules.decimal], true);
// 数字类型 --百分比
let percent_NotNull = validateFunc([rules.notNull, rules.percent], true);
// 中文汉字
let chinese_NotNull = validateFunc([rules.notNull, rules.chinese], true);


// 邮箱
let email_NotNull = validateFunc([rules.notNull, rules.email], true);
//  正数
let positiveNumber_NotNull = validateFunc([rules.notNull, rules.positiveNumber], true);
//  正数不为0
let positiveNumberNotZero_NotNull = validateFunc([rules.notNull, rules.positiveNumber_notzero], true);
// 1-999
let tsortRange_NotNull = validateFunc([rules.notNull, rules.tsortRange], true);
// 非必填项
// 长度
let length_Null = validateFunc([rules.length, rules.isNull], false);
// 特殊字符
let specialText_Null = validateFunc([rules.specialText, rules.isNull], false);
//数字类型的 -- 正整数
let posNumber_Null = validateFunc([rules.posNumber, rules.isNull], false);
//date类型
let date_Null = validateFunc([rules.date, rules.isNull], false);
//date类型 时分秒
let dateAndTime_Null = validateFunc([rules.dateAndTime, rules.isNull], false);
//身份证
let idCard_Null = validateFunc([rules.idCard, rules.isNull], false);
//正负数
let conquer = validateFunc([rules.conquer, rules.isNull], false);
// 电话
let mobileNum_Null = validateFunc([rules.phone, rules.isNull], false);
// 座机 + 电话号码(模糊验证))
let telphoneNum_Null = validateFunc([rules.telphone, rules.isNull], false);
// 数字类型 --小数
let decimal_Null = validateFunc([rules.decimal, rules.isNull], false);
// 数字类型 --百分比
let percent_Null = validateFunc([rules.percent, rules.isNull], false);
// 中文汉字
let chinese_Null = validateFunc([rules.chinese, rules.isNull], false);
// 邮箱
let email_Null = validateFunc([rules.email, rules.isNull], false);
//  正数
let positiveNumber_Null = validateFunc([rules.positiveNumber, rules.isNull], false);
//  正数不为0
let positiveNumberNotZero_Null = validateFunc([rules.positiveNumber_notzero, rules.isNull], false);
// 1-999
let tsortRange_Null = validateFunc([rules.tsortRange, rules.isNull], false);
// 1-9999
let tsortRange9999_Null = validateFunc([rules.tsortRange9999, rules.isNull], false);
// 0-9999
let tsortRange0_9999_Null = validateFunc([rules.tsortRange0_9999, rules.isNull], false);
// 0-9999 不为空
let tsortRange0_9999_notNull = validateFunc([rules.tsortRange0_9999, rules.notNull], false);
// 最多128个字符
let max128_Null = validateFunc([rules.max128, rules.isNull], false);

let notSpecialCharactersAndNumOnly_NotNull = validateFunc([rules.notNull, rules.notSpecialCharactersAndNumOnly], true);
// 不能只输入符号
let notSpecialCharactersOnly_NotNull = validateFunc([rules.notNull, rules.notSpecialCharactersOnly], true);
let numberandaz_NotNull = validateFunc([rules.notNull, rules.numberandaz_NotNull], true);
let oidCode_NotNull = validateFunc([rules.notNull, rules.oidCode], true);
let sjyCode_NotNull = validateFunc([rules.notNull, rules.sjyCode], true);
let az_to_numberandaz_Null = validateFunc([rules.az_to_numberandaz, rules.isNull], false);
//数字字母符号不为空
let not_chinese_NotNull = validateFunc([rules.notNull, rules.not_chinese], true);
//数字字母下划线
let numberandazand_and_Null = validateFunc([rules.numberandazand_and_Null, rules.isNull], false);
const ruleData = {
  //只能是字母开头的数字和字母
  az_to_numberandaz_Null_change_blur: [{
    validator: az_to_numberandaz_Null,
    trigger: "blur"
  },
  {
    validator: az_to_numberandaz_Null,
    trigger: "change"
  }
  ],
  //只能是数字和字母非空
  numberandaz_NotNull_change_blur: [{
    validator: numberandaz_NotNull,
    trigger: "blur"
  },
  {
    validator: numberandaz_NotNull,
    trigger: "change"
  }
  ],
  //blur
  // 不能为空 --blur
  notNull_Blur: [{
    validator: notNull,
    trigger: "blur"
  }],
  positiveNumber_NotNull_Blur: [{
    validator: positiveNumber_NotNull,
    trigger: "blur"
  }],
  // 长度不为空，blur-
  length_NotNull_Blur: [{
    validator: length_NotNull,
    trigger: "blur"
  }],
  // 自然数不为空，blur-
  natural_NotNull_Number_Blur: [{
    validator: natural_Number_NotNull,
    trigger: "blur"
  }],
  // 自然数为空，blur-
  natural_Null_Number_Blur: [{
    validator: natural_Number_Null,
    trigger: "blur"
  }],
  // 特殊字符串不为空 blur
  specialText_NotNull_Blur: [{
    validator: specialText_NotNull,
    trigger: "blur"
  }],
  // 正整数 不为空 blur
  posNumber_NotNull_Blur: [{
    validator: posNumber_NotNull,
    trigger: "blur"
  }],
  // 日期 不为空 blur
  date_NotNull_Blur: [{
    validator: date_NotNull,
    trigger: "blur"
  }],
  // 日期 精确到时分秒
  dateAndTime_NotNull_Blur: [{
    validator: dateAndTime_NotNull,
    trigger: "blur"
  }],
  // 身份证 不为空 blur
  idCard_NotNull_Blur: [{
    validator: idCard_NotNull,
    trigger: "blur"
  }],
  // 电话 不为空 blur
  mobileNum_NotNull_Blur: [{
    validator: mobileNum_NotNull,
    trigger: "blur"
  },
  {
    validator: mobileNum_NotNull,
    trigger: "change"
  }
  ],
  // 小数
  decimal_NotNull_Blur: [{
    validator: decimal_NotNull,
    trigger: "blur"
  }],
  percent_NotNull_Blur: [{
    validator: percent_NotNull,
    trigger: "blur"
  }],
  chinese_NotNull_Blur: [{
    validator: chinese_NotNull,
    trigger: "blur"
  }],
  email_NotNull_Blur: [{
    validator: email_NotNull,
    trigger: "blur"
  }],
  tsortRange_NotNull_Blur: [{
    validator: tsortRange_NotNull,
    trigger: "blur"
  }],
  // 可以为空 --blur
  // 长度 可为空 blur
  length_Null_Blur: [{
    validator: length_Null,
    trigger: "blur"
  }],
  //正负数
  conquer_Null_Blur: [{
    validator: conquer,
    trigger: "blur"
  }],
  //  正数
  positiveNumber_Null_Blur: [{
    validator: positiveNumber_Null,
    trigger: "blur"
  }],
  //  正数不为0
  positiveNumberNotZero_Null_Blur: [{
    validator: positiveNumberNotZero_Null,
    trigger: "blur"
  }],
  // 特殊字符串 可为空 blur
  specialText_Null_Blur: [{
    validator: specialText_Null,
    trigger: "blur"
  }],
  // 整数 可为空 blur
  posNumber_Null_Blur: [{
    validator: posNumber_Null,
    trigger: "blur"
  }],
  posNumber_Null_Blur_Change: [{
    validator: posNumber_Null,
    trigger: "blur"
  },
  {
    validator: posNumber_Null,
    trigger: "change"
  }
  ],
  // 日期 可为空 blur
  date_Null_Blur: [{
    validator: date_Null,
    trigger: "blur"
  }],
  // 日期 精确到时分秒
  dateAndTime_Null_Blur: [{
    validator: dateAndTime_Null,
    trigger: "blur"
  }],
  // 身份证 可为空 blur
  idCard_Null_Blur: [{
    validator: idCard_Null,
    trigger: "blur"
  },
  {
    validator: idCard_Null,
    trigger: "change"
  }
  ],
  // 电话 可为空 blur
  mobileNum_Null_Blur: [{
    validator: mobileNum_Null,
    trigger: "blur"
  }],
  //座机 + 电话号码(模糊验证)) 可为空 blur
  telphoneNum_Null_Blur: [{
    validator: telphoneNum_Null,
    trigger: "blur"
  }],
  decimal_Null_Blur: [{
    validator: decimal_Null,
    trigger: "blur"
  }],
  decimal_Null_Blur_Change: [{
    validator: decimal_Null,
    trigger: "blur"
  },
  {
    validator: decimal_Null,
    trigger: "change"
  }
  ],
  percent_Null_Blur: [{
    validator: percent_Null,
    trigger: "blur"
  }],
  chinese_Null_Blur: [{
    validator: chinese_Null,
    trigger: "blur"
  }],
  email_Null_Blur: [{
    validator: email_Null,
    trigger: "blur"
  }],
  tsortRange_Null_Blur: [{
    validator: tsortRange_Null,
    trigger: "blur"
  }],

  // 不为空可为空格 change
  notNull_Change_space: [{
    validator: notNull_space,
    trigger: "change"
  }],

  // 不能为空 --change


  // 不为空 change
  notNull_Change: [{
    validator: notNull,
    trigger: "change"
  }],
  // 不为空 change
  notNull_Change_blur: [{
    validator: notNull,
    trigger: "change"
  },
  
  {
    validator: notNull,
    trigger: "blur"
  }
  ],
    // 不为空 blur
    notNull_blur: [
    {
      validator: notNull,
      trigger: "blur"
    }
    ],
  //  正数
  positiveNumber_NotNull_Change: [{
    validator: positiveNumber_NotNull,
    trigger: "change"
  }],
  //  正数不为0
  positiveNumberNotZero_NotNull_Change: [{
    validator: positiveNumberNotZero_NotNull,
    trigger: "change"
  }],
  // 长度 不为空 change
  length_NotNull_Change: [{
    validator: length_NotNull,
    trigger: "change"
  }],
  // 长度不为空且不低于5位，change-
  length5_NotNull_Change: [{
    validator: length5_NotNull,
    trigger: "change"
  }],
  //特殊字符串 不为空 change
  specialText_NotNull_Change: [{
    validator: specialText_NotNull,
    trigger: "change"
  }],
  // 正整数 不为空 change
  posNumber_NotNull_Change: [{
    validator: posNumber_NotNull,
    trigger: "change"
  }],
  // 日期 不为空 change
  date_NotNull_Change: [{
    validator: date_NotNull,
    trigger: "change"
  }],
  dateAndTime_NotNull_Change: [{
    validator: dateAndTime_NotNull,
    trigger: "change"
  }],
  // 身份证 不为空 change
  idCard_NotNull_Change: [{
    validator: idCard_NotNull,
    trigger: "change"
  }],
  // 自然数不为空，Change-
  natural_NotNull_Number_Change: [{
    validator: natural_Number_NotNull,
    trigger: "change"
  }],
  // 电话 不为空 change
  mobileNum_NotNull_Change: [{
    validator: mobileNum_NotNull,
    trigger: "change"
  }],
  decimal_NotNull_Change: [{
    validator: decimal_NotNull,
    trigger: "change"
  }],
  percent_NotNull_Change: [{
    validator: percent_NotNull,
    trigger: "change"
  }],
  chinese_NotNull_Change: [{
    validator: chinese_NotNull,
    trigger: "change"
  }],
  email_NotNull_Change: [{
    validator: email_NotNull,
    trigger: "change"
  }],
  tsortRange_NotNull_Change: [{
    validator: tsortRange_NotNull,
    trigger: "change"
  }],
  // 可以为空 --change
  // 长度 可为空 change
  length_Null_Change: [{
    validator: length_Null,
    trigger: "change"
  }],
  // 自然数 可为空，Change-
  natural_Null_Number_Change: [{
    validator: natural_Number_Null,
    trigger: "change"
  }],
  //  正数
  positiveNumber_Null_change: [{
    validator: positiveNumber_Null,
    trigger: "change"
  }],
  // 特殊字符串 可为空 change
  specialText_Null_Change: [{
    // validator: specialText_Null,
    validator: notNull,
    trigger: "change"
  }],
  // 正整数 可为空 change
  posNumber_Null_Change: [{
    validator: posNumber_Null,
    trigger: "change"
  }],
  // 日期 可为空 change
  date_Null_Change: [{
    validator: date_Null,
    trigger: "change"
  }],
  dateAndTime_Null_Change: [{
    validator: dateAndTime_Null,
    trigger: "change"
  }],
  // 身份证 可为空 change
  idCard_Null_Change: [{
    validator: idCard_Null,
    trigger: "change"
  }],
  // 电话 可为空 change
  mobileNum_Null_Change: [{
    validator: mobileNum_Null,
    trigger: "change"
  }],
  decimal_Null_Change: [{
    validator: decimal_Null,
    trigger: "change"
  }],
  // 百分比
  percent_Null_Change: [{
    validator: percent_Null,
    trigger: "change"
  }],
  // 中文
  chinese_Null_Change: [{
    validator: chinese_Null,
    trigger: "change"
  }],
  // 邮箱
  email_Null_Change: [{
    validator: email_Null,
    trigger: "change"
  }],
  // 1-999
  tsortRange_Null_Change: [{
    validator: tsortRange_Null,
    trigger: "change"
  }],
  // 1-9999
  tsortRange9999_Null_Change: [{
    validator: tsortRange9999_Null,
    trigger: "change"
  }],
  // 0-9999
  tsortRange0_9999_Null_Change: [{
    validator: tsortRange0_9999_Null,
    trigger: "change"
  }],
  // 最多128个字符，可为空
  max128_Null_Change: [{
    validator: max128_Null,
    trigger: 'change'
  }],
  //17417 【演示反馈需求】【门诊医生】门诊病历字段优化
  // 不能只存在数字和字符串
  notSpecialCharactersAndNumOnly_NotNull_Change: [{
    validator: notSpecialCharactersAndNumOnly_NotNull,
    trigger: 'change'
  }],
  //不能只输入符号
  notSpecialCharactersOnly_NotNull_change: [{
    validator: notSpecialCharactersOnly_NotNull,
    trigger: 'change'
  }],
  oidCode_NotNull_change_blur: [{
    validator: oidCode_NotNull,
    trigger: 'change'
  },
  {
    validator: oidCode_NotNull,
    trigger: 'blur'
  }],
  sjyCode_NotNull_change_blur: [{
    validator: sjyCode_NotNull,
    trigger: 'change'
  },
  {
    validator: sjyCode_NotNull,
    trigger: 'blur'
  }],
  not_chinese_NotNull_change_blur: [{
    validator: not_chinese_NotNull,
    trigger: "change"
  },
  {
    validator: not_chinese_NotNull,
    trigger: "blur"
  }],
  numberandazand_and_Null_change_blur: [{
    validator: numberandazand_and_Null,
    trigger: "change"
  },
  {
    validator: numberandazand_and_Null,
    trigger: "blur"
  }],

};
export default ruleData
const useRule = () => {
  return {
    //form表单用 :rule=[...ruleData.notNull_Change]
    ruleData,
    //验证函数
    // if (strategies.positiveNumber(-1, "只能为正数")) {
    //   this.$refs.tablechange.edit.show_pipper("退药数量只能为正数", "red");
    //   
    // }
    strategies
  }
}
export { useRule }