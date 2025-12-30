
import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RequestsService } from '../../services/requests.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-request-wizard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './request-wizard.component.html',
  styleUrl: './request-wizard.component.css'
})
export class RequestWizardComponent {
  citiesList = [
    "תל אביב", "ירושלים", "חיפה", "ראשון לציון", "פתח תקווה", "אשדוד", "נתניה", "באר שבע",
    "חולון", "בני ברק", "רמת גן", "רחובות", "בת ים", "אשקלון", "הרצליה", "כפר סבא", "מודיעין"
  ];

  currentStep = 1;
  files: File[] = [];
  isLoading = false;
  scoreResult: any = null;
  errorMsg = '';

  desiredRent: number | null = null;
  newCityInput: string = '';
  selectedCities: string[] = [];

  requestsService = inject(RequestsService);
  router = inject(Router);

  addCity() {
    if (this.newCityInput && !this.selectedCities.includes(this.newCityInput)) {
      this.selectedCities.push(this.newCityInput);
      this.newCityInput = '';
    }
  }

  removeCity(index: number) {
    this.selectedCities.splice(index, 1);
  }

  get isStep1Valid(): boolean {
    return !!this.desiredRent && this.selectedCities.length > 0;
  }

  onFileSelected(event: any) {
    if (event.target.files) {
      for (let i = 0; i < event.target.files.length; i++) {
        this.files.push(event.target.files[i]);
      }
    }
  }

  removeFile(index: number) {
    this.files.splice(index, 1);
  }

  submitAnalysis() {
    if (this.files.length === 0 || !this.desiredRent || this.selectedCities.length === 0) return;

    this.isLoading = true;
    this.errorMsg = '';

    const formData = new FormData();
    formData.append('DesiredRent', this.desiredRent.toString());

    // Append cities as 'cities' (matches Controller param name)
    for (const city of this.selectedCities) {
      formData.append('cities', city);
    }

    for (let i = 0; i < this.files.length; i++) {
      formData.append('files', this.files[i]);
    }

    this.requestsService.calculateScore(formData).subscribe({
      next: (res) => {
        this.scoreResult = res;
        this.isLoading = false;
        this.currentStep = 3;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = 'Failed to analyze: ' + (err.error?.message || err.statusText);
      }
    });
  }
}
