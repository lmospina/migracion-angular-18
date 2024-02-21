import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturasProcesoComponent } from './facturas-proceso.component';

describe('FacturasProcesoComponent', () => {
  let component: FacturasProcesoComponent;
  let fixture: ComponentFixture<FacturasProcesoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturasProcesoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturasProcesoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
