import { useEffect, useState } from 'react';
import { PolicialService } from '../services/PolicialService';

export const useAfastamentoChecker = (checkInterval = 21600000) => { // 6 horas
  const [afastamentosEndingSoon, setAfastamentosEndingSoon] = useState([]);
  const [isChecking, setIsChecking] = useState(false);

  const checkAfastamentos = async () => {
    try {
      setIsChecking(true);
      
      // Atualizar afastamentos vencidos
      await PolicialService.updateExpiredAfastamentos();
      
      // Buscar afastamentos próximos do fim
      const endingSoon = await PolicialService.getAfastamentosEndingSoon();
      setAfastamentosEndingSoon(endingSoon);
      
      console.log(`🔍 Verificação de afastamentos: ${endingSoon.length} terminando em breve`);
      
    } catch (error) {
      console.error('Erro ao verificar afastamentos:', error);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    // Verificação inicial
    checkAfastamentos();

    // Configurar verificação periódica
    const interval = setInterval(checkAfastamentos, checkInterval);

    return () => clearInterval(interval);
  }, [checkInterval]);

  return {
    afastamentosEndingSoon,
    isChecking,
    checkAfastamentos, // Função para verificação manual
  };
};
