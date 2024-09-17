import { TestBed } from '@angular/core/testing';

import { E003Service } from './e003.service';

describe('E003Service', () => {
  let service: E003Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(E003Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
