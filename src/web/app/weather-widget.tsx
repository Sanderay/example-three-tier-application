import { Cloud, CloudRain, Sun, Wind, Droplets } from 'lucide-react';

export type WeatherData = {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  location: string;
};

function getWeatherIcon(weatherCode: number) {
  // WMO Weather interpretation codes
  if (weatherCode === 0 || weatherCode === 1) {
    return <Sun className="w-8 h-8 text-yellow-400" />;
  } else if (weatherCode === 2 || weatherCode === 3) {
    return <Cloud className="w-8 h-8 text-gray-400" />;
  } else if (weatherCode >= 45 && weatherCode <= 82) {
    return <CloudRain className="w-8 h-8 text-blue-400" />;
  }
  return <Cloud className="w-8 h-8 text-gray-400" />;
}

function getWeatherDescription(weatherCode: number): string {
  if (weatherCode === 0) return 'Clear sky';
  if (weatherCode === 1 || weatherCode === 2) return 'Mostly clear';
  if (weatherCode === 3) return 'Overcast';
  if (weatherCode >= 45 && weatherCode <= 48) return 'Foggy';
  if (weatherCode >= 51 && weatherCode <= 67) return 'Drizzle';
  if (weatherCode >= 71 && weatherCode <= 77) return 'Snow';
  if (weatherCode >= 80 && weatherCode <= 82) return 'Rain showers';
  return 'Unknown';
}

function WeatherContent({ weather }: { weather: WeatherData }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 px-6 py-4 mb-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 mb-3">
            Weather in {weather.location}
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {getWeatherIcon(weather.weatherCode)}
              <div>
                <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                  {weather.temperature}°F
                </div>
                <div className="text-sm text-zinc-600 dark:text-zinc-300">
                  {getWeatherDescription(weather.weatherCode)}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-6 text-sm">
          <div className="flex flex-col items-center">
            <Wind className="w-5 h-5 text-zinc-500 dark:text-zinc-400 mb-1" />
            <div className="font-semibold text-zinc-900 dark:text-zinc-50">
              {weather.windSpeed} mph
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Wind</div>
          </div>
          <div className="flex flex-col items-center">
            <Droplets className="w-5 h-5 text-zinc-500 dark:text-zinc-400 mb-1" />
            <div className="font-semibold text-zinc-900 dark:text-zinc-50">
              {weather.humidity}%
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">Humidity</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WeatherError() {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 px-6 py-4 mb-8">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Unable to load weather information
      </p>
    </div>
  );
}

async function fetchWeatherData(): Promise<WeatherData | null> {
  try {
    // Get user's approximate location (using IP geolocation)
    const geoRes = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
    const geoData = await geoRes.json();
    const { latitude, longitude, city } = geoData;

    // Fetch weather data from Open-Meteo (free, no API key required)
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&temperature_unit=fahrenheit`,
      { cache: 'no-store' }
    );
    const weatherData = await weatherRes.json();

    const current = weatherData.current;
    return {
      temperature: Math.round(current.temperature_2m),
      weatherCode: current.weather_code,
      windSpeed: Math.round(current.wind_speed_10m),
      humidity: current.relative_humidity_2m,
      location: city || 'Your Location',
    };
  } catch (error) {
    console.error('Failed to fetch weather:', error);
    return null;
  }
}

export async function WeatherWidget() {
  const weather = await fetchWeatherData();

  if (!weather) {
    return <WeatherError />;
  }

  return <WeatherContent weather={weather} />;
}
