import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarRecepcionesComponent } from './listar-recepciones.component';

describe('ListarRecepcionesComponent', () => {
  let component: ListarRecepcionesComponent;
  let fixture: ComponentFixture<ListarRecepcionesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarRecepcionesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarRecepcionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
