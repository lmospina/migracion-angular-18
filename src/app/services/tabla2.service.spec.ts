import { TestBed } from '@angular/core/testing';

import { Tabla2Service } from './tabla2.service';

describe('Tabla2Service', () => {
  let service: Tabla2Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Tabla2Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
