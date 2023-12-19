import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinalizarSeparacionComponent } from './finalizar-separacion.component';

describe('FinalizarSeparacionComponent', () => {
  let component: FinalizarSeparacionComponent;
  let fixture: ComponentFixture<FinalizarSeparacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FinalizarSeparacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinalizarSeparacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
