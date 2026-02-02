import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrarTemperaturaComponent } from './registrar-temperatura.component';

describe('RegistrarTemperaturaComponent', () => {
    let component: RegistrarTemperaturaComponent;
    let fixture: ComponentFixture<RegistrarTemperaturaComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [RegistrarTemperaturaComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(RegistrarTemperaturaComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
