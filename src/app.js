const FEATURE_STYLES = {
  mainRoads: { path: 'M80 730 L720 120 M120 670 L740 250', strokeWidth: 14 },
  streets: { path: 'M70 500 L750 500 M170 120 L170 730 M340 80 L340 760 M520 80 L520 760', strokeWidth: 8 },
  railways: { path: 'M90 160 L690 740 M130 130 L730 710', strokeWidth: 5 },
  water: { shape: 'M70 620 C210 520 320 620 490 590 C630 560 700 620 740 720 L70 720 Z' },
  parks: { shape: 'M95 240 C200 150 330 190 390 280 C470 380 590 360 700 280 L700 470 L95 470 Z' }
};

const DEFAULT_FEATURES = {
  mainRoads: true,
  streets: true,
  railways: false,
  water: true,
  parks: false
};

const state = {
  locationName: '',
  coordinates: null,
  layers: []
};

const layerContainer = document.querySelector('#layers');
const preview = document.querySelector('#preview');
const locationInput = document.querySelector('#location-input');
const locationStatus = document.querySelector('#location-status');
const previewLocation = document.querySelector('#preview-location');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createLayer() {
  return {
    id: crypto.randomUUID(),
    name: `Layer ${state.layers.length + 1}`,
    mode: 'outline',
    features: { ...DEFAULT_FEATURES }
  };
}

function addLayer() {
  state.layers.push(createLayer());
  render();
}

function removeLayer(id) {
  state.layers = state.layers.filter((layer) => layer.id !== id);
  render();
}

function updateLayerName(id, value) {
  const layer = state.layers.find((item) => item.id === id);
  if (!layer) return;
  layer.name = value.trim() || layer.name;
  render();
}

function updateLayerMode(id, mode) {
  const layer = state.layers.find((item) => item.id === id);
  if (!layer) return;
  layer.mode = mode;
  render();
}

function updateFeature(id, feature, enabled) {
  const layer = state.layers.find((item) => item.id === id);
  if (!layer) return;
  layer.features[feature] = enabled;
  render();
}

function renderLayerCard(layer) {
  const card = document.createElement('article');
  card.className = 'layer-card';

  const features = Object.keys(DEFAULT_FEATURES)
    .map((feature) => {
      const label = feature.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
      return `<label><input type="checkbox" data-action="feature" data-feature="${feature}" ${
        layer.features[feature] ? 'checked' : ''
      } /> ${label}</label>`;
    })
    .join('');

  card.innerHTML = `
    <div class="heading-row">
      <input type="text" aria-label="Layer name" data-action="name" />
      <button type="button" data-action="remove">Remove</button>
    </div>

    <fieldset>
      <legend>Style</legend>
      <label><input type="radio" name="mode-${layer.id}" value="outline" data-action="mode" ${
    layer.mode === 'outline' ? 'checked' : ''
  } /> Outline</label>
      <label><input type="radio" name="mode-${layer.id}" value="fill" data-action="mode" ${
    layer.mode === 'fill' ? 'checked' : ''
  } /> Fill</label>
    </fieldset>

    <fieldset>
      <legend>Features</legend>
      <div class="feature-grid">${features}</div>
    </fieldset>
  `;

  card.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const action = target.dataset.action;

    if (action === 'mode') {
      updateLayerMode(layer.id, target.value);
    }

    if (action === 'feature') {
      updateFeature(layer.id, target.dataset.feature, target.checked);
    }
  });

  const nameInput = card.querySelector('[data-action="name"]');
  if (nameInput) {
    nameInput.value = layer.name;
    nameInput.addEventListener('blur', (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement) {
        updateLayerName(layer.id, target.value);
      }
    });
  }

  const removeButton = card.querySelector('[data-action="remove"]');
  if (removeButton) {
    removeButton.addEventListener('click', () => removeLayer(layer.id));
  }

  return card;
}

function renderPreview() {
  const background = '<rect x="0" y="0" width="800" height="800" fill="#111827" />';
  const layersSvg = state.layers
    .map((layer, index) => {
      const color = `hsl(${(index * 80 + 30) % 360} 70% 60%)`;
      const nodes = Object.entries(layer.features)
        .filter(([, enabled]) => enabled)
        .map(([name]) => {
          const feature = FEATURE_STYLES[name];
          if (!feature) return '';
          if (feature.path) {
            return `<path d="${feature.path}" fill="none" stroke="${color}" stroke-width="${
              feature.strokeWidth
            }" stroke-linecap="round" opacity="0.9" />`;
          }
          const fill = layer.mode === 'fill' ? color : 'none';
          return `<path d="${feature.shape}" fill="${fill}" stroke="${color}" stroke-width="4" opacity="0.7" />`;
        })
        .join('');
      return `<g data-layer="${escapeHtml(layer.name)}">${nodes}</g>`;
    })
    .join('');

  preview.innerHTML = `${background}${layersSvg}`;
}

function renderLayers() {
  layerContainer.innerHTML = '';
  if (state.layers.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No layers yet. Add a layer to get started.';
    empty.className = 'status';
    layerContainer.append(empty);
    return;
  }

  state.layers.forEach((layer) => {
    layerContainer.append(renderLayerCard(layer));
  });
}

function render() {
  renderLayers();
  renderPreview();
  previewLocation.textContent = state.locationName
    ? `Location: ${state.locationName}${
        state.coordinates ? ` (${state.coordinates[1].toFixed(4)}, ${state.coordinates[0].toFixed(4)})` : ''
      }`
    : 'Location: Not set';
}

async function setLocation() {
  const input = locationInput.value.trim();
  if (!input) {
    locationStatus.textContent = 'Please enter a location.';
    return;
  }

  locationStatus.textContent = 'Loading location…';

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

    const data = await response.json();
    if (!Array.isArray(data) || !data[0]) {
      throw new Error('No location found');
    }

    state.locationName = data[0].display_name;
    state.coordinates = [Number(data[0].lon), Number(data[0].lat)];
    locationStatus.textContent = 'Location loaded.';
  } catch (_error) {
    state.locationName = input;
    state.coordinates = null;
    locationStatus.textContent = 'Location lookup unavailable; using entered text only.';
  }

  render();
}

function downloadSvg() {
  const data = new Blob([preview.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(data);
  link.download = `${(state.locationName || 'laser-map').replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

document.querySelector('#load-location').addEventListener('click', setLocation);
document.querySelector('#add-layer').addEventListener('click', addLayer);
document.querySelector('#download-svg').addEventListener('click', downloadSvg);

addLayer();
render();
