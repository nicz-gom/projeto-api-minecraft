import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { StatusServidor } from '../../models/servidor.model';
import { ServidorService } from '../../services/servidor.service';
import { ServidorCard } from '../servidor-card/servidor-card';

@Component({
  selector: 'app-consulta-servidor',
  imports: [ServidorCard],
  templateUrl: './consulta-servidor.html',
  styleUrl: './consulta-servidor.css',
})
export class ConsultaServidor {
  private readonly servidorService = inject(ServidorService);

  // Estado da tela: o template reage sozinho quando esses signals mudam.
  readonly endereco = signal('');
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly resultado = signal<StatusServidor | null>(null);

  consultar(endereco = this.endereco()): void {
    const valor = endereco.trim();
    if (!valor || this.carregando()) return;

    this.endereco.set(valor);
    this.carregando.set(true);
    this.erro.set(null);
    this.resultado.set(null);

    this.servidorService.consultar(valor).subscribe({
      next: (status) => {
        this.resultado.set(status);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }
}

function mensagemDeErro(erro: HttpErrorResponse): string {
  switch (erro.status) {
    case 400:
      return erro.error?.erro ?? 'Endereço inválido. Confira e tente de novo.';
    case 502:
      return 'Não foi possível consultar o servidor agora. Tente de novo em instantes.';
    case 0:
      return 'Não foi possível falar com a API. Ela está rodando?';
    default:
      return 'Algo deu errado. Tente de novo.';
  }
}
