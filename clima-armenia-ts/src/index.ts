import express, { Request, Response } from "express";
import axios from "axios";

const app = express();
const port = 3000;

// Coordenadas de Armenia, Quindío
const lat = 4.5339;
const lon = -75.6811;

// ⚠ Pon aquí tus API Keys
const WEATHERSTACK_KEY = "TU_WEATHERSTACK_API_KEY";
const OPENWEATHER_KEY = "TU_OPENWEATHERMAP_API_KEY";

interface WeatherResult {
  source: string;
  temp: number;
  extra?: any;
}

app.get("/clima", async (_req: Request, res: Response) => {
  try {
    const requests = [
      axios.get(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`
      ),
      axios.get(
        `http://api.weatherstack.com/current?access_key=${WEATHERSTACK_KEY}&query=Armenia,Colombia&units=m`
      ),
      axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_KEY}&units=metric`
      )
    ];

    const [r1, r2, r3] = await Promise.allSettled(requests);

    const results: WeatherResult[] = [];

    // Open-Meteo
    if (r1.status === "fulfilled") {
      results.push({
        source: "Open-Meteo",
        temp: r1.value.data.current_weather.temperature,
        extra: {
          wind: r1.value.data.current_weather.windspeed
        }
      });
    }

    // Weatherstack
    if (r2.status === "fulfilled" && r2.value.data.current) {
      results.push({
        source: "Weatherstack",
        temp: r2.value.data.current.temperature,
        extra: {
          humidity: r2.value.data.current.humidity
        }
      });
    }

    // OpenWeatherMap
    if (r3.status === "fulfilled") {
      results.push({
        source: "OpenWeatherMap",
        temp: r3.value.data.main.temp,
        extra: {
          feels_like: r3.value.data.main.feels_like
        }
      });
    }

    res.json({
      ciudad: "Armenia, Quindío",
      temperaturaEnCelsius: results
    });

  } catch (error) {
    res.status(500).json({ error: "Error obteniendo el clima" });
  }
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}/clima`);
});
