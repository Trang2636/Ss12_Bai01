import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => {
  app = await startTestServer({NOW_ISO: '2026-12-29T10:00:00'});
});
after(async () => {
  await app.stop();
});

test('từ chối hủy lịch đã hủy (single) với mã 409', async () => {
  await app.book({date: '2099-06-10', title: 'Họp kế hoạch'});
  const target = (await app.listBookings()).find((item) => item.title === 'Họp kế hoạch');

  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error || '', /đã được hủy/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('từ chối hủy chuỗi (following) khi lịch gốc đã hủy với mã 409', async () => {
  const createRes = await app.book({
    date: '2099-06-15',
    title: 'Chuỗi đã hủy buổi đầu',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);

  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đã hủy buổi đầu');
  assert.equal(seriesItems.length, 3);

  const firstCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(secondCancel.status, 409);
  assert.match(secondCancel.body.error || '', /đã được hủy/i);

  const afterItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi đã hủy buổi đầu');
  assert.equal(afterItems[0].status, 'cancelled');
  assert.equal(afterItems[1].status, 'booked');
  assert.equal(afterItems[2].status, 'booked');
});
