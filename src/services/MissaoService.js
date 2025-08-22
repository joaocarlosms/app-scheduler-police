import { db } from '../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';

console.log('🔍 MissaoService - Verificando importações...');
console.log('🔧 db:', !!db);
console.log('🔧 collection:', !!collection);
console.log('🔧 addDoc:', !!addDoc);

export const MissaoService = {
  async createMissao(missaoData) {
    try {
      console.log('🔍 MissaoService.createMissao - Iniciando...');
      console.log('📝 Dados recebidos:', JSON.stringify(missaoData, null, 2));
      
      // Verificar se db está disponível
      if (!db) {
        throw new Error('Firebase Firestore não está inicializado');
      }
      
      const docData = {
        nome: missaoData.nome,
        descricao: missaoData.descricao || '',
        local: missaoData.local || '',
        dataInicio: missaoData.dataInicio,
        dataTermino: missaoData.dataTermino,
        status: missaoData.status,
        createdAt: new Date().toISOString()
      };
      
      console.log('📊 Dados para salvar no Firestore:', JSON.stringify(docData, null, 2));
      
      const docRef = await addDoc(collection(db, 'missoes'), docData);
      
      console.log('✅ Missão criada com sucesso:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Erro detalhado ao criar missão:', error);
      console.error('❌ Stack trace:', error.stack);
      throw new Error(`Erro ao criar missão: ${error.message}`);
    }
  },

  async updateMissao(missaoId, missaoData) {
    try {
      const missaoRef = doc(db, 'missoes', missaoId);
      await updateDoc(missaoRef, {
        nome: missaoData.nome,
        descricao: missaoData.descricao || '',
        local: missaoData.local || '',
        dataInicio: missaoData.dataInicio,
        dataTermino: missaoData.dataTermino,
        status: missaoData.status,
        updatedAt: new Date().toISOString()
      });
      
      console.log('✅ Missão atualizada com sucesso:', missaoId);
    } catch (error) {
      console.error('❌ Erro ao atualizar missão:', error);
      throw new Error('Erro ao atualizar missão');
    }
  },

  async deleteMissao(missaoId) {
    try {
      await deleteDoc(doc(db, 'missoes', missaoId));
      console.log('✅ Missão excluída com sucesso:', missaoId);
    } catch (error) {
      console.error('❌ Erro ao deletar missão:', error);
      throw new Error('Erro ao deletar missão');
    }
  },

  async getAllMissoes() {
    try {
      const querySnapshot = await getDocs(collection(db, 'missoes'));
      const missoes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log(`📋 ${missoes.length} missões carregadas`);
      return missoes;
    } catch (error) {
      console.error('❌ Erro ao buscar missões:', error);
      throw new Error('Erro ao carregar missões');
    }
  }
};
