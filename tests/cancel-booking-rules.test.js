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

test('từ chối hủy lịch trong quá khứ (đã bắt đầu) với mã 409 và giữ nguyên trạng thái booked', async () => {
  const createRes = await app.book({
    date: '2026-12-29',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Họp sáng đã bắt đầu',
  });
  assert.equal(createRes.status, 201);

  const target = (await app.listBookings()).find((item) => item.title === 'Họp sáng đã bắt đầu');
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});

test('từ chối hủy lịch bắt đầu đúng thời điểm hiện tại với mã 409', async () => {
  const createRes = await app.book({
    date: '2026-12-29',
    startTime: '10:00',
    endTime: '11:00',
    title: 'Họp đúng giờ bắt đầu',
  });
  assert.equal(createRes.status, 201);

  const target = (await app.listBookings()).find((item) => item.title === 'Họp đúng giờ bắt đầu');
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
});

test('từ chối hủy chuỗi (following) khi buổi gốc đã bắt đầu với mã 409 và không đổi các buổi sau', async () => {
  const createRes = await app.book({
    roomId: 2,
    date: '2026-12-29',
    startTime: '08:00',
    endTime: '09:00',
    title: 'Chuỗi buổi đầu đã qua',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);

  const seriesItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi buổi đầu đã qua');
  assert.equal(seriesItems.length, 3);

  const cancelRes = await app.api(`/api/bookings/${seriesItems[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const afterItems = (await app.listBookings()).filter((item) => item.title === 'Chuỗi buổi đầu đã qua');
  assert.deepEqual(
    afterItems.map((item) => item.status),
    ['booked', 'booked', 'booked'],
  );
});

test('cho phép hủy lịch còn 1 phút nữa mới bắt đầu và mở lại khung giờ để đặt mới', async () => {
  const createRes = await app.book({
    roomId: 3,
    date: '2026-12-29',
    startTime: '10:01',
    endTime: '11:00',
    title: 'Họp sắp bắt đầu',
  });
  assert.equal(createRes.status, 201);

  const target = (await app.listBookings()).find((item) => item.title === 'Họp sắp bắt đầu');
  const cancelRes = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 200);
  assert.deepEqual(cancelRes.body.cancelledIds, [target.id]);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');

  const rebookRes = await app.book({
    roomId: 3,
    date: '2026-12-29',
    startTime: '10:01',
    endTime: '11:00',
    title: 'Đặt lại khung giờ đã mở',
  });
  assert.equal(rebookRes.status, 201);
});

test('dữ liệu lịch seed từ bản 0.1 vẫn còn và bị từ chối hủy vì đã qua giờ bắt đầu', async () => {
  const seedBooking = (await app.listBookings()).find((item) => item.title === 'Họp nhóm tuần');
  assert.ok(seedBooking, 'Phải còn dữ liệu seed Họp nhóm tuần từ bản 0.1');
  assert.equal(seedBooking.status, 'booked');

  const cancelRes = await app.api(`/api/bookings/${seedBooking.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(cancelRes.status, 409);
  assert.match(cancelRes.body.error || '', /đã bắt đầu/i);

  const after = (await app.listBookings()).find((item) => item.id === seedBooking.id);
  assert.equal(after.status, 'booked');
});
