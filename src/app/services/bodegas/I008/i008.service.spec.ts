import { TestBed } from '@angular/core/testing';

import { I008Service } from './i008.service';

describe('I008Service', () => {
  let service: I008Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I008Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
