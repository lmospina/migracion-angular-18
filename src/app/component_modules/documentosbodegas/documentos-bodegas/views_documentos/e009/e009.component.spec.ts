import { ComponentFixture, TestBed } from '@angular/core/testing';

import { E009Component } from './e009.component';

describe('E009Component', () => {
  let component: E009Component;
  let fixture: ComponentFixture<E009Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ E009Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(E009Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
