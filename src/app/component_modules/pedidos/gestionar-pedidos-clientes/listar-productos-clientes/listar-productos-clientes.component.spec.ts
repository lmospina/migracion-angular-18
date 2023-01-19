import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosClientesComponent } from './listar-productos-clientes.component';

describe('ListarProductosClientesComponent', () => {
  let component: ListarProductosClientesComponent;
  let fixture: ComponentFixture<ListarProductosClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarProductosClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarProductosClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
