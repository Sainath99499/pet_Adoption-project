import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PetService, Pet, PetFilters } from '../../services/pet';

@Component({
  selector: 'app-pet-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pet-list.html',
  styleUrls: ['./pet-list.css']
})
export class PetListComponent implements OnInit {
  pets: Pet[] = [];
  loading = false;
  error = '';
  currentPage = 1;
  totalPages = 1;
  total = 0;
  
  filters: PetFilters = {
    page: 1,
    limit: 12,
    status: 'available'
  };

  speciesOptions: string[] = [];
  genderOptions: string[] = [];
  sizeOptions: string[] = [];

  constructor(private petService: PetService) {}

  ngOnInit() {
    this.speciesOptions = this.petService.getSpeciesOptions();
    this.genderOptions = this.petService.getGenderOptions();
    this.sizeOptions = this.petService.getSizeOptions();
    this.loadPets();
  }

  loadPets() {
    this.loading = true;
    this.error = '';
    
    this.petService.getPets(this.filters).subscribe({
      next: (response: any) => {
        this.pets = response.pets;
        this.currentPage = response.currentPage;
        this.totalPages = response.totalPages;
        this.total = response.total;
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Failed to load pets. Please try again.';
        this.loading = false;
        console.error('Error loading pets:', error);
      }
    });
  }

  onFilterChange() {
    this.filters.page = 1;
    this.loadPets();
  }

  onPageChange(page: number) {
    this.filters.page = page;
    this.loadPets();
  }

  clearFilters() {
    this.filters = {
      page: 1,
      limit: 12,
      status: 'available'
    };
    this.loadPets();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getAgeText(age: number, ageUnit: string): string {
    if (ageUnit === 'months') {
      return age < 12 ? `${age} month${age > 1 ? 's' : ''}` : `${Math.floor(age / 12)} year${Math.floor(age / 12) > 1 ? 's' : ''}`;
    } else {
      return `${age} year${age > 1 ? 's' : ''}`;
    }
  }
}