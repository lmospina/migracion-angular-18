import { TestBed } from '@angular/core/testing';

import { ListarRecepcionesService } from './listar-recepciones.service';

describe('ListarRecepcionesService', () => {
  let service: ListarRecepcionesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarRecepcionesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
