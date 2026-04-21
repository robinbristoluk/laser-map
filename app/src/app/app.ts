import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

type LayerMode = 'outline' | 'fill';

export interface FeatureDefinition {
  key: string;
  label: string;
  kind: 'line' | 'area';
  path: string;
  strokeWidth?: number;
}

export interface FeatureGroup {
  key: string;
  label: string;
  features: FeatureDefinition[];
}

interface Layer {
  id: string;
  name: string;
  mode: LayerMode;
  features: Record<string, boolean>;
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

  readonly featureGroups: FeatureGroup[] = [
    {
      key: 'roads',
      label: 'Roads',
      features: [
        {
          key: 'motorway',
          label: 'Motorway / Trunk',
          kind: 'line',
          strokeWidth: 18,
          path: 'M80 730 L720 120'
        },
        {
          key: 'primary',
          label: 'Primary Road',
          kind: 'line',
          strokeWidth: 12,
          path: 'M120 670 L740 250'
        },
        {
          key: 'secondary',
          label: 'Secondary Road',
          kind: 'line',
          strokeWidth: 8,
          path: 'M70 500 L750 500'
        },
        {
          key: 'residential',
          label: 'Residential Street',
          kind: 'line',
          strokeWidth: 5,
          path: 'M170 120 L170 730 M340 80 L340 760 M520 80 L520 760'
        },
        {
          key: 'footway',
          label: 'Path / Footway',
          kind: 'line',
          strokeWidth: 2,
          path: 'M100 300 C200 280 300 320 400 300 C500 280 600 320 700 300'
        }
      ]
    },
    {
      key: 'transport',
      label: 'Transport',
      features: [
        {
          key: 'railway',
          label: 'Railway',
          kind: 'line',
          strokeWidth: 5,
          path: 'M90 160 L690 740 M130 130 L730 710'
        },
        {
          key: 'tram',
          label: 'Tram Line',
          kind: 'line',
          strokeWidth: 3,
          path: 'M200 760 L600 40'
        }
      ]
    },
    {
      key: 'water',
      label: 'Water',
      features: [
        {
          key: 'river',
          label: 'River / Stream',
          kind: 'line',
          strokeWidth: 6,
          path: 'M60 400 C200 380 300 440 450 410 C580 380 680 420 760 400'
        },
        {
          key: 'lake',
          label: 'Lake / Reservoir',
          kind: 'area',
          path: 'M70 620 C210 520 320 620 490 590 C630 560 700 620 740 720 L70 720 Z'
        },
        {
          key: 'coastline',
          label: 'Sea / Coastline',
          kind: 'area',
          path: 'M0 700 C150 660 300 700 450 680 C580 660 700 700 800 680 L800 800 L0 800 Z'
        }
      ]
    },
    {
      key: 'greenspace',
      label: 'Green Space',
      features: [
        {
          key: 'park',
          label: 'Park / Recreation',
          kind: 'area',
          path: 'M95 240 C200 150 330 190 390 280 C470 380 590 360 700 280 L700 470 L95 470 Z'
        },
        {
          key: 'forest',
          label: 'Forest / Woodland',
          kind: 'area',
          path: 'M60 100 C150 60 260 90 340 150 C420 210 500 180 580 120 L580 260 L60 260 Z'
        },
        {
          key: 'farmland',
          label: 'Farmland',
          kind: 'area',
          path: 'M420 500 L720 500 L720 760 L420 760 Z'
        },
        {
          key: 'industrial',
          label: 'Industrial / Commercial',
          kind: 'area',
          path: 'M60 520 L350 520 L350 760 L60 760 Z'
        }
      ]
    },
    {
      key: 'buildings',
      label: 'Buildings',
      features: [
        {
          key: 'buildingOutline',
          label: 'Building Outlines',
          kind: 'line',
          strokeWidth: 1,
          path: 'M200 200 L320 200 L320 360 L200 360 Z M360 200 L500 200 L500 320 L360 320 Z M540 200 L680 200 L680 380 L540 380 Z M200 400 L300 400 L300 500 L200 500 Z M340 400 L480 400 L480 520 L340 520 Z'
        },
        {
          key: 'buildingFill',
          label: 'Building Fills',
          kind: 'area',
          path: 'M200 200 L320 200 L320 360 L200 360 Z M360 200 L500 200 L500 320 L360 320 Z M540 200 L680 200 L680 380 L540 380 Z'
        }
      ]
    },
    {
      key: 'boundaries',
      label: 'Boundaries',
      features: [
        {
          key: 'cityBoundary',
          label: 'City / Town Boundary',
          kind: 'line',
          strokeWidth: 3,
          path: 'M120 80 C400 40 700 80 760 400 C720 700 400 760 100 720 C40 500 60 200 120 80 Z'
        },
        {
          key: 'countryBoundary',
          label: 'Country Boundary',
          kind: 'line',
          strokeWidth: 5,
          path: 'M40 200 C200 100 600 80 760 200 C800 400 760 650 600 760 C400 800 100 760 40 600 C20 450 20 300 40 200 Z'
        }
      ]
    }
  ];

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
        motorway: false,
        primary: true,
        secondary: false,
        residential: false,
        footway: false,
        railway: false,
        tram: false,
        river: true,
        lake: false,
        coastline: false,
        park: true,
        forest: false,
        farmland: false,
        industrial: false,
        buildingOutline: false,
        buildingFill: false,
        cityBoundary: false,
        countryBoundary: false
      }
    });
  }

  removeLayer(id: string): void {
    this.layers = this.layers.filter((layer) => layer.id !== id);
  }

  toggleFeature(layer: Layer, featureKey: string, checked: boolean): void {
    layer.features[featureKey] = checked;
  }

  groupToggleState(layer: Layer, group: FeatureGroup): 'all' | 'none' | 'partial' {
    const enabledCount = group.features.filter((f) => layer.features[f.key]).length;
    if (enabledCount === 0) return 'none';
    if (enabledCount === group.features.length) return 'all';
    return 'partial';
  }

  toggleGroup(layer: Layer, group: FeatureGroup, checked: boolean): void {
    for (const feature of group.features) {
      layer.features[feature.key] = checked;
    }
  }

  layerColor(index: number): string {
    return `hsl(${(index * 80 + 30) % 360} 70% 60%)`;
  }

  featureStrokeWidth(feature: FeatureDefinition): number {
    return feature.kind === 'line' ? (feature.strokeWidth ?? 1) : 4;
  }

  featureFill(layer: Layer, feature: FeatureDefinition, layerIndex: number): string {
    if (feature.kind === 'line') {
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
