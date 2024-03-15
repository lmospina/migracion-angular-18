import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosGeneradosAbc1Component } from './documentos-generados-abc1.component';

describe('DocumentosGeneradosAbc1Component', () => {
  let component: DocumentosGeneradosAbc1Component;
  let fixture: ComponentFixture<DocumentosGeneradosAbc1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentosGeneradosAbc1Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentosGeneradosAbc1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
