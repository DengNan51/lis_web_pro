/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-11 09:51:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-16 16:42:22
 * @FilePath: \miis_web\src\api\gzgl\gzgl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { http } from "@/api/index";
const baseURL="http://192.168.1.100:8080/api/ybsh";
//门诊处方审核提醒服务
export const ybsh_getMzFw = (data) => {
    return http.request("get", "/main/biz/hisService/warnClinicAudit", {
        data,
        baseURL,
     });
  };
//住院医嘱审核提醒服务
export const ybsh_getZyFw = (data) => {
    return http.request("get", "/main/biz/hisService/warnInhosAudit", {
        data,
        baseURL,
     });
  };
//住院工作站出院审核提醒服务/住院工作站转科审核提醒服务
export const ybsh_getCyFw = (data) => {
    return http.request("get", "/main/biz/hisService/warnOuthosAudit", {
        data,
        baseURL,
     });
  };
//HIS上传操作结果
export const ybsh_SetStatus = (data) => {
    return http.request("get", "/main/biz/hisService/uploadHisResult", {
        data,
        baseURL,
     });
  };
