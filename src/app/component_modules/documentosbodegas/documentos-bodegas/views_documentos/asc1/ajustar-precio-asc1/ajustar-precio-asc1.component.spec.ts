import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjustarPrecioAsc1Component } from './ajustar-precio-asc1.component';

describe('AjustarPrecioAsc1Component', () => {
  let component: AjustarPrecioAsc1Component;
  let fixture: ComponentFixture<AjustarPrecioAsc1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AjustarPrecioAsc1Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AjustarPrecioAsc1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
