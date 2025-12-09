import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogFacturacionGrupalComponent } from './dialog-facturacion-grupal.component';

describe('DialogFacturacionGrupalComponent', () => {
  let component: DialogFacturacionGrupalComponent;
  let fixture: ComponentFixture<DialogFacturacionGrupalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogFacturacionGrupalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogFacturacionGrupalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
