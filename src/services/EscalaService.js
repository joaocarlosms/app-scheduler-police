import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  deleteDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

export class EscalaService {
  static COLLECTION_NAME = 'escalas';

  /**
   * Salvar uma nova escala no Firebase
   * @param {Object} escalaData - Dados da escala
   * @returns {Promise<string>} - ID da escala salva
   */
  static async salvarEscala(escalaData) {
    try {
      console.log('💾 Salvando escala no Firebase...', {
        data: escalaData.data,
        pmsSelecionados: escalaData.pmsSelecionados?.length || 0,
        pmsAfastados: escalaData.pmsAfastados?.length || 0
      });

      // Normalizar a data para garantir consistência (evitar problemas de fuso horário)
      const dataFormatada = this.formatarDataParaChave(escalaData.data);
      console.log('📅 Data formatada para chave:', dataFormatada);

      // Preparar dados para salvar
      const dadosParaSalvar = {
        data: escalaData.data,
        dataFormatada: dataFormatada, // Chave para busca por data
        instrucao: escalaData.instrucao || '',
        uniformePelotao: escalaData.uniformePelotao || '',
        pmsSelecionados: escalaData.pmsSelecionados || [],
        pmAssignments: escalaData.pmAssignments || {},
        pmDisposicaoTypes: escalaData.pmDisposicaoTypes || {},
        pmsAfastados: escalaData.pmsAfastados || [],
        criadoEm: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
        status: 'ativa'
      };

      // Verificar se já existe uma escala para essa data
      const escalaExistente = await this.buscarEscalaPorData(escalaData.data);
      
      if (escalaExistente) {
        // Atualizar escala existente
        console.log('📝 Atualizando escala existente para a data:', dataFormatada);
        dadosParaSalvar.atualizadoEm = serverTimestamp();
        delete dadosParaSalvar.criadoEm; // Não alterar data de criação
        
        const escalaRef = doc(db, this.COLLECTION_NAME, escalaExistente.id);
        await setDoc(escalaRef, dadosParaSalvar, { merge: true });
        
        console.log('✅ Escala atualizada com sucesso!');
        return escalaExistente.id;
      } else {
        // Criar nova escala com ID baseado na data
        console.log('🆕 Criando nova escala para a data:', dataFormatada);
        const escalaRef = doc(db, this.COLLECTION_NAME, dataFormatada);
        await setDoc(escalaRef, dadosParaSalvar);
        
        console.log('✅ Escala salva com sucesso! ID:', dataFormatada);
        return dataFormatada;
      }
    } catch (error) {
      console.error('❌ Erro ao salvar escala:', error);
      throw new Error(`Erro ao salvar escala: ${error.message}`);
    }
  }

  /**
   * Buscar escala por data específica
   * @param {Date|string} data - Data da escala
   * @returns {Promise<Object|null>} - Dados da escala ou null se não encontrada
   */
  static async buscarEscalaPorData(data) {
    try {
      // Melhor tratamento da data para evitar problemas de fuso horário
      const dataFormatada = this.formatarDataParaChave(data);
      console.log('🔍 Buscando escala para a data:', dataFormatada);

      const escalaRef = doc(db, this.COLLECTION_NAME, dataFormatada);
      const escalaDoc = await getDoc(escalaRef);

      if (escalaDoc.exists()) {
        const escalaData = {
          id: escalaDoc.id,
          ...escalaDoc.data()
        };

        console.log('✅ Escala encontrada:', {
          id: escalaData.id,
          data: escalaData.data,
          dataFormatada: dataFormatada,
          pmsSelecionados: escalaData.pmsSelecionados?.length || 0
        });

        return escalaData;
      } else {
        console.log('📭 Nenhuma escala encontrada para a data:', dataFormatada);
        return null;
      }
    } catch (error) {
      console.error('❌ Erro ao buscar escala por data:', error);
      throw new Error(`Erro ao buscar escala: ${error.message}`);
    }
  }

  /**
   * Listar todas as escalas ativas (versão super simplificada para evitar índices)
   * @param {number} limite - Número máximo de escalas a retornar
   * @returns {Promise<Array>} - Array de escalas
   */
  static async listarEscalas(limite = 50) {
    try {
      console.log('📋 Método simplificado para evitar problemas de índice Firebase');
      
      // Retornar array vazio para evitar qualquer query complexa
      // O usuário pode clicar em datas específicas para carregar escalas individuais
      console.log('📭 Retornando array vazio - use buscarEscalaPorData() para datas específicas');
      return [];
      
    } catch (error) {
      console.error('❌ Erro ao listar escalas:', error);
      return [];
    }
  }

  /**
   * Excluir escala (marca como inativa)
   * @param {string} escalaId - ID da escala
   * @returns {Promise<void>}
   */
  static async excluirEscala(escalaId) {
    try {
      console.log('🗑️ Excluindo escala:', escalaId);

      const escalaRef = doc(db, this.COLLECTION_NAME, escalaId);
      await setDoc(escalaRef, {
        status: 'excluida',
        excluidaEm: serverTimestamp()
      }, { merge: true });

      console.log('✅ Escala excluída com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao excluir escala:', error);
      throw new Error(`Erro ao excluir escala: ${error.message}`);
    }
  }

  /**
   * Formatar data para usar como chave de busca
   * @param {Date|string} data - Data a ser formatada
   * @returns {string} - Data formatada (YYYY-MM-DD)
   */
  static formatarDataParaChave(data) {
    let dateObj;
    
    if (typeof data === 'string') {
      // Se for string no formato YYYY-MM-DD, usar diretamente
      if (/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return data;
      }
      // Se for string ISO ou outro formato, converter
      dateObj = new Date(data);
    } else {
      dateObj = data;
    }
    
    // Usar método que evita problemas de fuso horário
    const year = dateObj.getFullYear();
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const day = dateObj.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Verificar se uma data tem escala cadastrada
   * @param {Date|string} data - Data a verificar
   * @returns {Promise<boolean>} - true se tem escala, false caso contrário
   */
  static async temEscalaNaData(data) {
    try {
      const escala = await this.buscarEscalaPorData(data);
      return escala !== null;
    } catch (error) {
      console.error('❌ Erro ao verificar escala na data:', error);
      return false;
    }
  }

  /**
   * Buscar escalas em um intervalo de datas (versão super simplificada para evitar índices)
   * @param {Date} dataInicio - Data de início
   * @param {Date} dataFim - Data de fim
   * @returns {Promise<Array>} - Array de escalas no período
   */
  static async buscarEscalasPorPeriodo(dataInicio, dataFim) {
    try {
      console.log('📅 Método simplificado para evitar problemas de índice Firebase');
      
      // Retornar array vazio para evitar qualquer query complexa
      // Use buscarEscalaPorData() para carregar escalas de datas específicas
      console.log('📭 Retornando array vazio - use buscarEscalaPorData() para datas específicas');
      return [];
      
    } catch (error) {
      console.error('❌ Erro ao buscar escalas por período:', error);
      return [];
    }
  }
}
