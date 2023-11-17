import { TestBed } from '@angular/core/testing';

import { DocumentosBodegaGeneradosService } from './documentos-bodega-generados.service';

describe('DocumentosBodegaGeneradosService', () => {
  let service: DocumentosBodegaGeneradosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocumentosBodegaGeneradosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
