import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pet {
  _id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
  ageUnit: string;
  gender: string;
  size: string;
  color: string;
  description: string;
  images: string[];
  healthStatus: string;
  vaccinationStatus: string;
  spayedNeutered: boolean;
  microchipped: boolean;
  adoptionFee: number;
  location: {
    city: string;
    state: string;
  };
  contactInfo: {
    name: string;
    phone: string;
    email: string;
  };
  status: string;
  postedBy: string;
  adoptedBy?: string;
  adoptionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PetFilters {
  page?: number;
  limit?: number;
  species?: string;
  location?: string;
  minAge?: number;
  maxAge?: number;
  gender?: string;
  size?: string;
  status?: string;
  search?: string;
}

export interface PetResponse {
  pets: Pet[];
  totalPages: number;
  currentPage: number;
  total: number;
}

export interface CreatePetRequest {
  name: string;
  species: string;
  breed: string;
  age: number;
  ageUnit: string;
  gender: string;
  size: string;
  color: string;
  description: string;
  healthStatus: string;
  vaccinationStatus: string;
  spayedNeutered: boolean;
  microchipped: boolean;
  adoptionFee: number;
  location: {
    city: string;
    state: string;
  };
  contactInfo: {
    name: string;
    phone: string;
    email: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PetService {
  private apiUrl = `${this.getBaseUrl()}/api/pets`;

  constructor(private http: HttpClient) {}

  private getBaseUrl(): string {
    // Check if we're in production (Render)
    if (window.location.hostname.includes('onrender.com')) {
      return 'https://pet-adoption-backend.onrender.com';
    }
    // Development
    return 'http://localhost:5000';
  }

  getPets(filters: PetFilters = {}): Observable<PetResponse> {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key as keyof PetFilters];
      if (value !== undefined && value !== null) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<PetResponse>(this.apiUrl, { params });
  }

  getPet(id: string): Observable<Pet> {
    return this.http.get<Pet>(`${this.apiUrl}/${id}`);
  }

  createPet(petData: CreatePetRequest, images: File[]): Observable<{ message: string; pet: Pet }> {
    const formData = new FormData();
    
    // Add pet data
    Object.keys(petData).forEach(key => {
      const value = petData[key as keyof CreatePetRequest];
      if (typeof value === 'object') {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, value.toString());
      }
    });

    // Add images
    images.forEach(image => {
      formData.append('images', image);
    });

    return this.http.post<{ message: string; pet: Pet }>(this.apiUrl, formData);
  }

  updatePet(id: string, petData: Partial<CreatePetRequest>, images?: File[]): Observable<{ message: string; pet: Pet }> {
    const formData = new FormData();
    
    // Add pet data
    Object.keys(petData).forEach(key => {
      const value = petData[key as keyof CreatePetRequest];
      if (value !== undefined && value !== null) {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      }
    });

    // Add new images if provided
    if (images) {
      images.forEach(image => {
        formData.append('images', image);
      });
    }

    return this.http.put<{ message: string; pet: Pet }>(`${this.apiUrl}/${id}`, formData);
  }

  deletePet(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  getUserPets(userId: string): Observable<Pet[]> {
    return this.http.get<Pet[]>(`${this.apiUrl}/user/${userId}`);
  }

  getSpeciesOptions(): string[] {
    return ['dog', 'cat', 'bird', 'rabbit', 'hamster', 'fish', 'other'];
  }

  getGenderOptions(): string[] {
    return ['male', 'female'];
  }

  getSizeOptions(): string[] {
    return ['small', 'medium', 'large'];
  }

  getHealthStatusOptions(): string[] {
    return ['healthy', 'needs-medication', 'special-needs'];
  }

  getVaccinationStatusOptions(): string[] {
    return ['up-to-date', 'partial', 'not-vaccinated'];
  }

  getStatusOptions(): string[] {
    return ['available', 'pending', 'adopted'];
  }
}