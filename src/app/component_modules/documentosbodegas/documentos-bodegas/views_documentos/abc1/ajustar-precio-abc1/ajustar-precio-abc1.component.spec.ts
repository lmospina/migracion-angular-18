import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AjustarPrecioAbc1Component } from './ajustar-precio-abc1.component';

describe('AjustarPrecioAbc1Component', () => {
  let component: AjustarPrecioAbc1Component;
  let fixture: ComponentFixture<AjustarPrecioAbc1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AjustarPrecioAbc1Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AjustarPrecioAbc1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
