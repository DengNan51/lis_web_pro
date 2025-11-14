import dayjs from "dayjs";

/**
 * 转换时间的方法
 * rangeTitle：选项名称
 * 昨天 【日期减1天，日期减1天】
 * 今天 【今天，今天】
 * 近7天 【今天-7天，今天】
 * 近30天 【今天-30天，今天】
 * 本月 【本月1号，本月月底】
 * 上月 【上月1号，上月月底】
 * 今年 【今年1月1号，今年最后1天】
 * 去年 【去年1月1号，去年最后1天】
 */
export function dateMethod(rangeTitle) {
  // 初始化日期
  let firstDate = new Date(
    dayjs(new Date()).format("YYYY-MM-DD") + " 00:00:00"
  ); // 开始时间
  let lastDate = new Date(
    dayjs(new Date()).format("YYYY-MM-DD") + " 23:59:59"
  ); // 结束时间

  switch (rangeTitle) {
    case "昨天":
      firstDate = new Date(firstDate).setDate(
        new Date(firstDate).getDate() - 1
      );
      lastDate = new Date(lastDate).setDate(new Date(lastDate).getDate() - 1);
      break;
    case "今天":
      firstDate = new Date(firstDate);
      lastDate = new Date(lastDate);
      break;
    case "近7天":
      firstDate = new Date(firstDate).setDate(
        new Date(firstDate).getDate() - 7
      );
      break;
    case "近30天":
      firstDate = new Date(firstDate).setDate(
        new Date(firstDate).getDate() - 30
      );
      break;
    case "本月":
      firstDate = new Date(firstDate.setDate(1));
      lastDate.setMonth(lastDate.getMonth() + 1);
      lastDate = new Date(lastDate.setDate(0));
      break;
    case "上月":
      firstDate.setMonth(firstDate.getMonth() - 1);
      firstDate = new Date(firstDate.setDate(1));
      lastDate = new Date(lastDate.setDate(0));
      break;
    case "今年":
      firstDate = new Date(
        dayjs(new Date(new Date().getFullYear() + "-01-01 00:00:00")).format(
          "YYYY-MM-DD"
        ) + " 00:00:00"
      ); // 拿到今年1月1日
      lastDate = new Date(
        dayjs(
          new Date(new Date().getFullYear() + 1 + "-01-01 00:00:00")
        ).format("YYYY-MM-DD") + " 23:59:59"
      ); // 拿到明年12月31日
      break;
    case "去年":
      firstDate = new Date(
        dayjs(
          new Date(new Date().getFullYear() - 1 + "-01-01 00:00:00")
        ).format("YYYY-MM-DD") + " 00:00:00"
      ); // 拿到去年1月1日
      lastDate = new Date(
        dayjs(new Date(new Date().getFullYear() + "-01-01 00:00:00")).format(
          "YYYY-MM-DD"
        ) + " 23:59:59"
      ); // 拿到今年年12月31日
      break;
    case "近一年":
      firstDate.setFullYear(firstDate.getFullYear() - 1); // 设置开始时间为当前日期的前一年
      break;
  }
  if (rangeTitle !== "今年" && rangeTitle !== "去年") {
    lastDate = new Date(lastDate);
  } else {
    lastDate = new Date(lastDate).setDate(new Date(lastDate).getDate() - 1);
  }

  return [
    new Date(dayjs(firstDate)).getTime(),
    new Date(dayjs(lastDate)).getTime(),
  ];
}

/**
 * 判断时间区间是否大于一个月
 * @param startDate 开始时间
 * @param endDate 结束时间
 * @returns
 */
export function isGreaterThanOneMonth(startDate, endDate) {
  // 将日期转换为 JavaScript 的 Date 对象
  startDate = new Date(startDate);
  endDate = new Date(endDate);

  // 计算时间间隔，单位为毫秒
  const difference = endDate - startDate;

  // 计算一个月的毫秒数（假设一个月为 30 天）
  const oneMonthMilliseconds = 30 * 24 * 60 * 60 * 1000;

  // 比较时间间隔是否大于一个月
  return difference > oneMonthMilliseconds;
}
/**
 * 判断时间区间是否大于一年
 * @param startDate 开始时间
 * @param endDate 结束时间
 * @returns
 */
export function isGreaterThanOneYear(startDate, endDate) {
  // 将日期转换为 JavaScript 的 Date 对象
  startDate = new Date(startDate);
  endDate = new Date(endDate);

  // 获取起始日期的年份、月份和日期
  const startYear = startDate.getFullYear();
  const startMonth = startDate.getMonth();
  const startDay = startDate.getDate();

  // 获取结束日期的年份、月份和日期
  const endYear = endDate.getFullYear();
  const endMonth = endDate.getMonth();
  const endDay = endDate.getDate();

  // 计算年份差值
  const yearDifference = endYear - startYear;

  // 如果年份差值大于 1，或者年份相同但月份相同且日期差值大于 0，则认为时间区间大于一年
  return (
    yearDifference > 1 ||
    (yearDifference === 1 &&
      (endMonth > startMonth || (endMonth === startMonth && endDay > startDay)))
  );
}
/**
 * 获取本月第一天的日期对象
 * @param date 时间戳
 * @returns
 */
export function getFirstDayOfMonth(date) {
  const now = new Date(date);
  return new Date(now.getFullYear(), now.getMonth(), 1);
}
/**
 * 获取本月最后一天的日期对象
 * @returns
 */
export function getLastDayOfMonth(date) {
  const now = new Date(date);
  return new Date(now.getFullYear(), now.getMonth() + 1, 0);
}
/**
 * 获取当年 某一年第一条跟最后一天
 * @param timestamp 时间戳
 * @returns
 */
export function getYearStartEnd(timestamp) {
  // 创建一个 Date 对象，从时间戳创建
  let date = new Date(timestamp); // 注意 JavaScript 使用的是毫秒级时间戳，所以需要乘以 1000

  // 获取年份
  let year = date.getFullYear();

  // 获取当年的第一天
  let firstDayOfYear = new Date(year, 0, 1);

  // 获取当年的最后一天
  let lastDayOfYear = new Date(year, 11, 31);

  // 返回结果，可以根据需要格式化日期
  return {
    firstDay: firstDayOfYear,
    lastDay: lastDayOfYear,
  };
}
/**
 * 获取某一年到今年所有的年份
 * @returns 返回倒序数组
 */
export function getYearOptions(startYear = 1980) {
  const currentYear = new Date().getFullYear();
  const years = [];

  for (let year = currentYear; year >= startYear; year--) {
    years.push({
      value: year,
      label: `${year}年`,
    });
  }

  return years
}
/**
 * 月份list
 * @returns 返回倒序月份
 */
export function getMonthOptions() {
  const months = [];

  for (let month = 1; month <= 12; month++) {
    months.push({
      value: month,
      label: `${month}月`
    });
  }

  return months;
}

/**
 * 根据索引从日期数组中获取日期时间字符串
 * 
 * 此函数旨在从一个日期数组中，根据给定的索引返回对应的日期时间字符串
 * 如果数组不存在或索引超出数组长度，则返回空字符串此方法主要用于处理日期时间数据的获取，
 * 特别是在处理日期时间数据时，需要根据索引从数组中获取特定的日期时间字符串
 * 
 * @param {Array} dateArray - 一个包含日期时间字符串的数组如果数组为空或不是一个数组，则函数返回空字符串
 * @param {number} index - 用于指定所需日期时间字符串在数组中的位置如果索引超出数组长度，则函数返回空字符串
 * @returns {string} - 如果索引有效且数组中存在对应的日期时间字符串，则返回该字符串；否则返回空字符串
 */
export function setDateTime (dateArray, index) {
  return Array.isArray(dateArray) && dateArray.length > index ? dateArray[index] : '';
}
