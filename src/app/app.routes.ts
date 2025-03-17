import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AboutusComponent } from './components/aboutus/aboutus.component';
import { ServicesComponent } from './components/services/services.component';
import { FooterComponent } from './components/footer/footer.component';
import { AdminDashboardComponent } from './components/layout/admin-dashboard/admin-dashboard.component';
import { CategoriesComponent } from './components/admin/categories/categories.component';
import { SubcategoriesComponent } from './components/admin/subcategories/subcategories.component';
import { ProductsComponent } from './components/admin/products/products.component';
import { CategoryFormComponent } from './components/admin/category-form/category-form.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { ChangepasswordComponent } from './components/admin/changepassword/changepassword.component';


export const routes: Routes = [

    { path: '', component: HomeComponent },
    { path: 'about-us', component: AboutusComponent },
    { path: 'services', component: ServicesComponent },
    { path: 'footer', component: FooterComponent },
    { path: 'login', component:AdminLoginComponent },


    {
        path: 'admin',
        component: AdminDashboardComponent,
        children: [
          { path: 'categories', component: CategoriesComponent },
          {path:'category-form',component:CategoryFormComponent},
          { path: 'subcategories', component: SubcategoriesComponent },
          { path: 'products', component: ProductsComponent },
          { path: 'change-password', component: ChangepasswordComponent }

        ]
      },
      // { path:'datarecovery',component:DataRecoveryServicesComponent},
      // {path:'example',component:DesktopLaptopRepComponent},
      { path: '**', redirectTo: 'admin', pathMatch: 'full' }


];
