import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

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

  logout(): void {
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
      if (error instanceof SyntaxError || error instanceof DOMException || error instanceof TypeError) {
        return undefined;
      }

      throw error;
    }
  }
}