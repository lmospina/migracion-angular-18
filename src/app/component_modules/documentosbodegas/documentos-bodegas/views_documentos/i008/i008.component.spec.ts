import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I008Component } from './i008.component';

describe('I008Component', () => {
  let component: I008Component;
  let fixture: ComponentFixture<I008Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I008Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I008Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
