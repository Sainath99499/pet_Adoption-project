import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService, User } from '../../services/auth';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-profile.html',
  styleUrls: ['./user-profile.css']
})
export class UserProfileComponent implements OnInit {
  user: User | null = null;
  loading = false;
  error = '';
  success = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.loadUser();
  }

  loadUser() {
    this.loading = true;
    this.authService.getCurrentUser().subscribe({
      next: (response) => {
        this.user = response.user;
        // Ensure address is initialized
        if (!this.user.address) {
          this.user.address = {
            street: '',
            city: '',
            state: '',
            zipCode: ''
          };
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load user profile';
        this.loading = false;
        console.error('Error loading user:', error);
      }
    });
  }

  updateProfile() {
    if (!this.user) return;

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService.updateProfile({
      name: this.user.name,
      phone: this.user.phone,
      address: this.user.address
    }).subscribe({
      next: (response) => {
        this.user = response.user;
        this.loading = false;
        this.success = 'Profile updated successfully!';
      },
      error: (error) => {
        this.loading = false;
        this.error = error.error?.message || 'Failed to update profile';
        console.error('Error updating profile:', error);
      }
    });
  }
}