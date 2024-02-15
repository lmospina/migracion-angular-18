import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroLlamadasComponent } from './registro-llamadas.component';

describe('RegistroLlamadasComponent', () => {
  let component: RegistroLlamadasComponent;
  let fixture: ComponentFixture<RegistroLlamadasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RegistroLlamadasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistroLlamadasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
