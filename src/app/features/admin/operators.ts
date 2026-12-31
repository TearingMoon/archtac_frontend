import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideTrash2, LucideSquarePen } from '@lucide/angular';
import { AuthService } from '../../services/auth/auth.service';
import { ConfirmDelete } from '../../shared/components/confirm-delete';

interface Operator {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'visitor';
}
@Component({
  imports: [FormsModule, LucideTrash2, LucideSquarePen, ConfirmDelete],
  templateUrl: './operators.html',
  styleUrl: './operators.css',
})
export class Operators {
  readonly auth = inject(AuthService);
  readonly users = signal<Operator[]>([]);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly editing = signal<(Operator & { password: string }) | undefined>(undefined);
  readonly deleting = signal<Operator | undefined>(undefined);
  query = '';
  get filtered() {
    const q = this.query.trim().toLowerCase();
    return this.users().filter((u) => (u.username + ' ' + u.email).toLowerCase().includes(q));
  }
  ngOnInit() {
    void this.load();
  }
  async load() {
    await this.run(async () => this.users.set(await this.auth.request<Operator[]>('/users')));
  }
  edit(user: Operator = { id: '', username: '', email: '', role: 'visitor' }) {
    this.error.set('');
    this.editing.set({ ...user, password: '' });
  }
  close() {
    if (this.busy()) return;
    this.editing.set(undefined);
    this.deleting.set(undefined);
    this.error.set('');
  }
  async save() {
    const draft = this.editing();
    if (!draft) return;
    const { id, username, email, role, password } = draft;
    await this.run(async () => {
      const saved = await this.auth.request<Operator>(
        id ? '/users/' + id : '/users',
        id ? 'PATCH' : 'POST',
        { username: username.trim(), email: email.trim(), role, ...(password ? { password } : {}) },
      );
      this.users.update((list) =>
        id ? list.map((u) => (u.id === id ? saved : u)) : [...list, saved],
      );
      this.editing.set(undefined);
      this.query = '';
      if (id === this.auth.getUser()?.id && password) this.auth.logout();
    });
  }
  async remove(user: Operator) {
    await this.run(async () => {
      await this.auth.request('/users/' + user.id, 'DELETE');
      this.users.update((list) => list.filter((u) => u.id !== user.id));
      this.deleting.set(undefined);
    });
  }
  private async run(action: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
    } catch (e) {
      const status = (e as { status: number }).status;
      this.error.set(
        status === 409
          ? 'El nombre o el correo ya está en uso.'
          : status === 403
            ? 'Se requieren permisos de administrador.'
            : status === 400
              ? 'Revisa los datos de la cuenta.'
              : 'No se pudo completar la operación. Vuelve a intentarlo.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
