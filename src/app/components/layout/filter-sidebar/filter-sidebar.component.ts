import { Component, OnInit } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { Category, CategoryService } from '../../../services/category.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-filter-sidebar',
  imports: [
      MatSidenavModule,CommonModule],
  templateUrl: './filter-sidebar.component.html',
  styleUrl: './filter-sidebar.component.css'
})
export class FilterSidebarComponent implements OnInit {
  subCategories:Subcategory[] =[];
  categories:Category[]=[];

  constructor(private subcategoryService: SubcategoryService,private categoryService: CategoryService){}
  ngOnInit(): void {
    this.getAllActiveSubcategory();
  }

  getAllActiveSubcategory(){
    this.subcategoryService.getAllActiveSubcategory().subscribe((result)=>{
      if(result){
        this.subCategories = result;
        console.log(result);
      }else{
        this.subCategories=[];
      }
    });
  }
}
