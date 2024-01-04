import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JustificarPendienteComponent } from './justificar-pendiente.component';

describe('JustificarPendienteComponent', () => {
  let component: JustificarPendienteComponent;
  let fixture: ComponentFixture<JustificarPendienteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JustificarPendienteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JustificarPendienteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
