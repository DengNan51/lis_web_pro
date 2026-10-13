import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computed, ref } from "vue";
import { parse, compileScript, compileTemplate } from "@vue/compiler-sfc";
import { timeoutNodes, isNodeTimeoutConfig, parseTimeoutRules, stringifyTimeoutRules } from "../../src/views/xtsz/jcsjsz/xtcssz/components/nodeTimeoutConfig.js";

const basePath = "../../src/views/xtsz/jcsjsz/xtcssz/components/";
// 用真实 Vue 响应式状态验证弹窗草稿和参数回写，不调用业务接口。
const createEditor = (modelValue, disabled = false) => {
  const props = ref({ modelValue, disabled, groupName: "生化组" });
  const emitted = [];
  const { descriptor } = parse(readFileSync(new URL(`${basePath}NodeTimeoutConfig.vue`, import.meta.url), "utf8"));
  const source = descriptor.scriptSetup.content.replace(/^import .*;\r?\n/gm, "");
  const model = computed({ get: () => props.value.modelValue, set: (value) => emitted.push(["update:modelValue", value]) });
  const editor = new Function("computed", "ref", "defineProps", "defineModel", "timeoutNodes", "parseTimeoutRules", "stringifyTimeoutRules", source + "\nreturn { visible, rows, summary, invalidConfig, errorMessage, openDialog, confirmConfig, addRule, removeRule, reconfigure, getEndNodes, isCombinationUsed, changeStartNode };")(
    computed, ref, () => props.value, () => model, timeoutNodes, parseTimeoutRules, stringifyTimeoutRules
  );
  return { ...editor, props, emitted };
};

test("recognizes only the two timeout codes and accepts all 22 documented combinations", () => {
  assert.equal(isNodeTimeoutConfig("cgjy_048"), true);
  assert.equal(isNodeTimeoutConfig("wswjy_052"), true);
  assert.equal(isNodeTimeoutConfig("cgjy_012"), false);
  const config = {
    apply_to_accept: 1, sample_to_accept: 2, inspect_to_accept: 3, sign_to_accept: 4,
    apply_to_first_review: 5, sample_to_first_review: 6, inspect_to_first_review: 7, sign_to_first_review: 8, accept_to_first_review: 9,
    apply_to_final_review: 10, sample_to_final_review: 11, inspect_to_final_review: 12, sign_to_final_review: 13, accept_to_final_review: 14, first_review_to_final_review: 15,
    apply_to_instrument: 16, sample_to_instrument: 17, inspect_to_instrument: 18, sign_to_instrument: 19, accept_to_instrument: 20,
    instrument_to_first_review: 21, instrument_to_final_review: 22
  };
  const rows = parseTimeoutRules(JSON.stringify(config));
  assert.equal(rows.length, 22);
  assert.deepEqual(JSON.parse(stringifyTimeoutRules(rows)), config);
  assert.deepEqual(parseTimeoutRules("{}"), []);
  assert.equal(stringifyTimeoutRules([]), "{}");
});

test("rejects malformed JSON, unknown or reversed nodes, noninteger minutes and duplicate rows", () => {
  for (const value of ["", "{", "null", "[]", "1", '{"apply_to_sample":1}', '{"accept_to_sign":1}', '{"unknown_to_accept":1}', '{"sample_to_accept_to_accept":1}', '{"instrument_to_accept":1}', '{"first_review_to_instrument":1}', '{"instrument_to_instrument":1}']) {
    assert.throws(() => parseTimeoutRules(value));
  }
  for (const minutes of [0, -1, 1.5, "30", null, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => parseTimeoutRules(JSON.stringify({ sample_to_accept: minutes })));
  }
  const row = { startNodeCode: "sample", endNodeCode: "accept", maxMinutes: 60 };
  assert.throws(() => stringifyTimeoutRules([row, row]), /重复/);
});

test("editing and cancelling keeps original value; confirm emits validated JSON only", () => {
  const editor = createEditor('{"sample_to_accept":60}');
  assert.equal(editor.summary.value, "已配置 1 项");
  editor.openDialog();
  editor.rows.value[0].maxMinutes = 90;
  editor.visible.value = false;
  assert.equal(editor.props.value.modelValue, '{"sample_to_accept":60}');
  assert.deepEqual(editor.emitted, []);
  editor.openDialog();
  assert.equal(editor.rows.value[0].maxMinutes, 60);
  editor.addRule();
  editor.confirmConfig();
  assert.equal(editor.visible.value, true);
  assert.deepEqual(editor.emitted, []);
  editor.removeRule(1);
  editor.rows.value[0].maxMinutes = 90;
  editor.confirmConfig();
  assert.deepEqual(editor.emitted, [["update:modelValue", '{"sample_to_accept":90}']]);
  assert.equal(editor.visible.value, false);
});

test("invalid existing config requires explicit reconfiguration and common group is disabled", () => {
  const editor = createEditor('{"unknown_to_accept":30}');
  editor.openDialog();
  assert.equal(editor.invalidConfig.value, true);
  assert.equal(editor.summary.value, "配置格式错误");
  editor.confirmConfig();
  assert.deepEqual(editor.emitted, []);
  editor.reconfigure();
  editor.confirmConfig();
  assert.deepEqual(editor.emitted, [["update:modelValue", "{}"]]);
  const common = createEditor("{}", true);
  common.openDialog();
  assert.equal(common.visible.value, false);
  common.confirmConfig();
  assert.deepEqual(common.emitted, []);
});

test("end node choices follow process order and changing start clears invalid or duplicate endpoints", () => {
  const editor = createEditor('{"sample_to_accept":60,"inspect_to_accept":30}');
  editor.openDialog();
  assert.deepEqual(editor.getEndNodes("first_review").map((node) => node.code), ["final_review"]);
  assert.deepEqual(editor.getEndNodes("accept").map((node) => node.code), ["instrument", "first_review", "final_review"]);
  assert.deepEqual(editor.getEndNodes("instrument").map((node) => node.code), ["first_review", "final_review"]);
  assert.equal(editor.isCombinationUsed("inspect", "accept", 0), true);
  editor.rows.value[0].startNodeCode = "inspect";
  editor.changeStartNode(editor.rows.value[0], 0);
  assert.equal(editor.rows.value[0].endNodeCode, "");
  editor.rows.value[1].startNodeCode = "first_review";
  editor.changeStartNode(editor.rows.value[1], 1);
  assert.equal(editor.rows.value[1].endNodeCode, "");
});

test("existing page save payload stays unchanged and invalid group config blocks submission", async () => {
  for (const filename of ["Cgjy.vue", "Wswjy.vue"]) {
    const source = readFileSync(new URL(basePath + filename, import.meta.url), "utf8");
    const saveSource = source.slice(source.indexOf("const handleSaveSettings ="), source.indexOf("onMounted(() =>"));
    const currentGroup = ref({ id: 12 });
    const settingsList = ref([{ id: 1, paramCode: "cgjy_048", paramValue: "{", inputDescription: "说明" }, { id: 2, paramCode: "other", paramValue: "plain text", inputDescription: "" }]);
    const requests = [];
    const messages = [];
    const save = new Function("currentGroup", "settingsList", "isNodeTimeoutConfig", "parseTimeoutRules", "getParamsValue", "ElMessage", saveSource + "\nreturn handleSaveSettings;")(
      currentGroup, settingsList, isNodeTimeoutConfig, parseTimeoutRules,
      async (payload) => { requests.push(payload); return { code: 200 }; },
      { warning: (message) => messages.push(message), success: () => {}, error: () => {} }
    );
    await save();
    assert.equal(requests.length, 0);
    assert.equal(messages.length, 1);
    settingsList.value[0].paramValue = '{"sample_to_accept":60}';
    await save();
    assert.deepEqual(requests[0], [{ id: 1, paramValue: '{"sample_to_accept":60}', inputDescription: "说明" }, { id: 2, paramValue: "plain text", inputDescription: "" }]);
    currentGroup.value = { isCommon: true };
    settingsList.value[0].paramValue = "";
    await save();
    assert.equal(requests.length, 2);
    assert.equal(requests[1][0].paramValue, "");
  }
});

test("both parameter pages and the shared editor compile without a project build", () => {
  for (const filename of ["Cgjy.vue", "Wswjy.vue", "NodeTimeoutConfig.vue"]) {
    const source = readFileSync(new URL(basePath + filename, import.meta.url), "utf8");
    const { descriptor, errors } = parse(source);
    assert.deepEqual(errors, []);
    const script = compileScript(descriptor, { id: filename });
    const template = compileTemplate({ source: descriptor.template.content, filename, id: filename, compilerOptions: { bindingMetadata: script.bindings } });
    assert.deepEqual(template.errors, []);
  }
});
