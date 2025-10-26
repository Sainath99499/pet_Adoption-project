import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Adoption {
  _id: string;
  pet: {
    _id: string;
    name: string;
    species: string;
    breed: string;
    images: string[];
  };
  adopter: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address?: {
      street?: string;
      city?: string;
      state?: string;
      zipCode?: string;
    };
  };
  shelter: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  status: string;
  applicationDate: string;
  reviewDate?: string;
  completionDate?: string;
  notes?: string;
  rejectionReason?: string;
  adoptionFee: number;
  paymentStatus: string;
  documents: Array<{
    type: string;
    description: string;
  }>;
  homeVisitScheduled?: string;
  homeVisitCompleted: boolean;
  homeVisitNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdoptionFilters {
  status?: string;
  page?: number;
  limit?: number;
}

export interface AdoptionResponse {
  adoptions: Adoption[];
  totalPages: number;
  currentPage: number;
  total: number;
}

export interface CreateAdoptionRequest {
  petId: string;
  notes?: string;
}

export interface UpdateAdoptionStatusRequest {
  status: string;
  rejectionReason?: string;
  notes?: string;
}

export interface ScheduleHomeVisitRequest {
  scheduledDate: string;
  notes?: string;
}

export interface CompleteHomeVisitRequest {
  completed: boolean;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdoptionService {
  private apiUrl = `${this.getBaseUrl()}/api/adoptions`;

  constructor(private http: HttpClient) {}

  private getBaseUrl(): string {
    // Check if we're in production (Render)
    if (window.location.hostname.includes('onrender.com')) {
      return 'https://pet-adoption-backend.onrender.com';
    }
    // Development
    return 'http://localhost:5000';
  }

  applyForAdoption(adoptionData: CreateAdoptionRequest): Observable<{ message: string; adoption: Adoption }> {
    return this.http.post<{ message: string; adoption: Adoption }>(this.apiUrl, adoptionData);
  }

  getShelterAdoptions(filters: AdoptionFilters = {}): Observable<AdoptionResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof AdoptionFilters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<AdoptionResponse>(`${this.apiUrl}/shelter`, { params });
  }

  getUserAdoptions(filters: AdoptionFilters = {}): Observable<AdoptionResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof AdoptionFilters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<AdoptionResponse>(`${this.apiUrl}/user`, { params });
  }

  getAdoption(id: string): Observable<Adoption> {
    return this.http.get<Adoption>(`${this.apiUrl}/${id}`);
  }

  updateAdoptionStatus(id: string, statusData: UpdateAdoptionStatusRequest): Observable<{ message: string; adoption: Adoption }> {
    return this.http.put<{ message: string; adoption: Adoption }>(`${this.apiUrl}/${id}/status`, statusData);
  }

  scheduleHomeVisit(id: string, visitData: ScheduleHomeVisitRequest): Observable<{ message: string; adoption: Adoption }> {
    return this.http.put<{ message: string; adoption: Adoption }>(`${this.apiUrl}/${id}/home-visit`, visitData);
  }

  completeHomeVisit(id: string, visitData: CompleteHomeVisitRequest): Observable<{ message: string; adoption: Adoption }> {
    return this.http.put<{ message: string; adoption: Adoption }>(`${this.apiUrl}/${id}/home-visit/complete`, visitData);
  }

  getStatusOptions(): string[] {
    return ['pending', 'approved', 'rejected', 'completed'];
  }

  getPaymentStatusOptions(): string[] {
    return ['pending', 'paid', 'refunded'];
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'approved':
        return 'success';
      case 'rejected':
        return 'danger';
      case 'completed':
        return 'info';
      default:
        return 'secondary';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending':
        return 'Under Review';
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'completed':
        return 'Adopted';
      default:
        return status;
    }
  }
}