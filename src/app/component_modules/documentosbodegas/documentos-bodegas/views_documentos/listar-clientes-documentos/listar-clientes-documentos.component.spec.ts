import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarClientesDocumentosComponent } from './listar-clientes-documentos.component';

describe('ListarClientesDocumentosComponent', () => {
  let component: ListarClientesDocumentosComponent;
  let fixture: ComponentFixture<ListarClientesDocumentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarClientesDocumentosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarClientesDocumentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
