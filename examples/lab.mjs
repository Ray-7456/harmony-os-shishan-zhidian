// 纯内存教学模型。刻意保留错误对照，不连接设备、文件系统或模型服务。
import assert from 'node:assert/strict';

function trial(label, run) {
  run();
  console.log('PASS  ' + label);
}

trial('E1  删除没有生效，不能直接接收下一篇输入', () => {
  function switchEditor(verify, veto) {
    let editor = { text: '红桥' };
    const previous = editor;
    if (!veto) editor.text = '';
    if (verify && editor.text !== '') editor = { text: '' };
    editor.text += '白塔';
    return [editor.text, editor === previous];
  }
  assert.deepEqual(switchEditor(false, true), ['红桥白塔', true]);
  assert.deepEqual(switchEditor(true, true), ['白塔', false]);
  assert.deepEqual(switchEditor(true, false), ['白塔', true]);
});

trial('E2  预编辑不落盘，英文和确认输入均可落盘', () => {
  const preview = { temporary: true, text: 'n' };
  const english = { temporary: false, text: 'n' };
  const chosen = { temporary: false, text: '你' };
  function save(events, isolate) {
    return events.filter(e => !isolate || !e.temporary).map(e => e.text).join('');
  }
  assert.equal(save([preview], false), 'n');
  assert.equal(save([preview], true), '');
  assert.equal(save([preview, chosen], true), '你');
  assert.equal(save([english], true), 'n');
});

trial('F2  忽略旧成功通知不能撤销已经发生的旧写入', () => {
  function run(order) {
    let disk = 0;
    let confirmed = 0;
    for (const version of order) {
      disk = version;
      if (version > confirmed) confirmed = version;
    }
    return { disk, confirmed };
  }
  assert.deepEqual(run([2, 1]), { disk: 1, confirmed: 2 });
  assert.deepEqual(run([1, 2]), { disk: 2, confirmed: 2 });
});

trial('P1  同名前缀、派生来源和权限变更', () => {
  // 合成库内的 ID 已经唯一，路径已规范化。用空数组表示丢失来源的派生内容。
  const notes = new Map([
    ['A', { path: '课程/周一', body: 'LIME-41' }],
    ['B', { path: '课程备份/周一', body: 'BLUE-82' }],
    ['C', { path: '公开/摘要', body: 'C', sources: ['A', 'B'] }],
    ['D', { path: '公开/卡片', body: 'D', sources: ['C'] }],
    ['E', { path: '公开/旧回答', body: 'E', sources: [] }],
    ['F', { path: '公开/环', body: 'F', sources: ['F'] }]
  ]);
  const blocked = new Set();
  const sent = [];
  function allowed(id, ancestors = new Set()) {
    const note = notes.get(id);
    if (!note || ancestors.has(id)) return false;
    for (const folder of blocked) {
      if (note.path === folder || note.path.startsWith(folder + '/')) return false;
    }
    if (!note.sources) return true;
    const branch = new Set(ancestors).add(id);
    return note.sources.length > 0 && note.sources.every(source => allowed(source, branch));
  }
  function send(ids) {
    if (ids.length && ids.every(id => allowed(id))) {
      sent.push(ids.map(id => notes.get(id).body));
    }
  }
  const stalePreview = allowed('D');
  blocked.add('课程');
  assert.equal(stalePreview, true);
  assert.equal(notes.get('B').path.startsWith('课程'), true);
  for (const id of ['A', 'C', 'D', 'E', 'F', 'missing']) send([id]);
  send(['B', 'D']);
  assert.equal(sent.length, 0);
  send(['B']);
  assert.deepEqual(sent, [['BLUE-82']]);
});

trial('T3  同一篇重新打开也会收到旧请求', () => {
  const current = { id: '甲', session: 3 };
  const arrivals = [{ ...current, result: '新' }, { id: '甲', session: 1, result: '旧' }];
  function render(checkSession) {
    let text = '';
    for (const reply of arrivals) {
      if (reply.id !== current.id || (checkSession && reply.session !== current.session)) continue;
      text = reply.result;
    }
    return text;
  }
  assert.equal(render(false), '旧');
  assert.equal(render(true), '新');
});

trial('E4  英文样本会掩盖字节与码元的错位', () => {
  for (const [prefix, bytes, units] of [['AB', 2, 2], ['中A', 4, 2], ['中🌊A', 8, 4]]) {
    assert.equal(Buffer.byteLength(prefix, 'utf8'), bytes);
    assert.equal(prefix.length, units);
    const text = prefix + '后续还有文字';
    const insert = at => text.slice(0, at) + '新' + text.slice(at);
    assert.equal(insert(units), prefix + '新后续还有文字');
    assert.equal(insert(bytes) === insert(units), bytes === units);
  }
});

trial('W4  已有留白、浮窗和键盘分别对照', () => {
  // 本实验采用一个示例产品的间距策略，数值并非平台要求。
  function extra(fullScreen, keyboard, occupied, existing) {
    if (keyboard || (!fullScreen && occupied === 0)) return 0;
    return Math.max(0, Math.max(28, occupied) + 4 - existing);
  }
  assert.equal(extra(true, false, 0, 12), 20);
  assert.equal(extra(false, false, 42, 12), 34);
  assert.equal(extra(true, false, 0, 36), 0);
  assert.equal(extra(false, false, 0, 12), 0);
  assert.equal(extra(true, true, 42, 12), 0);
});

trial('H5  已执行项全通过仍可能有设备无结果', () => {
  // 模拟报告把分项结果和总览百分比分开提供。保留原值，不猜平台的分母。
  function inspect(finished, shownRate, rows) {
    return {
      waiting: !finished,
      rate: shownRate,
      noResult: rows.filter(row => row === 'platform-error' || row === '--').length,
      warnings: rows.filter(row => row === 'warning').length
    };
  }
  assert.deepEqual(inspect(false, null, []),
    { waiting: true, rate: null, noResult: 0, warnings: 0 });
  assert.deepEqual(inspect(true, 1, ['pass', 'pass', 'platform-error']),
    { waiting: false, rate: 1, noResult: 1, warnings: 0 });
  assert.deepEqual(inspect(true, null, ['pass', 'warning', '--']),
    { waiting: false, rate: null, noResult: 1, warnings: 1 });
});

trial('W6  焦点拒绝要识别已知表示，未知错误继续抛出', () => {
  function handleFocusError(error) {
    if (error?.code === 150003 || error?.code === '150003') return 'rejected';
    throw error;
  }
  for (const code of [150003, '150003']) {
    assert.equal(handleFocusError({ code }), 'rejected');
  }
  for (const error of [{ code: '150003x' }, { code: 150002 }, new Error('unknown')]) {
    assert.throws(() => handleFocusError(error), e => e === error);
  }
});

trial('宫格  同一行图高分别对照大屏标准与适用的折叠设备体检', () => {
  // 已知是单行宫格且两项都适用。两列都以屏高为分母。
  const screen = 1000;
  for (const [height, design, analyzer] of [
    [99, false, false], [100, true, true], [400, true, true],
    [401, true, false], [450, true, false], [500, true, false], [501, false, false]
  ]) {
    const ratio = height / screen;
    assert.equal(ratio >= 0.1 && ratio <= 0.5, design);
    assert.equal(ratio >= 0.1 && ratio <= 0.4, analyzer);
  }
});

trial('点击完成  相同的离手时间，对照响应、完成与旧表', () => {
  const release = 300;
  function compare(firstChange, allPlaceholders) {
    const response = firstChange - release;
    const completion = allPlaceholders - release;
    return [response <= 100, completion <= 900, completion <= 1600];
  }
  assert.deepEqual(compare(400, 1200), [true, true, true]);
  assert.deepEqual(compare(401, 1201), [false, false, true]);
  assert.deepEqual(compare(390, 1300), [true, false, true]);
  assert.deepEqual(compare(390, 1900), [true, false, true]);
  assert.deepEqual(compare(390, 1901), [true, false, false]);
});

trial('E8  同文回传保留撤销落点，真实输入和换篇取消恢复', () => {
  function restore(events, naive = false) {
    let session = 1, interaction = 0;
    const request = { session, interaction, offset: 11 };
    for (const e of events) {
      if (e === 'switch') session++;
      else if (naive || e !== 'echo') interaction++;
    }
    return session === request.session && interaction === request.interaction ? request.offset : null;
  }
  assert.equal(restore(['echo'], true), null);
  assert.equal(restore(['echo']), 11);
  for (const event of ['edit', 'touch', 'compose', 'switch']) {
    assert.equal(restore(['echo', event]), null);
  }
});

trial('W11  恢复回调重取行首，第三种栏宽才暴露漂移', () => {
  const lineStart = (pos, width) => Math.floor(pos / width) * width;
  const original = lineStart(103, 10);
  const restored = lineStart(original, 12);
  assert.equal(restored, 96);
  assert.equal(lineStart(restored, 4), 96);
  assert.equal(lineStart(original, 4), 100);
  // 同样的位置由手势到达，应允许建立新锚点。
  const anchor = (source, pos) => source === 'restore' && pos === restored ? original : pos;
  assert.equal(anchor('drag', 96), 96);
  assert.equal(anchor('restore', 96), 100);
  assert.equal(anchor('restore', 84), 84);
});

trial('W12  小数像素与真正偏小的触区分别判定', () => {
  const heights = [46, 47, 47.993423, 49, 50, 47.993423, 47.993423];
  const small = h => h + 1 / 64 < 48;
  assert.equal(heights.filter(h => h < 48).length, 5);
  assert.deepEqual(heights.filter(small), [46, 47]);
  assert.equal(small(47.9), true);
  assert.equal(small(48 - 1 / 64), false);
});

trial('S1  三次重叠确认与一笔续订，失败后可以重试', () => {
  const pending = new Map();
  let sent = 0;
  function begin(owner, order) {
    const key = JSON.stringify([owner, order]);
    if (!pending.has(key)) pending.set(key, { attempt: ++sent, key });
    return pending.get(key);
  }
  function finish(request) {
    if (pending.get(request.key) === request) pending.delete(request.key);
  }
  const first = begin('A', 1);
  assert.equal(begin('A', 1), first);
  assert.equal(begin('A', 1), first);
  assert.notEqual(begin('A', 2), first);
  assert.equal(sent, 2);
  finish(first);
  const retry = begin('A', 1);
  assert.notEqual(retry, first);
  finish(first);
  assert.equal(begin('A', 1), retry);
  assert.notEqual(begin('B', 1), retry);
});

trial('F4  先截断再检查会把已有内容误认成空文件', () => {
  const decide = (size, authorized, knownNew) =>
    authorized && knownNew && size === 0 ? 'write' : 'preserve';
  assert.equal(decide(45, true, true), 'preserve');
  assert.equal(decide(0, true, false), 'preserve');
  assert.equal(decide(0, false, true), 'preserve');
  assert.equal(decide(0, true, true), 'write');
  // 错误示范：按截断后的大小推断它是刚刚创建的。
  function unsafeOpen(file) {
    file.size = 0;
    return decide(file.size, true, file.size === 0);
  }
  const existing = { size: 45 };
  assert.equal(unsafeOpen(existing), 'write');
  assert.equal(existing.size, 0);
});

trial('E10  回填回声与主动改字走不同的返回路径', () => {
  function back(events, naive = false) {
    const original = '采购清单';
    const restored = '加一列单价';
    let automatic = true, draft = restored;
    for (const event of events) {
      if (event.session !== 2) continue;
      draft = event.value;
      if (naive || draft !== restored) automatic = false;
    }
    return automatic ? original : draft;
  }
  const echo = { session: 2, value: '加一列单价' };
  const edit = { session: 2, value: '再加总价' };
  assert.equal(back([], true), '采购清单');
  assert.equal(back([echo], true), '加一列单价');
  assert.equal(back([echo]), '采购清单');
  assert.equal(back([echo, edit]), '再加总价');
  assert.equal(back([edit, echo]), '加一列单价');
  assert.equal(back([{ ...edit, session: 1 }]), '采购清单');
});

trial('W13  保存提示出现后仍能找到同组主操作', () => {
  // 简化单列模型，字段已可见。仅判断是否还需露出按钮。
  function reveal(rows, edge = 360, emptyOnly = false) {
    const top = 280;
    let bottom = top + 40, skipped = 0;
    for (const row of rows) {
      if (row.kind === 'primary') {
        const end = bottom + row.height;
        return end > edge && end - top <= edge - 16;
      }
      if (row.kind !== 'status' || row.interactive || row.children ||
          row.height > 48 || ++skipped > 2 || (emptyOnly && row.text)) return false;
      bottom += row.height;
    }
    return false;
  }
  const save = { kind: 'primary', height: 48 };
  const status = { kind: 'status', text: '已保存', height: 24 };
  assert(reveal([{ ...status, text: '' }, save], 360, true));
  assert(!reveal([status, save], 360, true));
  assert(reveal([status, save]));
  assert(reveal([status, { ...status, height: 48 }, save]));
  assert(!reveal([status, save], 392));
  assert(!reveal([status, { ...save, height: 300 }]));
  for (const row of [{ kind: 'field' }, { kind: 'delete' }, { ...status, interactive: true },
    { ...status, children: true }, { ...status, height: 49 }]) {
    assert(!reveal([row, save]));
  }
  assert(!reveal([status, status, status, save]));
});
