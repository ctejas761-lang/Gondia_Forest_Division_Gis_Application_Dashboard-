/* ===============================
   TOAST NOTIFICATION SYSTEM
   =============================== */
function showToast(message, type = 'info', duration = 3000) {
  var container = document.getElementById('toastContainer');
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  var icons = { info: 'fa-circle-info', success: 'fa-circle-check', error: 'fa-circle-exclamation' };
  toast.innerHTML = '<i class="fa-solid ' + (icons[type] || icons.info) + '"></i> ' + message;
  container.appendChild(toast);
  setTimeout(function() {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(function() { toast.remove(); }, 300);
  }, duration);
}

function showPlantationNotAvailable(name, checkbox) {
  if (checkbox.checked) {
    showToast(name + ' is not available yet.', 'info', 2500);
    checkbox.checked = false;
  }
}

/* ===============================
   LOADING OVERLAY
   =============================== */
function showLoading() {
  document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
  document.getElementById('loadingOverlay').classList.remove('active');
}

/* ===============================
   SIDEBAR TOGGLE
   =============================== */
var sidebar = document.getElementById('sidebar');
var sidebarToggle = document.getElementById('sidebarToggle');
var sidebarClose = document.getElementById('sidebarClose');

function toggleSidebar() {
  sidebar.classList.toggle('collapsed');
}

sidebarToggle.addEventListener('click', toggleSidebar);
sidebarClose.addEventListener('click', function() {
  sidebar.classList.add('collapsed');
});

/* ===============================
   ACCORDION SECTIONS
   =============================== */
document.querySelectorAll('.layer-section-header').forEach(function(header) {
  header.addEventListener('click', function() {
    var section = this.parentElement;
    var isOpen = section.classList.contains('open');

    // Close all sections
    document.querySelectorAll('.layer-section').forEach(function(s) {
      s.classList.remove('open');
      s.querySelector('.layer-section-header').setAttribute('aria-expanded', 'false');
    });

    // Open clicked section if it was closed
    if (!isOpen) {
      section.classList.add('open');
      this.setAttribute('aria-expanded', 'true');
    }
  });

  // Keyboard support
  header.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.click();
    }
  });
});

/* ===============================
   SEARCH FUNCTIONALITY
   =============================== */
var searchData = [
  { name: 'Google Hybrid (Basemap)', type: 'basemap', action: function() { document.querySelector('input[name="basemap"][value="googleHybrid"]').checked = true; document.querySelector('input[name="basemap"][value="googleHybrid"]').dispatchEvent(new Event('change')); } },
  { name: 'Google Streets (Basemap)', type: 'basemap', action: function() { document.querySelector('input[name="basemap"][value="googleStreets"]').checked = true; document.querySelector('input[name="basemap"][value="googleStreets"]').dispatchEvent(new Event('change')); } },
  { name: 'Satellite Esri (Basemap)', type: 'basemap', action: function() { document.querySelector('input[name="basemap"][value="satellite"]').checked = true; document.querySelector('input[name="basemap"][value="satellite"]').dispatchEvent(new Event('change')); } },
  { name: 'OpenStreetMap (Basemap)', type: 'basemap', action: function() { document.querySelector('input[name="basemap"][value="osm"]').checked = true; document.querySelector('input[name="basemap"][value="osm"]').dispatchEvent(new Event('change')); } },
  { name: 'Dark Map (Basemap)', type: 'basemap', action: function() { document.querySelector('input[name="basemap"][value="dark"]').checked = true; document.querySelector('input[name="basemap"][value="dark"]').dispatchEvent(new Event('change')); } },
  { name: 'Division Boundary', type: 'boundary', action: function() { toggleLayer(divisionLayer, true); document.getElementById('chkDivision').checked = true; } },
  { name: 'Range Boundary', type: 'boundary', action: function() { toggleLayer(rangeLayer, true); document.getElementById('chkRange').checked = true; } },
  { name: 'Round Boundary', type: 'boundary', action: function() { toggleLayer(roundLayer, true); document.getElementById('chkRound').checked = true; } },
  { name: 'Beat Boundary', type: 'boundary', action: function() { toggleLayer(beatLayer, true); document.getElementById('chkBeat').checked = true; } },
  { name: 'Compartment Boundary', type: 'boundary', action: function() { toggleLayer(compartmentLayer, true); document.getElementById('chkCompartment').checked = true; } },
  { name: 'Depth', type: 'soil', action: function() { document.getElementById('chkSoilDepth').checked = true; toggleLazyLayer('chkSoilDepth', true); } },
  { name: 'Drainage', type: 'soil', action: function() { document.getElementById('chkSoilDrainage').checked = true; toggleLazyLayer('chkSoilDrainage', true); } },
  { name: 'Erosion', type: 'soil', action: function() { document.getElementById('chkSoilErosion').checked = true; toggleLazyLayer('chkSoilErosion', true); } },
  { name: 'Soil Taxonomy', type: 'soil', action: function() { document.getElementById('chkSoilTaxonomy').checked = true; toggleLazyLayer('chkSoilTaxonomy', true); } },
  { name: 'Texture', type: 'soil', action: function() { document.getElementById('chkSoilTexture').checked = true; toggleLazyLayer('chkSoilTexture', true); } },
  { name: 'Gondia District', type: 'circle', action: function() { document.getElementById('chkGondiaDistrict').checked = true; toggleLazyLayer('chkGondiaDistrict', true); } },
  { name: 'Gondia Taluka', type: 'circle', action: function() { document.getElementById('chkGondiaTaluka').checked = true; toggleLazyLayer('chkGondiaTaluka', true); } },
  { name: 'Gondia Village Boundary', type: 'circle', action: function() { document.getElementById('chkGondiadivisionVillage').checked = true; toggleLazyLayer('chkGondiadivisionVillage', true); } },
  { name: 'Waterbody', type: 'water', action: function() { showToast('Waterbody data is not available yet.', 'info'); } },
  { name: 'Stream Network', type: 'water', action: function() { showToast('Stream Network data is not available yet.', 'info'); } },
  { name: 'FDCM Boundary', type: 'wildlife', action: function() { document.getElementById('chkFdcm').checked = true; toggleLazyLayer('chkFdcm', true); } },
  { name: 'Zudpi Jungal', type: 'wildlife', action: function() { document.getElementById('chkZudpiJungal').checked = true; toggleLazyLayer('chkZudpiJungal', true); } },
  { name: 'Tendu Unit', type: 'wildlife', action: function() { document.getElementById('chkTenduUnit').checked = true; toggleLazyLayer('chkTenduUnit', true); } },
  { name: 'Human Injury', type: 'wildlife', action: function() { showToast('Human Injury data is not available yet.', 'info'); } },
  { name: 'Human Death', type: 'wildlife', action: function() { showToast('Human Death data is not available yet.', 'info'); } },
  { name: 'Cattle Kill', type: 'wildlife', action: function() { showToast('Cattle Kill data is not available yet.', 'info'); } },
  { name: 'Cattle Injury', type: 'wildlife', action: function() { showToast('Cattle Injury data is not available yet.', 'info'); } },
  { name: 'Crop Damage', type: 'wildlife', action: function() { showToast('Crop Damage data is not available yet.', 'info'); } },
  { name: 'RO Office', type: 'office', action: function() { document.getElementById('chkROOffice').checked = true; toggleLazyLayer('chkROOffice', true); } },
  { name: 'RFO Office', type: 'office', action: function() { document.getElementById('chkRFOOffice').checked = true; toggleLazyLayer('chkRFOOffice', true); } },
  { name: 'Rest House', type: 'office', action: function() { document.getElementById('chkRestHouse').checked = true; toggleLazyLayer('chkRestHouse', true); } },
  { name: 'Beat Guard Quarters', type: 'office', action: function() { document.getElementById('chkBeatGuardQuarters').checked = true; toggleLazyLayer('chkBeatGuardQuarters', true); } },
  { name: 'AWC Plantation', type: 'coupe', action: function() { document.getElementById('chkAwc').checked = true; toggleLazyLayer('chkAwc', true); } },
  { name: 'IWC Plantation', type: 'coupe', action: function() { document.getElementById('chkIwc').checked = true; toggleLazyLayer('chkIwc', true); } },
  { name: 'SCI Plantation', type: 'coupe', action: function() { document.getElementById('chkSci').checked = true; toggleLazyLayer('chkSci', true); } },
  { name: 'PWC Plantation', type: 'coupe', action: function() { document.getElementById('chkPwc').checked = true; toggleLazyLayer('chkPwc', true); } },
  { name: 'MISC Plantation', type: 'coupe', action: function() { document.getElementById('chkMisc').checked = true; toggleLazyLayer('chkMisc', true); } }
];

var layerSearchInput = document.getElementById('layerSearchInput');
var layerSearchResults = document.getElementById('layerSearchResults');

function updateLayerSearch() {
  var query = layerSearchInput.value.trim().toLowerCase();
  layerSearchResults.replaceChildren();
  layerSearchResults.hidden = !query;
  layerSearchInput.setAttribute('aria-expanded', query ? 'true' : 'false');
  if (!query) return;

  var matches = searchData.filter(function(item) {
    return item.name.toLowerCase().includes(query);
  }).slice(0, 8);

  if (matches.length === 0) {
    var emptyMessage = document.createElement('div');
    emptyMessage.className = 'layer-search-empty';
    emptyMessage.setAttribute('role', 'status');
    emptyMessage.textContent = 'No matching layers';
    layerSearchResults.appendChild(emptyMessage);
    return;
  }

  matches.forEach(function(item) {
    var result = document.createElement('button');
    result.type = 'button';
    result.textContent = item.name;
    result.addEventListener('click', function() {
      item.action();
      layerSearchInput.value = '';
      updateLayerSearch();
      layerSearchInput.focus();
    });
    layerSearchResults.appendChild(result);
  });
}

layerSearchInput.addEventListener('input', updateLayerSearch);
layerSearchInput.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    layerSearchInput.value = '';
    updateLayerSearch();
  }
});

/* ===============================
   PANEL TOGGLE LOGIC
   =============================== */
function toggleUIPanel(panelId, isChecked) {
  /* Only toggle the measurePanel - dropdown panels are now inside
     accordion sections and their visibility is handled by the accordion */
  var el = document.getElementById(panelId);
  if (!el) return;

  if (isChecked) {
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
    if (panelId === 'measurePanel' && typeof stopMeasure === 'function') stopMeasure();
  }
}

/* ===============================
   MAP INITIALIZATION
   =============================== */
var map = L.map('map', {
  zoomControl: false,
  attributionControl: true
}).setView([21.14, 80.23], 9);
var hasUserInteractedWithMap = false;
function updateSoilLabelVisibility() {
  var showLabels = map.getZoom() >= 11;
  document.querySelectorAll('.soil-range-label').forEach(function(label) {
    label.style.display = showLabels ? '' : 'none';
  });
}
map.on('zoomend', updateSoilLabelVisibility);
map.on('movestart', function() {
  hasUserInteractedWithMap = true;
});

/* ===============================
   ZOOM CONTROL (right side)
   =============================== */
/* Zoom control removed - use scroll wheel, pinch, or floating buttons instead */

/* ===============================
   SCALE BAR
   =============================== */
L.control.scale({
  position: 'bottomleft',
  imperial: false,
  maxWidth: 200
}).addTo(map);

/* ===============================
   BASEMAPS
   =============================== */
var osmMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19,
  crossOrigin: 'anonymous'
});

var darkMap = L.tileLayer(
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  { attribution: '&copy; CARTO', maxZoom: 19, crossOrigin: 'anonymous' }
);

var satelliteMap = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { attribution: '&copy; Esri', maxZoom: 19, crossOrigin: 'anonymous' }
);

var googleStreets = L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
  maxZoom: 20,
  subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  crossOrigin: 'anonymous'
});

var googleHybrid = L.tileLayer('https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}', {
  maxZoom: 20,
  subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  crossOrigin: 'anonymous'
}).addTo(map);

/* Helper: DMS conversion (used by point info popup) */
function toDMS(deg, isLat) {
  var dir = isLat ? (deg >= 0 ? 'N' : 'S') : (deg >= 0 ? 'E' : 'W');
  deg = Math.abs(deg);
  var d = Math.floor(deg);
  var m = Math.floor((deg - d) * 60);
  var s = ((deg - d - m / 60) * 3600).toFixed(1);
  return d + '\u00B0' + m + "'" + s + '"' + dir;
}

/* ===============================
   LAYER GROUPS
   =============================== */
var gondiaDistrictLayer = L.featureGroup();
var gondiaTalukaLayer = L.featureGroup();
var gondiadivisionVillageLayer = L.featureGroup();
var surveyParcelLayer = L.featureGroup();
var surveyPinLabelLayers = [];
var divisionLayer = L.featureGroup();
var rangeLayer = L.featureGroup();
var roundLayer = L.featureGroup();
var beatLayer = L.featureGroup();
var compartmentLayer = L.featureGroup();
var fdcmLayer = L.featureGroup();
var ZudpiJungalLayer = L.featureGroup();
var tenduUnitLayer = L.featureGroup();
var roOfficeLayer = L.featureGroup();
var rfoOfficeLayer = L.featureGroup();
var restHouseLayer = L.featureGroup();
var beatGuardQuartersLayer = L.featureGroup();
var awcLayer = L.featureGroup();
var iwcLayer = L.featureGroup();
var sciLayer = L.featureGroup();
var pwcLayer = L.featureGroup();
var miscLayer = L.featureGroup();
var soilDepthLayer = L.featureGroup();
var soilDrainageLayer = L.featureGroup();
var soilErosionLayer = L.featureGroup();
var soilTaxonomyLayer = L.featureGroup();
var soilTextureLayer = L.featureGroup();
var soilFieldsByTitle = {
  "Depth": "DEPTH",
  "Drainage": "DRAINAGE",
  "Erosion": "EROSION",
  "Soil Taxonomy": "TAXONOMY",
  "Texture": "TEXTURE"
};
var soilCategoryColors = {};
var soilCheckboxIds = ["chkSoilDepth", "chkSoilDrainage", "chkSoilErosion", "chkSoilTaxonomy", "chkSoilTexture"];

function createSoilCategoryColors(features, labelTitle) {
  var field = soilFieldsByTitle[labelTitle];
  if (!field) return {};

  var categories = Array.from(new Set(features
    .map(function(feature) { return feature.properties && feature.properties[field]; })
    .filter(function(value) { return value != null && value !== ""; })
    .map(String))).sort();

  var colors = {};
  categories.forEach(function(category, index) {
    var hue = (index * 137.508) % 360;
    colors[category] = "hsl(" + hue.toFixed(1) + ", 68%, 52%)";
  });
  soilCategoryColors[labelTitle] = colors;
  return colors;
}

var roadTypeDefinitions = [
  { type: 'National Highway', checkboxId: 'chkRoadNationalHighway', color: '#7b1fa2', weight: 3.4 },
  { type: 'State Highway', checkboxId: 'chkRoadStateHighway', color: '#1565c0', weight: 3 },
  { type: 'Major State Highway', checkboxId: 'chkRoadMajorStateHighway', color: '#c62828', weight: 3.2 },
  { type: 'Major District Road', checkboxId: 'chkRoadMajorDistrictRoad', color: '#ef6c00', weight: 2.8 },
  { type: 'Other District Road', checkboxId: 'chkRoadOtherDistrictRoad', color: '#8e44ad', weight: 2.2 },
  { type: 'Village Road', checkboxId: 'chkRoadVillageRoad', color: '#2e7d32', weight: 1.8 }
];
var roadTypeLayers = {};
var roadTypeFeatureCounts = {};
var roadNetworkLoaded = false;
var roadNetworkLoading = false;
var roadNetworkError = false;
var roadNetworkTotalCount = 0;
var roadNetworkUnknownTypeCount = 0;

roadTypeDefinitions.forEach(function(definition) {
  definition.layer = L.featureGroup();
  roadTypeLayers[definition.type] = definition.layer;
});

var transportLocationStatus = document.getElementById('transportLocationStatus');
var transportLocationDefinitions = {
  airport: {
    checkboxId: 'chkTransportAirport',
    file: 'Transport_Location/Airport.geojson',
    label: 'Airport',
    icon: '✈',
    iconClass: 'transport-airport-marker',
    color: '#236449',
    iconSize: 30,
    loaded: false,
    loading: false
  },
  busStand: {
    checkboxId: 'chkTransportBusStand',
    file: 'Transport_Location/Bus_Stand.geojson',
    label: 'Bus Stand',
    icon: '🚌',
    iconClass: 'transport-bus-marker',
    color: '#d17b16',
    iconSize: 30,
    loaded: false,
    loading: false
  },
  railwayStation: {
    checkboxId: 'chkTransportRailwayStation',
    file: 'Transport_Location/Railway_Station.geojson',
    label: 'Railway Station',
    icon: '🚉',
    iconClass: 'transport-station-marker',
    color: '#1e5c9a',
    iconSize: 32,
    loaded: false,
    loading: false
  },
  railwayLine: {
    checkboxId: 'chkTransportRailwayLine',
    file: 'Transport_Location/Railway_Line.geojson',
    label: 'Railway Line',
    color: '#5e35b1',
    weight: 3,
    loaded: false,
    loading: false
  }
};

Object.keys(transportLocationDefinitions).forEach(function(key) {
  transportLocationDefinitions[key].layer = L.featureGroup();
});

/* ===============================
   PROJECTION (UTM)
   =============================== */
proj4.defs("EPSG:32644", "+proj=utm +zone=44 +datum=WGS84 +units=m +no_defs");
proj4.defs("EPSG:32643", "+proj=utm +zone=43 +datum=WGS84 +units=m +no_defs");

function fetchGeoJSON(url) {
  function fetchStaticFile() {
    var staticPath = url;
    if (staticPath.indexOf('data/boundaries/') === 0) {
      var fileName = staticPath.slice('data/boundaries/'.length);
      var folder = fileName === 'Distric_boundary.geojson' || fileName.indexOf('godiya_') === 0
        ? 'Distric_Boundry'
        : 'Boundray';
      staticPath = folder + '/' + fileName;
    } else if (staticPath.indexOf('data/') === 0) {
      staticPath = staticPath.slice('data/'.length);
    }

    var staticUrl = staticPath.split('/').map(encodeURIComponent).join('/');
    return fetch(staticUrl);
  }

  function useStaticFallback(apiError) {
    return fetchStaticFile().then(function(response) {
      if (!response.ok) {
        throw new Error('Could not load ' + url + ' (API: ' + apiError + ', static file: HTTP ' + response.status + ').');
      }
      return response;
    });
  }

  return fetch('/api/geojson?file=' + encodeURIComponent(url)).then(function(response) {
    var contentType = response.headers.get('content-type') || '';
    if (response.ok && contentType.toLowerCase().indexOf('json') !== -1) return response;
    return useStaticFallback(response.ok ? 'unexpected API response' : 'HTTP ' + response.status);
  }, function(error) {
    return useStaticFallback(error.message);
  });
}

var surveyCatalog = [];
var currentSurveyFeatures = [];
var currentSurveyTaluka = '';
var currentSurveyVillage = '';
var surveyLoadRequestId = 0;
var surveyTalukaSelect = document.getElementById('surveyTalukaSelect');
var surveyVillageSelect = document.getElementById('surveyVillageSelect');
var surveyStatus = document.getElementById('surveyStatus');

function setSurveyOptions(select, placeholder, options) {
  select.replaceChildren(new Option(placeholder, ''));
  options.forEach(function(option) {
    var element = new Option(option.label, option.value);
    element.disabled = Boolean(option.disabled);
    select.add(element);
  });
}

function validateSurveyCatalog(data) {
  if (!data || !Array.isArray(data.talukas)) {
    throw new Error('Invalid survey catalog response.');
  }
  data.talukas.forEach(function(taluka) {
    if (!taluka || typeof taluka.name !== 'string' || !Array.isArray(taluka.villages)) {
      throw new Error('Invalid taluka entry in survey catalog.');
    }
    taluka.villages.forEach(function(village) {
      if (!village || typeof village.name !== 'string' || !Array.isArray(village.files)) {
        throw new Error('Invalid village entry in survey catalog.');
      }
    });
  });
  return data;
}

function fetchSurveyCatalog() {
  return fetch('/api/surveys')
    .then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(validateSurveyCatalog)
    .catch(function(apiError) {
      return fetch('survey_catalog.json')
        .then(function(response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(validateSurveyCatalog)
        .catch(function(staticError) {
          throw new Error('Survey catalog unavailable. API: ' + apiError.message
            + '; static catalog: ' + staticError.message);
        });
    });
}

function initializeSurveyControls() {
  fetchSurveyCatalog()
    .then(function(data) {
      surveyCatalog = data.talukas;
      setSurveyOptions(surveyTalukaSelect, 'Select a taluka', surveyCatalog.map(function(taluka, index) {
        return { label: taluka.name, value: String(index) };
      }));
      surveyTalukaSelect.disabled = surveyCatalog.length === 0;
      surveyStatus.textContent = surveyCatalog.length
        ? 'Select a taluka to browse villages listed in Taluka_Village_Names.xlsx.'
        : 'No survey talukas are listed in the workbook.';
    })
    .catch(function(error) {
      var isLocalLaunch = window.location.protocol === 'file:'
        || window.location.hostname === 'localhost'
        || window.location.hostname === '127.0.0.1';
      surveyStatus.textContent = isLocalLaunch
        ? 'Open with Live Server or run server.py. Ensure survey_catalog.json is beside index_1.html.'
        : 'Could not load survey village data.';
      showToast(isLocalLaunch
        ? 'Could not load survey data. Start Live Server from the project folder or run python server.py.'
        : 'Could not load survey village data: ' + error.message, 'error', 6000);
    });
}

function resetSurveyParcel() {
  if (map.hasLayer(surveyParcelLayer)) map.removeLayer(surveyParcelLayer);
  surveyParcelLayer.clearLayers();
  surveyPinLabelLayers = [];
  updateLegend();
}

function onSurveyTalukaChange() {
  var taluka = surveyTalukaSelect.value === '' ? null : surveyCatalog[Number(surveyTalukaSelect.value)];
  setSurveyOptions(surveyVillageSelect, taluka ? 'Select a village' : 'Select a taluka first', []);
  surveyVillageSelect.disabled = !taluka;
  currentSurveyFeatures = [];
  currentSurveyTaluka = taluka ? taluka.name : '';
  currentSurveyVillage = '';
  surveyLoadRequestId++;
  resetSurveyParcel();

  if (!taluka) {
    surveyStatus.textContent = 'Select a taluka to browse villages.';
    return;
  }

  var availableVillageOptions = taluka.villages.reduce(function(options, village, index) {
    if (village.files.length > 0) {
      options.push({ label: village.name, value: String(index) });
    }
    return options;
  }, []);
  setSurveyOptions(surveyVillageSelect, 'Select a village', availableVillageOptions);
  var unavailableVillageCount = taluka.villages.length - availableVillageOptions.length;
  surveyStatus.textContent = availableVillageOptions.length + ' villages with survey data available for '
    + taluka.name + (unavailableVillageCount ? ' (' + unavailableVillageCount + ' without survey files).' : '.');
}

function onSurveyVillageChange() {
  var taluka = surveyTalukaSelect.value === '' ? null : surveyCatalog[Number(surveyTalukaSelect.value)];
  var village = !taluka || surveyVillageSelect.value === ''
    ? null
    : taluka.villages[Number(surveyVillageSelect.value)];
  var requestId = ++surveyLoadRequestId;
  currentSurveyFeatures = [];
  currentSurveyVillage = village ? village.name : '';
  resetSurveyParcel();

  if (!village || !village.files.length) {
    surveyStatus.textContent = 'Select a village with available survey data.';
    return;
  }

  surveyStatus.textContent = 'Loading survey parcels for ' + village.name + '...';
  Promise.all(village.files.map(function(file) {
    return fetchGeoJSON(file).then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status + ' loading ' + file);
      return response.json();
    });
  }))
    .then(function(collections) {
      if (requestId !== surveyLoadRequestId) return;
      currentSurveyFeatures = collections.reduce(function(features, collection) {
        if (!collection || !Array.isArray(collection.features)) {
          throw new Error('Invalid GeoJSON survey data for ' + village.name);
        }
        return features.concat(collection.features);
      }, []);

      if (currentSurveyFeatures.length > 0) renderSurveyVillage();
      else surveyStatus.textContent = 'No survey parcels were found for ' + village.name + '.';
    })
    .catch(function(error) {
      if (requestId !== surveyLoadRequestId) return;
      surveyStatus.textContent = 'Could not load survey parcels for ' + village.name + '.';
      showToast('Could not load survey data: ' + error.message, 'error');
    });
}

function renderSurveyVillage() {
  if (map.hasLayer(surveyParcelLayer)) map.removeLayer(surveyParcelLayer);
  surveyParcelLayer.clearLayers();
  surveyPinLabelLayers = [];
  if (currentSurveyFeatures.length === 0) {
    updateLegend();
    return;
  }

  var geoJsonLayer = L.geoJSON({
    type: 'FeatureCollection',
    features: currentSurveyFeatures
  }, {
    style: { color: '#e65100', weight: 2, fillColor: '#ffb74d', fillOpacity: 0.4 },
    onEachFeature: function(feature, layer) {
      var popup = document.createElement('div');
      var pin = feature.properties && feature.properties.PIN != null
        ? String(feature.properties.PIN).trim()
        : '';
      [
        ['Taluka', currentSurveyTaluka],
        ['Village', currentSurveyVillage],
        ['Survey Number', pin || 'Not assigned']
      ].forEach(function(item) {
        var row = document.createElement('div');
        row.textContent = item[0] + ': ' + item[1];
        popup.appendChild(row);
      });
      if (pin && layer.getBounds) {
        var label = document.createElement('span');
        label.textContent = pin;
        var labelWidth = Math.max(20, pin.length * 5 + 4);
        surveyPinLabelLayers.push(L.marker(layer.getBounds().getCenter(), {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: 'survey-pin-label',
            html: label,
            iconSize: [labelWidth, 14],
            iconAnchor: [labelWidth / 2, 7]
          })
        }));
        layer.bindTooltip(pin, { direction: 'top', sticky: true });
      }
      layer.bindPopup(popup);
    }
  });
  surveyParcelLayer.addLayer(geoJsonLayer);
  surveyPinLabelLayers.forEach(function(labelLayer) {
    surveyParcelLayer.addLayer(labelLayer);
  });
  map.addLayer(surveyParcelLayer);
  var bounds = surveyParcelLayer.getBounds();
  if (bounds.isValid()) map.fitBounds(bounds.pad(0.15));
  updateSurveyPinLabelVisibility();
  updateLegend();
}

function updateSurveyPinLabelVisibility() {
  if (!map.hasLayer(surveyParcelLayer)) return;

  var mapSize = map.getSize();
  var placedLabels = [];
  var visibleLabelCount = 0;

  surveyPinLabelLayers.forEach(function(marker) {
    var element = marker.getElement();
    if (!element) return;

    var point = map.latLngToContainerPoint(marker.getLatLng());
    var iconSize = marker.options.icon.options.iconSize;
    var width = iconSize.x || iconSize[0];
    var height = iconSize.y || iconSize[1];
    var candidate = {
      left: point.x - width / 2,
      right: point.x + width / 2,
      top: point.y - height / 2,
      bottom: point.y + height / 2
    };
    var inView = point.x >= 0 && point.x <= mapSize.x && point.y >= 0 && point.y <= mapSize.y;
    var overlaps = placedLabels.some(function(placed) {
      return candidate.left < placed.right + 4
        && candidate.right + 4 > placed.left
        && candidate.top < placed.bottom + 3
        && candidate.bottom + 3 > placed.top;
    });

    if (!inView || overlaps) {
      element.style.display = 'none';
      return;
    }

    element.style.display = '';
    placedLabels.push(candidate);
    visibleLabelCount++;
  });

  surveyStatus.textContent = 'Showing all ' + currentSurveyFeatures.length + ' survey parcels; '
    + visibleLabelCount + ' of ' + surveyPinLabelLayers.length + ' PIN labels shown. Hover over or click a parcel to view any PIN.';
}

map.on('zoomend moveend resize', updateSurveyPinLabelVisibility);

surveyTalukaSelect.addEventListener('change', onSurveyTalukaChange);
surveyVillageSelect.addEventListener('change', onSurveyVillageChange);
initializeSurveyControls();

/* ===============================
   BOUNDARY LAYER LOADER
   =============================== */
function loadBoundaryLayer(url, layerGroup, color, nameProp, labelTitle, isUTM, srcCrs, fillOpacity, showAllAttributes, labelPredicate, attributeFields, featureFilter, requestIsCurrent, onComplete) {
  isUTM = isUTM !== undefined ? isUTM : true;
  srcCrs = srcCrs || "EPSG:32644";
  fillOpacity = fillOpacity || 0.0;
  showAllAttributes = showAllAttributes || false;

  showLoading();

  return fetchGeoJSON(url)
    .then(function(response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function(data) {
      if (typeof requestIsCurrent === 'function' && !requestIsCurrent()) return;
      if (typeof featureFilter === 'function') {
        data.features = data.features.filter(featureFilter);
        if (data.features.length === 0) {
          hideLoading();
          updateLegend();
          showToast('No records match the selected years for ' + labelTitle, 'info');
          if (typeof onComplete === 'function') onComplete();
          return;
        }
      }

      if (isUTM) {
        data.features.forEach(function(feature) {
          if (feature.geometry.type === "MultiPolygon") {
            feature.geometry.coordinates.forEach(function(polygon) {
              polygon.forEach(function(ring) {
                ring.forEach(function(coord) {
                  var t = proj4(srcCrs, "WGS84", coord);
                  coord[0] = t[0]; coord[1] = t[1];
                });
              });
            });
          } else if (feature.geometry.type === "Polygon") {
            feature.geometry.coordinates.forEach(function(ring) {
              ring.forEach(function(coord) {
                var t = proj4(srcCrs, "WGS84", coord);
                coord[0] = t[0]; coord[1] = t[1];
              });
            });
          }
        });
      }

      var soilColors = createSoilCategoryColors(data.features, labelTitle);
      var geoJson = L.geoJSON(data, {
        style: function(feature) {
          var soilField = soilFieldsByTitle[labelTitle];
          var soilValue = soilField && feature && feature.properties ? feature.properties[soilField] : null;
          var featureColor = soilColors[String(soilValue)] || color;
          return { color: featureColor, weight: 2, fillOpacity: fillOpacity, fillColor: featureColor };
        },
        onEachFeature: function(feature, layer) {
          function buildAttributesTable(props, fields) {
            if (!props) return '<div>No attributes</div>';
            var content = '<div style="max-height:300px;overflow-y:auto;"><table class="attr-table" border="0" style="border-collapse:collapse;width:100%;font-size:12px;">';
            var keys = fields || Object.keys(props);
            keys.forEach(function(key) {
              if (Object.prototype.hasOwnProperty.call(props, key)) content += '<tr><td>' + key + '</td><td>' + props[key] + '</td></tr>';
            });
            content += '</table></div>';
            return content;
          }

          if (attributeFields && feature.properties) {
            layer.bindPopup(buildAttributesTable(feature.properties, attributeFields));
          } else if (showAllAttributes && feature.properties) {
            layer.bindPopup(buildAttributesTable(feature.properties));
          } else {
            var displayName = feature.properties && feature.properties[nameProp] ? feature.properties[nameProp] : '';
            layer.bindPopup('<div class="attr-box"><b>' + labelTitle + ':</b> ' + displayName + '</div>');
          }

          layer.on('click', function(e) {
            if (typeof measureActive !== 'undefined' && measureActive) {
              handleMeasureClick(e);
              return;
            }
          });

          // Hover effects for boundaries
          layer.on('mouseover', function() {
            if (!measureActive && typeof this.setStyle === 'function') this.setStyle({ weight: 3, fillOpacity: Math.max(fillOpacity, 0.15) });
          });
          layer.on('mouseout', function() {
            geoJson.resetStyle(this);
          });
        }
      });

      layerGroup.addLayer(geoJson);
      updateLegend();

      // Add labels
      geoJson.eachLayer(function(layer) {
        try {
          var center = null;
          if (typeof layer.getBounds === 'function') {
            var b = layer.getBounds();
            if (b && typeof b.isValid === 'function' && b.isValid() && typeof b.getCenter === 'function') center = b.getCenter();
          }
          if (!center && typeof layer.getLatLng === 'function') center = layer.getLatLng();
          if (!center && layer.feature && layer.feature.geometry) {
            var geom = layer.feature.geometry;
            var coords = [];
            if (geom.type === 'Polygon') coords = geom.coordinates[0] || [];
            else if (geom.type === 'MultiPolygon') coords = (geom.coordinates[0] && geom.coordinates[0][0]) || [];
            if (coords.length) {
              var sx = 0, sy = 0;
              coords.forEach(function(c) { sx += c[0]; sy += c[1]; });
              center = L.latLng(sy / coords.length, sx / coords.length);
            }
          }
          if (!center) return;

          var name = (layer.feature && layer.feature.properties) ? layer.feature.properties[nameProp] : null;
          if (!name) return;
          if (typeof labelPredicate === 'function') {
            try { if (!labelPredicate(layer.feature.properties || {})) return; } catch (e) { return; }
          }

          var isGondiaLabel = labelTitle === "Gondia District" || labelTitle === "Gondia Taluka" || labelTitle === "Gondia Village";
          var isSoilLabel = Object.prototype.hasOwnProperty.call(soilFieldsByTitle, labelTitle);
          if (isGondiaLabel) {
            var labelWidth = Math.min(Math.max(String(name).length * 7 + 12, 68), 240);
            L.marker(center, {
              interactive: false,
              keyboard: false,
              zIndexOffset: 1000,
              icon: L.divIcon({
                className: 'range-label gondia-label',
                html: String(name),
                iconSize: [labelWidth, 20],
                iconAnchor: [labelWidth / 2, 10]
              })
            }).addTo(layerGroup);
            return;
          }

          L.marker(center, {
            icon: L.divIcon({ className: isSoilLabel ? 'range-label soil-range-label' : 'range-label', html: name, iconSize: [60, 10], iconAnchor: [30, 5] })
          }).addTo(layerGroup);
        } catch (e) {
          console.warn('Skipping label:', e);
        }
      });
      updateSoilLabelVisibility();

      if (labelTitle === "Round Boundary" && !hasUserInteractedWithMap) {
        map.fitBounds(geoJson.getBounds().pad(0.1));
      }

      hideLoading();
      if (typeof onComplete === 'function') onComplete();
    })
    .catch(function(err) {
      if (typeof requestIsCurrent === 'function' && !requestIsCurrent()) return;
      console.error("Error loading " + labelTitle, err);
      hideLoading();
      showToast('Failed to load ' + labelTitle + ': ' + err.message, 'error');
      if (typeof onComplete === 'function') onComplete();
    });
}

/* ===============================
   POINT LAYER LOADER
   =============================== */
function loadPointLayer(url, layerGroup, iconHtml, nameProp, labelTitle, isUTM) {
  isUTM = isUTM !== undefined ? isUTM : true;

  return fetchGeoJSON(url)
    .then(function(response) { if (!response.ok) throw new Error("HTTP " + response.status); return response.json(); })
    .then(function(data) {
      data.features.forEach(function(feature) {
        if (!feature.geometry) return;
        var coords = feature.geometry.coordinates;
        if (isUTM && coords && feature.geometry.type === 'Point') {
          var t = proj4("EPSG:32644", "WGS84", coords);
          coords = [t[0], t[1]];
        }

        function createMarker(latlng, feature) {
          var marker = L.marker(latlng, {
            icon: L.divIcon({ className: 'range-office-icon', html: iconHtml, iconSize: [28, 28], iconAnchor: [14, 14] })
          });
          var popupContent = feature.properties && feature.properties[nameProp]
            ? '<div class="attr-box"><b>' + labelTitle + ':</b> ' + feature.properties[nameProp] + '</div>'
            : '';
          if (popupContent) marker.bindPopup(popupContent);
          marker.on('click', function(e) {
            if (typeof measureActive !== 'undefined' && measureActive) handleMeasureClick(e);
          });
          layerGroup.addLayer(marker);
        }

        if (feature.geometry.type === 'Point') {
          createMarker([coords[1], coords[0]], feature);
        } else if (feature.geometry.type === 'MultiPoint') {
          feature.geometry.coordinates.forEach(function(c) {
            var use = c;
            if (isUTM) { var t = proj4("EPSG:32644", "WGS84", c); use = [t[0], t[1]]; }
            createMarker([use[1], use[0]], feature);
          });
        }
      });
      updateLegend();
    })
    .catch(function(err) {
      console.error("Error loading " + labelTitle, err);
      showToast('Failed to load ' + labelTitle + ': ' + err.message, 'error');
    });
}

// Load the boundary layers used directly by the map controls.
loadBoundaryLayer("data/boundaries/Division_outer.geojson", divisionLayer, "cyan", "Division_N", "Division Boundary", true, "EPSG:32643");
loadBoundaryLayer("data/boundaries/Range_Json.geojson", rangeLayer, "#2196F3", "Range", "Range Boundary", false);
loadBoundaryLayer("data/boundaries/Round_File.geojson", roundLayer, "#9C27B0", "ROUND", "Round Boundary", false);
loadBoundaryLayer("data/boundaries/Beat_Boundary.geojson", beatLayer, "#333", "Re_Beat", "Beat Boundary", false);
loadBoundaryLayer("data/boundaries/Comparment_Modify1.geojson", compartmentLayer, "#F44336", "Compt_No", "Compartment Boundary", true, "EPSG:32643", 0.0, true);

/* ===============================
   TOGGLE LAYER
   =============================== */
function toggleLayer(layer, isChecked) {
  hasUserInteractedWithMap = true;
  if (isChecked) {
    map.addLayer(layer);
    showToast('Layer enabled', 'success', 1500);
  } else {
    map.removeLayer(layer);
  }
  updateLegend();
}

var roadNetworkStatus = document.getElementById('roadNetworkStatus');

function updateRoadNetworkStatus() {
  if (!roadNetworkStatus) return;
  if (roadNetworkLoading) {
    roadNetworkStatus.textContent = 'Loading road network data...';
    return;
  }
  if (roadNetworkError) {
    roadNetworkStatus.textContent = 'Road data could not be loaded. Verify the GeoJSON file, then select a road type to retry.';
    return;
  }
  if (!roadNetworkLoaded) {
    roadNetworkStatus.textContent = 'Road data will load when you select a road type.';
    return;
  }

  var selectedTypes = roadTypeDefinitions.filter(function(definition) {
    return document.getElementById(definition.checkboxId).checked;
  });
  var unclassifiedMessage = roadNetworkUnknownTypeCount
    ? ' ' + roadNetworkUnknownTypeCount.toLocaleString() + ' records with an unrecognized Road_Type were excluded.'
    : '';
  if (selectedTypes.length === 0) {
    roadNetworkStatus.textContent = roadNetworkTotalCount.toLocaleString()
      + ' road records available. Select one or more road types to display them.' + unclassifiedMessage;
    return;
  }

  var displayedCount = selectedTypes.reduce(function(total, definition) {
    return total + roadTypeFeatureCounts[definition.type];
  }, 0);
  roadNetworkStatus.textContent = displayedCount.toLocaleString() + ' road records displayed: '
    + selectedTypes.map(function(definition) { return definition.type; }).join(', ')
    + '. Click a road to inspect its attributes.' + unclassifiedMessage;
}

function createRoadAttributePopup(feature) {
  var properties = feature.properties || {};
  var container = document.createElement('div');
  container.className = 'road-attribute-popup';

  var title = document.createElement('strong');
  title.textContent = properties.Road_Type || 'Road attributes';
  container.appendChild(title);

  var table = document.createElement('table');
  table.className = 'attr-table';
  Object.keys(properties).forEach(function(key) {
    var row = document.createElement('tr');
    var nameCell = document.createElement('td');
    var valueCell = document.createElement('td');
    nameCell.textContent = key;
    valueCell.textContent = properties[key] == null || properties[key] === ''
      ? 'Not available'
      : String(properties[key]);
    row.appendChild(nameCell);
    row.appendChild(valueCell);
    table.appendChild(row);
  });
  container.appendChild(table);
  return container;
}

function loadRoadNetwork() {
  if (roadNetworkLoaded || roadNetworkLoading) return;

  roadNetworkError = false;
  roadNetworkLoading = true;
  updateRoadNetworkStatus();
  showLoading();

  fetchGeoJSON('Road_Network/Road_Network.geojson')
    .then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function(data) {
      if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
        throw new Error('Road_Network.geojson is not a valid FeatureCollection.');
      }

      var featuresByType = Object.create(null);
      roadTypeDefinitions.forEach(function(definition) {
        featuresByType[definition.type] = [];
      });
      roadNetworkUnknownTypeCount = 0;
      data.features.forEach(function(feature) {
        if (!feature || !feature.geometry || !feature.properties) {
          throw new Error('Road network contains a feature without geometry or attributes.');
        }
        var type = feature.properties.Road_Type;
        if (!featuresByType[type]) {
          roadNetworkUnknownTypeCount++;
          return;
        }
        featuresByType[type].push(feature);
      });

      roadNetworkTotalCount = data.features.length;
      roadTypeDefinitions.forEach(function(definition) {
        var features = featuresByType[definition.type];
        var typeLayer;
        roadTypeFeatureCounts[definition.type] = features.length;
        typeLayer = L.geoJSON({
          type: 'FeatureCollection',
          features: features
        }, {
          style: {
            color: definition.color,
            weight: definition.weight,
            opacity: 0.9
          },
          onEachFeature: function(feature, layer) {
            layer.bindPopup(function() {
              return createRoadAttributePopup(feature);
            });
            layer.on('mouseover', function() {
              this.setStyle({ weight: definition.weight + 1.5, opacity: 1 });
            });
            layer.on('mouseout', function() {
              typeLayer.resetStyle(this);
            });
            layer.on('click', function(event) {
              if (typeof measureActive !== 'undefined' && measureActive) handleMeasureClick(event);
            });
          }
        });
        definition.layer.clearLayers();
        definition.layer.addLayer(typeLayer);
        document.getElementById(definition.checkboxId).disabled = features.length === 0;
      });

      roadNetworkLoaded = true;
      roadTypeDefinitions.forEach(function(definition) {
        var checkbox = document.getElementById(definition.checkboxId);
        if (checkbox.checked && roadTypeFeatureCounts[definition.type] > 0) {
          map.addLayer(definition.layer);
        }
      });
      updateLegend();
    })
    .catch(function(error) {
      roadNetworkLoaded = false;
      roadNetworkError = true;
      roadTypeDefinitions.forEach(function(definition) {
        var checkbox = document.getElementById(definition.checkboxId);
        checkbox.checked = false;
        checkbox.disabled = false;
        definition.layer.clearLayers();
        map.removeLayer(definition.layer);
      });
      console.error('Error loading Road Network', error);
      showToast('Failed to load Road Network: ' + error.message, 'error');
      updateLegend();
    })
    .then(function() {
      roadNetworkLoading = false;
      hideLoading();
      updateRoadNetworkStatus();
    });
}

function toggleRoadType(type, isChecked) {
  var layer = roadTypeLayers[type];
  if (!layer) return;

  hasUserInteractedWithMap = true;
  if (!isChecked) {
    map.removeLayer(layer);
    updateLegend();
    updateRoadNetworkStatus();
    return;
  }

  if (roadNetworkLoaded) {
    map.addLayer(layer);
    updateLegend();
    updateRoadNetworkStatus();
    return;
  }

  loadRoadNetwork();
}

function updateTransportLocationStatus() {
  if (!transportLocationStatus) return;

  var selected = Object.keys(transportLocationDefinitions).map(function(key) {
    return transportLocationDefinitions[key];
  }).filter(function(definition) {
    return document.getElementById(definition.checkboxId).checked;
  });
  var loading = selected.filter(function(definition) { return definition.loading; });
  var loadedCount = selected.reduce(function(total, definition) {
    return total + (definition.loaded ? definition.count : 0);
  }, 0);

  if (selected.length === 0) {
    transportLocationStatus.textContent = 'Select a dataset to display transport locations.';
    return;
  }
  if (loading.length > 0) {
    transportLocationStatus.textContent = 'Loading ' + loading.map(function(definition) {
      return definition.label;
    }).join(', ') + '...';
    return;
  }

  transportLocationStatus.textContent = loadedCount.toLocaleString()
    + ' transport feature' + (loadedCount === 1 ? '' : 's') + ' displayed: '
    + selected.map(function(definition) { return definition.label; }).join(', ') + '.';
}

function createTransportAttributePopup(feature) {
  var properties = feature.properties || {};
  var container = document.createElement('div');
  container.className = 'road-attribute-popup';

  var title = document.createElement('strong');
  title.textContent = properties.NAME || properties.Name || properties.Railway_St
    || properties.DETAIL || 'Transport details';
  container.appendChild(title);

  var table = document.createElement('table');
  table.className = 'attr-table';
  Object.keys(properties).forEach(function(key) {
    var row = document.createElement('tr');
    var nameCell = document.createElement('td');
    var valueCell = document.createElement('td');
    nameCell.textContent = key;
    valueCell.textContent = properties[key] == null || properties[key] === ''
      ? 'Not available'
      : String(properties[key]);
    row.appendChild(nameCell);
    row.appendChild(valueCell);
    table.appendChild(row);
  });
  container.appendChild(table);
  return container;
}

function loadTransportLocation(key) {
  var definition = transportLocationDefinitions[key];
  if (!definition || definition.loaded || definition.loading) return;

  definition.loading = true;
  updateTransportLocationStatus();
  showLoading();

  fetchGeoJSON(definition.file)
    .then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function(data) {
      if (!data || data.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
        throw new Error(definition.file + ' is not a valid FeatureCollection.');
      }

      var typeLayer = L.geoJSON(data, {
        style: key === 'railwayLine' ? {
          color: definition.color,
          weight: definition.weight,
          opacity: 0.9,
          dashArray: '8 5'
        } : undefined,
        pointToLayer: key === 'railwayLine' ? undefined : function(feature, latlng) {
          var icon = L.divIcon({
            className: 'transport-map-marker ' + definition.iconClass,
            html: '<span>' + definition.icon + '</span>',
            iconSize: [definition.iconSize, definition.iconSize],
            iconAnchor: [definition.iconSize / 2, definition.iconSize / 2]
          });
          return L.marker(latlng, { icon: icon, title: definition.label });
        },
        onEachFeature: function(feature, layer) {
          layer.bindPopup(function() {
            return createTransportAttributePopup(feature);
          });
          if (key === 'railwayLine') {
            layer.on('mouseover', function() {
              this.setStyle({ weight: definition.weight + 1.5, opacity: 1 });
            });
            layer.on('mouseout', function() {
              typeLayer.resetStyle(this);
            });
          }
          layer.on('click', function(event) {
            if (typeof measureActive !== 'undefined' && measureActive) handleMeasureClick(event);
          });
        }
      });

      definition.layer.clearLayers();
      definition.layer.addLayer(typeLayer);
      definition.count = data.features.length;
      definition.loaded = true;
      if (document.getElementById(definition.checkboxId).checked) {
        map.addLayer(definition.layer);
      }
      updateLegend();
    })
    .catch(function(error) {
      definition.loaded = false;
      definition.layer.clearLayers();
      map.removeLayer(definition.layer);
      document.getElementById(definition.checkboxId).checked = false;
      console.error('Error loading ' + definition.label, error);
      showToast('Failed to load ' + definition.label + ': ' + error.message, 'error');
    })
    .then(function() {
      definition.loading = false;
      hideLoading();
      updateTransportLocationStatus();
    });
}

function toggleTransportLocation(key, isChecked) {
  var definition = transportLocationDefinitions[key];
  if (!definition) return;

  hasUserInteractedWithMap = true;
  if (!isChecked) {
    map.removeLayer(definition.layer);
    updateLegend();
    updateTransportLocationStatus();
    return;
  }

  if (definition.loaded) {
    map.addLayer(definition.layer);
    updateLegend();
    updateTransportLocationStatus();
    return;
  }
  loadTransportLocation(key);
}

/* ===============================
   LAZY LAYER TOGGLE (checkbox-style for non-boundary sections)
   Same UX as boundary checkboxes: each checkbox independently
   toggles its own layer on/off. Layers load on first check.
   =============================== */
var lazyLayers = {
  // Gondia Circle
  'chkGondiaDistrict': { layer: gondiaDistrictLayer, loader: function() { loadBoundaryLayer("data/boundaries/Distric_boundary.geojson", gondiaDistrictLayer, "#1434A4", "NAME_2", "Gondia District", false); } },
  'chkGondiaTaluka': { layer: gondiaTalukaLayer, loader: function() { loadBoundaryLayer("data/boundaries/godiya_taluka.geojson", gondiaTalukaLayer, "#00FFFF", "NAME_3", "Gondia Taluka", false); } },
  'chkGondiadivisionVillage': { layer: gondiadivisionVillageLayer, loader: function() { loadBoundaryLayer("data/boundaries/godiya_division_Village.geojson", gondiadivisionVillageLayer, "#AD1457", "VILLNAME", "Gondia Village", false); } },

  // Soil
  'chkSoilDepth': { layer: soilDepthLayer, loader: function() { loadBoundaryLayer("Depth.geojson", soilDepthLayer, "#f4a261", "DEPTH", "Depth", false, "EPSG:4326", 0.5, true); } },
  'chkSoilDrainage': { layer: soilDrainageLayer, loader: function() { loadBoundaryLayer("Drainage.geojson", soilDrainageLayer, "#4c9f70", "DRAINAGE", "Drainage", false, "EPSG:4326", 0.5, true); } },
  'chkSoilErosion': { layer: soilErosionLayer, loader: function() { loadBoundaryLayer("Erosion.geojson", soilErosionLayer, "#fd8d3c", "EROSION", "Erosion", false, "EPSG:4326", 0.5, true); } },
  'chkSoilTaxonomy': { layer: soilTaxonomyLayer, loader: function() { loadBoundaryLayer("Soil Taxonomy.geojson", soilTaxonomyLayer, "#8c6bb1", "TAXONOMY", "Soil Taxonomy", false, "EPSG:4326", 0.5, true); } },
  'chkSoilTexture': { layer: soilTextureLayer, loader: function() { loadBoundaryLayer("Texture.geojson", soilTextureLayer, "#74a9cf", "TEXTURE", "Texture", false, "EPSG:4326", 0.5, true); } },
  
  // Section 4 & FDCM 
  'chkFdcm': { layer: fdcmLayer, loader: function() { loadBoundaryLayer("data/forest_management/FDCM.geojson", fdcmLayer, "#795548", "Name", "FDCM Boundary", false, "EPSG:32644", 0.0, false); } },
  'chkZudpiJungal': { layer: ZudpiJungalLayer, loader: function() { loadBoundaryLayer("data/forest_management/Godiya_Division_Zudpi.geojson", ZudpiJungalLayer, "#4CAF50", "PIN1", "Zudpi Jungal", true, "EPSG:32644", 0.0, false); } },

  // Tendu Unit
  'chkTenduUnit': { layer: tenduUnitLayer, loader: function() { loadBoundaryLayer("data/forest_management/Tendu_unit.geojson", tenduUnitLayer, "#d97706", "Name", "Tendu Unit", false); } },

  // Forest Office
  'chkROOffice': { layer: roOfficeLayer, loader: function() { loadPointLayer("data/facilities/RO_Office.geojson", roOfficeLayer, '<span>🏢</span>', "Round Officer Name", "RO Office", false); } },
  'chkRFOOffice': { layer: rfoOfficeLayer, loader: function() { loadPointLayer("data/facilities/RFO_Office.geojson", rfoOfficeLayer, '<span>🏛️</span>', "Rfo name", "RFO Office", false); } },
  'chkRestHouse': { layer: restHouseLayer, loader: function() { loadPointLayer("data/facilities/Rest_House.geojson", restHouseLayer, '<span>🏡</span>', "Rfo name", "Rest House", false); } },
  'chkBeatGuardQuarters': { layer: beatGuardQuartersLayer, loader: function() { loadPointLayer("data/facilities/Beat_gurd_quoters.geojson", beatGuardQuartersLayer, '<span>👷</span>', "Name", "Beat Guard Quarters", false); } },
  
  // Coupe Plantation
  'chkAwc': { layer: awcLayer, loader: function() { loadBoundaryLayer("data/coupes/AWC_Coupe.geojson", awcLayer, "#8e44ad", "Coupe_No", "AWC Plantation", true, "EPSG:32643", 0.0, true); } },
  'chkIwc': { layer: iwcLayer, loader: function() { loadBoundaryLayer("data/coupes/IWC_Coupe.geojson", iwcLayer, "#1f77b4", "Coupe_No", "IWC Plantation", true, "EPSG:32643", 0.0, true); } },
  'chkSci': { layer: sciLayer, loader: function() { loadBoundaryLayer("data/coupes/SCI_Coupe.geojson", sciLayer, "#008080", "Coupe_No", "SCI Plantation", true, "EPSG:32643", 0.0, true); } },
  'chkPwc': { layer: pwcLayer, loader: function() { loadBoundaryLayer("data/coupes/PWC_Coupe.geojson", pwcLayer, "#d4a017", "Coupe_No", "PWC Plantation", true, "EPSG:32643", 0.0, true); } },
  'chkMisc': { layer: miscLayer, loader: function() { loadBoundaryLayer("data/coupes/MISC_Coupe.geojson", miscLayer, "#708090", "Coupe_No", "MISC Plantation", true, "EPSG:32643", 0.0, true); } },
  
};

function toggleLazyLayer(checkboxId, isChecked) {
  var cfg = lazyLayers[checkboxId];
  if (!cfg) return;
  hasUserInteractedWithMap = true;
  if (isChecked) {
    if (soilCheckboxIds.indexOf(checkboxId) !== -1) {
      soilCheckboxIds.forEach(function(otherCheckboxId) {
        if (otherCheckboxId === checkboxId) return;
        var otherLayer = lazyLayers[otherCheckboxId];
        if (otherLayer && map.hasLayer(otherLayer.layer)) map.removeLayer(otherLayer.layer);
        var otherCheckbox = document.getElementById(otherCheckboxId);
        if (otherCheckbox) otherCheckbox.checked = false;
      });
    }
    if (cfg.layer.getLayers().length === 0 && !cfg.loading) {
      cfg.loading = true;
      var loading = cfg.loader();
      if (loading && typeof loading.then === 'function') {
        loading.then(function() {
          cfg.loading = false;
        }, function() {
          cfg.loading = false;
        });
      }
    }
    map.addLayer(cfg.layer);
    showToast('Layer enabled', 'success', 1500);
  } else {
    map.removeLayer(cfg.layer);
  }
  updateLegend();
}

/* ===============================
   LEGEND
   =============================== */
var legendItems = [
  { layer: gondiaDistrictLayer, color: "#0D47A1", label: "Gondia District" },
  { layer: gondiaTalukaLayer, color: "#145b45", label: "Gondia Taluka" },
  { layer: gondiadivisionVillageLayer, color: "#AD1457", label: "Gondia Village" },
  { layer: surveyParcelLayer, color: "#ffb74d", label: "Gondia Survey Number" },
  { layer: divisionLayer, color: "cyan", label: "Division Boundary" },
  { layer: rangeLayer, color: "#2196F3", label: "Range Boundary" },
  { layer: roundLayer, color: "#9C27B0", label: "Round Boundary" },
  { layer: beatLayer, color: "#333", label: "Beat Boundary" },
  { layer: compartmentLayer, color: "#F44336", label: "Compartment Boundary" },
  { layer: roOfficeLayer, iconHtml: '<span class="range-office-icon">🏢</span>', label: "RO Office" },
  { layer: rfoOfficeLayer, iconHtml: '<span class="round-office-icon">🏛️</span>', label: "RFO Office" },
  { layer: restHouseLayer, iconHtml: '<span class="rest-house-icon">🏡</span>', label: "Rest House" },
  { layer: beatGuardQuartersLayer, iconHtml: '<span class="beat-guard-icon">👷</span>', label: "Beat Guard Quarters" },
  { layer: awcLayer, color: "#8e44ad", label: "AWC Plantation" },
  { layer: iwcLayer, color: "#1f77b4", label: "IWC Plantation" },
  { layer: sciLayer, color: "#008080", label: "SCI Plantation" },
  { layer: pwcLayer, color: "#d4a017", label: "PWC Plantation" },
  { layer: miscLayer, color: "#708090", label: "MISC Plantation" },
  { layer: soilDepthLayer, color: "#f4a261", label: "Depth" },
  { layer: soilDrainageLayer, color: "#4c9f70", label: "Drainage" },
  { layer: soilErosionLayer, color: "#fd8d3c", label: "Erosion" },
  { layer: soilTaxonomyLayer, color: "#8c6bb1", label: "Soil Taxonomy" },
  { layer: soilTextureLayer, color: "#74a9cf", label: "Texture" },
  { layer: fdcmLayer, color: "#795548", label: "FDCM Boundary" },
  { layer: ZudpiJungalLayer, color: "#4CAF50", label: "Zudpi Jungal" },
  { layer: tenduUnitLayer, color: "#d97706", label: "Tendu Unit" },
  { layer: roadTypeLayers["National Highway"], color: "#7b1fa2", label: "National Highway" },
  { layer: roadTypeLayers["State Highway"], color: "#1565c0", label: "State Highway" },
  { layer: roadTypeLayers["Major State Highway"], color: "#c62828", label: "Major State Highway" },
  { layer: roadTypeLayers["Major District Road"], color: "#ef6c00", label: "Major District Road" },
  { layer: roadTypeLayers["Other District Road"], color: "#8e44ad", label: "Other District Road" },
  { layer: roadTypeLayers["Village Road"], color: "#2e7d32", label: "Village Road" },
  { layer: transportLocationDefinitions.airport.layer, iconHtml: '<span class="transport-legend-icon">✈</span>', label: "Airport" },
  { layer: transportLocationDefinitions.busStand.layer, iconHtml: '<span class="transport-legend-icon">🚌</span>', label: "Bus Stand" },
  { layer: transportLocationDefinitions.railwayStation.layer, iconHtml: '<span class="transport-legend-icon">🚉</span>', label: "Railway Station" },
  { layer: transportLocationDefinitions.railwayLine.layer, color: "#5e35b1", label: "Railway Line" },
];

var legend = L.control({ position: "bottomright" });
legend.onAdd = function(map) {
  var div = L.DomUtil.create("div", "legend");
  div.id = 'layerLegend';
  updateLegend();
  return div;
};

function updateLegend() {
  var legendDiv = document.getElementById('layerLegend');
  if (!legendDiv) return;

  function collectSoilCategories(layer, field, categories) {
    if (layer.feature && layer.feature.properties && layer.feature.properties[field] != null) categories.add(String(layer.feature.properties[field]));
    if (layer.eachLayer) layer.eachLayer(function(child) { if (child !== layer) collectSoilCategories(child, field, categories); });
  }

  function escapeLegendText(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  var html = '<div class="legend-title"><i class="fa-solid fa-list"></i> Legend</div>';
  var hasItems = false;

  legendItems.forEach(function(item) {
    if (!map.hasLayer(item.layer)) return;
    hasItems = true;

    var soilField = soilFieldsByTitle[item.label];
    if (soilField) {
      var categories = new Set();
      collectSoilCategories(item.layer, soilField, categories);
      if (categories.size > 0) {
        var categoryColors = soilCategoryColors[item.label] || {};
        html += '<div class="legend-group-title">' + escapeLegendText(item.label) + '</div>';
        Array.from(categories).sort().forEach(function(category) {
          var categoryColor = categoryColors[category] || item.color || '#888';
          html += '<div class="legend-item"><div class="legend-symbol" style="background:' + categoryColor + ';"></div><span>' + escapeLegendText(category) + '</span></div>';
        });
        return;
      }
    }

    var symbol = '';
    if (item.iconHtml) {
      symbol = '<div class="legend-symbol" style="background:transparent;border:none;">' + item.iconHtml + '</div>';
    } else {
      symbol = '<div class="legend-symbol" style="background:' + (item.color || 'transparent') + ';"></div>';
    }
    html += '<div class="legend-item">' + symbol + '<span>' + item.label + '</span></div>';
  });

  if (!hasItems) html += '<div style="font-size:12px;color:var(--text-muted);">No visible layers</div>';
  legendDiv.innerHTML = html;
}

legend.addTo(map);

// Apply initial layer visibility
(function() {
  var layerMap = {
    chkDivision: divisionLayer, chkRange: rangeLayer, chkRound: roundLayer,
    chkBeat: beatLayer, chkCompartment: compartmentLayer,
  };
  Object.keys(layerMap).forEach(function(cbId) {
    var cb = document.getElementById(cbId);
    if (cb && cb.checked) map.addLayer(layerMap[cbId]);
  });
  updateLegend();
})();

/* ===============================
   MEASUREMENT TOOL
   =============================== */
var measureMode = 'line';
var measureActive = false;
var measureLayer = L.featureGroup().addTo(map);
var importedLayer = L.featureGroup().addTo(map);
var measureMarkers = [];
var measureLine = null;
var measurePolygon = null;
var measureCircle = null;
var measureCircleMarker = null;
var measureCircleRadiusLine = null;
var measureCircleCenter = null;
var userCoordinateMarker = null;

function toRad(deg) { return deg * Math.PI / 180; }

function parseDMS(input) {
  if (!input) return null;
  var cleaned = input.trim().replace(/[\u00B0\u00BA]/g, ' ').replace(/["']/g, ' ').replace(/[^0-9NSEWnsew.\s-]/g, ' ').trim();
  var parts = cleaned.split(/\s+/);
  if (parts.length === 0) return null;
  var sign = 1;
  var last = parts[parts.length - 1].toUpperCase();
  if (last === 'N' || last === 'S' || last === 'E' || last === 'W') {
    if (last === 'S' || last === 'W') sign = -1;
    parts.pop();
  }
  var deg = parseFloat(parts[0]);
  if (isNaN(deg)) return null;
  var min = parts.length > 1 ? parseFloat(parts[1]) : 0;
  var sec = parts.length > 2 ? parseFloat(parts[2]) : 0;
  if (isNaN(min)) min = 0;
  if (isNaN(sec)) sec = 0;
  return sign * (Math.abs(deg) + (min / 60) + (sec / 3600));
}

function toggleCoordinateInputPanel(show) {
  var panel = document.getElementById('coordInputPanel');
  if (panel) panel.style.display = show ? 'flex' : 'none';
  if (show) document.getElementById('coordinateInputLat').focus();
}

function plotUserCoordinate() {
  var lat = parseDMS(document.getElementById('coordinateInputLat').value);
  var lng = parseDMS(document.getElementById('coordinateInputLng').value);
  if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) {
    showToast('Please enter valid DMS or decimal coordinates.', 'error');
    return;
  }
  if (userCoordinateMarker) measureLayer.removeLayer(userCoordinateMarker);
  userCoordinateMarker = L.marker([lat, lng], {
    icon: L.icon({ iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png', iconSize: [25, 41], iconAnchor: [12, 41] })
  }).addTo(measureLayer).bindPopup('Coordinate: ' + lat.toFixed(6) + ', ' + lng.toFixed(6));
  map.setView([lat, lng], 15);
  toggleCoordinateInputPanel(false);
  showToast('Plotted: ' + lat.toFixed(6) + ', ' + lng.toFixed(6), 'success');
  showPointInfoPopup(L.latLng(lat, lng), 1);
}

function formatDistance(meters) {
  return meters >= 1000 ? (meters / 1000).toFixed(2) + ' km' : meters.toFixed(1) + ' m';
}

function formatArea(sq) {
  if (sq >= 1000000) return (sq / 1000000).toFixed(3) + ' km\u00B2';
  if (sq >= 10000) return (sq / 10000).toFixed(2) + ' ha';
  return sq.toFixed(1) + ' m\u00B2';
}

function formatDistShort(m) { return formatDistance(m); }

function computeDistance(latlngs) {
  var total = 0;
  for (var i = 1; i < latlngs.length; i++) total += latlngs[i - 1].distanceTo(latlngs[i]);
  return total;
}

function computeArea(latlngs) {
  if (latlngs.length < 3) return 0;
  var area = 0, radius = 6378137;
  for (var i = 0; i < latlngs.length; i++) {
    var p1 = latlngs[i], p2 = latlngs[(i + 1) % latlngs.length];
    area += toRad(p2.lng - p1.lng) * (2 + Math.sin(toRad(p1.lat)) + Math.sin(toRad(p2.lat)));
  }
  return Math.abs(area * radius * radius / 2);
}

function stopMeasure() {
  map.off('click', handleMeasureClick);
  map.off('dblclick', handleMeasureDoubleClick);
  map.off('mousemove', handleMeasureMouseMove);
  map.off('keydown', handleMeasureKeyDown);
  map.doubleClickZoom.enable();
  map.getContainer().style.cursor = '';
  document.querySelectorAll('.measure-btn').forEach(function(btn) { btn.classList.remove('active'); });
  var wasActive = measureActive;
  measureActive = false;
  if (wasActive) setMeasureStatus(false);
}

function startMeasure() {
  if (measureActive) stopMeasure();
  map.closePopup();
  measureActive = true;
  map.doubleClickZoom.disable();
  if (measureLayer.getLayers().length > 0) measureLayer.bringToFront();
  map.getContainer().style.cursor = 'crosshair';
  measureMarkers = [];
  if (measureLine) { measureLayer.removeLayer(measureLine); measureLine = null; }
  if (measurePolygon) { measureLayer.removeLayer(measurePolygon); measurePolygon = null; }
  if (measureCircle) { measureLayer.removeLayer(measureCircle); measureCircle = null; }
  if (measureCircleMarker) { measureLayer.removeLayer(measureCircleMarker); measureCircleMarker = null; }
  if (measureCircleRadiusLine) { measureLayer.removeLayer(measureCircleRadiusLine); measureCircleRadiusLine = null; }
  measureCircleCenter = null;
  map.on('click', handleMeasureClick);
  map.on('dblclick', handleMeasureDoubleClick);
  map.on('mousemove', handleMeasureMouseMove);
  map.on('keydown', handleMeasureKeyDown);
  setMeasureStatus(true);
}

function setMeasureStatus(active) {
  var statusEl = document.getElementById('measureStatus');
  var statusText = document.getElementById('measureStatusText');
  if (!statusEl) return;
  if (active) {
    statusText.textContent = 'Measuring...';
    statusEl.classList.remove('inactive');
  } else {
    statusText.textContent = 'Select a tool to start';
    statusEl.classList.add('inactive');
  }
}

/* ===============================
   POINT INFO POPUP
   =============================== */
var pointInfoPopupLat = 0, pointInfoPopupLng = 0;

function computeBearing(lat1, lon1, lat2, lon2) {
  var dLon = toRad(lon2 - lon1);
  var y = Math.sin(dLon) * Math.cos(toRad(lat2));
  var x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
}

function bearingToDirection(bearing) {
  var dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(bearing / 22.5) % 16];
}

function showPointInfoPopup(latlng, pointIndex) {
  var popup = document.getElementById('pointInfoPopup');
  if (!popup) return;
  pointInfoPopupLat = latlng.lat;
  pointInfoPopupLng = latlng.lng;

  document.getElementById('popupTitle').textContent = 'Point ' + pointIndex;
  document.getElementById('popupLat').textContent = latlng.lat.toFixed(6) + '\u00B0';
  document.getElementById('popupLng').textContent = latlng.lng.toFixed(6) + '\u00B0';
  document.getElementById('popupLatDMS').textContent = toDMS(latlng.lat, true);
  document.getElementById('popupLngDMS').textContent = toDMS(latlng.lng, false);

  var distSection = document.getElementById('popupDistanceSection');
  if (pointIndex > 1 && measureMarkers.length > 1) {
    var prevLatLng = measureMarkers[measureMarkers.length - 2].getLatLng();
    var distFromPrev = prevLatLng.distanceTo(latlng);
    var totalDist = 0;
    for (var i = 1; i < measureMarkers.length; i++) totalDist += measureMarkers[i - 1].getLatLng().distanceTo(measureMarkers[i].getLatLng());
    document.getElementById('popupDistPrev').textContent = formatDistShort(distFromPrev);
    document.getElementById('popupDistTotal').textContent = formatDistShort(totalDist);
    distSection.style.display = 'block';
  } else if (measureMode === 'circle' && measureCircleCenter && pointIndex > 1) {
    var radius = measureCircleCenter.distanceTo(latlng);
    document.getElementById('popupDistPrev').textContent = formatDistShort(radius) + ' (radius)';
    document.getElementById('popupDistTotal').textContent = formatDistShort(radius);
    distSection.style.display = 'block';
  } else {
    distSection.style.display = 'none';
  }

  var bearSection = document.getElementById('popupBearingSection');
  if (pointIndex > 1 && measureMarkers.length > 1) {
    var prevLatLng = measureMarkers[measureMarkers.length - 2].getLatLng();
    var bearing = computeBearing(prevLatLng.lat, prevLatLng.lng, latlng.lat, latlng.lng);
    document.getElementById('popupBearing').textContent = bearing.toFixed(2) + '\u00B0';
    document.getElementById('popupDirection').textContent = bearingToDirection(bearing);
    bearSection.style.display = 'block';
  } else {
    bearSection.style.display = 'none';
  }

  document.getElementById('popupPointNum').textContent = pointIndex;
  document.getElementById('popupTime').textContent = new Date().toLocaleTimeString();
  popup.style.display = 'block';
}

function hidePointInfoPopup() {
  var popup = document.getElementById('pointInfoPopup');
  if (popup) popup.style.display = 'none';
}

function handleMeasureClick(e) {
  if (!measureActive) return;
  var latlng = e.latlng;

  if (measureMode === 'line' || measureMode === 'polygon') {
    measureMarkers.push(L.circleMarker(latlng, { radius: 5, color: '#000', weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(measureLayer));
    if (measureMarkers.length === 2 && measureMode === 'line') {
      measureLine = L.polyline([measureMarkers[0].getLatLng(), measureMarkers[1].getLatLng()], { color: '#1f6f43', weight: 3, opacity: 0.8 }).addTo(measureLayer);
    } else if (measureMarkers.length > 2 && measureMode === 'line' && measureLine) {
      measureLine.addLatLng(latlng);
    } else if (measureMarkers.length > 1 && measureMode === 'polygon') {
      if (!measurePolygon) measurePolygon = L.polygon(measureMarkers.map(function(m) { return m.getLatLng(); }), { color: '#1f6f43', weight: 3, opacity: 0.8, fillColor: '#1f6f43', fillOpacity: 0.2 }).addTo(measureLayer);
      else measurePolygon.addLatLng(latlng);
    }
    showPointInfoPopup(latlng, measureMarkers.length);
  } else if (measureMode === 'circle') {
    if (!measureCircleCenter) {
      measureCircleCenter = latlng;
      measureCircleMarker = L.circleMarker(latlng, { radius: 6, color: '#000', weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(measureLayer);
      measureMarkers.push(measureCircleMarker);
      showPointInfoPopup(latlng, 1);
    } else {
      showPointInfoPopup(latlng, 2);
      finishMeasure();
      return;
    }
  }
  updateMeasureResult();
}

function handleMeasureDoubleClick(e) {
  if (!measureActive) return;
  L.DomEvent.stopPropagation(e);
  L.DomEvent.preventDefault(e);
  if (measureMode === 'line' || measureMode === 'polygon') {
    var removeCount = Math.min(2, measureMarkers.length);
    for (var i = 0; i < removeCount; i++) { var removed = measureMarkers.pop(); if (removed) measureLayer.removeLayer(removed); }
    if (measureMode === 'line') {
      if (measureLine) measureLayer.removeLayer(measureLine);
      measureLine = null;
      if (measureMarkers.length >= 2) measureLine = L.polyline(measureMarkers.map(function(m) { return m.getLatLng(); }), { color: '#1f6f43', weight: 3, opacity: 0.8 }).addTo(measureLayer);
    } else {
      if (measurePolygon) measureLayer.removeLayer(measurePolygon);
      measurePolygon = null;
      if (measureMarkers.length >= 3) measurePolygon = L.polygon(measureMarkers.map(function(m) { return m.getLatLng(); }), { color: '#1f6f43', weight: 3, opacity: 0.8, fillColor: '#1f6f43', fillOpacity: 0.2 }).addTo(measureLayer);
    }
  }
  finishMeasure();
}

function handleMeasureMouseMove(e) {
  if (!measureActive || !e.latlng) return;
  var resultEl = document.getElementById('measureResult');

  if (measureMode === 'line' && measureMarkers.length > 0) {
    var linePoints = measureMarkers.map(function(m) { return m.getLatLng(); }).concat([e.latlng]);
    if (measureLine) measureLine.setLatLngs(linePoints);
    else if (measureMarkers.length === 1) measureLine = L.polyline([measureMarkers[0].getLatLng(), e.latlng], { color: '#1f6f43', weight: 3, opacity: 0.7, dashArray: '5,5' }).addTo(measureLayer);
    resultEl.textContent = 'Distance: ' + formatDistance(computeDistance(measureLine.getLatLngs()));
    resultEl.style.display = 'block';
  } else if (measureMode === 'polygon' && measureMarkers.length > 0) {
    var polyPoints = measureMarkers.map(function(m) { return m.getLatLng(); }).concat([e.latlng]);
    if (measureMarkers.length === 1) {
      if (!measureLine) measureLine = L.polyline([measureMarkers[0].getLatLng(), e.latlng], { color: '#1f6f43', weight: 3, opacity: 0.7, dashArray: '5,5' }).addTo(measureLayer);
      else measureLine.setLatLngs([measureMarkers[0].getLatLng(), e.latlng]);
    } else {
      if (measureLine) { measureLayer.removeLayer(measureLine); measureLine = null; }
      if (!measurePolygon) measurePolygon = L.polygon(polyPoints, { color: '#1f6f43', weight: 3, opacity: 0.7, fillColor: '#1f6f43', fillOpacity: 0.2, dashArray: '5,5' }).addTo(measureLayer);
      else measurePolygon.setLatLngs(polyPoints);
      resultEl.textContent = 'Area: ' + formatArea(computeArea(measurePolygon.getLatLngs()[0]));
      resultEl.style.display = 'block';
    }
  } else if (measureMode === 'circle' && measureCircleCenter) {
    var radius = measureCircleCenter.distanceTo(e.latlng);
    if (!measureCircle) {
      measureCircle = L.circle(measureCircleCenter, { radius: radius, color: '#1f6f43', weight: 3, opacity: 0.7, fillColor: '#1f6f43', fillOpacity: 0.2 }).addTo(measureLayer);
      measureCircleRadiusLine = L.polyline([measureCircleCenter, e.latlng], { color: '#1f6f43', weight: 1, opacity: 0.7, dashArray: '5,5' }).addTo(measureLayer);
    } else {
      measureCircle.setRadius(radius);
      measureCircleRadiusLine.setLatLngs([measureCircleCenter, e.latlng]);
    }
    resultEl.textContent = 'Radius: ' + formatDistance(radius) + ' | Area: ' + formatArea(Math.PI * radius * radius);
    resultEl.style.display = 'block';
  }
}

function handleMeasureKeyDown(e) {
  if (!measureActive) return;
  if (e.key === 'Escape') { clearMeasure(); stopMeasure(); }
  else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); undoMeasurePoint(); }
}

function updateMeasureResult() {
  var resultEl = document.getElementById('measureResult');
  if (!resultEl) return;
  if (measureMode === 'line' && measureLine) {
    resultEl.textContent = 'Distance: ' + formatDistance(computeDistance(measureLine.getLatLngs()));
    resultEl.style.display = 'block';
  } else if (measureMode === 'polygon' && measurePolygon) {
    resultEl.textContent = 'Area: ' + formatArea(computeArea(measurePolygon.getLatLngs()[0]));
    resultEl.style.display = 'block';
  } else if (measureMode === 'circle' && measureCircle) {
    var r = measureCircle.getRadius();
    resultEl.textContent = 'Radius: ' + formatDistance(r) + ' | Area: ' + formatArea(Math.PI * r * r);
    resultEl.style.display = 'block';
  }
}

function finishMeasure() {
  if (measureMode === 'line' && measureLine) measureLine.setStyle({ dashArray: null });
  else if (measureMode === 'polygon') {
    if (measureLine) { measureLayer.removeLayer(measureLine); measureLine = null; }
    if (measurePolygon) measurePolygon.setStyle({ dashArray: null });
  } else if (measureMode === 'circle') {
    if (measureCircleRadiusLine) { measureLayer.removeLayer(measureCircleRadiusLine); measureCircleRadiusLine = null; }
  }
  updateMeasureResult();
  stopMeasure();
  showToast('Measurement complete', 'success', 2000);
}

function undoMeasurePoint() {
  if (!measureActive) return;
  if (measureMode === 'line' || measureMode === 'polygon') {
    if (measureMarkers.length > 0) {
      measureLayer.removeLayer(measureMarkers.pop());
      if (measureMarkers.length === 0) {
        if (measureLine) { measureLayer.removeLayer(measureLine); measureLine = null; }
        if (measurePolygon) { measureLayer.removeLayer(measurePolygon); measurePolygon = null; }
        hidePointInfoPopup();
      } else {
        if (measureMode === 'line' && measureLine) { measureLine.setLatLngs(measureMarkers.map(function(m) { return m.getLatLng(); })); }
        else if (measureMode === 'polygon' && measurePolygon) { measurePolygon.setLatLngs(measureMarkers.map(function(m) { return m.getLatLng(); })); }
        var last = measureMarkers[measureMarkers.length - 1];
        if (last) showPointInfoPopup(last.getLatLng(), measureMarkers.length);
      }
    }
  } else if (measureMode === 'circle' && measureCircleCenter) {
    if (measureCircleMarker) measureLayer.removeLayer(measureCircleMarker);
    if (measureCircle) measureLayer.removeLayer(measureCircle);
    if (measureCircleRadiusLine) measureLayer.removeLayer(measureCircleRadiusLine);
    measureCircleMarker = null; measureCircle = null; measureCircleRadiusLine = null; measureCircleCenter = null;
    hidePointInfoPopup();
  }
  updateMeasureResult();
}

function clearMeasure() {
  measureLayer.clearLayers();
  measureMarkers = [];
  measureLine = null; measurePolygon = null; measureCircle = null;
  measureCircleCenter = null; measureCircleMarker = null; measureCircleRadiusLine = null;
  userCoordinateMarker = null;
  var resultEl = document.getElementById('measureResult');
  if (resultEl) { resultEl.textContent = ''; resultEl.style.display = 'none'; }
  hidePointInfoPopup();
}

function clearImportedKML() {
  importedLayer.clearLayers();
  showToast('Imported KML cleared', 'info');
}

function setMeasurementMode(mode) {
  measureMode = mode;
  clearMeasure();
  startMeasure();
  document.querySelectorAll('.measure-btn').forEach(function(btn) { btn.classList.remove('active'); });
  var btnId = 'measure' + mode.charAt(0).toUpperCase() + mode.slice(1) + 'Btn';
  var activeBtn = document.getElementById(btnId);
  if (activeBtn) activeBtn.classList.add('active');
}

/* ===============================
   EXPORT KML
   =============================== */
function exportMeasurementAsKML() {
  if (measureMarkers.length === 0) { showToast('No measurement to export.', 'error'); return; }
  var coords = measureMarkers.map(function(marker) { var ll = marker.getLatLng(); return [ll.lng, ll.lat, 0]; });
  var placemarkXml = '';
  var timestamp = new Date().toISOString();

  if (measureMode === 'circle') {
    var center = measureMarkers[0].getLatLng();
    var radius = measureCircle ? measureCircle.getRadius() : 0;
    placemarkXml = '<Placemark><name>Circle</name><description>Radius: ' + radius.toFixed(2) + ' m</description><Point><coordinates>' + center.lng + ',' + center.lat + ',0</coordinates></Point></Placemark>';
  } else if (measureMode === 'line') {
    var dist = computeDistance(measureMarkers.map(function(m) { return m.getLatLng(); }));
    var coordStr = coords.map(function(c) { return c[0] + ',' + c[1] + ',' + c[2]; }).join('\n      ');
    placemarkXml = '<Placemark><name>Distance</name><description>Total: ' + dist.toFixed(2) + ' m</description><Style><LineStyle><color>ff00ff00</color><width>2</width></LineStyle></Style><LineString><coordinates>\n      ' + coordStr + '\n      </coordinates></LineString></Placemark>';
  } else if (measureMode === 'polygon') {
    var area = computeArea(measureMarkers.map(function(m) { return m.getLatLng(); }));
    var ringCoords = coords.slice(); ringCoords.push(coords[0]);
    var coordStr = ringCoords.map(function(c) { return c[0] + ',' + c[1] + ',' + c[2]; }).join('\n        ');
    placemarkXml = '<Placemark><name>Area</name><description>Area: ' + area.toFixed(2) + ' m\u00B2</description><Style><PolyStyle><color>8000ff00</color><fill>1</fill></PolyStyle></Style><Polygon><outerBoundaryIs><LinearRing><coordinates>\n        ' + coordStr + '\n          </coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>';
  }

  var kmlStr = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>Measurement Export</name><description>Exported ' + timestamp + '</description>\n' + placemarkXml + '\n</Document></kml>';
  var dataBlob = new Blob([kmlStr], { type: 'application/vnd.google-earth.kml+xml' });
  var url = URL.createObjectURL(dataBlob);
  var link = document.createElement('a');
  link.href = url; link.download = 'measurement_' + Date.now() + '.kml'; link.click();
  URL.revokeObjectURL(url);
  showToast('KML exported successfully!', 'success');
}

/* ===============================
   IMPORT GEOJSON/KML
   =============================== */
function parseGeoJSON(geojsonStr) {
  var data;
  try { data = JSON.parse(geojsonStr); } catch (e) { throw new Error('Invalid GeoJSON: ' + e.message); }
  if (!data || !data.features) throw new Error('GeoJSON must be a FeatureCollection.');
  var count = 0;
  data.features.forEach(function(feature) {
    if (!feature.geometry) return;
    var name = (feature.properties && feature.properties.name) || 'Feature ' + (count + 1);
    var geom = feature.geometry;
    if (geom.type === 'Point') {
      L.circleMarker([geom.coordinates[1], geom.coordinates[0]], { radius: 6, color: '#e74c3c', weight: 2, fillColor: '#fff', fillOpacity: 1 }).bindPopup(name).addTo(importedLayer);
      count++;
    } else if (geom.type === 'LineString' || geom.type === 'MultiLineString') {
      var latlngs = [];
      if (geom.type === 'LineString') latlngs = geom.coordinates.map(function(c) { return L.latLng(c[1], c[0]); });
      else geom.coordinates.forEach(function(line) { line.forEach(function(c) { latlngs.push(L.latLng(c[1], c[0])); }); });
      L.polyline(latlngs, { color: '#3498db', weight: 3, opacity: 0.8 }).bindPopup(name).addTo(importedLayer);
      count++;
    } else if (geom.type === 'Polygon' || geom.type === 'MultiPolygon') {
      var latlngs = [];
      if (geom.type === 'Polygon') latlngs = geom.coordinates[0].map(function(c) { return L.latLng(c[1], c[0]); });
      else geom.coordinates.forEach(function(poly) { poly[0].forEach(function(c) { latlngs.push(L.latLng(c[1], c[0])); }); });
      L.polygon(latlngs, { color: '#27ae60', weight: 2, fillColor: '#27ae60', fillOpacity: 0.2 }).bindPopup(name).addTo(importedLayer);
      count++;
    }
  });
  return count;
}

function parseKML(kmlString) {
  var parser = new DOMParser();
  var kmlDoc = parser.parseFromString(kmlString, 'text/xml');
  if (kmlDoc.parsererror) throw new Error('Invalid KML file');
  var placemarks = kmlDoc.getElementsByTagName('Placemark');
  Array.from(placemarks).forEach(function(pm) {
    var name = pm.getElementsByTagName('name')[0];
    var nameStr = name ? name.textContent : 'Feature';
    var point = pm.getElementsByTagName('Point')[0];
    var linestring = pm.getElementsByTagName('LineString')[0];
    var polygon = pm.getElementsByTagName('Polygon')[0];
    if (point) {
      var coords = point.getElementsByTagName('coordinates')[0].textContent.trim().split(',');
      L.circleMarker(L.latLng(parseFloat(coords[1]), parseFloat(coords[0])), { radius: 6, color: '#e74c3c', weight: 2, fillColor: '#fff', fillOpacity: 1 }).bindPopup(nameStr).addTo(importedLayer);
    } else if (linestring) {
      var coordsText = linestring.getElementsByTagName('coordinates')[0].textContent.trim();
      var latlngs = coordsText.split(/\s+/).map(function(p) { var parts = p.split(','); return L.latLng(parseFloat(parts[1]), parseFloat(parts[0])); }).filter(function(ll) { return !isNaN(ll.lat) && !isNaN(ll.lng); });
      L.polyline(latlngs, { color: '#3498db', weight: 2, opacity: 0.8 }).bindPopup(nameStr).addTo(importedLayer);
    } else if (polygon) {
      var outerRing = polygon.getElementsByTagName('outerBoundaryIs')[0];
      if (outerRing) {
        var coordsText = outerRing.getElementsByTagName('coordinates')[0].textContent.trim();
        var latlngs = coordsText.split(/\s+/).map(function(p) { var parts = p.split(','); return L.latLng(parseFloat(parts[1]), parseFloat(parts[0])); }).filter(function(ll) { return !isNaN(ll.lat) && !isNaN(ll.lng); });
        L.polygon(latlngs, { color: '#27ae60', weight: 2, fillColor: '#27ae60', fillOpacity: 0.2 }).bindPopup(nameStr).addTo(importedLayer);
      }
    }
  });
}

/* ===============================
   WIRE UP MEASUREMENT BUTTONS
   =============================== */
document.getElementById('measureLineBtn').addEventListener('click', function() { setMeasurementMode('line'); });
document.getElementById('measurePolygonBtn').addEventListener('click', function() { setMeasurementMode('polygon'); });
document.getElementById('measureCircleBtn').addEventListener('click', function() { setMeasurementMode('circle'); });
document.getElementById('measureUndoBtn').addEventListener('click', undoMeasurePoint);
document.getElementById('measureClearBtn').addEventListener('click', function() { clearMeasure(); stopMeasure(); });
document.getElementById('clearImportedKMLBtn').addEventListener('click', clearImportedKML);
document.getElementById('measureImportBtn').addEventListener('click', function() { document.getElementById('importFileInput').click(); });
document.getElementById('measureExportKMLBtn').addEventListener('click', exportMeasurementAsKML);

document.getElementById('importFileInput').addEventListener('change', function(e) {
  var files = Array.from(e.target.files || []);
  if (files.length === 0) return;
  var pending = files.length;
  files.forEach(function(file) {
    var reader = new FileReader();
    reader.onload = function(event) {
      try {
        var fileName = file.name.toLowerCase();
        if (fileName.endsWith('.kml')) {
          parseKML(event.target.result);
          showToast('Imported ' + file.name, 'success', 1500);
        } else if (fileName.endsWith('.geojson') || fileName.endsWith('.json')) {
          var count = parseGeoJSON(event.target.result);
          showToast('Imported ' + file.name + ' (' + count + ' features)', 'success', 1500);
        } else {
          showToast('Unsupported format: ' + file.name, 'error');
        }
      } catch (err) { showToast('Error importing ' + file.name + ': ' + err.message, 'error'); }
      pending--;
      if (pending === 0) {
        if (importedLayer.getLayers().length > 0) map.fitBounds(importedLayer.getBounds().pad(0.1));
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  });
});

document.getElementById('measureInputCoordBtn').addEventListener('click', function() {
  var popup = document.getElementById('pointInfoPopup');
  if (popup) {
    popup.style.display = 'block';
    document.getElementById('popupTitle').textContent = 'Input Coordinate';
    document.getElementById('popupLat').textContent = '\u2014';
    document.getElementById('popupLng').textContent = '\u2014';
    document.getElementById('popupLatDMS').textContent = '\u2014';
    document.getElementById('popupLngDMS').textContent = '\u2014';
    document.getElementById('popupDistanceSection').style.display = 'none';
    document.getElementById('popupBearingSection').style.display = 'none';
    document.getElementById('popupPointNum').textContent = '\u2014';
    document.getElementById('popupTime').textContent = '\u2014';
    setTimeout(function() { document.getElementById('popupInputLat').focus(); }, 100);
  }
});

document.getElementById('plotCoordinateBtn').addEventListener('click', plotUserCoordinate);
document.getElementById('coordinateInputLat').addEventListener('keydown', function(e) { if (e.key === 'Enter') plotUserCoordinate(); });
document.getElementById('coordinateInputLng').addEventListener('keydown', function(e) { if (e.key === 'Enter') plotUserCoordinate(); });
document.getElementById('closeCoordinateInputBtn').addEventListener('click', function() { toggleCoordinateInputPanel(false); });

/* ===============================
   POINT INFO POPUP BUTTONS
   =============================== */
document.getElementById('popupCloseBtn').addEventListener('click', hidePointInfoPopup);
document.getElementById('popupZoomBtn').addEventListener('click', function() { map.setView([pointInfoPopupLat, pointInfoPopupLng], 16); });

document.getElementById('popupPlotCoordBtn').addEventListener('click', function() {
  var lat = parseDMS(document.getElementById('popupInputLat').value);
  var lng = parseDMS(document.getElementById('popupInputLng').value);
  if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) { showToast('Invalid coordinates.', 'error'); return; }
  if (userCoordinateMarker) measureLayer.removeLayer(userCoordinateMarker);
  userCoordinateMarker = L.marker([lat, lng], {
    icon: L.icon({ iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png', iconSize: [25, 41], iconAnchor: [12, 41] })
  }).addTo(measureLayer).bindPopup('Coordinate: ' + lat.toFixed(6) + ', ' + lng.toFixed(6));
  map.setView([lat, lng], 15);
  showPointInfoPopup(L.latLng(lat, lng), 1);
  document.getElementById('popupInputLat').value = '';
  document.getElementById('popupInputLng').value = '';
  showToast('Coordinate plotted!', 'success');
});

document.getElementById('popupCancelCoordBtn').addEventListener('click', function() {
  document.getElementById('popupInputLat').value = '';
  document.getElementById('popupInputLng').value = '';
});

document.getElementById('popupInputLat').addEventListener('keydown', function(e) { if (e.key === 'Enter') document.getElementById('popupPlotCoordBtn').click(); });
document.getElementById('popupInputLng').addEventListener('keydown', function(e) { if (e.key === 'Enter') document.getElementById('popupPlotCoordBtn').click(); });

/* ===============================
   MEASURE PANEL CLOSE BUTTON
   =============================== */
document.getElementById('measurePanelClose').addEventListener('click', function() {
  document.getElementById('measurePanel').style.display = 'none';
  document.getElementById('chkMeasure').checked = false;
  stopMeasure();
});

/* ===============================
   BASEMAP SWITCHER (Sidebar)
   =============================== */
var basemapLayers = {
  googleHybrid: googleHybrid,
  googleStreets: googleStreets,
  satellite: satelliteMap,
  osm: osmMap,
  dark: darkMap
};

var currentBasemap = googleHybrid;

document.querySelectorAll('input[name="basemap"]').forEach(function(radio) {
  radio.addEventListener('change', function() {
    var val = this.value;
    if (basemapLayers[val] && basemapLayers[val] !== currentBasemap) {
      map.removeLayer(currentBasemap);
      currentBasemap = basemapLayers[val];
      currentBasemap.addTo(map);
      showToast('Basemap: ' + this.closest('.basemap-option').querySelector('.basemap-label').textContent.trim(), 'info', 1500);
    }
  });
});

/* ===============================
   DRAGGABLE PANELS
   =============================== */
function makeDraggable(el) {
  var pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  var handle = el.querySelector('.measure-header') || el.querySelector('.popup-header') || el.querySelector('h3') || el;
  handle.style.cursor = 'move';
  handle.onmousedown = dragMouseDown;
  handle.ontouchstart = dragTouchStart;

  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    pos3 = e.clientX; pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }

  function dragTouchStart(e) {
    var touch = e.touches[0];
    pos3 = touch.clientX; pos4 = touch.clientY;
    document.ontouchend = closeDragElement;
    document.ontouchmove = elementDragTouch;
  }

  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    pos1 = pos3 - e.clientX; pos2 = pos4 - e.clientY;
    pos3 = e.clientX; pos4 = e.clientY;
    el.style.top = (el.offsetTop - pos2) + "px";
    el.style.left = (el.offsetLeft - pos1) + "px";
    el.style.right = 'auto';
  }

  function elementDragTouch(e) {
    var touch = e.touches[0];
    pos1 = pos3 - touch.clientX; pos2 = pos4 - touch.clientY;
    pos3 = touch.clientX; pos4 = touch.clientY;
    el.style.top = (el.offsetTop - pos2) + "px";
    el.style.left = (el.offsetLeft - pos1) + "px";
    el.style.right = 'auto';
  }

  function closeDragElement() {
    document.onmouseup = null; document.onmousemove = null;
    document.ontouchend = null; document.ontouchmove = null;
  }
}

makeDraggable(document.getElementById('measurePanel'));
makeDraggable(document.getElementById('pointInfoPopup'));
L.DomEvent.disableClickPropagation(document.getElementById('measurePanel'));
L.DomEvent.disableClickPropagation(document.getElementById('pointInfoPopup'));
L.DomEvent.disableClickPropagation(document.getElementById('sidebar'));

// Disable right-click context menu on map and UI panels to discourage opening Inspect
// Allow context menu for form inputs and contentEditable elements
function preventContextMenu(e) {
  try {
    e.preventDefault();
    e.stopPropagation();
    return false;
  } catch (err) { return false; }
}
document.addEventListener('contextmenu', preventContextMenu, true);
window.addEventListener('contextmenu', preventContextMenu, true);

// Ensure protected images also explicitly block contextmenu, mousedown and drag
function protectLogoImages() {
  try {
    var imgs = document.querySelectorAll('img.no-context');
    imgs.forEach(function(img) {
      img.setAttribute('draggable', 'false');
      img.addEventListener('contextmenu', function(ev) { ev.preventDefault(); ev.stopPropagation(); return false; }, true);
      img.addEventListener('mousedown', function(ev) { if (ev.button === 2) { ev.preventDefault(); ev.stopPropagation(); return false; } }, true);
      img.addEventListener('dragstart', function(ev) { ev.preventDefault(); ev.stopPropagation(); return false; }, true);
    });
  } catch (err) {}
}
// Run once on load and again after DOM ready
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', protectLogoImages); else protectLogoImages();

// Block common developer shortcuts (F12, Ctrl+Shift+I/C/J, Ctrl+U) while using the app
document.addEventListener('keydown', function(e) {
  // F12
  if (e.keyCode === 123) { e.preventDefault(); e.stopPropagation(); return; }
  // Ctrl+Shift+I / Ctrl+Shift+C / Ctrl+Shift+J
  if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'C' || e.key === 'c' || e.key === 'J' || e.key === 'j')) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  // Ctrl+U (view source)
  if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) { e.preventDefault(); e.stopPropagation(); return; }
}, true);

/* ===============================
   KEYBOARD SHORTCUTS
   =============================== */
document.addEventListener('keydown', function(e) {
  // Escape: Close panels
  if (e.key === 'Escape') {
    hidePointInfoPopup();
    sidebar.classList.add('collapsed');
  }
});

/* ===============================
   ZOOM LEVEL INDICATOR
   =============================== */
var zoomValueEl = document.getElementById('zoomValue');
var zoomIndicator = document.getElementById('zoomIndicator');

function updateZoomIndicator() {
  var zoom = map.getZoom();
  zoomValueEl.textContent = zoom;
  // Brief highlight animation on zoom change
  zoomIndicator.style.transform = 'scale(1.05)';
  setTimeout(function() {
    zoomIndicator.style.transform = 'scale(1)';
  }, 200);
}

map.on('zoomend', updateZoomIndicator);
updateZoomIndicator();

/* ===============================
   KEYBOARD HINT (show briefly on idle)
   =============================== */
var kbdHint = document.getElementById('kbdHint');
var kbdHintTimer = null;
function showKbdHint() {
  kbdHint.classList.add('visible');
  clearTimeout(kbdHintTimer);
  kbdHintTimer = setTimeout(function() {
    kbdHint.classList.remove('visible');
  }, 4000);
}

// Show hint 3 seconds after page load, then auto-hide
setTimeout(showKbdHint, 3000);

// Show hint when mouse is idle for 8 seconds
var mouseIdleTimer = null;
document.addEventListener('mousemove', function() {
  clearTimeout(mouseIdleTimer);
  mouseIdleTimer = setTimeout(showKbdHint, 8000);
});

/* ===============================
   INITIAL WELCOME TOAST
   =============================== */
setTimeout(function() {
  showToast('Welcome to Gondia (Territorial) Geospatial Database', 'info', 4000);
}, 1000);
