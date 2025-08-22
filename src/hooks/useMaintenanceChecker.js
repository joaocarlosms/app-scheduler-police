import { useEffect, useState } from 'react';
import { ViaturaService } from '../services/ViaturaService';

export const useMaintenanceChecker = (checkInterval = 21600000) => { // 6 horas
  const [expiredMaintenances, setExpiredMaintenances] = useState([]);
  const [maintenancesEndingSoon, setMaintenancesEndingSoon] = useState([]);
  const [isChecking, setIsChecking] = useState(false);

  const checkMaintenances = async () => {
    try {
      setIsChecking(true);
      
      // Atualizar manutenções vencidas
      await ViaturaService.updateExpiredMaintenances();
      
      // Buscar manutenções próximas do fim
      const endingSoon = await ViaturaService.getMaintenancesEndingSoon();
      setMaintenancesEndingSoon(endingSoon);
      
      console.log(`🔍 Verificação de manutenções: ${endingSoon.length} terminando em breve`);
      
    } catch (error) {
      console.error('Erro ao verificar manutenções:', error);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    // Verificação inicial
    checkMaintenances();

    // Configurar verificação periódica
    const interval = setInterval(checkMaintenances, checkInterval);

    return () => clearInterval(interval);
  }, [checkInterval]);

  return {
    maintenancesEndingSoon,
    isChecking,
    checkMaintenances, // Função para verificação manual
  };
};
