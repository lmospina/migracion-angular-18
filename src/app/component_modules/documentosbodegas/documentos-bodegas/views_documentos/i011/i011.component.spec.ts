import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I011Component } from './i011.component';

describe('I011Component', () => {
  let component: I011Component;
  let fixture: ComponentFixture<I011Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I011Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I011Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
