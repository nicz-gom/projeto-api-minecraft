import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StatusServidor } from '../models/servidor.model';

@Injectable({ providedIn: 'root' })
export class ServidorService {
  private readonly http = inject(HttpClient);

  consultar(endereco: string): Observable<StatusServidor> {
    // encodeURIComponent evita que caracteres como "/" ou "?" quebrem a URL.
    return this.http.get<StatusServidor>(`/api/servidores/${encodeURIComponent(endereco)}`);
  }
}
