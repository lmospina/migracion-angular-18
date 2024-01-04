import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensacionRealizarEntregaComponent } from './dispensacion-realizar-entrega.component';

describe('DispensacionRealizarEntregaComponent', () => {
  let component: DispensacionRealizarEntregaComponent;
  let fixture: ComponentFixture<DispensacionRealizarEntregaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensacionRealizarEntregaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensacionRealizarEntregaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
