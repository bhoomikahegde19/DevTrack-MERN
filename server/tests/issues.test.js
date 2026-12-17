process.env.NODE_ENV = 'test';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const Issue = require('../src/models/Issue');

const TEST_DB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/devtrack_test';

describe('DevTrack REST API Integration Tests', () => {
  before(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    await Issue.deleteMany({});
  });

  after(async () => {
    await Issue.deleteMany({});
    await disconnectDB();
  });

  it('GET /api/health returns 200 and connected database status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/issues creates a new issue with timestamps', async () => {
    const payload = {
      title: 'Fix login redirect loop',
      description: 'Users are redirected infinitely when token expires.',
      priority: 'High',
      status: 'Open'
    };

    const res = await request(app).post('/api/issues').send(payload);
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data._id);
    assert.equal(res.body.data.title, payload.title);
    assert.equal(res.body.data.priority, 'High');
    assert.equal(res.body.data.status, 'Open');
    assert.ok(res.body.data.createdAt);
    assert.ok(res.body.data.updatedAt);
  });

  it('GET /api/issues retrieves all issues sorted newest first by default', async () => {
    const first = await Issue.create({ title: 'First issue', priority: 'Low' });
    await new Promise((r) => setTimeout(r, 15));
    const second = await Issue.create({ title: 'Second issue', priority: 'High' });

    const res = await request(app).get('/api/issues');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 2);
    assert.equal(res.body.data[0]._id, second._id.toString());
    assert.equal(res.body.data[1]._id, first._id.toString());

    const oldestRes = await request(app).get('/api/issues?sort=oldest');
    assert.equal(oldestRes.status, 200);
    assert.equal(oldestRes.body.data[0]._id, first._id.toString());
  });

  it('GET /api/issues/:id retrieves an individual issue', async () => {
    const created = await Issue.create({
      title: 'Memory leak in worker queue',
      description: 'Heap grows monotonically after 10k jobs.',
      priority: 'High',
      status: 'In Progress'
    });

    const res = await request(app).get(`/api/issues/${created._id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.title, created.title);
    assert.equal(res.body.data.status, 'In Progress');
  });

  it('PUT /api/issues/:id supports full updates and partial status/priority updates', async () => {
    const created = await Issue.create({
      title: 'Initial title',
      description: 'Initial description',
      priority: 'Low',
      status: 'Open'
    });

    const partialRes = await request(app)
      .put(`/api/issues/${created._id}`)
      .send({ status: 'Resolved', priority: 'Medium' });

    assert.equal(partialRes.status, 200);
    assert.equal(partialRes.body.data.title, 'Initial title');
    assert.equal(partialRes.body.data.status, 'Resolved');
    assert.equal(partialRes.body.data.priority, 'Medium');

    const fullRes = await request(app)
      .put(`/api/issues/${created._id}`)
      .send({
        title: 'Updated title',
        description: 'Updated details',
        priority: 'High',
        status: 'In Progress'
      });

    assert.equal(fullRes.status, 200);
    assert.equal(fullRes.body.data.title, 'Updated title');
    assert.equal(fullRes.body.data.description, 'Updated details');
    assert.equal(fullRes.body.data.priority, 'High');
    assert.equal(fullRes.body.data.status, 'In Progress');
  });

  it('DELETE /api/issues/:id deletes an existing issue', async () => {
    const created = await Issue.create({ title: 'Temporary issue' });

    const delRes = await request(app).delete(`/api/issues/${created._id}`);
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.success, true);

    const checkRes = await request(app).get(`/api/issues/${created._id}`);
    assert.equal(checkRes.status, 404);
  });

  it('Validation rejects empty title, invalid priority, and invalid status', async () => {
    const emptyTitleRes = await request(app)
      .post('/api/issues')
      .send({ title: '   ', priority: 'Medium', status: 'Open' });
    assert.equal(emptyTitleRes.status, 400);
    assert.equal(emptyTitleRes.body.success, false);

    const badPriorityRes = await request(app)
      .post('/api/issues')
      .send({ title: 'Valid title', priority: 'Urgent' });
    assert.equal(badPriorityRes.status, 400);
    assert.equal(badPriorityRes.body.success, false);

    const badStatusRes = await request(app)
      .post('/api/issues')
      .send({ title: 'Valid title', status: 'Closed' });
    assert.equal(badStatusRes.status, 400);
    assert.equal(badStatusRes.body.success, false);
  });

  it('Returns 400 for invalid MongoDB ObjectId and 404 for nonexistent ObjectId', async () => {
    const invalidIdRes = await request(app).get('/api/issues/invalid-id-123');
    assert.equal(invalidIdRes.status, 400);
    assert.equal(invalidIdRes.body.success, false);

    const fakeId = new mongoose.Types.ObjectId().toString();
    const notFoundGet = await request(app).get(`/api/issues/${fakeId}`);
    assert.equal(notFoundGet.status, 404);

    const notFoundPut = await request(app)
      .put(`/api/issues/${fakeId}`)
      .send({ status: 'Resolved' });
    assert.equal(notFoundPut.status, 404);

    const notFoundDelete = await request(app).delete(`/api/issues/${fakeId}`);
    assert.equal(notFoundDelete.status, 404);
  });

  it('Supports search (including regex metacharacters) and priority/status filtering', async () => {
    await Issue.create([
      { title: 'C++ native module crash', description: 'Segfault in parser', priority: 'High', status: 'Open' },
      { title: 'Update navbar padding', description: 'Fix CSS alignment on mobile', priority: 'Low', status: 'Resolved' },
      { title: 'API rate limiter bug', description: 'Returns 500 instead of 429', priority: 'High', status: 'In Progress' }
    ]);

    const regexSearchRes = await request(app).get('/api/issues?search=C%2B%2B');
    assert.equal(regexSearchRes.status, 200);
    assert.equal(regexSearchRes.body.count, 1);
    assert.equal(regexSearchRes.body.data[0].title, 'C++ native module crash');

    const descSearchRes = await request(app).get('/api/issues?search=429');
    assert.equal(descSearchRes.status, 200);
    assert.equal(descSearchRes.body.count, 1);

    const filteredRes = await request(app).get('/api/issues?priority=High&status=Open');
    assert.equal(filteredRes.status, 200);
    assert.equal(filteredRes.body.count, 1);
    assert.equal(filteredRes.body.data[0].title, 'C++ native module crash');
  });

  it('GET /api/issues/stats computes accurate dashboard statistics', async () => {
    await Issue.create([
      { title: 'Bug 1', priority: 'High', status: 'Open' },
      { title: 'Bug 2', priority: 'High', status: 'In Progress' },
      { title: 'Bug 3', priority: 'Medium', status: 'Resolved' },
      { title: 'Bug 4', priority: 'Low', status: 'Resolved' }
    ]);

    const res = await request(app).get('/api/issues/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const stats = res.body.data;
    assert.equal(stats.total, 4);
    assert.equal(stats.open, 1);
    assert.equal(stats.inProgress, 1);
    assert.equal(stats.resolved, 2);
    assert.equal(stats.resolutionRate, 50);
    assert.deepEqual(stats.priorityDistribution, { High: 2, Medium: 1, Low: 1 });
    assert.equal(stats.recentIssues.length, 4);
  });

  it('Returns 404 JSON for unknown API routes', async () => {
    const res = await request(app).get('/api/nonexistent-route');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});

describe('Database Connection Error Handling', () => {
  it('connectDB rejects when MongoDB URI is unreachable', async () => {
    await assert.rejects(
      () => connectDB('mongodb://127.0.0.1:27999/unreachable_db'),
      /ECONNREFUSED|timed out|Server selection/i
    );
  });
});
