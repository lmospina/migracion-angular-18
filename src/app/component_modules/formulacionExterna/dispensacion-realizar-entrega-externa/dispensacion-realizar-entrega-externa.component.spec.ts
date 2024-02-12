import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensacionRealizarEntregaExternaComponent } from './dispensacion-realizar-entrega-externa.component';

describe('DispensacionRealizarEntregaExternaComponent', () => {
  let component: DispensacionRealizarEntregaExternaComponent;
  let fixture: ComponentFixture<DispensacionRealizarEntregaExternaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensacionRealizarEntregaExternaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensacionRealizarEntregaExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
