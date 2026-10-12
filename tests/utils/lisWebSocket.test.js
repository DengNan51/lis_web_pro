import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as Vue from "vue";
import { createPinia, defineStore, setActivePinia } from "pinia";
import { compileScript, compileTemplate, parse } from "@vue/compiler-sfc";
import { compile } from "@vue/compiler-dom";

const readSource = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const withoutImports = (source) => source.replace(/^import .*;\r?\n/gm, "");
const flush = async () => {
  for (let index = 0; index < 10; index += 1) await Promise.resolve();
};

// 用可控制的浏览器连接、定时器和接口验证全局连接，不依赖后端服务。
const createEnvironment = (scan = async () => ({ code: 200, data: { records: [] } })) => {
  const sockets = [];
  const timers = new Map();
  let timerId = 0;
  let scanCalls = 0;
  class MockSocket extends EventTarget {
    static OPEN = 1;
    static CLOSED = 3;
    constructor(url, protocols) {
      super();
      if (url.endsWith("/global")) assert.equal(sockets.filter((item) => item.url.endsWith("/global") && item.readyState != 3).length, 0);
      this.url = url;
      this.protocols = protocols;
      this.readyState = 0;
      this.sent = [];
      sockets.push(this);
    }
    open = () => { this.readyState = 1; this.onopen(); };
    close = () => { this.readyState = 2; };
    finishClose = () => {
      this.readyState = 3;
      this.onclose();
      this.dispatchEvent(new Event("close"));
    };
    receive = (type, data) => this.onmessage({ data: JSON.stringify({ type, data }) });
    send = (message) => this.sent.push(message);
  }
  const schedule = (callback, delay) => {
    timerId += 1;
    timers.set(timerId, { callback, delay });
    return timerId;
  };
  const clearTimer = (id) => timers.delete(id);
  const getToken = () => ({ accessToken: "test-token" });
  setActivePinia(createPinia());
  const source = withoutImports(readSource("../../src/stores/lisWebSocket.js")).replace("export const useLisWebSocket", "const useLisWebSocket");
  const useStore = new Function("ref", "defineStore", "getToken", "host", "scanNodeTimeout", "WebSocket", "setTimeout", "clearTimeout", "setInterval", "clearInterval", source + "\nreturn useLisWebSocket;")(
    Vue.ref, defineStore, getToken, "http://example.test/", () => { scanCalls += 1; return scan(); }, MockSocket, schedule, clearTimer, schedule, clearTimer
  );
  const clientSource = withoutImports(readSource("../../src/utils/ws.js")).replace("export default WebSocketClient;", "return WebSocketClient;");
  const GroupClient = new Function("getToken", "host", "WebSocket", "setTimeout", "clearTimeout", "setInterval", "clearInterval", clientSource)(
    getToken, "http://example.test/", MockSocket, schedule, clearTimer, schedule, clearTimer
  );
  return { store: useStore(), sockets, timers, GroupClient, scanCalls: () => scanCalls };
};

// 首次成功及重连成功都扫描，重复成功消息不重复扫描。
test("global URL has no parameters, uses token, sends heartbeat and scans after success", async () => {
  const env = createEnvironment();
  const { store, sockets, timers } = env;
  store.start();
  store.start();
  assert.equal(sockets.length, 1);
  assert.equal(sockets[0].url, "ws://example.test/lis/ws/global");
  assert.deepEqual(sockets[0].protocols, ["test-token"]);
  sockets[0].open();
  [...timers.values()][0].callback();
  assert.deepEqual(sockets[0].sent, ["ping"]);
  assert.equal(env.scanCalls(), 0);
  sockets[0].receive("CONNECT_SUCCESS");
  sockets[0].receive("CONNECT_SUCCESS");
  await flush();
  assert.equal(env.scanCalls(), 1);
  sockets[0].finishClose();
  const [id, reconnect] = [...timers.entries()][0];
  assert.equal(reconnect.delay, 3000);
  timers.delete(id);
  reconnect.callback();
  sockets[1].open();
  sockets[1].receive("CONNECT_SUCCESS");
  await flush();
  assert.equal(env.scanCalls(), 2);
  store.reset();
  sockets[1].finishClose();
  assert.equal(timers.size, 0);
});

// 两条连接互不控制生命周期，旧检验组消息无需新增载荷字段。
test("global connection coexists with original group messages and survives group closure", async () => {
  const { store, sockets, GroupClient } = createEnvironment();
  let reminders = 0;
  let updates = 0;
  store.subscribe(() => { reminders += 1; });
  store.start();
  const group = new GroupClient({ testGroupId: 12, handlers: { GENERAL_DATA_UPDATE: () => { updates += 1; } } });
  assert.equal(sockets[1].url, "ws://example.test/lis/ws?testGroupId=12");
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 1 }] });
  sockets[1].receive("GENERAL_DATA_UPDATE");
  await flush();
  assert.equal(reminders, 1);
  assert.equal(updates, 1);
  group.close();
  sockets[1].finishClose();
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 2 }] });
  await flush();
  assert.equal(reminders, 2);
  assert.equal(sockets[0].readyState, 0);
  store.reset();
  sockets[0].finishClose();
});

test("scan filters membership and ignores responses after logout", async () => {
  let complete;
  const { store, sockets } = createEnvironment(() => new Promise((resolve) => { complete = resolve; }));
  const groups = [];
  store.subscribe((data) => groups.push(...data.records.map((record) => record.testGroupId)));
  store.start();
  sockets[0].receive("CONNECT_SUCCESS");
  complete({ code: 200, data: { records: [{ id: 101, testGroupId: 12, inMyGroup: true }, { id: 205, testGroupId: 15, inMyGroup: false }] } });
  await flush();
  assert.deepEqual(groups, [12]);
  sockets[0].finishClose();
  store.start();
  sockets[1].receive("CONNECT_SUCCESS");
  store.reset();
  complete({ code: 200, data: { records: [{ id: 300, testGroupId: 99, inMyGroup: true }] } });
  await flush();
  assert.deepEqual(groups, [12]);
  sockets[1].finishClose();
});

test("logout cancels reconnect and new login waits for old socket closure", async () => {
  const { store, sockets, timers } = createEnvironment();
  store.start();
  sockets[0].finishClose();
  assert.equal(timers.size, 1);
  store.reset();
  assert.equal(timers.size, 0);
  store.start();
  store.reset();
  store.start();
  assert.equal(sockets.length, 2);
  sockets[1].receive("NODE_TIMEOUT", {});
  sockets[1].finishClose();
  assert.equal(sockets.length, 3);
  store.reset();
  sockets[2].finishClose();
});

// 浏览器已更新 CLOSED、但旧 close 回调尚未执行时，新登录仍可正常接收。
test("new login before old close callback does not suppress the new socket", async () => {
  const { store, sockets, timers } = createEnvironment();
  let reminders = 0;
  store.subscribe(() => { reminders += 1; });
  store.start();
  store.reset();
  sockets[0].readyState = 3;
  store.start();
  sockets[0].finishClose();
  sockets[1].open();
  sockets[1].receive("NODE_TIMEOUT", { records: [{ id: 1 }] });
  await flush();
  assert.equal(reminders, 1);
  assert.equal(timers.size, 1);
  store.reset();
  sockets[1].finishClose();
});

// 使用真实 Vue 响应式队列，接口返回时机由测试控制。
const createReminder = (store, request) => {
  const scope = Vue.effectScope();
  const disposers = [];
  const { descriptor } = parse(readSource("../../src/components/NodeTimeoutReminder/index.vue"));
  const source = withoutImports(descriptor.scriptSetup.content);
  const state = scope.run(() => new Function("computed", "ref", "watch", "onBeforeUnmount", "useLisWebSocket", "markPushed", source + "\nreturn { records, visible, submitting, errorMessage, receiveTimeout, confirmReminder };")(
    Vue.computed, Vue.ref, Vue.watch, (callback) => disposers.push(callback), () => store, request
  ));
  return { ...state, dispose: () => { disposers.forEach((callback) => callback()); scope.stop(); } };
};

test("latest WS snapshot replaces old rows and empty snapshot waits for user confirmation", async () => {
  const { store, sockets } = createEnvironment();
  let requests = 0;
  const reminder = createReminder(store, async () => { requests += 1; return { code: 200 }; });
  store.start();
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 101 }, { id: 102, overtimeMinutes: 1 }] });
  await flush();
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 102, overtimeMinutes: 10 }, { id: 103 }] });
  await flush();
  assert.deepEqual(reminder.records.value.map((record) => record.id), [102, 103]);
  assert.equal(reminder.records.value[0].overtimeMinutes, 10);
  sockets[0].receive("NODE_TIMEOUT", { records: [] });
  await flush();
  assert.equal(reminder.records.value.length, 0);
  assert.equal(reminder.visible.value, true);
  await reminder.confirmReminder();
  assert.equal(requests, 0);
  assert.equal(reminder.visible.value, false);
  store.reset();
  sockets[0].finishClose();
  reminder.dispose();
});

test("late scan response cannot overwrite a newer WS snapshot including an empty one", async () => {
  let complete;
  const { store, sockets } = createEnvironment(() => new Promise((resolve) => { complete = resolve; }));
  const reminder = createReminder(store, async () => ({ code: 200 }));
  store.start();
  reminder.receiveTimeout({ records: [{ id: 101 }] });
  sockets[0].receive("CONNECT_SUCCESS");
  sockets[0].receive("NODE_TIMEOUT", { records: [] });
  complete({ code: 200, data: { records: [{ id: 101, inMyGroup: true }] } });
  await flush();
  assert.equal(reminder.visible.value, true);
  assert.equal(reminder.records.value.length, 0);
  store.reset();
  sockets[0].finishClose();
  reminder.dispose();
});

test("scan with no member records refreshes the list without closing an existing reminder", async () => {
  const { store, sockets } = createEnvironment(async () => ({ code: 200, data: { records: [{ id: 205, inMyGroup: false }] } }));
  const reminder = createReminder(store, async () => ({ code: 200 }));
  store.start();
  reminder.receiveTimeout({ records: [{ id: 101 }] });
  assert.equal(reminder.visible.value, true);
  sockets[0].receive("CONNECT_SUCCESS");
  await flush();
  assert.equal(reminder.visible.value, true);
  assert.equal(reminder.records.value.length, 0);
  store.reset();
  sockets[0].finishClose();
  reminder.dispose();
});

test("scan and merged WS batch confirmation preserves arrivals during submission", async () => {
  const requests = [];
  let complete;
  const { store, sockets } = createEnvironment(async () => ({
    code: 200, data: { records: [{ id: 101, testGroupId: 12, testGroupName: "生化组", inMyGroup: true, overtimeMinutes: 1 }, { id: 102, testGroupId: 15, testGroupName: "微生物组", inMyGroup: true }] }
  }));
  const reminder = createReminder(store, (body) => {
    requests.push(body);
    return new Promise((resolve) => { complete = resolve; });
  });
  store.start();
  sockets[0].receive("CONNECT_SUCCESS");
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 101, testGroupId: 12, testGroupName: "生化组", overtimeMinutes: 5 }, { id: 102, testGroupId: 15, testGroupName: "微生物组" }] });
  await flush();
  assert.deepEqual(reminder.records.value.map((record) => record.id), [101, 102]);
  assert.equal(reminder.records.value[0].testGroupName, "生化组");
  assert.equal(reminder.records.value[1].testGroupName, "微生物组");
  const confirmation = reminder.confirmReminder();
  await reminder.confirmReminder();
  assert.deepEqual(requests, [{ ids: [101, 102] }]);
  sockets[0].receive("NODE_TIMEOUT", { records: [{ id: 103, testGroupId: 15 }, { id: 101, testGroupId: 12, overtimeMinutes: 10 }] });
  await flush();
  complete({ code: 200 });
  await confirmation;
  assert.deepEqual(reminder.records.value.map((record) => record.id), [103]);
  assert.equal(reminder.visible.value, true);
  reminder.receiveTimeout({ records: [{ id: 101, testGroupId: 12 }, { id: 102, testGroupId: 15 }, { id: 103, testGroupId: 15 }] });
  assert.equal(reminder.records.value.length, 1);
  const next = reminder.confirmReminder();
  assert.deepEqual(requests.at(-1), { ids: [103] });
  complete({ code: 200 });
  await next;
  assert.equal(reminder.visible.value, false);
  store.reset();
  sockets[0].finishClose();
  reminder.dispose();
});

test("failure keeps the batch; logout ignores old confirmation responses", async () => {
  const { store, sockets } = createEnvironment();
  let fail = true;
  let complete;
  const reminder = createReminder(store, () => {
    if (fail) return Promise.reject(new Error("offline"));
    return new Promise((resolve) => { complete = resolve; });
  });
  store.start();
  reminder.receiveTimeout({ records: [{ id: 101, testGroupId: 12 }, { id: 102, testGroupId: 15 }] });
  await reminder.confirmReminder();
  assert.deepEqual(reminder.records.value.map((record) => record.id), [101, 102]);
  assert.equal(reminder.visible.value, true);
  assert.ok(reminder.errorMessage.value);
  fail = false;
  const stale = reminder.confirmReminder();
  store.reset();
  sockets[0].finishClose();
  store.start();
  reminder.receiveTimeout({ records: [{ id: 101, testGroupId: 12 }] });
  complete({ code: 200 });
  await stale;
  assert.equal(reminder.records.value[0].id, 101);
  store.reset();
  sockets[1].finishClose();
  reminder.dispose();
});

test("reminder keyboard handlers stop bubbling to document sample shortcuts", () => {
  const { descriptor } = parse(readSource("../../src/components/NodeTimeoutReminder/index.vue"));
  // 仅验证实际模板生成的事件处理器，不挂载整个业务页面。
  const vueForRender = { ...Vue, resolveComponent: (name) => ({ name, render: () => null }) };
  const renderWithoutComponents = new Function("Vue", compile(descriptor.template.content, { mode: "function" }).code)(vueForRender);
  const vnode = renderWithoutComponents({ visible: true, records: [{ id: 1 }], submitting: false, errorMessage: "", confirmReminder: () => {} }, []);
  for (const name of ["onKeydown", "onKeyup"]) {
    let stopped = false;
    vnode.props[name]({ key: "ArrowDown", stopPropagation: () => { stopped = true; } });
    assert.equal(stopped, true);
  }
});

test("Vue files parse and compile without running a project build", () => {
  ["../../src/App.vue", "../../src/views/ybjy/index.vue", "../../src/components/NodeTimeoutReminder/index.vue"].forEach((path) => {
    const { descriptor, errors } = parse(readSource(path));
    assert.deepEqual(errors, []);
    const script = compileScript(descriptor, { id: path });
    const template = compileTemplate({ source: descriptor.template.content, filename: path, id: path, compilerOptions: { bindingMetadata: script.bindings } });
    assert.deepEqual(template.errors, []);
  });
});
