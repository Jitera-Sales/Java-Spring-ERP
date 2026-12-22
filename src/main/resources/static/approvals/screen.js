import {labels, samples, decideDemo, filterRows, loadLeaves} from './workflow.js';

const el = id => document.getElementById(id);
const filters = el('filters');
const detail = el('detail');
let token, demo = false, rows = [], page = 0, selected;
const pageSize = 10;
const applicant = r => [r.name, `社員ID ${r.employeeId}`, r.department].filter(Boolean).join(' / ');
const dates = r => r.startDate === r.endDate ? r.startDate : `${r.startDate} 〜 ${r.endDate}`;
const state = r => [r.stage, labels[r.status]].filter(Boolean).join(' ');

async function request(url, options = {}) {
  const headers = {'Content-Type': 'application/json'};
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, {...options, headers, cache: 'no-store'});
  if (!response.ok) {
    if (response.status === 409) throw new Error('処理済みです。閉じて再読み込みしてください。');
    if ([401,403].includes(response.status)) throw new Error('ログイン情報と権限を確認してください。');
    throw new Error(`通信に失敗しました（${response.status}）。`);
  }
  return response.json();
}

function render() {
  const params = Object.fromEntries(new FormData(filters));
  const invalid = params.to && params.from > params.to;
  const matches = invalid ? [] : filterRows(rows, params);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  page = Math.max(0, Math.min(page, pages - 1));
  el('summary').textContent = invalid ? '対象期間の開始と終了を確認してください' : `申請一覧　${matches.length}件`;
  el('prev').disabled = page === 0;
  el('next').disabled = page === pages - 1;
  el('page').textContent = `${page + 1} / ${pages}`;
  el('rows').replaceChildren();
  for (const row of matches.slice(page * pageSize, (page + 1) * pageSize)) {
    const tr = el('rows').insertRow();
    for (const value of [applicant(row), row.leaveType || row.kind, dates(row), state(row)]) {
      tr.insertCell().textContent = value;
    }
    const button = document.createElement('button');
    button.textContent = '詳細';
    button.onclick = () => show(row);
    tr.insertCell().append(button);
  }
}

function show(row) {
  selected = row;
  el('title').textContent = `${row.kind}申請 #${row.id}`;
  el('description').textContent = [applicant(row), row.leaveType, dates(row), `理由：${row.reason}`,
    state(row), ...(row.history || []), row.approvalComment && `コメント：${row.approvalComment}`].filter(Boolean).join('\n');
  el('comment').value = '';
  el('error').textContent = '';
  for (const id of ['editor','approve','reject']) el(id).hidden = row.status !== 'PENDING';
  detail.showModal();
}

async function decide(status) {
  const comment = el('comment').value.trim();
  const action = status === 'APPROVED' ? '承認' : '却下';
  if (!confirm(`${demo ? '【デモ】' : ''}申請 #${selected.id} を${action}しますか？`)) return;
  const controls = detail.querySelectorAll('button,textarea');
  controls.forEach(control => control.disabled = true);
  try {
    const updated = demo ? decideDemo(selected, status, comment) : await request(
      `/api/leaves/${selected.id}/status?status=${status}`, {method:'PUT', body:JSON.stringify({comment})});
    rows = rows.map(row => row === selected ? {...row, ...updated} : row);
    detail.close();
    render();
    el('message').textContent = `申請 #${selected.id} を${action}しました。現在：${state(updated)}`;
  } catch (error) {
    el('error').textContent = `${error.message} 更新結果が不明な場合は再読み込みしてください。`;
  } finally {
    controls.forEach(control => control.disabled = false);
  }
}

function enter() {
  el('login').hidden = true;
  el('workspace').hidden = el('exit').hidden = false;
  el('message').textContent = '';
  el('mode').classList.toggle('demo', demo);
  el('mode').textContent = demo ? 'デモ専用 ｜ 直属上司と最終承認者を順に体験できます。変更は終了時に破棄されます。'
    : '実データ ｜ 休暇のみ・一段階承認。申請者は社員IDで検索できます。';
  filters.elements.kind.options[2].disabled = !demo;
  el('reload').hidden = demo;
  render();
}

async function refresh() {
  el('workspace').hidden = true;
  el('message').textContent = '申請を取得しています…';
  try {
    rows = await loadLeaves(request);
    enter();
  } catch (error) {
    token = null;
    rows = [];
    el('login').hidden = false;
    el('message').textContent = error.message;
  }
}

el('login').onsubmit = async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const body = JSON.stringify(Object.fromEntries(new FormData(form)));
  form.reset();
  form.hidden = true;
  el('message').textContent = 'ログインしています…';
  try {
    const session = await request('/auth/signin', {method:'POST', body});
    if (!session.jwt || !['ADMIN','HR'].includes(session.role)) throw new Error('人事・管理者の権限が必要です。');
    token = session.jwt;
    await refresh();
  } catch (error) {
    form.hidden = false;
    el('message').textContent = error.message;
  }
};
el('demo').onclick = () => {
  el('login').reset();
  demo = true;
  rows = samples();
  enter();
};
el('exit').onclick = () => location.reload();
el('reload').onclick = refresh;
filters.onsubmit = event => event.preventDefault();
filters.oninput = () => { page = 0; render(); };
filters.onreset = () => queueMicrotask(filters.oninput);
el('prev').onclick = () => { page--; render(); };
el('next').onclick = () => { page++; render(); };
el('approve').onclick = () => decide('APPROVED');
el('reject').onclick = () => decide('REJECTED');
el('close').onclick = () => detail.close();
detail.oncancel = event => { if (el('close').disabled) event.preventDefault(); };
