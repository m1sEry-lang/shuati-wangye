/* account-merge.test.mjs — Sync.mergeStates 纯函数单测（第七节合并规则）
 *
 * sync.js 是浏览器脚本（IIFE + window.*），这里用 node:vm 造一个最小假宿主把它跑起来，
 * 只取 mergeStates / _reset，不改动生产代码。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const noop = () => {};

function emptyState() {
  return {
    version: 1,
    profile: { nickname: '', createdAt: '' },
    progress: {}, kp: {}, mistakes: {}, teach: {}, drops: {},
    plan: { startDate: '2026-10-28', checkins: {}, dayStatus: {}, rescheduled: [] },
    settings: { dailyTarget: 20, showExplanation: true, theme: 'light' },
    inventory: { items: {}, coins: 0, seeded: false, updatedAt: null },
    titles: { unlocked: {} },
    runStats: { runs: 0, bestScore: 0, bestStreak: 0, noItemClears: 0, lastRunAt: null, runsSinceSpecial: 2, lastSpecialAt: null, lastSpecialType: null },
    aiUsage: { date: '', count: 0 },
    reports: [],
    sync: { pending: false, lastSyncedAt: null, version: 0 },
  };
}

function state(patch) {
  return Object.assign(emptyState(), patch);
}

function loadSync() {
  const code = fs.readFileSync(new URL('../src/js/sync.js', import.meta.url), 'utf8');
  let saved = null;
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    structuredClone,
    navigator: { onLine: true },
    document: { addEventListener: noop, visibilityState: 'visible' },
    window: { addEventListener: noop },
    App: { on: noop, emit: noop, registerView: noop, confirm: () => Promise.resolve(true), toast: noop, navigate: noop, refreshSlots: noop, currentRoute: () => ({ name: 'account' }) },
    Store: {
      get: () => saved || emptyState(),
      update: (fn) => { const next = structuredClone(saved || emptyState()); fn(next); saved = next; },
      importState: (json) => { saved = JSON.parse(json); },
      getSyncMeta: () => Object.assign({}, (saved || emptyState()).sync),
      getReports: () => (saved || emptyState()).reports,
      subscribe: () => noop,
    },
    Auth: { isLoggedIn: () => false, service: () => 'absent', json: async () => ({ kind: 'absent' }), lastError: () => null },
  };
  sandbox.window.Store = sandbox.Store;
  sandbox.window.Auth = sandbox.Auth;
  sandbox.window.App = sandbox.App;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: 'sync.js' });
  return { Sync: sandbox.window.Sync, saved: () => saved };
}

/* mergeStates 在 vm 里执行，产出对象带的是沙箱原型；比较前统一成本环境的普通对象。 */
function plain(value) {
  return structuredClone(value);
}

const { Sync } = loadSync();

/* ---------- progress / kp ---------- */

test('progress 与 kp 按 lastAt 取较新，平手保留本地', () => {
  const local = state({
    progress: {
      q_newer: { attempts: 3, correct: 2, lastAt: '2026-10-29T00:00:00.000Z' },
      q_tie: { attempts: 1, correct: 1, lastAt: '2026-10-28T00:00:00.000Z' },
    },
    kp: { KP01: { attempts: 5, correct: 4, mastery: 0.8, lastAt: '2026-10-27T00:00:00.000Z' } },
  });
  const remote = state({
    progress: {
      q_newer: { attempts: 1, correct: 0, lastAt: '2026-10-28T00:00:00.000Z' },
      q_tie: { attempts: 9, correct: 1, lastAt: '2026-10-28T00:00:00.000Z' },
      q_only_remote: { attempts: 2, correct: 2, lastAt: '2026-10-26T00:00:00.000Z' },
    },
    kp: { KP01: { attempts: 2, correct: 2, mastery: 1, lastAt: '2026-10-29T00:00:00.000Z' } },
  });

  const merged = Sync.mergeStates(local, remote);
  assert.equal(merged.progress.q_newer.attempts, 3);
  assert.equal(merged.progress.q_tie.attempts, 1, '平手保留本地');
  assert.equal(merged.progress.q_only_remote.attempts, 2, '只有一端有的题目要保留');
  assert.equal(merged.kp.KP01.attempts, 2);
});

test('progress 缺字段用默认值补齐，不会让客户端崩', () => {
  const merged = Sync.mergeStates(
    state({ progress: { q1: { attempts: 2 } } }),
    state({ progress: { q2: { correct: 1 } }, kp: { KP02: { attempts: 1 } } })
  );
  assert.equal(merged.progress.q1.status, 'new');
  assert.equal(merged.progress.q1.streak, 0);
  assert.equal(merged.progress.q1.half, false);
  assert.equal(merged.progress.q2.attempts, 0);
  assert.equal(merged.kp.KP02.mastery, 0);
  assert.equal(merged.kp.KP02.seen, false);
});

/* ---------- mistakes ---------- */

test('mistakes：最新事件决定活跃或已移出，streak / wrongCount 取较大值', () => {
  const merged = Sync.mergeStates(
    state({
      mistakes: {
        q_removed: { addedAt: '2026-10-01T00:00:00.000Z', lastWrongAt: '2026-10-01T00:00:00.000Z', removedAt: '2026-10-20T00:00:00.000Z', streak: 3, wrongCount: 2 },
        q_active: { addedAt: '2026-10-02T00:00:00.000Z', lastWrongAt: '2026-10-25T00:00:00.000Z', removedAt: '2026-10-03T00:00:00.000Z', streak: 0, wrongCount: 4 },
      },
    }),
    state({
      mistakes: {
        q_removed: { addedAt: '2026-10-01T00:00:00.000Z', lastWrongAt: '2026-10-02T00:00:00.000Z', removedAt: null, streak: 1, wrongCount: 5 },
        q_active: { addedAt: '2026-10-02T00:00:00.000Z', lastWrongAt: '2026-10-24T00:00:00.000Z', removedAt: null, streak: 2, wrongCount: 1 },
      },
    })
  );

  assert.equal(merged.mistakes.q_removed.removedAt, '2026-10-20T00:00:00.000Z', '移出时间更晚 → 保持已移出');
  assert.equal(merged.mistakes.q_removed.wrongCount, 5);
  assert.equal(merged.mistakes.q_removed.streak, 3);
  assert.equal(merged.mistakes.q_active.removedAt, null, '再次答错的时间更晚 → 恢复活跃');
  assert.equal(merged.mistakes.q_active.wrongCount, 4);
});

/* ---------- plan / settings ---------- */

test('plan：checkins 与 rescheduled 取并集，startDate 与 dayStatus 本地优先', () => {
  const merged = Sync.mergeStates(
    state({
      plan: {
        startDate: '2026-11-01',
        checkins: { '2026-10-29': { done: true } },
        dayStatus: { 3: 'done' },
        rescheduled: [{ day: 3, to: 9 }],
      },
      settings: { dailyTarget: 40, theme: 'dark', showExplanation: false },
    }),
    state({
      plan: {
        startDate: '2026-10-28',
        checkins: { '2026-10-28': { done: true } },
        dayStatus: { 3: 'skip', 5: 'done' },
        rescheduled: [{ day: 3, to: 9 }, { day: 7, to: 12 }],
      },
      settings: { dailyTarget: 20, theme: 'light', showExplanation: true },
    })
  );

  assert.deepEqual(Object.keys(merged.plan.checkins).sort(), ['2026-10-28', '2026-10-29']);
  assert.equal(merged.plan.startDate, '2026-11-01');
  assert.equal(merged.plan.dayStatus[3], 'done', '本地优先');
  assert.equal(merged.plan.dayStatus[5], 'done');
  assert.equal(merged.plan.rescheduled.length, 2, '重复项去重');
  assert.deepEqual(plain(merged.settings), { dailyTarget: 40, theme: 'dark', showExplanation: false });
});

/* ---------- teach / drops ---------- */

test('teach 按 updatedAt 取较新且 completed 取或；drops 取并集本地优先', () => {
  const merged = Sync.mergeStates(
    state({
      teach: { KP01: { updatedAt: '2026-10-20T00:00:00.000Z', completed: true, step: 2 } },
      drops: { q1: { at: 'local' } },
    }),
    state({
      teach: { KP01: { updatedAt: '2026-10-28T00:00:00.000Z', completed: false, step: 5 }, KP02: { updatedAt: '2026-10-01T00:00:00.000Z', completed: true, step: 1 } },
      drops: { q1: { at: 'remote' }, q2: { at: 'remote' } },
    })
  );
  assert.equal(merged.teach.KP01.step, 5);
  assert.equal(merged.teach.KP01.completed, true, '任一端完成即完成');
  assert.equal(merged.teach.KP02.completed, true);
  assert.equal(merged.drops.q1.at, 'local');
  assert.equal(merged.drops.q2.at, 'remote');
});

/* ---------- inventory / titles / runStats ---------- */

test('inventory 每件道具与金币取 max；titles 并集且保留较早解锁', () => {
  const merged = Sync.mergeStates(
    state({
      inventory: { items: { freeze: 3, hint: 1 }, coins: 120, seeded: true, updatedAt: '2026-10-29T00:00:00.000Z' },
      titles: { unlocked: { first_run: '2026-10-20T00:00:00.000Z', streak_7: '2026-10-25T00:00:00.000Z' } },
    }),
    state({
      inventory: { items: { freeze: 5, shield: 2 }, coins: 80, seeded: false, updatedAt: '2026-10-28T00:00:00.000Z' },
      titles: { unlocked: { first_run: '2026-10-18T00:00:00.000Z', night_owl: '2026-10-27T00:00:00.000Z' } },
    })
  );
  assert.deepEqual(plain(merged.inventory.items), { freeze: 5, hint: 1, shield: 2 });
  assert.equal(merged.inventory.coins, 120);
  assert.equal(merged.inventory.seeded, true);
  assert.equal(merged.inventory.updatedAt, '2026-10-29T00:00:00.000Z');
  assert.deepEqual(plain(merged.titles.unlocked), {
    first_run: '2026-10-18T00:00:00.000Z',
    streak_7: '2026-10-25T00:00:00.000Z',
    night_owl: '2026-10-27T00:00:00.000Z',
  });
});

test('runStats 计数取 max，runsSinceSpecial 取 min 以保留保底进度', () => {
  const merged = Sync.mergeStates(
    state({
      runStats: { runs: 10, bestScore: 88, bestStreak: 7, noItemClears: 2, lastRunAt: '2026-10-29T00:00:00.000Z', runsSinceSpecial: 3, lastSpecialAt: '2026-10-28T00:00:00.000Z', lastSpecialType: 'double' },
    }),
    state({
      runStats: { runs: 6, bestScore: 95, bestStreak: 4, noItemClears: 5, lastRunAt: '2026-10-27T00:00:00.000Z', runsSinceSpecial: 1, lastSpecialAt: '2026-10-29T00:00:00.000Z', lastSpecialType: 'shield' },
    })
  );
  assert.equal(merged.runStats.runs, 10);
  assert.equal(merged.runStats.bestScore, 95);
  assert.equal(merged.runStats.bestStreak, 7);
  assert.equal(merged.runStats.noItemClears, 5);
  assert.equal(merged.runStats.runsSinceSpecial, 1);
  assert.equal(merged.runStats.lastRunAt, '2026-10-29T00:00:00.000Z');
  assert.equal(merged.runStats.lastSpecialType, 'shield');
});

/* ---------- profile / aiUsage / reports / sync ---------- */

test('profile 昵称本地非空优先，createdAt 取较早；aiUsage 本地优先', () => {
  const merged = Sync.mergeStates(
    state({ profile: { nickname: '大灰', createdAt: '2026-10-20T00:00:00.000Z' }, aiUsage: { date: '2026-10-29', count: 4 } }),
    state({ profile: { nickname: '别人', createdAt: '2026-10-10T00:00:00.000Z' }, aiUsage: { date: '2026-10-29', count: 9 } })
  );
  assert.equal(merged.profile.nickname, '大灰');
  assert.equal(merged.profile.createdAt, '2026-10-10T00:00:00.000Z');
  assert.deepEqual(plain(merged.aiUsage), { date: '2026-10-29', count: 4 });

  const blank = Sync.mergeStates(
    state({ profile: { nickname: '', createdAt: '2026-10-20T00:00:00.000Z' } }),
    state({ profile: { nickname: '云端昵称', createdAt: '' } })
  );
  assert.equal(blank.profile.nickname, '云端昵称');
});

test('reports 按 id 合并：本地未同步保留，任一侧已同步算作已同步', () => {
  const merged = Sync.mergeStates(
    state({
      reports: [
        { id: 'r1', qid: 'ex1-01', message: 'A', createdAt: '2026-10-28T00:00:00.000Z', synced: false },
        { id: 'r2', qid: 'ex1-02', message: 'B', createdAt: '2026-10-29T00:00:00.000Z', synced: false },
      ],
    }),
    state({
      reports: [
        { id: 'r1', qid: 'ex1-01', message: 'A', createdAt: '2026-10-28T00:00:00.000Z', synced: true },
        { id: 'r3', qid: 'ex1-03', message: 'C', createdAt: '2026-10-27T00:00:00.000Z', synced: true },
      ],
    })
  );
  const byId = Object.fromEntries(merged.reports.map((r) => [r.id, r]));
  assert.deepEqual(Object.keys(byId).sort(), ['r1', 'r2', 'r3']);
  assert.equal(byId.r1.synced, true);
  assert.equal(byId.r2.synced, false, '本地未上报的不能因为合并被当成已同步');
  assert.equal(merged.reports[0].id, 'r3', '按时间排序');
});

test('sync 段：合并后 pending=true，lastSyncedAt 取较新，version 取较大', () => {
  const merged = Sync.mergeStates(
    state({ sync: { pending: false, lastSyncedAt: '2026-10-28T00:00:00.000Z', version: 2 } }),
    state({ sync: { pending: true, lastSyncedAt: '2026-10-29T00:00:00.000Z', version: 5 } })
  );
  assert.equal(merged.sync.pending, true);
  assert.equal(merged.sync.version, 5);
  assert.equal(merged.sync.lastSyncedAt, '2026-10-29T00:00:00.000Z');
  assert.equal(merged.version, 1);
});

/* ---------- 纯函数与容错 ---------- */

test('mergeStates 不改动入参，且能容忍残缺/异常状态', () => {
  const local = state({ progress: { q1: { attempts: 1, lastAt: '2026-10-29T00:00:00.000Z' } } });
  const remote = state({ progress: { q1: { attempts: 7, lastAt: '2026-10-28T00:00:00.000Z' } } });
  const localCopy = structuredClone(local);
  const remoteCopy = structuredClone(remote);
  Sync.mergeStates(local, remote);
  assert.deepEqual(local, localCopy);
  assert.deepEqual(remote, remoteCopy);

  const broken = Sync.mergeStates(
    { version: 1, progress: null, mistakes: { q1: 'not-an-object' }, plan: [], settings: 'light' },
    { version: 1, kp: { KP01: { attempts: 1, lastAt: '2026-10-29T00:00:00.000Z' } } }
  );
  assert.deepEqual(plain(broken.settings), {}, '类型不对的分区丢空，交给 Store.normalize 补默认值');
  assert.equal(broken.kp.KP01.attempts, 1);
  assert.equal(broken.version, 1);

  const empty = Sync.mergeStates({}, {});
  assert.equal(empty.version, 1);
  assert.deepEqual(plain(empty.progress), {});
});

test('未知分区（C5/C6 的字段）原样保留，不被合并丢', () => {
  const merged = Sync.mergeStates(
    { version: 1, futureBoard: { local: true } },
    { version: 1, otherModule: { remote: true } }
  );
  assert.deepEqual(plain(merged.futureBoard), { local: true });
  assert.deepEqual(plain(merged.otherModule), { remote: true });
});
