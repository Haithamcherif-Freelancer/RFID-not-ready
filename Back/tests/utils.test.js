import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, comparePassword } from '../src/utils/hash.js';
import { signToken, verifyToken } from '../src/utils/token.js';
import {
  AppError,
  NotFoundError,
  ConflictError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
} from '../src/utils/errors.js';
import { buildPagination, buildMeta } from '../src/utils/pagination.js';

test('Password hashing and comparison with bcrypt', async () => {
  const plain = 'IndustrialPassword123!';
  const hash = await hashPassword(plain);

  assert.ok(hash && typeof hash === 'string', 'Hash should be a string');
  assert.notEqual(hash, plain, 'Hash should not match plain text');

  const match = await comparePassword(plain, hash);
  assert.equal(match, true, 'Valid password should match');

  const mismatch = await comparePassword('WrongPassword', hash);
  assert.equal(mismatch, false, 'Invalid password should not match');
});

test('JWT signing and token verification', () => {
  const payload = {
    sub: 'user-uuid-1234',
    email: 'admin@warehouse.com',
    role: 'ADMIN',
    workerId: null,
  };

  const token = signToken(payload);
  assert.ok(token && typeof token === 'string', 'Token should be a signed string');

  const decoded = verifyToken(token);
  assert.equal(decoded.sub, payload.sub);
  assert.equal(decoded.email, payload.email);
  assert.equal(decoded.role, payload.role);
  assert.equal(decoded.workerId, null);
  assert.ok(decoded.exp > decoded.iat, 'Token should have valid expiry');
});

test('JWT verification throws AuthenticationError on invalid token', () => {
  assert.throws(() => {
    verifyToken('invalid.token.here');
  }, (err) => {
    return err instanceof AuthenticationError && err.statusCode === 401;
  });
});

test('Custom AppError hierarchy and status codes', () => {
  const notFound = new NotFoundError('Item missing');
  assert.equal(notFound.statusCode, 404);
  assert.equal(notFound.code, 'NOT_FOUND');
  assert.equal(notFound.isOperational, true);

  const conflict = new ConflictError('Duplicate SKU');
  assert.equal(conflict.statusCode, 409);
  assert.equal(conflict.code, 'CONFLICT');

  const valError = new ValidationError('Bad input', [{ field: 'sku', message: 'Required' }]);
  assert.equal(valError.statusCode, 422);
  assert.equal(valError.code, 'VALIDATION_ERROR');
  assert.equal(valError.details.length, 1);

  const authError = new AuthenticationError('Login needed');
  assert.equal(authError.statusCode, 401);
  assert.equal(authError.code, 'AUTHENTICATION_ERROR');

  const permError = new AuthorizationError('Forbidden');
  assert.equal(permError.statusCode, 403);
  assert.equal(permError.code, 'AUTHORIZATION_ERROR');
});

test('Pagination and metadata calculations', () => {
  const p1 = buildPagination(1, 20);
  assert.deepEqual(p1, { page: 1, limit: 20, offset: 0 });

  const p2 = buildPagination(3, 15);
  assert.deepEqual(p2, { page: 3, limit: 15, offset: 30 });

  const meta = buildMeta(2, 20, 55);
  assert.deepEqual(meta, { page: 2, limit: 20, total: 55, totalPages: 3 });
});
