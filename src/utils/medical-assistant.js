/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-07-17 09:51:04
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-17 11:20:55
 * @FilePath: \miis_web\src\utils\medical-assistant.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 医保智能助手插件
 * Medical Insurance Assistant Plugin
 */
class MedicalAssistant {
    constructor(options = {}) {
        this.options = {
            // 默认配置
            iframeUrl: options.iframeUrl || 'about:blank',
            buttonText: options.buttonText || '医保',
            position: options.position || { right: '30px', bottom: '30px' },
            theme: options.theme || 'blue',
            ...options,
            VAL1: ''
        };
        
        this.init();
    }
    
    init() {

    }
    static setVal(val) {
        return new Promise((resolve) => {
            this.options.VAL1 = val;
            resolve(this.options.VAL1);
        });
    }
    static getData() {
        return this.options
    }
    sendData(val) {
       console.log(val)
    }

}

// 全局暴露
window.MedicalAssistantss = new MedicalAssistant();

// 支持 AMD 和 CommonJS
if (typeof define === 'function' && define.amd) {
    define([], function() {
        return MedicalAssistant;
    });
} else if (typeof module !== 'undefined' && module.exports) {
    module.exports = MedicalAssistant;
}