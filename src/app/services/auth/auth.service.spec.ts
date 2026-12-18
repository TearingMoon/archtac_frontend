import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

@Component({ template: '' })
class TestRouteComponent {}

function createToken(claims: Record<string, string>): string {
  const payload = btoa(JSON.stringify(claims)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `header.${payload}.signature`;
}

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'auth/login', component: TestRouteComponent }])],
    });
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('updates authentication and role state when tokens are set', () => {
    const service = TestBed.inject(AuthService);

    expect(service.isAuthenticated()).toBe(false);
    service.setTokens(createToken({ sub: '1', username: 'ana', role: 'admin' }), 'refresh');

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.getUser()).toEqual({ id: '1', username: 'ana', role: 'admin' });
    expect(localStorage.getItem('refreshToken')).toBe('refresh');
  });

  it('restores a valid session from browser storage', () => {
    const token = createToken({ sub: '2', username: 'bob', role: 'user' });
    localStorage.setItem('token', token);
    localStorage.setItem('refreshToken', 'refresh');

    const service = TestBed.inject(AuthService);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('rejects invalid tokens without changing the current session', () => {
    const service = TestBed.inject(AuthService);
    const token = createToken({ sub: '1', username: 'ana' });
    service.setTokens(token, 'refresh');

    expect(() => service.setTokens('invalid', 'new-refresh')).toThrow(TypeError);
    expect(service.getToken()).toBe(token);
  });

  it('clears the session and stored tokens on logout', () => {
    const service = TestBed.inject(AuthService);
    service.setTokens(createToken({ sub: '1', username: 'ana' }), 'refresh');

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getUser()).toBeUndefined();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
  });
});