import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthResponse, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<User | null>(this.loadStoredUser());
  readonly isLoggedIn = computed(() => !!this.user());
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  constructor() {
    if (localStorage.getItem('tailor_token')) {
      this.refreshProfile();
    }
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return this.http
      .post<AuthResponse>('/api/auth/register', payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  refreshProfile() {
    this.http.get<User>('/api/auth/me').subscribe({
      next: (u) => {
        this.user.set(u);
        localStorage.setItem('tailor_user', JSON.stringify(u));
      },
      error: () => {
        this.clearSession();
      },
    });
  }

  setUser(u: User) {
    this.user.set(u);
    localStorage.setItem('tailor_user', JSON.stringify(u));
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/']);
  }

  private persistSession(res: AuthResponse) {
    localStorage.setItem('tailor_token', res.accessToken);
    localStorage.setItem('tailor_user', JSON.stringify(res.user));
    this.user.set(res.user);
  }

  private clearSession() {
    localStorage.removeItem('tailor_token');
    localStorage.removeItem('tailor_user');
    this.user.set(null);
  }

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem('tailor_user');
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
