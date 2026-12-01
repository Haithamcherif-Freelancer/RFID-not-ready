import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from '../src/middleware/authenticate.js';
import { authorize } from '../src/middleware/authorize.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { notFoundHandler } from '../src/middleware/notFoundHandler.js';
import { signToken } from '../src/utils/token.js';
import { AuthenticationError, AuthorizationError, NotFoundError } from '../src/utils/errors.js';

test('authenticate middleware rejects missing Authorization header', () => {
  const req = { headers: {} };
  const res = {};
  let capturedErr = null;

  authenticate(req, res, (err) => { capturedErr = err; });

  assert.ok(capturedErr instanceof AuthenticationError);
  assert.equal(capturedErr.statusCode, 401);
});

test('authenticate middleware rejects malformed Bearer token', () => {
  const req = { headers: { authorization: 'Basic 12345' } };
  let capturedErr = null;

  authenticate(req, {}, (err) => { capturedErr = err; });

  assert.ok(capturedErr instanceof AuthenticationError);
  assert.equal(capturedErr.statusCode, 401);
});

test('authenticate middleware verifies valid Bearer token and attaches req.user', () => {
  const payload = { sub: 'usr-1', email: 'worker@warehouse.com', role: 'WORKER', workerId: 'wrk-1' };
  const token = signToken(payload);

  const req = { headers: { authorization: `Bearer ${token}` } };
  let nextCalled = false;

  authenticate(req, {}, (err) => {
    assert.equal(err, undefined);
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.sub, 'usr-1');
  assert.equal(req.user.role, 'WORKER');
  assert.equal(req.user.workerId, 'wrk-1');
});

test('authorize middleware allows authorized roles', () => {
  const req = { user: { role: 'ADMIN' } };
  let nextCalled = false;

  const guard = authorize(['ADMIN', 'MANAGER']);
  guard(req, {}, (err) => {
    assert.equal(err, undefined);
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

test('authorize middleware denies unauthorized roles with 403', () => {
  const req = { user: { role: 'WORKER' } };
  let capturedErr = null;

  const guard = authorize(['ADMIN', 'MANAGER']);
  guard(req, {}, (err) => { capturedErr = err; });

  assert.ok(capturedErr instanceof AuthorizationError);
  assert.equal(capturedErr.statusCode, 403);
});

test('notFoundHandler forwards NotFoundError with method and URL', () => {
  const req = { method: 'GET', originalUrl: '/api/v1/non-existent' };
  let capturedErr = null;

  notFoundHandler(req, {}, (err) => { capturedErr = err; });

  assert.ok(capturedErr instanceof NotFoundError);
  assert.equal(capturedErr.statusCode, 404);
  assert.ok(capturedErr.message.includes('/api/v1/non-existent'));
});

test('errorHandler returns formatted JSON with proper status code', () => {
  const notFound = new NotFoundError('Item not found');
  const req = { url: '/test', method: 'GET' };
  let statusCode = null;
  let responseBody = null;

  const res = {
    status: (code) => {
      statusCode = code;
      return {
        json: (data) => { responseBody = data; },
      };
    },
  };

  errorHandler(notFound, req, res, () => {});

  assert.equal(statusCode, 404);
  assert.equal(responseBody.success, false);
  assert.equal(responseBody.error.code, 'NOT_FOUND');
  assert.equal(responseBody.error.message, 'Item not found');
});
