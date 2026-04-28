import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarAutorizacionesComponent } from './listar-autorizaciones.component';

describe('ListarAutorizacionesComponent', () => {
  let component: ListarAutorizacionesComponent;
  let fixture: ComponentFixture<ListarAutorizacionesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarAutorizacionesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarAutorizacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
