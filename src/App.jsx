import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function App() {
  const [weatherData, setWeatherData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('stacja');
  const [isReversed, setIsReversed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    fetch('https://danepubliczne.imgw.pl/api/data/synop')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch weather data');
        }
        return response.json();
      })
      .then((data) => {
        setWeatherData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);


  const processedData = weatherData
    .filter((station) =>
      station.stacja.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'stacja':
          comparison = a.stacja.localeCompare(b.stacja, 'pl');
          break;
        case 'temp':
          comparison = parseFloat(a.temperatura) - parseFloat(b.temperatura);
          break;
        case 'wiatr':
          comparison = parseFloat(a.predkosc_wiatru) - parseFloat(b.predkosc_wiatru);
          break;
        case 'wilg':
          comparison = parseFloat(a.wilgotnosc_wzgledna) - parseFloat(b.wilgotnosc_wzgledna);
          break;
        case 'cisn':
          const cisnA = a.cisnienie ? parseFloat(a.cisnienie) : 0;
          const cisnB = b.cisnienie ? parseFloat(b.cisnienie) : 0;
          comparison = cisnA - cisnB;
          break;
        default:
          comparison = 0;
      }
      return isReversed ? comparison * -1 : comparison;
    });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">ładowańsko...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">xd</h4>
          <p>{error}</p>
          <hr />
          <p className="mb-0">słaby ten twój internet kolego</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-5">

      <div className="row mb-4 align-items-center g-3">
        <div className="col-xl-3 col-lg-12">
          <h1 className="text-primary fw-bold mb-0">pogoda</h1>
        </div>

        <div className="col-xl-4 col-md-6">
          <input
            type="text"
            className="form-control form-control-lg shadow-sm"
            placeholder="sobie szukaj stacji..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="col-xl-3 col-md-4 col-8">
          <select
            className="form-select form-select-lg shadow-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="stacja">sortuj: alfabetycznie</option>
            <option value="temp">sortuj: temperatura</option>
            <option value="wiatr">sortuj: prędkość wiatru</option>
            <option value="wilg">sortuj: wilgotność</option>
            <option value="cisn">sortuj: ciśnienie</option>
          </select>
        </div>

        <div className="col-xl-2 col-md-2 col-4">
          <button
            type="button"
            className={`btn btn-lg w-100 shadow-sm fw-medium ${
              isReversed ? 'btn-primary' : 'btn-outline-primary'
            }`}
            onClick={() => setIsReversed(!isReversed)}
          >
            {isReversed ? 'malejąco' : 'rosnąco'}
          </button>
        </div>
      </div>

      {processedData.length === 0 ? (
        <div className="alert alert-warning text-center" role="alert">
          nie znalazłem żadnej stacji "{searchTerm}" co ty piszesz w ogóle
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {processedData.map((station) => (
            <div className="col" key={station.id_stacji}>
              <div className="card h-100 shadow-sm border-0 bg-light">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-bold text-dark mb-0">
                      {station.stacja}
                    </h5>
                    <span className="badge bg-secondary">
                      ID: {station.id_stacji}
                    </span>
                  </div>
                  
                  <h6 className="card-subtitle mb-4 text-muted">
                    zmierzono o {station.godzina_pomiaru}:00 dnia {station.data_pomiaru}
                  </h6>

                  <div className="row g-2 text-center">
                    <div className="col-6">
                      <div className="p-2 border rounded bg-white">
                        <small className="text-uppercase text-muted d-block font-monospace">Temperatura</small>
                        <span className="fs-4 fw-semibold">{station.temperatura}°C</span>
                      </div>
                    </div>
                    
                    <div className="col-6">
                      <div className="p-2 border rounded bg-white">
                        <small className="text-uppercase text-muted d-block font-monospace">Wiatr</small>
                        <span className="fs-4 fw-semibold">{station.predkosc_wiatru} m/s</span>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="p-2 border rounded bg-white">
                        <small className="text-uppercase text-muted d-block font-monospace">Wilgotność</small>
                        <span className="fs-4 fw-semibold">{station.wilgotnosc_wzgledna}%</span>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="p-2 border rounded bg-white">
                        <small className="text-uppercase text-muted d-block font-monospace">Ciśnienie</small>
                        <span className="fs-5 fw-semibold d-block mt-1">
                          {station.cisnienie ? `${station.cisnienie} hPa` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 p-2 border rounded bg-white text-center">
                    <small className="text-uppercase text-muted font-monospace me-2">Przewidywane opady:</small>
                    <span className="fw-medium">{station.suma_opadu} mm</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}