import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card card">
        <div class="auth-header">
          <h1>Crear Cuenta</h1>
          <p>Registrate para comenzar</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-error">
            {{ errorMessage() }}
          </div>
        }

        @if (successMessage()) {
          <div class="alert alert-success">
            {{ successMessage() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input
              type="email"
              id="email"
              class="form-input"
              [(ngModel)]="email"
              name="email"
              placeholder="tu@email.com"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Contrasena</label>
            <input
              type="password"
              id="password"
              class="form-input"
              [(ngModel)]="password"
              name="password"
              placeholder="••••••••"
              minlength="6"
              required
            />
            <small class="hint">Minimo 6 caracteres</small>
          </div>

          <div class="form-group">
            <label class="form-label" for="confirmPassword"
              >Confirmar Contrasena</label
            >
            <input
              type="password"
              id="confirmPassword"
              class="form-input"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            [disabled]="isLoading()"
          >
            @if (isLoading()) {
              <span class="spinner"></span>
              Registrando...
            } @else {
              Registrarse
            }
          </button>
        </form>

        <div class="auth-footer">
          <p>
            Ya tienes cuenta?
            <a routerLink="/login">Inicia sesion</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
      }

      .auth-card {
        width: 100%;
        max-width: 400px;
      }

      .auth-header {
        text-align: center;
        margin-bottom: 1.5rem;
      }

      .auth-header h1 {
        font-size: 1.5rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
      }

      .auth-header p {
        color: var(--muted-foreground);
        font-size: 0.875rem;
      }

      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .btn-full {
        width: 100%;
      }

      .hint {
        font-size: 0.75rem;
        color: var(--muted-foreground);
        margin-top: 0.25rem;
        display: block;
      }

      .auth-footer {
        margin-top: 1.5rem;
        text-align: center;
        font-size: 0.875rem;
      }

      .auth-footer a {
        color: var(--primary);
        text-decoration: none;
        font-weight: 500;
      }

      .auth-footer a:hover {
        text-decoration: underline;
      }
    `,
  ],
})
export class RegisterComponent {
  email = '';
  password = '';
  confirmPassword = '';
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async onSubmit() {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.email || !this.password || !this.confirmPassword) {
      this.errorMessage.set('Por favor completa todos los campos');
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage.set('La contrasena debe tener al menos 6 caracteres');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Las contrasenas no coinciden');
      return;
    }

    this.isLoading.set(true);

    try {
      await this.supabaseService.signUp(this.email, this.password);
      this.successMessage.set(
        'Registro exitoso! Revisa tu email para confirmar tu cuenta.'
      );
      this.email = '';
      this.password = '';
      this.confirmPassword = '';
    } catch (error: any) {
      this.errorMessage.set(error.message || 'Error al registrarse');
    } finally {
      this.isLoading.set(false);
    }
  }
}
