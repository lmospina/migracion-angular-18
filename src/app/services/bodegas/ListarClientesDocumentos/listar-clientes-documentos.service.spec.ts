import { TestBed } from '@angular/core/testing';

import { ListarClientesDocumentosService } from './listar-clientes-documentos.service';

describe('ListarClientesDocumentosService', () => {
  let service: ListarClientesDocumentosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarClientesDocumentosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
