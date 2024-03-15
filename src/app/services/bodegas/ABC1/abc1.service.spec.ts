import { TestBed } from '@angular/core/testing';

import { Abc1Service } from './abc1.service';

describe('Abc1Service', () => {
  let service: Abc1Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Abc1Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
