import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CronogramaDespachoComponent } from './cronograma-despacho.component';

describe('CronogramaDespachoComponent', () => {
  let component: CronogramaDespachoComponent;
  let fixture: ComponentFixture<CronogramaDespachoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CronogramaDespachoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CronogramaDespachoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
