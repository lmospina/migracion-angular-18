import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ASC1Component } from './asc1.component';

describe('ASC1Component', () => {
  let component: ASC1Component;
  let fixture: ComponentFixture<ASC1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ASC1Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ASC1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
