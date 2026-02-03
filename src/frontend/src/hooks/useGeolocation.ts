import { useEffect, useState } from 'react';
import { LocationData } from '../types';

export function useGeolocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = () => {
    setLoading(true);

    if (!navigator.geolocation) {
      setError('Geolocalização não suportada no seu navegador');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setError(null);
        setLoading(false);
      },
      (err) => {
        let errorMessage = 'Erro ao obter localização';
        switch (err.code) {
          case err.PERMISSION_DENIED:
            errorMessage = 'Permissão negada. Ative a localização nas configurações do navegador.';
            break;
          case err.POSITION_UNAVAILABLE:
            errorMessage = 'Localização indisponível no momento';
            break;
          case err.TIMEOUT:
            errorMessage = 'Tempo limite excedido ao obter localização';
            break;
        }
        setError(errorMessage);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  return { location, error, loading, requestLocation };
}
