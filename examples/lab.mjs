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
