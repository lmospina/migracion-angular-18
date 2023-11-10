import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosBodegaGeneradosComponent } from './documentos-bodega-generados.component';

describe('DocumentosBodegaGeneradosComponent', () => {
  let component: DocumentosBodegaGeneradosComponent;
  let fixture: ComponentFixture<DocumentosBodegaGeneradosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentosBodegaGeneradosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentosBodegaGeneradosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
