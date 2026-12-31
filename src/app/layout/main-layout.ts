import { Component, inject, signal, DestroyRef } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideMap, LucideScrollText, LucideUsers, LucideChevronDown } from '@lucide/angular';
import { LogoComponent } from '../shared/components/logo-component/logo-component';
import { AuthService } from '../services/auth/auth.service';
@Component({
  selector: 'app-main-layout',
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    LogoComponent,
    LucideMap,
    LucideScrollText,
    LucideUsers,
    LucideChevronDown,
  ],
  styleUrl: './main-layout.css',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  auth = inject(AuthService);
  operator = () => this.auth.getUser()?.username ?? '';
  menu = false;
  time = signal(new Date().toISOString().slice(11, 19));
  constructor() {
    const timer = setInterval(() => this.time.set(new Date().toISOString().slice(11, 19)), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
