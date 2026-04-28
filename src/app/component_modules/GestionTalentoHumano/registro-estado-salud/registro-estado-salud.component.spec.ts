import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroEstadoSaludComponent } from './registro-estado-salud.component';

describe('RegistroEstadoSaludComponent', () => {
  let component: RegistroEstadoSaludComponent;
  let fixture: ComponentFixture<RegistroEstadoSaludComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RegistroEstadoSaludComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistroEstadoSaludComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
