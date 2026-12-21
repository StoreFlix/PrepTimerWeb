import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { CustomerDetails, RegisterStore } from '../../models/register-company';
import { RegistrationService } from '../../services/registration.service';
@Component({
  selector: 'store-details',
  templateUrl: './store-details.component.html',
  styleUrls: ['./store-details.component.scss']
})

export class StoreDetailsComponent implements OnInit {
  @ViewChild('detailsForm')storeDetailsForm:FormGroupDirective;
  @ViewChild('logo')logo:any;

  @Output() formSubmitted = new EventEmitter<RegisterStore>();
  storeDetails:RegisterStore = new RegisterStore();
  customerDetails:CustomerDetails;

  countriesData:any=[];
  countriesList:any=[];
  stateList:any[] = [];
  timezoneList:any[] = [];
  imageUrl:any;
 
  constructor(private regService:RegistrationService) {
      this.storeDetails.regionName = 'region1';
      this.storeDetails.territoryName = 'territory1';
      this.storeDetails.subTerritoryName = 'subterritory1';
   }

  ngOnInit(): void {
    this.regService.countryStateList.subscribe((e) => {
      this.countriesData = (e || []);
      this.countriesList = this.countriesData;
      let selCountry = this.countriesData.find(c => c.iso3 == "USA")
      if (selCountry)
        this.stateList = (selCountry.states || []);
    });
    this.regService.customerDetails.subscribe((_custDetails) => {
      this.customerDetails = _custDetails;
      if (this.customerDetails.storeDetails) {
        this.storeDetails = this.customerDetails.storeDetails;
      }
    });

    this.regService.timezoneList.subscribe((res)=>{
      if(res)
        this.timezoneList = res;
    })

    this.regService.imageUrl.subscribe((img) => {
      this.imageUrl = img;
    });
  }

  SubmitForm() {
    this.storeDetailsForm.onSubmit(undefined);
    if (this.storeDetailsForm.form.valid){
      this.customerDetails.storeDetails = this.storeDetails;
      this.regService.setCustomerDetails(this.customerDetails);
      this.formSubmitted.emit(this.storeDetails);
    }
  }

  countryChanged(countryCode:string){
    if(countryCode){
      this.stateList = [];
      let selCountry = this.countriesData.find(c=>c.iso3 ==countryCode);
      if(selCountry)
        this.stateList = (selCountry.states || [])
    }
  }

  allowOnlyNumbers(e){
    var inp = String.fromCharCode(e.keyCode);
    if (/[0-9]/.test(inp)) {
      return true;
    } else {
      e.preventDefault();
      return false;
    }
  }

  uploadLogo(files) {
    this.regService.uploadLogo(files);
  }

  editLogo(){
    let inputElement: HTMLElement = this.logo.nativeElement as HTMLElement;
    inputElement.click();
  }

  removeLogo(){
    var  dt = new DataTransfer();
    this.logo.nativeElement.files = dt.files;
    this.imageUrl = null;
    this.regService.setCompanyLogo(null);
  }

}
