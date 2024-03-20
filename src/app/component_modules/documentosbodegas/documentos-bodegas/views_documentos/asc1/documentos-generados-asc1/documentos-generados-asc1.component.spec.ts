import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosGeneradosAsc1Component } from './documentos-generados-asc1.component';

describe('DocumentosGeneradosAsc1Component', () => {
  let component: DocumentosGeneradosAsc1Component;
  let fixture: ComponentFixture<DocumentosGeneradosAsc1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentosGeneradosAsc1Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentosGeneradosAsc1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
