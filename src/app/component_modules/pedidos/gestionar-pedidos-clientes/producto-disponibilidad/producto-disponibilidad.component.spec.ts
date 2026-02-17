import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoDisponibilidadComponent } from './producto-disponibilidad.component';

describe('ProductoDisponibilidadComponent', () => {
  let component: ProductoDisponibilidadComponent;
  let fixture: ComponentFixture<ProductoDisponibilidadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductoDisponibilidadComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoDisponibilidadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
