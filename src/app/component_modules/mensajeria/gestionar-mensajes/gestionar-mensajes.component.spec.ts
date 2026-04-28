import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionarMensajesComponent } from './gestionar-mensajes.component';

describe('GestionarMensajesComponent', () => {
  let component: GestionarMensajesComponent;
  let fixture: ComponentFixture<GestionarMensajesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GestionarMensajesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionarMensajesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
