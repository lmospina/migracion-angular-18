import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I007Component } from './i007.component';

describe('I007Component', () => {
  let component: I007Component;
  let fixture: ComponentFixture<I007Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I007Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I007Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
