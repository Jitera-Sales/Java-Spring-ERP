import test from 'node:test';
import assert from 'node:assert/strict';
import {samples, decideDemo, filterRows, loadLeaves} from '../../main/resources/static/approvals/workflow.js';

for (const [i, final] of ['人事', '部門長'].entries()) {
  test(`直属上司 → ${final} → 承認済み`, () => {
    const first = decideDemo(samples()[i], 'APPROVED', '確認済');
    assert.equal(first.stage, final);
    assert.equal(first.status, 'PENDING');
    const result = decideDemo(first, 'APPROVED', '');
    assert.equal(result.status, 'APPROVED');
    assert.equal(result.history.length, 2);
    assert.throws(() => decideDemo(result, 'REJECTED', ''));
  });
}
test('却下で終了、コメントは500文字以内', () => {
  const row = samples()[0];
  assert.throws(() => decideDemo(row, 'REJECTED', 'あ'.repeat(501)));
  const rejected = decideDemo(row, 'REJECTED', 'あ'.repeat(500));
  assert.equal(rejected.status, 'REJECTED');
  assert.equal(rejected.stage, null);
});
test('対象期間は境界を含め、種別・申請者・状態で絞る', () => {
  const rows = samples();
  assert.deepEqual(filterRows(rows, {from:'2027-01-16', to:'2027-01-16', kind:'休暇', query:'101', status:'PENDING'}), [rows[0]]);
  assert.deepEqual(filterRows(rows, {query:'営業部', kind:'休暇'}), []);
});
test('APIの2ページ目も検索対象に含む', async () => {
  const rows = await loadLeaves(async url => {
    const page = Number(new URL(url, 'https://example.org').searchParams.get('page'));
    assert.ok(page < 2);
    return {content:[{id:page+1}], totalPages:2};
  });
  assert.deepEqual(rows, [{id:1,kind:'休暇'}, {id:2,kind:'休暇'}]);
});
