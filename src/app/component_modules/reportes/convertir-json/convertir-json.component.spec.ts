import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConvertirJsonComponent } from './convertir-json.component';

describe('ConvertirJsonComponent', () => {
  let component: ConvertirJsonComponent;
  let fixture: ComponentFixture<ConvertirJsonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConvertirJsonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConvertirJsonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
