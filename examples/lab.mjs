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
