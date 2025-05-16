import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

export interface ServiceCategory{
    id:number;
    serviceCatName:string;
    status:number;
    serviceImage:string;
    imageName:string;
    adminId: number;
}

@Injectable({
    providedIn: 'root'
})
export class AppService{
    private baseUrl =  'http://23.20.140.103:8080';
    
      constructor(private http: HttpClient) {}

      createServiceCategory(){}
}