import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { ApiService } from '../../services/api.service';

// Example interface for your .NET API entities
interface Item {
  id?: number;
  name: string;
  description: string;
  createdAt?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard">
      <header class="dashboard-header">
        <div class="container flex items-center justify-between">
          <h1>Dashboard</h1>
          <div class="header-actions flex items-center gap-4">
            <span class="user-email">{{ userEmail() }}</span>
            <button class="btn btn-secondary" (click)="logout()">
              Cerrar Sesion
            </button>
          </div>
        </div>
      </header>

      <main class="dashboard-content container py-8">
        <!-- API Configuration Card -->
        <div class="card mb-4">
          <h2>Configuracion de API</h2>
          <p class="config-hint">
            Configura la URL base de tu API .NET para comenzar.
          </p>
          <div class="form-group mt-4">
            <label class="form-label" for="apiUrl">API Base URL</label>
            <input
              type="url"
              id="apiUrl"
              class="form-input"
              [(ngModel)]="apiBaseUrl"
              placeholder="https://tu-api.com/api"
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="endpoint">Endpoint</label>
            <input
              type="text"
              id="endpoint"
              class="form-input"
              [(ngModel)]="currentEndpoint"
              placeholder="items"
            />
          </div>
        </div>

        <!-- CRUD Operations Card -->
        <div class="card mb-4">
          <h2>Operaciones CRUD</h2>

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

          <!-- Create / Edit Form -->
          <form (ngSubmit)="saveItem()" class="item-form">
            <div class="form-row flex gap-4">
              <div class="form-group flex-1">
                <label class="form-label" for="name">Nombre</label>
                <input
                  type="text"
                  id="name"
                  class="form-input"
                  [(ngModel)]="currentItem.name"
                  name="name"
                  placeholder="Nombre del item"
                />
              </div>
              <div class="form-group flex-1">
                <label class="form-label" for="description">Descripcion</label>
                <input
                  type="text"
                  id="description"
                  class="form-input"
                  [(ngModel)]="currentItem.description"
                  name="description"
                  placeholder="Descripcion"
                />
              </div>
            </div>
            <div class="form-actions flex gap-2">
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="isLoading()"
              >
                @if (isEditing()) {
                  Actualizar
                } @else {
                  Crear
                }
              </button>
              @if (isEditing()) {
                <button
                  type="button"
                  class="btn btn-secondary"
                  (click)="cancelEdit()"
                >
                  Cancelar
                </button>
              }
              <button
                type="button"
                class="btn btn-secondary"
                (click)="fetchItems()"
                [disabled]="isLoading()"
              >
                @if (isLoading()) {
                  <span class="spinner"></span>
                }
                Cargar Datos
              </button>
            </div>
          </form>
        </div>

        <!-- Items Table -->
        <div class="card">
          <h2>Datos</h2>
          @if (items().length > 0) {
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Descripcion</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of items(); track item.id) {
                    <tr>
                      <td>{{ item.id }}</td>
                      <td>{{ item.name }}</td>
                      <td>{{ item.description }}</td>
                      <td>{{ item.createdAt | date : 'short' }}</td>
                      <td>
                        <div class="flex gap-2">
                          <button
                            class="btn btn-secondary btn-sm"
                            (click)="editItem(item)"
                          >
                            Editar
                          </button>
                          <button
                            class="btn btn-destructive btn-sm"
                            (click)="deleteItem(item.id!)"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="empty-state">
              <p>No hay datos disponibles.</p>
              <p class="hint">
                Configura tu endpoint y haz clic en "Cargar Datos" para obtener
                informacion de tu API .NET.
              </p>
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .dashboard-header {
        background-color: var(--card);
        border-bottom: 1px solid var(--border);
        padding: 1rem 0;
      }

      .dashboard-header h1 {
        font-size: 1.25rem;
        font-weight: 600;
      }

      .user-email {
        font-size: 0.875rem;
        color: var(--muted-foreground);
      }

      .card h2 {
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 1rem;
      }

      .config-hint {
        color: var(--muted-foreground);
        font-size: 0.875rem;
      }

      .item-form {
        margin-top: 1rem;
      }

      .form-row {
        margin-bottom: 1rem;
      }

      .flex-1 {
        flex: 1;
      }

      .form-actions {
        margin-top: 1rem;
      }

      .btn-sm {
        padding: 0.375rem 0.75rem;
        font-size: 0.75rem;
      }

      .empty-state {
        text-align: center;
        padding: 2rem;
        color: var(--muted-foreground);
      }

      .empty-state .hint {
        font-size: 0.875rem;
        margin-top: 0.5rem;
      }

      @media (max-width: 768px) {
        .form-row {
          flex-direction: column;
        }

        .header-actions {
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  userEmail = signal('');
  items = signal<Item[]>([]);
  isLoading = signal(false);
  isEditing = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  apiBaseUrl = 'https://your-api.com/api';
  currentEndpoint = 'items';
  currentItem: Item = { name: '', description: '' };

  constructor(
    private supabaseService: SupabaseService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.supabaseService.currentUser;
    if (user) {
      this.userEmail.set(user.email || '');
    }

    this.supabaseService.currentUser$.subscribe((user) => {
      if (user) {
        this.userEmail.set(user.email || '');
      }
    });
  }

  fetchItems() {
    this.isLoading.set(true);
    this.clearMessages();

    this.apiService.get<Item[]>(this.currentEndpoint).subscribe({
      next: (data) => {
        this.items.set(data);
        this.isLoading.set(false);
        this.successMessage.set('Datos cargados correctamente');
      },
      error: (error) => {
        this.errorMessage.set(`Error al cargar datos: ${error.message}`);
        this.isLoading.set(false);
      },
    });
  }

  saveItem() {
    this.clearMessages();

    if (!this.currentItem.name) {
      this.errorMessage.set('El nombre es requerido');
      return;
    }

    this.isLoading.set(true);

    if (this.isEditing() && this.currentItem.id) {
      this.apiService
        .put<Item>(this.currentEndpoint, this.currentItem.id, this.currentItem)
        .subscribe({
          next: () => {
            this.successMessage.set('Item actualizado correctamente');
            this.resetForm();
            this.fetchItems();
          },
          error: (error) => {
            this.errorMessage.set(`Error al actualizar: ${error.message}`);
            this.isLoading.set(false);
          },
        });
    } else {
      this.apiService.post<Item>(this.currentEndpoint, this.currentItem).subscribe({
        next: () => {
          this.successMessage.set('Item creado correctamente');
          this.resetForm();
          this.fetchItems();
        },
        error: (error) => {
          this.errorMessage.set(`Error al crear: ${error.message}`);
          this.isLoading.set(false);
        },
      });
    }
  }

  editItem(item: Item) {
    this.currentItem = { ...item };
    this.isEditing.set(true);
  }

  deleteItem(id: number) {
    if (!confirm('Estas seguro de eliminar este item?')) return;

    this.isLoading.set(true);
    this.clearMessages();

    this.apiService.delete(this.currentEndpoint, id).subscribe({
      next: () => {
        this.successMessage.set('Item eliminado correctamente');
        this.fetchItems();
      },
      error: (error) => {
        this.errorMessage.set(`Error al eliminar: ${error.message}`);
        this.isLoading.set(false);
      },
    });
  }

  cancelEdit() {
    this.resetForm();
  }

  resetForm() {
    this.currentItem = { name: '', description: '' };
    this.isEditing.set(false);
    this.isLoading.set(false);
  }

  clearMessages() {
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  async logout() {
    try {
      await this.supabaseService.signOut();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error al cerrar sesion:', error);
    }
  }
}
