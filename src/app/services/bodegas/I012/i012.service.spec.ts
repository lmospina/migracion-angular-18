import { TestBed } from '@angular/core/testing';

import { I012Service } from './i012.service';

describe('I012Service', () => {
  let service: I012Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I012Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
