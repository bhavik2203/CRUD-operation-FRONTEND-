import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, shareReplay, tap } from 'rxjs';

type Tokens = { access: string; refresh: string; role?: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private url = 'http://127.0.0.1:8000/api/auth/';
  private refreshing?: Observable<Tokens>;
  loggedIn = signal(!!localStorage.getItem('access'));

  get accessToken() { return localStorage.getItem('access'); }
  get refreshToken() { return localStorage.getItem('refresh'); }

  login(username: string, password: string) {
    return this.http.post<Tokens>(this.url + 'login/', { username, password })
      .pipe(tap(t => this.store(t)));
  }
    register(username: string, email: string, password: string) {
    return this.http.post(this.url + 'register/', { username, email, password });
  }
  
  refresh() {
    // share one request, because each refresh token works only once
    return this.refreshing ??= this.http
      .post<Tokens>(this.url + 'refresh/', { refresh: this.refreshToken })
      .pipe(tap(t => this.store(t)),
            finalize(() => this.refreshing = undefined),
            shareReplay(1));
  }

  logout() {
    this.http.post(this.url + 'logout/', { refresh: this.refreshToken }).subscribe();
    this.clear();
  }

  clear() {
    localStorage.clear();
    this.loggedIn.set(false);
  }

  private store(t: Tokens) {
    localStorage.setItem('access', t.access);
    localStorage.setItem('refresh', t.refresh);
    if (t.role) localStorage.setItem('role', t.role);
    this.loggedIn.set(true);
  }
}