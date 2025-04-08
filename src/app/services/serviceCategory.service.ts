import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

export interface ServiceCategory {
    id?: number;
    serviceCatName: string;
    serviceCatImage?: string;
    description?: string;
    createdBy?: any;
    updatedBy?: any ;
    status?: number;
}

export interface ApiResponse {
  message: string;
  status: string;
  category?: {
    id?: number | null;
    serviceCatName: string;
    serviceCatImage?: string;
    description?: string;
    createdBy?: number;
    updatedBy?: number | null;
    status?: number;
  };
}


@Injectable({
  providedIn: 'root'
})
export class ServiceCategoryService {
    private baseUrl = 'http://34.233.136.131:8080';

    constructor(private http: HttpClient) {}

    createServiceCategory(serviceCategory: ServiceCategory, file: File | null): Observable<any> {
        const formData = new FormData();
        
        const serviceCategoryDTO = {
            serviceCatName: serviceCategory.serviceCatName,
            description: serviceCategory.description,
            createdBy: serviceCategory.createdBy,
            updatedBy: serviceCategory.createdBy
        };

        console.log('Input serviceCategory:', serviceCategory);
        
        console.log('Prepared DTO:', serviceCategoryDTO);
        
        const dtoBlob = new Blob([JSON.stringify(serviceCategoryDTO)], { 
            type: "application/json" 
        });
        
        const reader = new FileReader();
        reader.onload = () => {
            console.log('Blob content:', reader.result);
        };
        reader.readAsText(dtoBlob);
        
        formData.append("serviceCategoryDTO", dtoBlob);
        
        if (file) {
            console.log('Attached file:', {
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified
            });
            formData.append("imageFile", file, file.name);
        }
        
        console.log('FormData entries:');
        for (const pair of (formData as any).entries()) {
            console.log(pair[0], pair[1]);
        }
        
        return this.http.post(`${this.baseUrl}/api/admin/serviceCategories`, formData, {
        });
    }

      getServiceCategories(): Observable<ServiceCategory[]> {
        return this.http.get<ServiceCategory[]>(`${this.baseUrl}/api/admin/serviceCategories`);
      }

      
      updateCategory(id: number,serviceCategory: ServiceCategory , file: File | null): Observable<any> {
        console.log("update id:"+serviceCategory.id);

        const formData = new FormData();
        
        const serviceCategoryDTO = {
            serviceCatName: serviceCategory.serviceCatName,
            description: serviceCategory.description,
            createdBy: serviceCategory.createdBy,
            updatedBy: serviceCategory.createdBy
        };

        const dtoBlob = new Blob([JSON.stringify(serviceCategoryDTO)], { 
          type: "application/json" 
      });

        const reader = new FileReader();
        reader.onload = () => {
            console.log('Blob content:', reader.result);
        };
        reader.readAsText(dtoBlob);
        
        formData.append("serviceCategoryDTO", dtoBlob);
        
        if (file) {
            console.log('Attached file:', {
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified
            });
            formData.append("imageFile", file, file.name);
        }
        
        console.log('FormData entries:');
        for (const pair of (formData as any).entries()) {
            console.log(pair[0], pair[1]);
        }
        return this.http.put<string>(`${this.baseUrl}/api/admin/serviceCategories/update/${id}`, formData, {
          reportProgress: true,
          observe: 'body'
        });
   }


      deleteCategory(serviceCategory: ServiceCategory): Observable<string> {
        return this.http.put<string>(`${this.baseUrl}/api/admin/serviceCategories/updateStatus/${serviceCategory.id}?status=${serviceCategory.status}`, { responseType: 'text' as 'json' });
      }

      getById(id:number):Observable<ServiceCategory> {
        return this.http.get<ServiceCategory>(`${this.baseUrl}/api/admin/serviceCategories/${id}`);
      }
      
}