import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ProveedoresPageRoutingModule } from './proveedores-routing.module';
import { ProveedoresPage } from './proveedores.page';

@NgModule({
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, ProveedoresPageRoutingModule],
  declarations: [ProveedoresPage],
})
export class ProveedoresPageModule {}
