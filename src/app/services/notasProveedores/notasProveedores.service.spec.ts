import { TestBed } from '@angular/core/testing';

import { notasProveedoresService } from './notasProveedores.service';

describe('notasProveedoresService', () => {
  let service: notasProveedoresService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(notasProveedoresService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
