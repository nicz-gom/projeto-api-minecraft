import { Component, input } from '@angular/core';
import { StatusServidor } from '../../models/servidor.model';

@Component({
  selector: 'app-servidor-card',
  templateUrl: './servidor-card.html',
  styleUrl: './servidor-card.css',
})
export class ServidorCard {
  readonly status = input.required<StatusServidor>();

  readonly iconePadrao = 'icone-padrao.svg';
}
