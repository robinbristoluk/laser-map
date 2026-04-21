import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

type FeatureKey = 'mainRoads' | 'streets' | 'railways' | 'water' | 'parks';
type LayerMode = 'outline' | 'fill';

interface FeatureStyle {
  kind: 'line' | 'area';
  path: string;
  strokeWidth?: number;
}

interface Layer {
  id: string;
  name: string;
  mode: LayerMode;
  features: Record<FeatureKey, boolean>;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  @ViewChild('previewSvg') previewSvg?: ElementRef<SVGElement>;

  readonly title = 'Laser Map Builder';

  readonly featureStyles: Record<FeatureKey, FeatureStyle> = {
    mainRoads: { kind: 'line', path: 'M80 730 L720 120 M120 670 L740 250', strokeWidth: 14 },
    streets: {
      kind: 'line',
      path: 'M70 500 L750 500 M170 120 L170 730 M340 80 L340 760 M520 80 L520 760',
      strokeWidth: 8
    },
    railways: { kind: 'line', path: 'M90 160 L690 740 M130 130 L730 710', strokeWidth: 5 },
    water: { kind: 'area', path: 'M70 620 C210 520 320 620 490 590 C630 560 700 620 740 720 L70 720 Z' },
    parks: { kind: 'area', path: 'M95 240 C200 150 330 190 390 280 C470 380 590 360 700 280 L700 470 L95 470 Z' }
  };

  readonly featureLabels: Record<FeatureKey, string> = {
    mainRoads: 'Main Roads',
    streets: 'Streets',
    railways: 'Railways',
    water: 'Water',
    parks: 'Parks'
  };

  readonly featureKeys = Object.keys(this.featureStyles) as FeatureKey[];

  locationInput = '';
  locationStatus = 'No location selected.';
  locationName = '';
  coordinates: [number, number] | null = null;
  layers: Layer[] = [];

  constructor() {
    this.addLayer();
  }

  addLayer(): void {
    const layerNumber = this.layers.length + 1;
    this.layers.push({
      id: this.newId(),
      name: `Layer ${layerNumber}`,
      mode: 'outline',
      features: {
        mainRoads: true,
        streets: true,
        railways: false,
        water: true,
        parks: false
      }
    });
  }

  removeLayer(id: string): void {
    this.layers = this.layers.filter((layer) => layer.id !== id);
  }

  toggleFeature(layer: Layer, feature: FeatureKey, checked: boolean): void {
    layer.features[feature] = checked;
  }

  layerColor(index: number): string {
    return `hsl(${(index * 80 + 30) % 360} 70% 60%)`;
  }

  isLineFeature(feature: FeatureKey): boolean {
    return this.featureStyles[feature].kind === 'line';
  }

  featureStrokeWidth(feature: FeatureKey): number {
    return this.featureStyles[feature].kind === 'line' ? this.featureStyles[feature].strokeWidth ?? 1 : 4;
  }

  featureFill(layer: Layer, feature: FeatureKey, layerIndex: number): string {
    if (this.featureStyles[feature].kind === 'line') {
      return 'none';
    }

    return layer.mode === 'fill' ? this.layerColor(layerIndex) : 'none';
  }

  get locationSummary(): string {
    if (!this.locationName) {
      return 'Location: Not set';
    }

    if (!this.coordinates) {
      return `Location: ${this.locationName}`;
    }

    return `Location: ${this.locationName} (${this.coordinates[1].toFixed(4)}, ${this.coordinates[0].toFixed(4)})`;
  }

  async setLocation(): Promise<void> {
    const input = this.locationInput.trim();
    if (!input) {
      this.locationStatus = 'Please enter a location.';
      return;
    }

    this.locationStatus = 'Loading location…';

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(input)}&limit=1`,
        {
          headers: {
            Accept: 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding request failed');
      }

      const data = (await response.json()) as Array<{ display_name: string; lat: string; lon: string }>;
      if (!Array.isArray(data) || !data[0]) {
        throw new Error('No location found');
      }

      this.locationName = data[0].display_name;
      this.coordinates = [Number(data[0].lon), Number(data[0].lat)];
      this.locationStatus = 'Location loaded.';
    } catch {
      this.locationName = input;
      this.coordinates = null;
      this.locationStatus = 'Location lookup unavailable; using entered text only.';
    }
  }

  downloadSvg(): void {
    const preview = this.previewSvg?.nativeElement;
    if (!preview) {
      return;
    }

    const data = new Blob([preview.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(data);
    link.download = `${(this.locationName || 'laser-map').replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}.svg`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  }

  private newId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
