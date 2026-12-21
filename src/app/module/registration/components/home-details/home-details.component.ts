import { Component,  EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { CustomerDetails, RegisterCompany } from '../../models/register-company';
import { RegistrationService } from '../../services/registration.service';

@Component({
  selector: 'home-details',
  templateUrl: './home-details.component.html',
  styleUrls: ['./home-details.component.scss']
})
export class HomeDetailsComponent implements OnInit {

  constructor(private regService:RegistrationService) { }

  @ViewChild('detailsForm')companyDetailsForm:FormGroupDirective;
  @Output() formSubmitted = new EventEmitter<RegisterCompany>();
  
  companyDetails:RegisterCompany =new RegisterCompany();
  customerDetails:CustomerDetails;
  storeDetails:any;
  message:string;
  imgURL:any;
  companyfrachise:any;
  countriesData:any=[];
  countriesList:any=[];
  stateList:any[] = [];
  franchises:any[];
  homeMap:any ={};
  

  ngOnInit(): void {
    this.companyDetails.logoFile = "Choose file";
    this.companyDetails.country = "United States";

    this.regService.countryStateList.subscribe((e)=>{
      this.countriesData = (e|| [])
      this.countriesList =  this.countriesData ;
      let selCountry = this.countriesData.find(c=>c.iso3 =="USA")
      if(selCountry)
        this.stateList = (selCountry.states || [])
    })

    this.regService.franchiseList.subscribe((franchLst)=>{
        this.franchises = franchLst;
    })

    this.regService.customerDetails.subscribe((_custDetails)=>{
        this.customerDetails = _custDetails;
      if (this.customerDetails.companyDetails) {
        this.companyDetails = this.customerDetails.companyDetails;
      }
      else
        this.companyDetails = new RegisterCompany();
    });

    this.regService.homeMapDetails.subscribe((map)=>{
      this.homeMap.timeZone = map.timeZone;
    })

    
  }

  preview(files) {
    if (files.length === 0)
      return;
    this.companyDetails.logoFile  = files[0].name;
    var mimeType = files[0].type;
    if (mimeType.match(/image\/*/) == null) {
      this.message = "Only images are supported.";
      return;
    }
 
    var reader = new FileReader();
    reader.readAsDataURL(files[0]); 
    reader.onload = (_event) => { 
      this.imgURL = reader.result; 
    }
  }

  SubmitForm() {
    this.companyDetailsForm.onSubmit(undefined);
    if (this.companyDetailsForm.form.valid){
      this.companyDetails.isCommercial = 0;
      this.customerDetails.companyDetails = this.companyDetails;
      this.regService.setCustomerDetails(this.customerDetails);
      this.regService.setHomeMapDetails(this.homeMap);
      this.regService.setNextStep(2);
     // this.formSubmitted.emit(this.companyDetails);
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

  setFranchise(){
    this.regService.setFranchise(this.companyfrachise);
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

}
