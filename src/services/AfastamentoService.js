import { db } from '../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';

export const AfastamentoService = {
  async createAfastamento(afastamentoData) {
    try {
      console.log('🔍 AfastamentoService.createAfastamento - Iniciando...');
      console.log('📝 Dados recebidos:', JSON.stringify(afastamentoData, null, 2));
      
      const docRef = await addDoc(collection(db, 'afastamentos'), {
        nomePolicial: afastamentoData.nomePolicial,
        tipo: afastamentoData.tipo,
        dataInicio: afastamentoData.dataInicio,
        dataFim: afastamentoData.dataFim,
        createdAt: new Date().toISOString()
      });
      
      console.log('✅ Afastamento criado com sucesso:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Erro ao criar afastamento:', error);
      throw new Error('Erro ao criar afastamento');
    }
  },

  async updateAfastamento(afastamentoId, afastamentoData) {
    try {
      const afastamentoRef = doc(db, 'afastamentos', afastamentoId);
      await updateDoc(afastamentoRef, {
        nomePolicial: afastamentoData.nomePolicial,
        tipo: afastamentoData.tipo,
        dataInicio: afastamentoData.dataInicio,
        dataFim: afastamentoData.dataFim,
        updatedAt: new Date().toISOString()
      });
      
      console.log('✅ Afastamento atualizado com sucesso:', afastamentoId);
    } catch (error) {
      console.error('❌ Erro ao atualizar afastamento:', error);
      throw new Error('Erro ao atualizar afastamento');
    }
  },

  async deleteAfastamento(afastamentoId) {
    try {
      await deleteDoc(doc(db, 'afastamentos', afastamentoId));
      console.log('✅ Afastamento excluído com sucesso:', afastamentoId);
    } catch (error) {
      console.error('❌ Erro ao deletar afastamento:', error);
      throw new Error('Erro ao deletar afastamento');
    }
  },

  async getAllAfastamentos() {
    try {
      console.log('🔍 AfastamentoService.getAllAfastamentos - Iniciando busca...');
      
      const afastamentosSnapshot = await getDocs(collection(db, 'afastamentos'));
      const policiaisSnapshot = await getDocs(collection(db, 'policiais'));
      
      console.log('📊 Dados encontrados:', {
        afastamentos: afastamentosSnapshot.docs.length,
        policiais: policiaisSnapshot.docs.length
      });
      
      const policialMap = {};
      policiaisSnapshot.forEach(doc => {
        const policialData = doc.data();
        policialMap[doc.id] = {
          id: doc.id,
          ...policialData
        };
        console.log('👮 Policial mapeado:', doc.id, '- Nome:', policialData.nome);
      });

      const afastamentos = afastamentosSnapshot.docs.map(doc => {
        const afastamentoData = doc.data();
        const afastamento = {
          id: doc.id,
          ...afastamentoData
        };
        
        console.log('📋 Afastamento processado:', {
          id: doc.id,
          nomePolicial: afastamentoData.nomePolicial,
          policialId: afastamentoData.policialId,
          tipo: afastamentoData.tipo
        });
        
        // Se tem policialId, busca dados do policial
        if (afastamento.policialId && policialMap[afastamento.policialId]) {
          afastamento.policial = policialMap[afastamento.policialId];
          // Se não tem nomePolicial mas tem policial, usar o nome do policial
          if (!afastamento.nomePolicial && afastamento.policial.nome) {
            afastamento.nomePolicial = afastamento.policial.nome;
          }
          console.log('✅ Policial vinculado:', afastamento.policial.nome);
        }
        
        return afastamento;
      });
      
      console.log('🎯 Total de afastamentos processados:', afastamentos.length);
      return afastamentos;
    } catch (error) {
      console.error('❌ Erro ao buscar afastamentos:', error);
      throw new Error('Erro ao carregar lista de afastamentos');
    }
  },

  async getAfastamentosByPM(policialId) {
    try {
      const q = query(
        collection(db, 'afastamentos'),
        where('policialId', '==', policialId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar afastamentos do PM:', error);
      throw new Error('Erro ao carregar afastamentos do Policial Militar');
    }
  }
};
