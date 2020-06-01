import { TestBed } from '@angular/core/testing';

import { Tabla1Service } from './tabla1.service';

describe('Tabla1Service', () => {
  let service: Tabla1Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Tabla1Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
