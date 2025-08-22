import { db } from '../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';

export const PelotaoService = {
  async createPelotao(pelotaoData) {
    try {
      const docRef = await addDoc(collection(db, 'pelotoes'), {
        nome: pelotaoData.nome,
        descricao: pelotaoData.descricao,
        comandante: pelotaoData.comandante,
        efetivo: pelotaoData.efetivo || [],
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar pelotão:', error);
      throw new Error('Erro ao criar pelotão');
    }
  },

  async updatePelotao(pelotaoId, pelotaoData) {
    try {
      const pelotaoRef = doc(db, 'pelotoes', pelotaoId);
      await updateDoc(pelotaoRef, {
        nome: pelotaoData.nome,
        descricao: pelotaoData.descricao,
        comandante: pelotaoData.comandante,
        efetivo: pelotaoData.efetivo || [],
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Erro ao atualizar pelotão:', error);
      throw new Error('Erro ao atualizar pelotão');
    }
  },

  async deletePelotao(pelotaoId) {
    try {
      await deleteDoc(doc(db, 'pelotoes', pelotaoId));
    } catch (error) {
      console.error('Erro ao deletar pelotão:', error);
      throw new Error('Erro ao deletar pelotão');
    }
  },

  async getAllPelotoes() {
    try {
      const pelotoesSnapshot = await getDocs(collection(db, 'pelotoes'));
      return pelotoesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar pelotões:', error);
      throw new Error('Erro ao carregar lista de pelotões');
    }
  },

  async getPelotaoById(pelotaoId) {
    try {
      const pelotaoDoc = await doc(db, 'pelotoes', pelotaoId).get();
      if (!pelotaoDoc.exists) {
        throw new Error('Pelotão não encontrado');
      }
      return {
        id: pelotaoDoc.id,
        ...pelotaoDoc.data()
      };
    } catch (error) {
      console.error('Erro ao buscar pelotão:', error);
      throw new Error('Erro ao carregar informações do pelotão');
    }
  },

  async addPMToPelotao(pelotaoId, pmId) {
    try {
      const pelotaoRef = doc(db, 'pelotoes', pelotaoId);
      const pelotaoDoc = await pelotaoRef.get();
      
      if (!pelotaoDoc.exists) {
        throw new Error('Pelotão não encontrado');
      }

      const efetivo = pelotaoDoc.data().efetivo || [];
      if (!efetivo.includes(pmId)) {
        await updateDoc(pelotaoRef, {
          efetivo: [...efetivo, pmId],
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Erro ao adicionar PM ao pelotão:', error);
      throw new Error('Erro ao adicionar Policial Militar ao pelotão');
    }
  },

  async removePMFromPelotao(pelotaoId, pmId) {
    try {
      const pelotaoRef = doc(db, 'pelotoes', pelotaoId);
      const pelotaoDoc = await pelotaoRef.get();
      
      if (!pelotaoDoc.exists) {
        throw new Error('Pelotão não encontrado');
      }

      const efetivo = pelotaoDoc.data().efetivo || [];
      await updateDoc(pelotaoRef, {
        efetivo: efetivo.filter(id => id !== pmId),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Erro ao remover PM do pelotão:', error);
      throw new Error('Erro ao remover Policial Militar do pelotão');
    }
  }
};
