import { useEffect, useState } from 'react';
import { useMaintenanceChecker } from './useMaintenanceChecker';
import { useAfastamentoChecker } from './useAfastamentoChecker';

export const useSystemChecker = (checkInterval = 21600000) => { // 6 horas
  const [totalAlerts, setTotalAlerts] = useState(0);
  
  // Usar ambos os hooks
  const { maintenancesEndingSoon, checkMaintenances, isChecking: isCheckingMaintenances } = useMaintenanceChecker(checkInterval);
  const { afastamentosEndingSoon, checkAfastamentos, isChecking: isCheckingAfastamentos } = useAfastamentoChecker(checkInterval);

  // Função para verificar ambos os sistemas
  const checkAllSystems = async () => {
    try {
      await Promise.all([
        checkMaintenances(),
        checkAfastamentos()
      ]);
      console.log('🔍 Verificação completa do sistema realizada');
    } catch (error) {
      console.error('Erro na verificação do sistema:', error);
      throw error;
    }
  };

  // Atualizar total de alertas quando dados mudarem
  useEffect(() => {
    const total = maintenancesEndingSoon.length + afastamentosEndingSoon.length;
    setTotalAlerts(total);
  }, [maintenancesEndingSoon, afastamentosEndingSoon]);

  return {
    // Dados de manutenção
    maintenancesEndingSoon,
    
    // Dados de afastamento
    afastamentosEndingSoon,
    
    // Estados
    isChecking: isCheckingMaintenances || isCheckingAfastamentos,
    totalAlerts,
    
    // Funções
    checkAllSystems,
    checkMaintenances,
    checkAfastamentos,
  };
};
