import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubCategoryFormComponent } from './subcategory-form.component';

describe('SubcategoryFormComponent', () => {
  let component: SubCategoryFormComponent;
  let fixture: ComponentFixture<SubCategoryFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubCategoryFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubCategoryFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
