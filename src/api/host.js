/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:43:58
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2024-06-26 17:19:18
 * @FilePath: \hisDom\src\api\host.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { useSso } from "@/stores/sso";
//系统默认绝对路径
const baseUrl = localStorage.getItem('baseUrl') || sessionStorage.getItem('baseUrl') || ''
const host = baseUrl || import.meta.env.VITE_PUBLIC_URL

export default host

export const loginUrl = "http://118.123.15.133:20080/sso"
//export const caUrl =  import.meta.env.VITE_CA_PUBLIC_URL   // https://allsign-uat.szca.com:8201



