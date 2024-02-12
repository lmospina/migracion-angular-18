import { TestBed } from '@angular/core/testing';

import { FormulacionExternaService } from './formulacion-externa.service';

describe('FormulacionExternaService', () => {
  let service: FormulacionExternaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FormulacionExternaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
