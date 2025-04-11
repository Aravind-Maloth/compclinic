import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-service',
  standalone: true,
  templateUrl: './add-service.component.html',
  styleUrls: ['./add-service.component.css'],
  imports: [FormsModule,CommonModule] 
})
export class AddServiceComponent {
serviceDescription: any;
serviceTitle: any;
onFileSelDescriptionected($event: Event) {
throw new Error('Method not implemented.');
}
  bannerHeading: string = '';
  
  selectedFileName: string = '';
  selectedCategory: string = '';

  serviceCategories: string[] = ['Laptop Repair', 'Data Recovery', 'Battery Replacement', 'Screen Repair'];

  onFileSelected(event: any) {
    const file: File = event.target.files[0]; 
    const maxSize = 1 * 1024 * 1024; 
  
    if (file) {
      if (file.size > maxSize) {
        alert('File size exceeds 1 MB. Please select a smaller file.');
        event.target.value = ''; 
        return;
      }
  
      this.selectedFileName = file.name; 
    }
  }
  

  // Method to handle form submission
  addService() {
    console.log('Banner Heading:', this.bannerHeading);
    console.log('Selected Category:', this.selectedCategory);
    console.log('Selected File:', this.selectedFileName);
  }
}
