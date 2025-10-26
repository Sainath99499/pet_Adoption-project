import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { PetService, CreatePetRequest } from '../../services/pet';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-pet-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pet-form.html',
  styleUrls: ['./pet-form.css']
})
export class PetFormComponent implements OnInit {
  petData: CreatePetRequest = {
    name: '',
    species: '',
    breed: '',
    age: 0,
    ageUnit: 'months',
    gender: '',
    size: '',
    color: '',
    description: '',
    healthStatus: 'healthy',
    vaccinationStatus: 'not-vaccinated',
    spayedNeutered: false,
    microchipped: false,
    adoptionFee: 0,
    location: {
      city: '',
      state: ''
    },
    contactInfo: {
      name: '',
      phone: '',
      email: ''
    }
  };

  selectedImages: File[] = [];
  loading = false;
  error = '';
  isEditMode = false;
  petId: string | null = null;

  speciesOptions: string[] = [];
  genderOptions: string[] = [];
  sizeOptions: string[] = [];
  healthStatusOptions: string[] = [];
  vaccinationStatusOptions: string[] = [];

  constructor(
    private petService: PetService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.speciesOptions = this.petService.getSpeciesOptions();
    this.genderOptions = this.petService.getGenderOptions();
    this.sizeOptions = this.petService.getSizeOptions();
    this.healthStatusOptions = this.petService.getHealthStatusOptions();
    this.vaccinationStatusOptions = this.petService.getVaccinationStatusOptions();

    // Check if we're in edit mode
    this.petId = this.route.snapshot.paramMap.get('id');
    if (this.petId) {
      this.isEditMode = true;
      this.loadPet();
    }
  }

  loadPet() {
    if (!this.petId) return;
    
    this.loading = true;
    this.petService.getPet(this.petId).subscribe({
      next: (pet) => {
        this.petData = {
          name: pet.name,
          species: pet.species,
          breed: pet.breed,
          age: pet.age,
          ageUnit: pet.ageUnit,
          gender: pet.gender,
          size: pet.size,
          color: pet.color,
          description: pet.description,
          healthStatus: pet.healthStatus,
          vaccinationStatus: pet.vaccinationStatus,
          spayedNeutered: pet.spayedNeutered,
          microchipped: pet.microchipped,
          adoptionFee: pet.adoptionFee,
          location: pet.location,
          contactInfo: pet.contactInfo
        };
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load pet data';
        this.loading = false;
        console.error('Error loading pet:', error);
      }
    });
  }

  onImageSelect(event: any) {
    const files = event.target.files;
    this.selectedImages = Array.from(files);
  }

  onSubmit() {
    if (!this.validateForm()) return;

    this.loading = true;
    this.error = '';

    if (this.isEditMode && this.petId) {
      this.petService.updatePet(this.petId, this.petData, this.selectedImages).subscribe({
        next: (response) => {
          this.loading = false;
          this.router.navigate(['/pets', this.petId]);
        },
        error: (error) => {
          this.loading = false;
          this.error = error.error?.message || 'Failed to update pet';
          console.error('Error updating pet:', error);
        }
      });
    } else {
      this.petService.createPet(this.petData, this.selectedImages).subscribe({
        next: (response) => {
          this.loading = false;
          this.router.navigate(['/pets']);
        },
        error: (error) => {
          this.loading = false;
          this.error = error.error?.message || 'Failed to create pet';
          console.error('Error creating pet:', error);
        }
      });
    }
  }

  validateForm(): boolean {
    if (!this.petData.name || !this.petData.species || !this.petData.breed) {
      this.error = 'Please fill in all required fields';
      return false;
    }
    if (this.petData.age <= 0) {
      this.error = 'Please enter a valid age';
      return false;
    }
    if (this.petData.adoptionFee < 0) {
      this.error = 'Please enter a valid adoption fee';
      return false;
    }
    return true;
  }
}