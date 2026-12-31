import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

interface Tokens {
  token: string;
  refreshToken: string;
}
export interface AuthUser {
  id: string;
  username: string;
  name?: string;
  role?: string;
}

const TOKEN_STORAGE_KEY = 'token';
const REFRESH_TOKEN_STORAGE_KEY = 'refreshToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly currentUser = signal<AuthUser | undefined>(undefined);
  private readonly token = signal<string | undefined>(undefined);
  private refreshToken: string | undefined;

  readonly isAuthenticated = computed(() => !!this.token() && !!this.currentUser());
  readonly isAdmin = computed(() => this.isAuthenticated() && this.currentUser()?.role === 'admin');

  constructor() {
    if (!this.isBrowser) {
      return;
    }

    this.token.set(localStorage.getItem(TOKEN_STORAGE_KEY) ?? undefined);
    this.refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY) ?? undefined;

    const user = this.decodeUser(this.token());
    if (user) {
      this.currentUser.set(user);
    } else if (this.token()) {
      this.token.set(undefined);
      this.refreshToken = undefined;
      this.clearStoredTokens();
    }
  }

  getUser(): AuthUser | undefined {
    return this.currentUser();
  }

  getToken(): string | undefined {
    return this.token();
  }

  setTokens(token: string, refreshToken: string): void {
    const user = this.decodeUser(token);
    if (!user) {
      throw new TypeError('The access token must contain a valid JWT user payload.');
    }

    this.token.set(token);
    this.refreshToken = refreshToken;
    this.currentUser.set(user);

    if (this.isBrowser) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
    }
  }

  private refreshing?: Promise<void>;
  private async send<T>(path: string, method: string, body?: unknown, token?: string): Promise<T> {
    const res = await fetch('/api' + path, {
      method,
      signal: AbortSignal.timeout(12000),
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok)
      throw Object.assign(new Error('API'), {
        status: res.status,
        code: (await res.json().catch(() => ({}))).code,
      });
    return res.status === 204 ? (undefined as T) : res.json();
  }
  async login(username: string, password: string, email?: string) {
    if (email !== undefined) await this.send('/auth/signup', 'POST', { username, password, email });
    const pair = await this.send<Tokens>('/auth/login', 'POST', { username, password });
    this.setTokens(pair.token, pair.refreshToken);
  }
  private async renew() {
    const refreshToken = this.refreshToken;
    const pair = await this.send<Tokens>('/auth/refresh', 'POST', { refreshToken });
    if (refreshToken !== this.refreshToken) throw new Error('Sesión cambiada');
    this.setTokens(pair.token, pair.refreshToken);
  }
  async request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const token = this.token();
    try {
      return await this.send<T>(path, method, body, token);
    } catch (error) {
      const failure = error as { status: number; code?: string };
      if (failure.status !== 401) throw error;
      if (failure.code === 'TOKEN_EXPIRED' && this.refreshToken) {
        try {
          if (token === this.token())
            await (this.refreshing ??= this.renew().finally(() => (this.refreshing = undefined)));
          return await this.send<T>(path, method, body, this.token());
        } catch (retry) {
          if ((retry as { status: number }).status !== 401) throw retry;
        }
      }
      if (token === this.token()) this.logout();
      throw error;
    }
  }
  logout(): void {
    if (this.refreshToken)
      void this.send('/auth/logout', 'POST', { refreshToken: this.refreshToken }).catch(
        () => undefined,
      );
    this.token.set(undefined);
    this.refreshToken = undefined;
    this.currentUser.set(undefined);
    this.clearStoredTokens();
    void this.router.navigate(['/auth/login']);
  }

  private clearStoredTokens(): void {
    if (!this.isBrowser) {
      return;
    }

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  }

  private decodeUser(token: string | undefined): AuthUser | undefined {
    if (!token) {
      return undefined;
    }

    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
      return undefined;
    }

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const decoded = Uint8Array.from(atob(paddedBase64), (character) => character.charCodeAt(0));
      const payload: unknown = JSON.parse(new TextDecoder().decode(decoded));

      if (typeof payload !== 'object' || payload === null || !('sub' in payload)) {
        return undefined;
      }

      const claims = payload as Record<string, unknown>;
      if (typeof claims['sub'] !== 'string') {
        return undefined;
      }

      return {
        id: claims['sub'],
        username: typeof claims['username'] === 'string' ? claims['username'] : '',
        ...(typeof claims['name'] === 'string' ? { name: claims['name'] } : {}),
        ...(typeof claims['role'] === 'string' ? { role: claims['role'] } : {}),
      };
    } catch (error) {
      if (
        error instanceof SyntaxError ||
        error instanceof DOMException ||
        error instanceof TypeError
      ) {
        return undefined;
      }

      throw error;
    }
  }
}
