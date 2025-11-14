/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-11 09:51:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-16 16:42:22
 * @FilePath: \miis_web\src\api\gzgl\gzgl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { http } from "@/api/index";
//根据就诊id，任务id获取违规详情（his助手跳转详情页面调用）
export const getAuditDetailByMdtrtIdAndTaskId = (data) => {
    return http.request("post", "/main/audit/before/getAuditDetailByMdtrtIdAndTaskId", {
      data
    });
  };