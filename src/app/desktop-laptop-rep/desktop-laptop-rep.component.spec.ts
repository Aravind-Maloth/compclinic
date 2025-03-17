import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DesktopLaptopRepComponent } from './desktop-laptop-rep.component';

describe('DesktopLaptopRepComponent', () => {
  let component: DesktopLaptopRepComponent;
  let fixture: ComponentFixture<DesktopLaptopRepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DesktopLaptopRepComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DesktopLaptopRepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
