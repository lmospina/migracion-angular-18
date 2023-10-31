import { TestBed } from '@angular/core/testing';

import { TemporalesDocumentosBodegasService } from './temporales-documentos-bodegas.service';

describe('TemporalesDocumentosBodegasService', () => {
  let service: TemporalesDocumentosBodegasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TemporalesDocumentosBodegasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
