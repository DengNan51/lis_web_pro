/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-04-11 14:15:39
 * @LastEditors: yingjb bnaohaore@163.com
 * @LastEditTime: 2024-04-11 14:24:46
 * @FilePath: \pure-admin-thin-develop\src\utils\thottles.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

const thottles = function () {
    this.dingshi = '';
    this.isIn = false;
};
thottles.prototype.timeEnd = function (fn, time) {
    if (this.dingshi) {
        this.dingshi = clearTimeout(this.dingshi)
    }
    this.dingshi = setTimeout(function () {
        fn()
        clearTimeout(this.dingshi)
    }, time);
};
thottles.prototype.timeIn = function (fn, time) {
    var tha = this;
    if (this.isIn || this.dingshi) {
        return
    }
    tha.isIn = true;
    fn();
    this.dingshi = setTimeout(function () {
        tha.isIn = false;
        clearTimeout(tha.dingshi)
        tha.dingshi = null;
    }, time);
};

const thottles_news = new thottles();

export default thottles;
export { thottles_news };
