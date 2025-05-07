import { HttpClient, HttpErrorResponse, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';


export interface Product {

  imageUrls?: string[];
  productId: number;
  productName: string;
  price: number;
  stock: number;
  subcategoryId: number;
  categoryId:number;
  shortDescription:string;
  description:string;
  adminId: number;
  updateProductStatus: number;
  productImage:string;
  imageName:string;
  reorderLevel: number;
}
@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl =  'http://34.233.136.131:8080';

  constructor(private http: HttpClient) {}


  addProduct(formData: FormData): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/api/admin/products/create`, formData);
  }

  /** Fetch all products */
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products`);
  }

  /** Fetch a single product by ID */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/api/admin/products/${id}`);
  }

  /** Add a new product */


  /** Update an existing product */
  updateProduct(id: number, imageUrls: string[], formData: FormData): Observable<Product> {
    console.log("imageUrls:"+imageUrls);
    const params = imageUrls.reduce((acc, url) => {
      return acc.append('removedImages', url);
    }, new HttpParams());

    return this.http.put<Product>(
      `${this.apiUrl}/api/admin/products/update/${id}`,
      formData,
      { params: params }
    );
  }

  /** Delete a product */
  deleteProduct(id: number, status: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/api/admin/products/updateProduct/${id}?status=${status}`, {}); // ✅ Pass an empty body
  }

  getActiveProducts():Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/activeProducts`);
  }

  getProductsByCategoryId(categoryid:number):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/getProductsByCategory/${categoryid}`);
  }

  getProductsBySubcategoryId(subcategoryid:number):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/getProductsBySubCategory/${subcategoryid}`);
  }

  getActiveProductByName(productName:string):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/getActiveProductByName/${productName}`);
  }

  getActiveProductCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/api/admin/products/countActiveProducts`);
  }

  getProductsByFilters(minPrice: number, maxPrice: number, brands: number[],brandSearch:string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/bySubcategoryAndPrice?subcategoryIds=${brands}&minPrice=${minPrice}&maxPrice=${maxPrice}&productName=${brandSearch}`);
  }

  getActiveProductBySubCategoryId(subcategoryId:number | undefined):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/subcategory/${subcategoryId}`);
  }

  getAllOrders(status:string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/payment-records/reports/status/${status.toUpperCase()}`);
  }

  getAllOrderReports(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/payment-records/reports`);
  }

  updateOrderStatus(orderId: string, status: string,adminId:number): Observable<any> {
    console.log("updateOrderStatus.");
    const url = `${this.apiUrl}/api/payment-records/status/${orderId}?status=${status}&adminId=${adminId}`;
    console.log("API: " + url);

    return this.http.put(url, {}, {
      responseType: 'text' as 'json'
    });

  }

  getSimilarProducts(productId: number ): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/api/similar-products/${productId}`);
  }

  getOrdersById(orderId:number): Observable<any> {
    console.log("IDDD:"+orderId)
    return this.http.get<any>(`${this.apiUrl}/api/purchaseOrders/reports/order/${orderId}`);
  }

  getReportsCount(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/payment-records/order-status-summary`);
  }

  getTaxInfo(): Observable<any> {
    const name = 'Tax';
    return this.http.get<any>(`${this.apiUrl}/api/configs/by-name/${name}`);
  }

  addTax(taxInfo:any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/configs`, taxInfo);
  }

  updateTax(taxId: number,taxInfo:any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/api/configs/${taxId}`, taxInfo);
  }

  getOrdersByDateAndStatus(status: string, fromDate: string, toDate: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/payment-records/reports/status-date-range?status=${status}&start=${fromDate}&end=${toDate}`);
  }

  getOrderHistoryById(orderId:number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/purchaseOrders/status-history/${orderId}`);
  }

  /* User Services*/

  getUserProductsByCategoryId(categoryid:number):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/users/getProductsByCategory/${categoryid}`);
  }

  getUserProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/api/users/product/${id}`);
  }

  getUserSimilarProducts(productId: number ): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/api/users/similarProduct/${productId}`);
  }

  getUserTaxInfo(): Observable<any> {
    const name = 'Tax';
    return this.http.get<any>(`${this.apiUrl}/api/users/tax/${name}`);
  }

  getUserProductsByFilters(minPrice: number, maxPrice: number, brands: number[],brandSearch:string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/api/users/bySubcategoryAndPrice?subcategoryIds=${brands}&minPrice=${minPrice}&maxPrice=${maxPrice}&productName=${brandSearch}`);
  }
}
