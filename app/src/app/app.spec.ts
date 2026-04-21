import { TestBed } from '@angular/core/testing';
import { App } from './app';
import type { FeatureGroup } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App]
    }).compileComponents();
  });

  it('should create and initialize with one default layer', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
    expect(app.layers).toHaveLength(1);
    expect(app.layers[0].features['primary']).toBe(true);
  });

  it('should add and remove layers', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.addLayer();
    expect(app.layers).toHaveLength(2);

    const layerId = app.layers[1].id;
    app.removeLayer(layerId);
    expect(app.layers).toHaveLength(1);
  });

  it('should apply fill only to area features', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const layer = app.layers[0];

    layer.mode = 'fill';

    const riverDef = app.featureGroups
      .flatMap((g) => g.features)
      .find((f) => f.key === 'river')!;
    const primaryDef = app.featureGroups
      .flatMap((g) => g.features)
      .find((f) => f.key === 'primary')!;

    expect(app.featureFill(layer, riverDef, 0)).toBe('none'); // line feature — never filled
    expect(app.featureFill(layer, primaryDef, 0)).toBe('none'); // line feature

    const lakeDef = app.featureGroups
      .flatMap((g) => g.features)
      .find((f) => f.key === 'lake')!;
    expect(app.featureFill(layer, lakeDef, 0)).toBe(app.layerColor(0)); // area — filled
  });

  it('falls back to entered location when lookup fails', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const originalFetch = globalThis.fetch;

    globalThis.fetch = vi.fn().mockRejectedValue(new Error('network error'));
    app.locationInput = 'Bristol, UK';

    await app.setLocation();

    expect(app.locationName).toBe('Bristol, UK');
    expect(app.locationStatus).toContain('unavailable');

    globalThis.fetch = originalFetch;
  });

  it('should report group toggle state correctly', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const layer = app.layers[0];

    const roadsGroup = app.featureGroups.find((g) => g.key === 'roads')!;

    // Default: only primary is enabled in roads → partial
    expect(app.groupToggleState(layer, roadsGroup)).toBe('partial');

    // Enable all roads
    app.toggleGroup(layer, roadsGroup, true);
    expect(app.groupToggleState(layer, roadsGroup)).toBe('all');

    // Disable all roads
    app.toggleGroup(layer, roadsGroup, false);
    expect(app.groupToggleState(layer, roadsGroup)).toBe('none');
  });

  it('should toggle all features in a group', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const layer = app.layers[0];

    const transportGroup = app.featureGroups.find((g) => g.key === 'transport')!;

    app.toggleGroup(layer, transportGroup, true);
    for (const feature of transportGroup.features) {
      expect(layer.features[feature.key]).toBe(true);
    }

    app.toggleGroup(layer, transportGroup, false);
    for (const feature of transportGroup.features) {
      expect(layer.features[feature.key]).toBe(false);
    }
  });

  it('featureGroups should cover all default feature keys', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    const allGroupKeys = new Set(app.featureGroups.flatMap((g) => g.features.map((f) => f.key)));
    const defaultKeys = Object.keys(app.layers[0].features);

    for (const key of defaultKeys) {
      expect(allGroupKeys.has(key)).toBe(true);
    }
  });
});
