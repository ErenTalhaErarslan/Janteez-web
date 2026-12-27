// JANTEEZ vehicles-loader.js - Araç marka/model verisini ilk etkileşimde tek sefer yükler
let vehiclesPromise = null;

export function loadVehicles() {
  if (!vehiclesPromise) {
    vehiclesPromise = fetch('/js/vehicles.json?v=20261220_55')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return vehiclesPromise;
}
