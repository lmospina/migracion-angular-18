import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarSeleccionarLoteDocumentosComponent } from './listar-seleccionar-lote-documentos.component';

describe('ListarSeleccionarLoteDocumentosComponent', () => {
  let component: ListarSeleccionarLoteDocumentosComponent;
  let fixture: ComponentFixture<ListarSeleccionarLoteDocumentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarSeleccionarLoteDocumentosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarSeleccionarLoteDocumentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
