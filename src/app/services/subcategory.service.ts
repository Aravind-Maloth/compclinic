import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';



export interface Subcategory {
  subcategoryName: string;
  subcategoryId:number;
  categoryId?: number;
  createdBy:number;
  updatedBy:number;
  updateSubProductStatus:number;
  categoryName:string;
}

@Injectable({
  providedIn: 'root'
})
export class SubcategoryService {

  private apiUrl =  'http://34.233.136.131:8080';

  constructor(private http: HttpClient) {}

  getSubcategories(): Observable<Subcategory[]> {
    return this.http.get<Subcategory[]>(`${this.apiUrl}/api/admin/subcategories`);
  }

  getSubcategory(subcategoryId: number): Observable<Subcategory> {
    return this.http.get<Subcategory>(`${this.apiUrl}/api/admin/subcategories/${subcategoryId}`);
  }

  getActiveSubCategories(num:number): Observable<Subcategory[]> {
    return this.http.get<Subcategory[]>(`${this.apiUrl}/api/admin/subcategories/active/${num}`);
  }

  getSubcategoriesByCategoryId(categoryId: number): Observable<Subcategory[]> {
    return this.http.get<Subcategory[]>(`${this.apiUrl}/api/admin/subcategories/category/${categoryId}`);
  }

  addSubcategory(subcategory: Subcategory): Observable<string> {
    return this.http.post<string>(`${this.apiUrl}/api/admin/subcategories`,subcategory, { responseType: 'text' as 'json' });
  }

  updateSubcategory(subcategory: Subcategory): Observable<string> {
    return this.http.put<string>(`${this.apiUrl}/api/admin/subcategories/update/${subcategory.subcategoryId}`, subcategory, { responseType: 'text' as 'json' });
  }

  updatecategoryStatus(subcategory: Subcategory): Observable<string> {
    return this.http.put(`${this.apiUrl}/api/admin/subcategories/updateStatus/${subcategory.subcategoryId}?status=${subcategory.updateSubProductStatus}`,
      {},
      { responseType: 'text' }
    );
  }

  getAllActiveSubcategory():Observable<Subcategory[]>{
    return this.http.get<Subcategory[]>(`${this.apiUrl}/api/admin/subcategories/getAllActiveSubcategories`);
  }

  getActiveSubcategoryCount(categoryId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/api/admin/subcategories/count/active`);
 }

 /* User Services*/

 getUserActiveSubCategories(num:number): Observable<Subcategory[]> {
  return this.http.get<Subcategory[]>(`${this.apiUrl}/api/users/GetActiveSubcategoryByCategory/${num}`);
}
}
