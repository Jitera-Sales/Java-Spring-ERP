export const labels = {PENDING: '承認待ち', APPROVED: '承認済み', REJECTED: '却下済み'};

export function samples() {
  return [
    {id: 1, employeeId: 101, name: '山田 一郎', department: '開発部', kind: '休暇', leaveType: '有給休暇',
      startDate: '2027-01-15', endDate: '2027-01-16', reason: '私用のため'},
    {id: 2, employeeId: 102, name: '佐藤 花子', department: '営業部', kind: '在宅勤務',
      startDate: '2027-01-18', endDate: '2027-01-18', reason: '09:00〜18:00　提案資料の作成'}
  ].map(row => ({...row, status: 'PENDING', stage: '直属上司', history: []}));
}

export function decideDemo(row, status, comment) {
  if (row.status !== 'PENDING' || !['APPROVED','REJECTED'].includes(status) || comment.length > 500) {
    throw new Error('処理できません。');
  }
  const first = row.stage === '直属上司' && status === 'APPROVED';
  return {...row, status: first ? 'PENDING' : status,
    stage: first ? (row.kind === '休暇' ? '人事' : '部門長') : null,
    history: [...row.history, `${row.stage}：${labels[status]}　${comment}`]};
}

export function filterRows(rows, {status, kind, query, from, to}) {
  return rows.filter(r => (!status || r.status === status) && (!kind || kind === r.kind)
    && (!query || [r.employeeId, r.name, r.department].filter(Boolean).join(' ').includes(query.trim()))
    && (!from || r.endDate >= from) && (!to || r.startDate <= to));
}

export async function loadLeaves(request) {
  const rows = [];
  for (let page = 0; ; page++) {
    const result = await request(`/api/leaves?size=100&page=${page}&sort=id,asc`);
    rows.push(...result.content.map(r => ({...r, kind: '休暇'})));
    if (result.last || !result.content.length || page + 1 >= (result.totalPages ?? result.page?.totalPages)) return rows;
  }
}
