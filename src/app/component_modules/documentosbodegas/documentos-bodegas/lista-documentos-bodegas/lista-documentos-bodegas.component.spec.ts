import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListaDocumentosBodegasComponent } from './lista-documentos-bodegas.component';

describe('ListaDocumentosBodegasComponent', () => {
  let component: ListaDocumentosBodegasComponent;
  let fixture: ComponentFixture<ListaDocumentosBodegasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListaDocumentosBodegasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListaDocumentosBodegasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
