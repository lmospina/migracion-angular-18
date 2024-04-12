import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturasGeneradasFactProveedoresComponent } from './facturas-generadas-fact-proveedores.component';

describe('FacturasGeneradasFactProveedoresComponent', () => {
  let component: FacturasGeneradasFactProveedoresComponent;
  let fixture: ComponentFixture<FacturasGeneradasFactProveedoresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturasGeneradasFactProveedoresComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturasGeneradasFactProveedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
