// 本地字典库

//性别
export const SEX = [
  { label: "男", value: "1" },
  { label: "女", value: "2" },
  { label: "未知的性别", value: "3" },
  { label: "未说明的性别", value: "4" }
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
  { label: "其他法定有效证件", value: "9" }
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
  { label: "主任技师", value: "16" }
];
//在职状态
export const EMPLOYMENT_STATUS = [
  { label: "正式员工", value: "1" },
  { label: "外聘员工", value: "2" },
  { label: "返聘员工", value: "3" },
  { label: "临时员工", value: "4" },
  { label: "其他员工", value: "5" },
  { label: "试用员工", value: "6" },
  { label: "离职员工", value: "7" },
  { label: "退休员工", value: "8" },
  { label: "实习员工", value: "9" }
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
  { label: "中心卫生院", value: "8" },
  { label: "乡(镇)卫生院", value: "9" },
  { label: "街道卫生院", value: "10" },
  { label: "疗养院", value: "11" },
  { label: "综合门诊部", value: "12" },
  { label: "专科门诊部", value: "13" },
  { label: "中医门诊部", value: "14" },
  { label: "中西医结合门诊部", value: "15" },
  { label: "民族医门诊部", value: "16" },
  { label: "诊所", value: "17" },
  { label: "中医诊断", value: "18" },
  { label: "民族医诊所", value: "19" },
  { label: "卫生所", value: "20" },
  { label: "医务室", value: "21" },
  { label: "卫生保健所", value: "22" },
  { label: "卫生站", value: "23" },
  { label: "村卫生室（所）", value: "24" },
  { label: "急救中心", value: "25" },
  { label: "急救站", value: "26" },
  { label: "临床检验中心", value: "27" },
  { label: "专科疾病防治院", value: "28" },
  { label: "专科疾病防治所", value: "29" },
  { label: "专科疾病防治站", value: "30" },
  { label: "护理院", value: "31" },
  { label: "护理站", value: "32" },
  { label: "其他诊疗机构", value: "33" }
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

//用户类别/医护类别
export const USER_TYPE = [
  { label: "全部", value: "" },
  { label: "医生", value: "1" },
  { label: "护师", value: "2" },
  { label: "医技师", value: "3" },
  { label: "二级甲等", value: "4" },
  { label: "其他", value: "5" }
];

//民族
export const NATION_LIST = [
  { label: "汉族", value: "01" },
  { label: "维吾尔族", value: "02" },
  { label: "回族", value: "03" },
  { label: "藏族", value: "04" },
  { label: "蒙古族", value: "05" },
  { label: "苗族", value: "06" },
  { label: "彝族", value: "07" },
  { label: "壮族", value: "08" },
  { label: "布依族", value: "09" },
  { label: "朝鲜族", value: "10" },
  { label: "满族", value: "11" },
  { label: "侗族", value: "12" },
  { label: "瑶族", value: "13" },
  { label: "白族", value: "14" },
  { label: "土家族", value: "15" },
  { label: "哈尼族", value: "16" },
  { label: "哈萨克族", value: "17" },
  { label: "傣族", value: "18" },
  { label: "黎族", value: "19" },
  { label: "傈僳族", value: "20" },
  { label: "佤族", value: "21" },
  { label: "畲族", value: "22" },
  { label: "高山族", value: "23" },
  { label: "拉祜族", value: "24" },
  { label: "水族", value: "25" },
  { label: "东乡族", value: "26" },
  { label: "纳西族", value: "27" },
  { label: "景颇族", value: "28" },
  { label: "柯尔克孜族", value: "29" },
  { label: "土族", value: "30" },
  { label: "达斡尔族", value: "31" },
  { label: "仫佬族", value: "32" },
  { label: "羌族", value: "33" },
  { label: "布朗族", value: "34" },
  { label: "撒拉族", value: "35" },
  { label: "毛南族", value: "36" },
  { label: "仡佬族", value: "37" },
  { label: "锡伯族", value: "38" },
  { label: "阿昌族", value: "39" },
  { label: "普米族", value: "40" },
  { label: "塔吉克族", value: "41" },
  { label: "怒族", value: "42" },
  { label: "乌孜别克族", value: "43" },
  { label: "俄罗斯族", value: "44" },
  { label: "鄂温克族", value: "45" },
  { label: "德昂族", value: "46" },
  { label: "保安族", value: "47" },
  { label: "裕固族", value: "48" },
  { label: "京族", value: "49" },
  { label: "塔塔尔族", value: "50" },
  { label: "独龙族", value: "51" },
  { label: "鄂伦春族", value: "52" },
  { label: "赫哲族", value: "53" },
  { label: "门巴族", value: "54" },
  { label: "珞巴族", value: "55" },
  { label: "基诺族", value: "56" }
];

//学历
const EDUCATIONAL = [
  { label: "研究生", value: "1" },
  { label: "大学本科", value: "2" },
  { label: "大专", value: "3" },
  { label: "中专", value: "4" },
  { label: "技校", value: "5" },
  { label: "高中", value: "6" },
  { label: "初中及以下", value: "7" },
  { label: "博士", value: "8" },
  { label: "小学", value: "9" }
];

//学位
const DEGREE = [
  { label: "博士", value: "1" },
  { label: "硕士", value: "2" },
  { label: "学士", value: "3" },
  { label: "其他", value: "4" }
];

//政治面貌
const POLITICAL_AFFILIATION = [
  { label: "中国农工民主党党员", value: "1" },
  { label: "中国致公党党员", value: "2" },
  { label: "九三学社社员", value: "3" },
  { label: "台湾民主自治同盟盟员", value: "4" },
  { label: "政治面貌不详或未说明", value: "5" },
  { label: "中国共产党党员", value: "6" },
  { label: "中国共产党预备党员", value: "7" },
  { label: "中国共产主义青年团团员", value: "8" },
  { label: "中国国民党革命委员会会员", value: "9" },
  { label: "无党派民主人士", value: "10" }
];

//婚姻状况
const MARITAL_STATUS = [
  { label: "未婚", value: "1" },
  { label: "已婚", value: "2" },
  { label: "初婚", value: "3" },
  { label: "再婚", value: "4" },
  { label: "复婚", value: "5" },
  { label: "丧偶", value: "6" },
  { label: "离婚", value: "7" },
  { label: "未说明的婚姻状况", value: "8" }
];

//职业资格证
const PROFESSIONAL_QUALIFICATION_CERTIFICATE = [
  { label: "医师", value: "1" },
  { label: "护士", value: "2" },
  { label: "药学", value: "3" },
  { label: "检验技师", value: "4" }
];

//三方对照码的字典类型
const DICTIONARY_TYPE = [
  { label: "科室", value: "1" },
  { label: "性别", value: "2" },
  { label: "年龄", value: "3" },
  { label: "就诊类型", value: "4" },
  { label: "样本类型", value: "5" }
];
// 其他字典...
//质控物-浓度水平
const ConcentrationLevelEnum = [
  //  H("0", "H"),
  // L("1", "L"),
  // M("2", "M"),
  // HIGH("3", "高"),
  // LOW("4", "低"),
  // MEDIUM("5", "中");
  { label: "H", value: "0" },
  { label: "L", value: "1" },
  { label: "M", value: "2" },
  { label: "高", value: "3" },
  { label: "低", value: "4" },
  { label: "中", value: "5" }
];
//规则类型选项
const RULE_TYPE = [
  { label: "N-xS", value: 0 },
  { label: "R-xS", value: 1 },
  { label: "N-T", value: 2 },
  { label: "N-X", value: 3 },
  { label: "M of N-xS", value: 4 }
];

//质控状态颜色
const ZKZT_COLORS = [
  { value: 0,color:'#2BA471' }, //0在控
  { value: 1,color:'#E37318' }, //1警告
  { value: 2,color:'#D54941' }, //2失控
  { value: 3,color:'#F7B900' }, //3未判定
  { value: 4,color:'#2BA471' }, //4靶值
  { value: 5,color:'#A6A6A6' }, //5不参与
];

export const LOCAL_DICTS = {
  SEX,
  ID_TYPE,
  PROFESSIONAL_TITLE,
  EMPLOYMENT_STATUS,
  DEPT_TYPE,
  DEPT_LEVEL,
  USER_TYPE,
  NATION_LIST,
  EDUCATIONAL,
  DEGREE,
  POLITICAL_AFFILIATION,
  MARITAL_STATUS,
  PROFESSIONAL_QUALIFICATION_CERTIFICATE,
  DICTIONARY_TYPE,
  ConcentrationLevelEnum, //质控物-浓度水平
  RULE_TYPE ,//规则类型
  ZKZT_COLORS
};

export default LOCAL_DICTS;
