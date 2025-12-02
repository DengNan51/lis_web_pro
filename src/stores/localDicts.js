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
//职称
export const PROFESSIONAL_TITLE = [
  { label: "医师", value: "1" },
  { label: "主治医师", value: "2" },
  { label: "副主任医师", value: "3" },
  { label: "主任医师", value: "4" },
  { label: "护师", value: "5" },
  { label: "主管护师", value: "6" },
  { label: "副主任护师", value: "7" },
  { label: "主任护师", value: "8" },
  { label: "药师", value: "9" },
  { label: "主管药师", value: "10" },
  { label: "副主任药师", value: "11" },
  { label: "主任药师", value: "12" },
  { label: "技师", value: "13" },
  { label: "主管技师", value: "14" },
  { label: "副主任技师", value: "15" },
  { label: "主任技师", value: "16" },
];
//在职状态
export const EMPLOYMENT_STATUS = [
  { label: "医师", value: "1" },
  { label: "主治医师", value: "2" },
  { label: "副主任医师", value: "3" },
  { label: "主任医师", value: "4" },
  { label: "护师", value: "5" },
  { label: "主管护师", value: "6" },
  { label: "副主任护师", value: "7" },
  { label: "主任护师", value: "8" },
  { label: "药师", value: "9" },
  { label: "主管药师", value: "10" },
  { label: "副主任药师", value: "11" },
  { label: "主任药师", value: "12" },
  { label: "技师", value: "13" },
  { label: "主管技师", value: "14" },
  { label: "副主任技师", value: "15" },
  { label: "主任技师", value: "16" },
];
//机构类别
export const DEPT_TYPE = [
  { label: "综合医院", value: "1" },
  { label: "中医医院", value: "2" },
  { label: "中西医结合医院", value: "3" },
  { label: "民族医医院", value: "4" },
  { label: "专科医院", value: "5" },
  { label: "康复医院", value: "6" },
  { label: "妇幼保健院", value: "7" },
  { label: "乡(镇)卫生院", value: "8" },
  { label: "街道卫生院", value: "9" },
  { label: "综合门诊部", value: "10" },
  { label: "专科门诊部", value: "11" },
  { label: "中医门诊部", value: "12" },
  { label: "中西医结合门诊部", value: "13" },
  { label: "民族医门诊部", value: "14" },
  { label: "卫生所（室）", value: "15" },
  { label: "急救中心", value: "16" },
  { label: "临床检验中心", value: "17" },
  { label: "专科疾病防治院", value: "18" },
  { label: "专科疾病防治所", value: "19" },
  { label: "专科疾病防治站", value: "20" },
  { label: "其他诊疗机构", value: "21" }
];
//机构等级
export const DEPT_LEVEL = [
  { label: "一级甲等", value: "1" },
  { label: "一级乙等", value: "2" },
  { label: "一级丙等", value: "3" },
  { label: "二级甲等", value: "4" },
  { label: "二级乙等", value: "5" },
  { label: "二级丙等", value: "6" },
  { label: "三级特等", value: "7" },
  { label: "三级甲等", value: "8" },
  { label: "三级乙等", value: "9" },
  { label: "三级丙等", value: "10" },
  { label: "无等级", value: "11" }
];
export const USER_TYPE = [
  { label: "全部", value: "" },
  { label: "医生", value: "1" },
  { label: "护师", value: "2" },
  { label: "医技师", value: "3" },
  { label: "二级甲等", value: "4" },
  { label: "其他", value: "5" },
];
// 其他字典...

export const LOCAL_DICTS = {
  SEX,
  ID_TYPE,
  PROFESSIONAL_TITLE,
  EMPLOYMENT_STATUS,
  DEPT_TYPE,
  DEPT_LEVEL,
  USER_TYPE,
};

export default LOCAL_DICTS;
