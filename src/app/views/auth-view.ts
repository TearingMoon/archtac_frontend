import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-auth-view',
  templateUrl: './auth-view.html',
})
export class AuthView {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected username = '';
  protected email = '';
  protected password = '';
  protected repeatPassword = '';
  protected action = '';

  constructor() {
    this.route.params.subscribe((params) => {
      this.action = params['action'] ?? '';
    });
  }

  protected submitLogin(): void {
    void this.router.navigateByUrl('/workspace');
  }

  protected submitRegister(): void {
    void this.router.navigateByUrl('/workspace');
  }
}
