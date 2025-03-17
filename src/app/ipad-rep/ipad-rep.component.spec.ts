import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpadRepComponent } from './ipad-rep.component';

describe('IpadRepComponent', () => {
  let component: IpadRepComponent;
  let fixture: ComponentFixture<IpadRepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IpadRepComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IpadRepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
