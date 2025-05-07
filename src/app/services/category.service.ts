import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable } from 'rxjs';

export interface Category {
  categoryId?: number;
  categoryName: string;
  createdBy?: number;
  updatedBy?:number;
  status:number;

}

export interface ApiResponse {
  message: string;
  status: string;
  category?: {
    categoryId: number | null;
    categoryName: string;
    createdBy: number;
    updatedBy: number | null;
    status: number;
  };
}


@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private baseUrl =  'http://34.233.136.131:8080';

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/api/categories`);
  }

  getAllActiveCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/api/categories/activeCategoriesWithProducts`);
  }

  getActiveCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/api/categories/active`);
  }

addCategory(category: Category): Observable<string> {
  return this.http.post<string>(`${this.baseUrl}/api/categories`, category, { responseType: 'text' as 'json' });
}

updateCategory(category: Category): Observable<string> {
  return this.http.put<string>(`${this.baseUrl}/api/categories/${category.categoryId}`, category, { responseType: 'text' as 'json' });
}

deleteCategory(category: Category): Observable<string> {
  return this.http.delete<string>(`${this.baseUrl}/api/categories/${category.categoryId}?status=${category.status}`, { responseType: 'text' as 'json' });
}

getActiveCategoryCount(): Observable<number> {
  return this.http.get<{ activeCategoryCount: number }>(`${this.baseUrl}/api/categories/activeCount`).pipe(
    map(response => response.activeCategoryCount)
  );
}

/*user Services*/

getUserActiveCategories(): Observable<Category[]> {
  return this.http.get<Category[]>(`${this.baseUrl}/api/users/activeCategory/active`);
}

}
