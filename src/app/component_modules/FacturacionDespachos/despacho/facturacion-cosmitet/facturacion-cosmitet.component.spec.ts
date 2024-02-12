import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturacionCosmitetComponent } from './facturacion-cosmitet.component';

describe('FacturacionCosmitetComponent', () => {
  let component: FacturacionCosmitetComponent;
  let fixture: ComponentFixture<FacturacionCosmitetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturacionCosmitetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturacionCosmitetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
