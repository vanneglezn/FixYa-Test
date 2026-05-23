import { useEffect, useState } from 'react';
import { catalogService } from '../services/catalogService';

export function useCatalogs() {
  const [catalogs, setCatalogs] = useState({ services: [], communes: [], regions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([catalogService.services(), catalogService.communes(), catalogService.regions()])
      .then(([services, communes, regions]) => {
        if (!active) return;
        setCatalogs({
          services: services.value || [],
          communes: communes.value || [],
          regions: regions.value || [],
        });
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return { ...catalogs, loading };
}
