import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PetService, Pet } from '../../services/pet';

@Component({
  selector: 'app-pet-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pet-detail.html',
  styleUrls: ['./pet-detail.css']
})
export class PetDetailComponent implements OnInit {
  pet: Pet | null = null;
  loading = false;
  error = '';

  constructor(
    private petService: PetService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const petId = this.route.snapshot.paramMap.get('id');
    if (petId) {
      this.loadPet(petId);
    }
  }

  loadPet(id: string) {
    this.loading = true;
    this.error = '';

    this.petService.getPet(id).subscribe({
      next: (pet) => {
        this.pet = pet;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load pet details. Please try again.';
        this.loading = false;
        console.error('Error loading pet:', error);
      }
    });
  }

  getAgeText(age: number, ageUnit: string): string {
    if (ageUnit === 'months') {
      return age < 12 ? `${age} month${age > 1 ? 's' : ''}` : `${Math.floor(age / 12)} year${Math.floor(age / 12) > 1 ? 's' : ''}`;
    } else {
      return `${age} year${age > 1 ? 's' : ''}`;
    }
  }
}