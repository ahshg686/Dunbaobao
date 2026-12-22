const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {setTimeout: delay} = require('node:timers/promises');

// 最小 DOM：只实现登录模块用到的节点操作，不解析 HTML，也不访问网络。
function createElement(tag = 'div') {
  const classes = new Set();
  const el = {
    tagName: String(tag).toUpperCase(), children: [], attributes: {}, textContent: '', value: '',
    checked: false, disabled: false, hidden: false, type: '', placeholder: '', maxLength: 0,
    inputMode: '', focused: false, clicks: 0, dataset: {}, style: {}, href: '', src: '', id: '',
    append(...kids) { el.children.push(...kids); },
    replaceChildren(...kids) { el.children = kids; },
    setAttribute(key, value) { el.attributes[key] = String(value); el[key] = String(value); },
    getAttribute(key) { return el.attributes[key]; },
    focus() { el.focused = true; },
    click() { el.clicks += 1; },
    addEventListener() {},
    querySelector(selector) { el.found ??= {}; return el.found[selector] ??= createElement(selector); },
    querySelectorAll() { return []; },
    closest() { return null; },
    insertBefore(node) { el.children.push(node); return node; },
    remove() {},
  };
  Object.defineProperty(el, 'className', {
    get: () => [...classes].join(' '),
    set: value => {
      classes.clear();
      String(value).split(/\s+/).filter(Boolean).forEach(name => classes.add(name));
    },
  });
  el.classList = {
    toggle(name, on) {
      const want = on === undefined ? !classes.has(name) : !!on;
      if (want) classes.add(name); else classes.delete(name);
      return want;
    },
    add: name => classes.add(name),
    remove: name => classes.delete(name),
    contains: name => classes.has(name),
  };
  return el;
}

function createDocument() {
  const nodes = {};
  return {createElement, querySelector: key => nodes[key] ??= createElement('div')};
}

function createClock() {
  let now = 0, seq = 0;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) { const id = ++seq; tasks.set(id, {fn, at: now + ms}); return id; },
    clearTimeout(id) { tasks.delete(id); },
    advance(ms) {
      now += ms;
      for (let guard = 0; guard < 1000; guard += 1) {
        const due = [...tasks].filter(([, task]) => task.at <= now);
        if (!due.length) break;
        for (const [id] of due) {
          const task = tasks.get(id);
          tasks.delete(id);
          task.fn();
        }
      }
      return now;
    },
    get now() { return now; },
  };
}

const document = createDocument();
const sandbox = {
  document, console,
  setTimeout, clearTimeout, setInterval, clearInterval,
  URL, URLSearchParams, crypto: globalThis.crypto,
  navigator: {onLine: true},
  location: {hostname: 'example.test', search: '', href: 'https://example.test/', reload() { sandbox.reloaded = (sandbox.reloaded || 0) + 1; }},
};
sandbox.addEventListener = () => {};
sandbox.removeEventListener = () => {};
sandbox.dispatchEvent = () => true;
sandbox.Event = class { constructor(type) { this.type = type; } };
sandbox.CustomEvent = sandbox.Event;
sandbox.AbortController = globalThis.AbortController;
sandbox.AbortSignal = globalThis.AbortSignal;
sandbox.requestAnimationFrame = fn => setTimeout(fn, 0);
sandbox.cancelAnimationFrame = id => clearTimeout(id);
sandbox.matchMedia = () => ({matches: false, addEventListener() {}});
sandbox.getComputedStyle = () => ({getPropertyValue: () => ''});
sandbox.document.addEventListener = () => {};
sandbox.document.hidden = false;
sandbox.document.body = createElement('body');
sandbox.window = sandbox;
const auth = vm.runInNewContext(
  fs.readFileSync('catalog.js', 'utf8') + '\n' + fs.readFileSync('app.js', 'utf8') +
    '\n;({setupAuth,authCheck,authRequest,studyBody})', sandbox);

const names = {sms: '手机号', email: '邮箱'};
const settle = () => delay(5);

function parts(box) {
  const [status, tabs, form, manage] = box.children;
  return {status, tabs, form, manage};
}
function field(row) {
  return row.children[0].children[1];
}
function panel(box) {
  const {form} = parts(box);
  return {send: form.children[2], submit: form.children[4], note: form.children[5],
    target: field(form.children[0]), agree: form.children[1].children[0].children[0],
    code: field(form.children[3])};
}
function recorder(handler) {
  const calls = [];
  const api = async (action, body, path) => {
    calls.push({action, body, path});
    return handler(action, body, path);
  };
  api.calls = calls;
  return api;
}
const sends = api => api.calls.filter(call => call.action === 'send').length;
function hooks(api, clock) {
  return {api, setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout,
    confirm: () => true, reload() {}, online: () => true};
}

(async () => {
  // 1. 两个通道都未开通
  let box = createElement();
  let api = recorder(() => ({channels: [], linked: [], canBind: false}));
  await auth.setupAuth(box, hooks(api, createClock()));
  let ui = parts(box);
  assert.match(ui.status.textContent, /筹备中/);
  assert.equal(ui.tabs.children.length, 2);
  assert(ui.tabs.children.every(button => button.disabled === true), '未开通通道按钮应禁用');
  assert(ui.tabs.children.every(button => /待开通/.test(button.textContent)));
  assert.equal(ui.form.children.length, 0);
  console.log('未开通通道提示正常');

  // 2. 只有一个通道可用：自动选中，未开通的按钮禁用
  box = createElement();
  api = recorder(() => ({channels: ['email'], linked: [], canBind: false}));
  await auth.setupAuth(box, hooks(api, createClock()));
  ui = parts(box);
  assert.equal(ui.tabs.children.length, 2);
  assert.equal(ui.tabs.children[0].textContent, '手机号 · 待开通');
  assert.equal(ui.tabs.children[0].disabled, true);
  assert.equal(ui.tabs.children[1].textContent, '邮箱');
  assert.equal(ui.tabs.children[1].disabled, false);
  assert.equal(ui.tabs.getAttribute('role'), 'group');
  assert.equal(ui.tabs.getAttribute('aria-label'), '选择验证方式');
  assert.equal(panel(box).target.type, 'email');
  assert.equal(panel(box).target.getAttribute('aria-describedby'), 'authNote');
  assert.equal(panel(box).note.getAttribute('role'), 'status');
  assert.equal(panel(box).note.getAttribute('aria-live'), 'polite');
  console.log('单通道自动选中与无障碍属性正常');

  // 3. 手机号通道：格式校验拦截，不发请求
  box = createElement();
  api = recorder(() => ({channels: ['sms'], linked: [], canBind: false}));
  let clock = createClock();
  await auth.setupAuth(box, hooks(api, clock));
  let view = panel(box);
  view.target.value = '12345';
  view.agree.checked = true;
  view.send.onclick();
  await settle();
  assert.equal(sends(api), 0, '非法手机号不应发出请求');
  assert.match(view.note.textContent, /11 位中国大陆手机号/);
  assert.equal(view.target.getAttribute('aria-invalid'), 'true');
  console.log('手机号格式校验与 aria-invalid 正常');

  // 4. 未勾选监护人授权时拦截
  view.target.value = '13800138000';
  view.agree.checked = false;
  view.send.onclick();
  await settle();
  assert.equal(sends(api), 0);
  assert.match(view.note.textContent, /监护人/);
  console.log('监护人授权校验正常');

  // 5. 发送成功，重复点击只发一次；进入 60 秒倒计时
  api = recorder(action => action === 'status'
    ? {channels: ['sms'], linked: [], canBind: false} : {nonce: 'n-1'});
  box = createElement();
  clock = createClock();
  await auth.setupAuth(box, hooks(api, clock));
  view = panel(box);
  view.target.value = '13800138000';
  view.agree.checked = true;
  view.send.onclick();
  view.send.onclick();
  view.send.onclick();
  await settle();
  assert.equal(api.calls.filter(call => call.action === 'send').length, 1, '重复点击只发一次');
  const sent = api.calls.find(call => call.action === 'send');
  assert.equal(sent.body.channel, 'sms');
  assert.equal(sent.body.consent, true);
  assert.equal(sent.body.purpose, 'login');
  assert.equal(view.submit.disabled, false);
  assert.equal(view.send.disabled, true);
  assert.match(view.note.textContent, /5 分钟有效/);
  assert.match(view.send.textContent, /秒后重发/);
  console.log('发送成功、去重与倒计时正常');

  // 6. 验证码 5 分钟后过期，过期后不再发请求
  clock.advance(301000);
  assert.equal(view.submit.disabled, true);
  assert.match(view.note.textContent, /已过期/);
  view.code.value = '123456';
  view.submit.onclick();
  await settle();
  assert.equal(api.calls.filter(call => call.action === 'verify').length, 0, '过期后不应提交');
  console.log('验证码过期拦截正常');

  // 7. 重新获取后可验证，参数完整；登录成功后刷新面板
  let signedIn = false;
  api = recorder(action => {
    if (action === 'status') {
      return {channels: ['sms'], linked: signedIn ? ['sms'] : [], canBind: signedIn};
    }
    if (action === 'send') return {nonce: 'n-2'};
    signedIn = true;
    return {ok: true};
  });
  box = createElement();
  clock = createClock();
  await auth.setupAuth(box, hooks(api, clock));
  view = panel(box);
  view.target.value = '13800138000';
  view.agree.checked = true;
  view.send.onclick();
  await settle();
  view.code.value = '123456';
  view.submit.onclick();
  await settle();
  const verify = api.calls.find(call => call.action === 'verify');
  assert.deepEqual(
    {channel: verify.body.channel, consent: verify.body.consent, purpose: verify.body.purpose,
      nonce: verify.body.nonce, code: verify.body.code, target: verify.body.target},
    {channel: 'sms', consent: true, purpose: 'login', nonce: 'n-2', code: '123456',
      target: '13800138000'}, '验证参数应与申请验证码时一致');
  assert.match(parts(box).status.textContent, /已登录/);
  console.log('验证参数与登录后面板正常');

  // 8. 已登录时绑定另一通道，使用 bind 用途
  api = recorder(action => action === 'status'
    ? {channels: ['sms', 'email'], linked: ['sms'], canBind: true}
    : action === 'send' ? {nonce: 'n-3'} : {ok: true});
  box = createElement();
  await auth.setupAuth(box, hooks(api, createClock()));
  ui = parts(box);
  assert.equal(ui.tabs.children.length, 1, '已绑定通道不再显示');
  assert.equal(ui.tabs.children[0].textContent, '绑定邮箱');
  assert.equal(ui.form.children.length, 0, '绑定需要学生主动选择通道');
  ui.tabs.children[0].onclick();
  assert.equal(ui.form.children.length > 0, true);
  assert.equal(panel(box).submit.textContent, '确认绑定');
  view = panel(box);
  view.target.value = 'kid@example.com';
  view.agree.checked = true;
  view.send.onclick();
  await settle();
  view.code.value = '654321';
  view.submit.onclick();
  await settle();
  assert.equal(api.calls.find(call => call.action === 'verify').body.purpose, 'bind');
  console.log('绑定第二通道正常');

  // 9. 弱网与断网提示使用中文，服务端错误原样透出
  sandbox.navigator.onLine = false;
  sandbox.fetch = async () => { throw Object.assign(new TypeError('Failed to fetch'), {name: 'TypeError'}); };
  await assert.rejects(auth.authRequest('status'), /网络未连接/);
  sandbox.navigator.onLine = true;
  await assert.rejects(auth.authRequest('status'), /网络连接异常/);
  sandbox.fetch = async () => ({ok: false, json: async () => ({error: '验证码错误或已失效'})});
  await assert.rejects(auth.authRequest('verify', {code: '000000'}), /验证码错误或已失效/);
  sandbox.fetch = async () => ({ok: true, json: async () => { throw Error('bad json'); }});
  await assert.rejects(auth.authRequest('status'), /服务器返回异常/);
  console.log('断网、超时与错误透出正常');

  // 10. 换设备读取同一份存档：只带设备标识和版本号
  assert.deepEqual(JSON.parse(JSON.stringify(auth.studyBody({device: 'dev-1', revision: 'r-9'}, {data: {daily: {}}}))),
    {device: 'dev-1', revision: 'r-9', data: {daily: {}}});
  assert.deepEqual(JSON.parse(JSON.stringify(auth.studyBody(undefined, {consent: true}))),
    {consent: true});
  console.log('存档请求字段正常');

  // 11. 登录模块不写浏览器存储，不在前端保存联系方式与验证码
  assert(!/localStorage|sessionStorage|document\.cookie/.test(auth.setupAuth.toString()),
    '登录表单不得写入浏览器存储');
  assert(!/localStorage|sessionStorage|document\.cookie/.test(auth.authRequest.toString()));
  console.log('无本地存储与验证码留存');

  console.log('验证码登录的无障碍、弱网、过期、去重与存档读取检查通过');
  process.exit(0);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
