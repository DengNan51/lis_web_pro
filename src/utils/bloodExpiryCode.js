// 将失效码 YYYYMMDDTHHmm 转为表单使用的失效时间，无效码不生成时间。
export const parseBloodExpiryCode = (expiryCode) => {
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})$/.exec(expiryCode);
  if (!match) return "";

  const [, year, month, day, hour, minute] = match;
  const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:00`);
  if (
    date.getFullYear() != Number(year) || date.getMonth() + 1 != Number(month) || date.getDate() != Number(day) ||
    date.getHours() != Number(hour) || date.getMinutes() != Number(minute)
  ) return "";

  return `${year}-${month}-${day} ${hour}:${minute}:00`;
};
