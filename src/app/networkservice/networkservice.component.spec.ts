import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkserviceComponent } from './networkservice.component';

describe('NetworkserviceComponent', () => {
  let component: NetworkserviceComponent;
  let fixture: ComponentFixture<NetworkserviceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkserviceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NetworkserviceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
