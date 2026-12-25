import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-root',
  imports: [ CommonModule,RouterOutlet,FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {}
