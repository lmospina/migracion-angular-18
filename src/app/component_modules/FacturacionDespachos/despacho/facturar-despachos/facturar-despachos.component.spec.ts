import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturarDespachosComponent } from './facturar-despachos.component';

describe('FacturarDespachosComponent', () => {
  let component: FacturarDespachosComponent;
  let fixture: ComponentFixture<FacturarDespachosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturarDespachosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturarDespachosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
