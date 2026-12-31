import { AuthService } from '../../services/auth/auth.service';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LogoComponent } from '../../shared/components/logo-component/logo-component';

@Component({
  imports: [FormsModule, RouterLink, LogoComponent],
  selector: 'app-auth-view',
  styleUrl: './auth-view.css',
  templateUrl: './auth-view.html',
})
export class AuthView {
  private auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected username = '';
  protected email = '';
  protected password = '';
  protected repeatPassword = '';
  protected action = '';

  constructor() {
    this.route.params.subscribe((params) => {
      this.error.set('');
      this.action = params['action'] ?? '';
      this.password = this.repeatPassword = '';
    });
  }

  busy = signal(false);
  error = signal('');
  protected async submit() {
    if (!this.username.trim() || (this.action !== 'login' && this.password !== this.repeatPassword))
      return;
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(
        this.username.trim(),
        this.password,
        this.action === 'login' ? undefined : this.email.trim(),
      );
      void this.router.navigateByUrl('/workspace');
    } catch (e) {
      const status = (e as { status: number }).status;
      this.error.set(
        status === 409
          ? 'El usuario o correo ya existe.'
          : status === 401
            ? 'Usuario o contraseña incorrectos.'
            : status === 400
              ? 'Revisa los datos introducidos.'
              : 'No se pudo conectar con el servidor.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
