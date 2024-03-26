import { TestBed } from '@angular/core/testing';

import { E017Service } from './e017.service';

describe('E017Service', () => {
  let service: E017Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(E017Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
