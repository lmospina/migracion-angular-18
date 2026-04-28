import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { HomologacionProductosComponent } from './homologacion-productos.component';

describe('HomologacionProductosComponent', () => {
  let component: HomologacionProductosComponent;
  let fixture: ComponentFixture<HomologacionProductosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ HomologacionProductosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HomologacionProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
