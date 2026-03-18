/**
 * 手写事件发射器（模拟 Vue emit/on 核心逻辑）
 * 核心：订阅-发布模式，支持事件订阅、发布、取消订阅
 */
class EventEmitter {
  // 初始化事件注册表：键=事件名，值=回调函数数组（支持一个事件绑定多个回调）
  constructor() {
    this.events = Object.create(null); // 空对象，避免原型链污染
  }

  /**
   * 订阅事件（绑定回调）
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 事件触发时的回调函数
   * @returns {this} - 链式调用
   */
  on(eventName, callback) {
    // 校验参数合法性
    if (typeof eventName !== "string" || typeof callback !== "function") {
      throw new Error("事件名必须是字符串，回调必须是函数");
    }

    // 事件不存在则初始化空数组，存在则直接push回调
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(callback);

    return this; // 支持链式调用，如 emitter.on('click', fn).on('change', fn2)
  }

  /**
   * 发布事件（触发回调，对应 Vue 的 emit）
   * @param {string} eventName - 事件名称
   * @param  {...any} args - 传递给回调的参数（支持多参数）
   * @returns {this}
   */
  emit(eventName, ...args) {
    if (typeof eventName !== "string") {
      throw new Error("事件名必须是字符串");
    }

    // 事件无订阅则直接返回
    const callbacks = this.events[eventName];
    if (!callbacks || callbacks.length === 0) {
      return this;
    }

    // 遍历执行所有回调，并传递参数
    callbacks.forEach((callback) => {
      // 确保回调执行时的 this 指向 emitter 实例（可选，增强灵活性）
      callback.apply(this, args);
    });

    return this;
  }

  /**
   * 取消指定事件的指定回调（对应 Vue 的 off）
   * @param {string} eventName - 事件名称
   * @param {Function} [callback] - 可选，不传则取消该事件所有回调
   * @returns {this}
   */
  off(eventName, callback) {
    if (typeof eventName !== "string") {
      throw new Error("事件名必须是字符串");
    }

    const callbacks = this.events[eventName];
    if (!callbacks) return this;

    // 情况1：不传 callback → 清空该事件所有回调
    if (!callback) {
      this.events[eventName] = [];
      return this;
    }

    // 情况2：传 callback → 移除指定回调
    this.events[eventName] = callbacks.filter((fn) => fn !== callback);
    return this;
  }

  /**
   * 订阅一次性事件（触发后自动取消订阅）
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 回调函数
   * @returns {this}
   */
  once(eventName, callback) {
    // 包装回调：执行后自动取消订阅
    const wrapCallback = (...args) => {
      callback.apply(this, args);
      this.off(eventName, wrapCallback); // 触发后移除自己
    };
    this.on(eventName, wrapCallback);
    return this;
  }
}

// 导出单例（全局复用，也可导出类自行实例化）
export const emitter = new EventEmitter();

// 也可导出类，方便创建多个独立的事件实例
export default EventEmitter;

// 使用示例，有两种方式
// 方式1：直接使用emitter，全局复用
/* 
emitter.on("onChangeSelectedCount", (count) => {
  console.log("onChangeSelectedCount", count);
});
emitter.emit("onChangeSelectedCount", 1);

// 方式2：导入EventEmitter类，自行实例化，独立使用
const emitter = new EventEmitter();
emitter.on("onChangeSelectedCount", (count) => {
  console.log("onChangeSelectedCount", count);
});
emitter.emit("onChangeSelectedCount", 1); 
*/