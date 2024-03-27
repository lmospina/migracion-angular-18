import { ComponentFixture, TestBed } from '@angular/core/testing';

import { E017Component } from './e017.component';

describe('E017Component', () => {
  let component: E017Component;
  let fixture: ComponentFixture<E017Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ E017Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(E017Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
