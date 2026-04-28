import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EntradaSalidaAdministradorComponent } from './entrada-salida-administrador.component';

describe('EntradaSalidaAdministradorComponent', () => {
  let component: EntradaSalidaAdministradorComponent;
  let fixture: ComponentFixture<EntradaSalidaAdministradorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ EntradaSalidaAdministradorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EntradaSalidaAdministradorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
