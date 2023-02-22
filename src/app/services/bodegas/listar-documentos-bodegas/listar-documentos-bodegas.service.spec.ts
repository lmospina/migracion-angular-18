import { TestBed } from '@angular/core/testing';

import { ListarDocumentosBodegasService } from './listar-documentos-bodegas.service';

describe('ListarDocumentosBodegasService', () => {
  let service: ListarDocumentosBodegasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarDocumentosBodegasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
