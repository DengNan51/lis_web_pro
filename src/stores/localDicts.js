// 本地字典库

//性别
export const SEX = [
  { label: "男", value: "1" },
  { label: "女", value: "2" },
  { label: "未知的性别", value: "3" },
  { label: "未说明的性别", value: "4" },
];
//证件类型
export const ID_TYPE = [
  { label: "居民身份证", value: "1" },
  { label: "居民户口簿", value: "2" },
  { label: "护照", value: "3" },
  { label: "军宫证", value: "4" },
  { label: "港澳居民来往内地通行证", value: "5" },
  { label: "台湾居民来往内地通行证", value: "6" },
  { label: "外国人永久居留身份证", value: "7" },
  { label: "临时类型", value: "8" },
  { label: "其他法定有效证件", value: "9" },
];
// 其他字典...

export const LOCAL_DICTS = {
  SEX,
  ID_TYPE
};

export default LOCAL_DICTS;
