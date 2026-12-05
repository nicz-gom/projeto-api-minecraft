import { Component } from '@angular/core';
import { ConsultaServidor } from './views/consulta-servidor/consulta-servidor';

@Component({
  selector: 'app-root',
  imports: [ConsultaServidor],
  template: '<app-consulta-servidor />',
})
export class App {}
