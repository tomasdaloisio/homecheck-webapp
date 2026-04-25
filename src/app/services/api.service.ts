import { Injectable } from '@angular/core';
import { Observable, from, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SupabaseService } from './supabase.service';
import { environment } from '../../environments/environment';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private supabaseService: SupabaseService) {}

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.supabaseService.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // GET request
  get<T>(endpoint: string, params?: Record<string, string>): Observable<T> {
    let url = `${this.baseUrl}/${endpoint}`;
    
    if (params) {
      const searchParams = new URLSearchParams(params);
      url += `?${searchParams.toString()}`;
    }

    return from(
      fetch(url, {
        method: 'GET',
        headers: this.getHeaders(),
      }).then((res) => this.handleResponse<T>(res))
    ).pipe(
      catchError((error) => {
        console.error('GET Error:', error);
        return throwError(() => error);
      })
    );
  }

  // GET by ID
  getById<T>(endpoint: string, id: string | number): Observable<T> {
    return from(
      fetch(`${this.baseUrl}/${endpoint}/${id}`, {
        method: 'GET',
        headers: this.getHeaders(),
      }).then((res) => this.handleResponse<T>(res))
    ).pipe(
      catchError((error) => {
        console.error('GET by ID Error:', error);
        return throwError(() => error);
      })
    );
  }

  // POST request
  post<T, R = T>(endpoint: string, body: T): Observable<R> {
    return from(
      fetch(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      }).then((res) => this.handleResponse<R>(res))
    ).pipe(
      catchError((error) => {
        console.error('POST Error:', error);
        return throwError(() => error);
      })
    );
  }

  // PUT request
  put<T, R = T>(endpoint: string, id: string | number, body: T): Observable<R> {
    return from(
      fetch(`${this.baseUrl}/${endpoint}/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      }).then((res) => this.handleResponse<R>(res))
    ).pipe(
      catchError((error) => {
        console.error('PUT Error:', error);
        return throwError(() => error);
      })
    );
  }

  // PATCH request
  patch<T, R = T>(endpoint: string, id: string | number, body: Partial<T>): Observable<R> {
    return from(
      fetch(`${this.baseUrl}/${endpoint}/${id}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      }).then((res) => this.handleResponse<R>(res))
    ).pipe(
      catchError((error) => {
        console.error('PATCH Error:', error);
        return throwError(() => error);
      })
    );
  }

  // DELETE request
  delete<T = void>(endpoint: string, id: string | number): Observable<T> {
    return from(
      fetch(`${this.baseUrl}/${endpoint}/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      }).then((res) => this.handleResponse<T>(res))
    ).pipe(
      catchError((error) => {
        console.error('DELETE Error:', error);
        return throwError(() => error);
      })
    );
  }

  // Generic CRUD service factory
  createCrudService<T extends { id?: string | number }>(endpoint: string) {
    return {
      getAll: (params?: Record<string, string>) => this.get<T[]>(endpoint, params),
      getById: (id: string | number) => this.getById<T>(endpoint, id),
      create: (data: Omit<T, 'id'>) => this.post<Omit<T, 'id'>, T>(endpoint, data),
      update: (id: string | number, data: T) => this.put<T>(endpoint, id, data),
      partialUpdate: (id: string | number, data: Partial<T>) => this.patch<T>(endpoint, id, data),
      delete: (id: string | number) => this.delete(endpoint, id),
    };
  }
}
