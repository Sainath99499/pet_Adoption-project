import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AdoptionService, CreateAdoptionRequest } from '../../services/adoption';
import { PetService, Pet } from '../../services/pet';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-adoption-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './adoption-form.html',
  styleUrls: ['./adoption-form.css']
})
export class AdoptionFormComponent implements OnInit {
  pet: Pet | null = null;
  adoptionData: CreateAdoptionRequest = {
    petId: '',
    notes: ''
  };
  
  loading = false;
  error = '';

  constructor(
    private adoptionService: AdoptionService,
    private petService: PetService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const petId = this.route.snapshot.paramMap.get('petId');
    if (petId) {
      this.adoptionData.petId = petId;
      this.loadPet(petId);
    }
  }

  loadPet(id: string) {
    this.loading = true;
    this.petService.getPet(id).subscribe({
      next: (pet) => {
        this.pet = pet;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load pet details';
        this.loading = false;
        console.error('Error loading pet:', error);
      }
    });
  }

  onSubmit() {
    if (!this.adoptionData.petId) {
      this.error = 'Pet ID is required';
      return;
    }

    this.loading = true;
    this.error = '';

    this.adoptionService.applyForAdoption(this.adoptionData).subscribe({
      next: (response) => {
        this.loading = false;
        this.router.navigate(['/pets']);
      },
      error: (error) => {
        this.loading = false;
        this.error = error.error?.message || 'Failed to submit adoption application';
        console.error('Error submitting adoption:', error);
      }
    });
  }
}