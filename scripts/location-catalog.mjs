// Curated lookup table of specific cities and country-level fallbacks
// for conservative matching against YouTube episode descriptions.
// Specific cities MUST precede country-level fallbacks so non-capital cities
// resolve to their own coordinates instead of the country capital.
export const LOCATION_CATALOG = [
  // Specific non-capital cities
  {
    country: 'España',
    city: 'Barcelona',
    lat: 41.3874,
    lng: 2.1686,
    aliases: ['barcelona']
  },
  {
    country: 'España',
    city: 'Valencia',
    lat: 39.4699,
    lng: -0.3763,
    aliases: ['valencia']
  },
  {
    country: 'España',
    city: 'Sevilla',
    lat: 37.3891,
    lng: -5.9845,
    aliases: ['sevilla', 'seville']
  },
  {
    country: 'México',
    city: 'Monterrey',
    lat: 25.6866,
    lng: -100.3161,
    aliases: ['monterrey']
  },
  {
    country: 'México',
    city: 'Guadalajara',
    lat: 20.6597,
    lng: -103.3496,
    aliases: ['guadalajara']
  },
  {
    country: 'Colombia',
    city: 'Medellín',
    lat: 6.2442,
    lng: -75.5812,
    aliases: ['medellin']
  },
  {
    country: 'Colombia',
    city: 'Cali',
    lat: 3.4516,
    lng: -76.532,
    aliases: ['cali']
  },
  {
    country: 'Argentina',
    city: 'Córdoba',
    lat: -31.4201,
    lng: -64.1888,
    aliases: ['cordoba']
  },
  {
    country: 'Argentina',
    city: 'Rosario',
    lat: -32.9442,
    lng: -60.6505,
    aliases: ['rosario']
  },
  {
    country: 'Estados Unidos',
    city: 'New York',
    lat: 40.7128,
    lng: -74.006,
    aliases: ['new york', 'nueva york']
  },
  {
    country: 'Estados Unidos',
    city: 'San Francisco',
    lat: 37.7749,
    lng: -122.4194,
    aliases: ['san francisco']
  },
  {
    country: 'Estados Unidos',
    city: 'Austin',
    lat: 30.2672,
    lng: -97.7431,
    aliases: ['austin']
  },
  {
    country: 'Estados Unidos',
    city: 'Seattle',
    lat: 47.6062,
    lng: -122.3321,
    aliases: ['seattle']
  },
  {
    country: 'Bolivia',
    city: 'Cochabamba',
    lat: -17.3935,
    lng: -66.157,
    aliases: ['cochabamba']
  },
  {
    country: 'Alemania',
    city: 'Munich',
    lat: 48.1351,
    lng: 11.582,
    aliases: ['munich', 'munchen']
  },
  {
    country: 'Portugal',
    city: 'Porto',
    lat: 41.1579,
    lng: -8.6291,
    aliases: ['porto', 'oporto']
  },

  // Country-level fallbacks (capital coordinates)
  {
    country: 'Argentina',
    city: 'Buenos Aires',
    lat: -34.6037,
    lng: -58.3816,
    isCountryFallback: true,
    aliases: ['argentina', 'buenos aires', 'mendoza']
  },
  {
    country: 'España',
    city: 'Madrid',
    lat: 40.4168,
    lng: -3.7038,
    isCountryFallback: true,
    aliases: ['espana', 'spain', 'madrid', 'bilbao', 'malaga']
  },
  {
    country: 'México',
    city: 'Ciudad de México',
    lat: 19.4326,
    lng: -99.1332,
    isCountryFallback: true,
    aliases: ['mexico', 'ciudad de mexico', 'cdmx']
  },
  {
    country: 'Colombia',
    city: 'Bogotá',
    lat: 4.711,
    lng: -74.0721,
    isCountryFallback: true,
    aliases: ['colombia', 'bogota']
  },
  {
    country: 'Chile',
    city: 'Santiago',
    lat: -33.4489,
    lng: -70.6693,
    isCountryFallback: true,
    aliases: ['chile', 'santiago']
  },
  {
    country: 'Perú',
    city: 'Lima',
    lat: -12.0464,
    lng: -77.0428,
    isCountryFallback: true,
    aliases: ['peru', 'lima']
  },
  {
    country: 'Cuba',
    city: 'La Habana',
    lat: 23.1136,
    lng: -82.3666,
    isCountryFallback: true,
    aliases: ['cuba', 'habana', 'havana']
  },
  {
    country: 'Estados Unidos',
    city: 'Miami',
    lat: 25.7617,
    lng: -80.1918,
    isCountryFallback: true,
    aliases: ['estados unidos', 'united states', 'usa', 'miami']
  },
  {
    country: 'Canadá',
    city: 'Toronto',
    lat: 43.6532,
    lng: -79.3832,
    isCountryFallback: true,
    aliases: ['canada', 'toronto', 'vancouver', 'montreal']
  },
  {
    country: 'Uruguay',
    city: 'Montevideo',
    lat: -34.9011,
    lng: -56.1645,
    isCountryFallback: true,
    aliases: ['uruguay', 'montevideo']
  },
  {
    country: 'Ecuador',
    city: 'Quito',
    lat: -0.1807,
    lng: -78.4678,
    isCountryFallback: true,
    aliases: ['ecuador', 'quito', 'guayaquil']
  },
  {
    country: 'Venezuela',
    city: 'Caracas',
    lat: 10.4806,
    lng: -66.9036,
    isCountryFallback: true,
    aliases: ['venezuela', 'caracas']
  },
  {
    country: 'Costa Rica',
    city: 'San José',
    lat: 9.9281,
    lng: -84.0907,
    isCountryFallback: true,
    aliases: ['costa rica', 'san jose']
  },
  {
    country: 'República Dominicana',
    city: 'Santo Domingo',
    lat: 18.4861,
    lng: -69.9312,
    isCountryFallback: true,
    aliases: ['republica dominicana', 'santo domingo']
  },
  {
    country: 'Guatemala',
    city: 'Ciudad de Guatemala',
    lat: 14.6349,
    lng: -90.5069,
    isCountryFallback: true,
    aliases: ['guatemala']
  },
  {
    country: 'Panamá',
    city: 'Ciudad de Panamá',
    lat: 8.9824,
    lng: -79.5199,
    isCountryFallback: true,
    aliases: ['panama']
  },
  {
    country: 'Bolivia',
    city: 'La Paz',
    lat: -16.4897,
    lng: -68.1193,
    isCountryFallback: true,
    aliases: ['bolivia', 'la paz', 'santa cruz']
  },
  {
    country: 'Paraguay',
    city: 'Asunción',
    lat: -25.2637,
    lng: -57.5759,
    isCountryFallback: true,
    aliases: ['paraguay', 'asuncion']
  },
  {
    country: 'Brasil',
    city: 'São Paulo',
    lat: -23.5505,
    lng: -46.6333,
    isCountryFallback: true,
    aliases: ['brasil', 'brazil', 'sao paulo']
  },
  {
    country: 'Alemania',
    city: 'Berlín',
    lat: 52.52,
    lng: 13.405,
    isCountryFallback: true,
    aliases: ['alemania', 'germany', 'berlin']
  },
  {
    country: 'Reino Unido',
    city: 'Londres',
    lat: 51.5072,
    lng: -0.1276,
    isCountryFallback: true,
    aliases: ['reino unido', 'united kingdom', 'london', 'londres']
  },
  {
    country: 'Países Bajos',
    city: 'Ámsterdam',
    lat: 52.3676,
    lng: 4.9041,
    isCountryFallback: true,
    aliases: ['paises bajos', 'netherlands', 'holanda', 'amsterdam']
  },
  {
    country: 'Francia',
    city: 'París',
    lat: 48.8566,
    lng: 2.3522,
    isCountryFallback: true,
    aliases: ['francia', 'france', 'paris']
  },
  {
    country: 'Portugal',
    city: 'Lisboa',
    lat: 38.7223,
    lng: -9.1393,
    isCountryFallback: true,
    aliases: ['portugal', 'lisboa', 'lisbon']
  },
  {
    country: 'Suiza',
    city: 'Zúrich',
    lat: 47.3769,
    lng: 8.5417,
    isCountryFallback: true,
    aliases: ['suiza', 'switzerland', 'zurich']
  },
  {
    country: 'Polonia',
    city: 'Varsovia',
    lat: 52.2297,
    lng: 21.0122,
    isCountryFallback: true,
    aliases: ['polonia', 'poland', 'warsaw', 'varsovia']
  }
];
