import { TestBed } from '@angular/core/testing';
import { App } from './app';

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
    expect(app.layers[0].features.mainRoads).toBe(true);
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

    expect(app.featureFill(layer, 'water', 0)).toBe(app.layerColor(0));
    expect(app.featureFill(layer, 'mainRoads', 0)).toBe('none');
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
});
