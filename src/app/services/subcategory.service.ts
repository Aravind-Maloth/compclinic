import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';



export interface Subcategory {
  subcategoryName: string;
  subcategoryId:number;
  categoryId?: number;
  createdBy:number;
  updateSubProductStatus:number;
}

@Injectable({
  providedIn: 'root'
})
export class SubcategoryService {

  private apiUrl = 'http://comp-clinic-backend-qa.us-east-1.elasticbeanstalk.com:8080/api/admin/subcategories';

  constructor(private http: HttpClient) {}

  getSubcategories(): Observable<Subcategory[]> {
    return this.http.get<Subcategory[]>(this.apiUrl);
  }
  addSubcategory(subcategory: Subcategory): Observable<Subcategory> {
    return this.http.post<Subcategory>(this.apiUrl, subcategory);
  }

  updateSubcategory(subcategory: Subcategory): Observable<string> {
    return this.http.put<string>(`${this.apiUrl}/update/${subcategory.subcategoryId}`, subcategory, { responseType: 'text' as 'json' });
  }

  deleteSubcategory(subcategory: Subcategory): Observable<string> {
    return this.http.put<string>(`${this.apiUrl}/updateStatus/${subcategory.subcategoryId}?status=${subcategory.updateSubProductStatus}`, { responseType: 'text' as 'json' });
  }
}
