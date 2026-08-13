import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SoundToggleComponent } from './shared/components/sound-toggle.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SoundToggleComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
