// services/PMService.js
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  getDoc,
  query,
  orderBy,
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config';

class PMService {
  constructor() {
    this.collectionName = 'pms'; // Nome da coleção no Firestore
  }

  /**
   * Criar um novo PM
   * @param {Object} pmData - Dados do PM
   * @returns {Promise<string>} - ID do documento criado
   */
  async createPM(pmData) {
    try {
      console.log('🚀 Criando PM:', pmData);
      
      // Estrutura dos dados para salvar no Firebase
      const pmDocData = {
        nome: pmData.nome,
        nomeGuerra: pmData.nomeGuerra,
        graduacao: pmData.graduacao,
        possuiAfastamento: pmData.possuiAfastamento || false,
        status: 'ativo', // Status padrão
        criadoEm: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
      };

      // Se possui afastamento, adiciona os dados
      if (pmData.possuiAfastamento && pmData.afastamento) {
        pmDocData.afastamento = {
          tipo: pmData.afastamento.tipo,
          dataInicio: pmData.afastamento.dataInicio,
          dataFim: pmData.afastamento.dataFim,
          ativo: true
        };
      }

      // Salva no Firestore
      const docRef = await addDoc(collection(db, this.collectionName), pmDocData);
      
      console.log('✅ PM criado com ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Erro ao criar PM:', error);
      throw new Error('Falha ao cadastrar o Policial Militar. Tente novamente.');
    }
  }

  /**
   * Buscar todos os PMs
   * @returns {Promise<Array>} - Lista de PMs
   */
  async getAllPMs() {
    try {
      const q = query(
        collection(db, this.collectionName),
        orderBy('criadoEm', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const pms = [];
      
      querySnapshot.forEach((doc) => {
        pms.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      console.log('✅ PMs carregados:', pms.length);
      return pms;
    } catch (error) {
      console.error('❌ Erro ao buscar PMs:', error);
      throw new Error('Falha ao carregar os Policiais Militares.');
    }
  }

  /**
   * Buscar PM por ID
   * @param {string} pmId - ID do PM
   * @returns {Promise<Object>} - Dados do PM
   */
  async getPMById(pmId) {
    try {
      const docRef = doc(db, this.collectionName, pmId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data()
        };
      } else {
        throw new Error('PM não encontrado');
      }
    } catch (error) {
      console.error('❌ Erro ao buscar PM:', error);
      throw error;
    }
  }

  /**
   * Atualizar PM
   * @param {string} pmId - ID do PM
   * @param {Object} pmData - Dados atualizados
   * @returns {Promise<void>}
   */
  async updatePM(pmId, pmData) {
    try {
      const pmRef = doc(db, this.collectionName, pmId);
      
      const updateData = {
        ...pmData,
        atualizadoEm: serverTimestamp()
      };
      
      await updateDoc(pmRef, updateData);
      console.log('✅ PM atualizado:', pmId);
    } catch (error) {
      console.error('❌ Erro ao atualizar PM:', error);
      throw new Error('Falha ao atualizar o Policial Militar.');
    }
  }

  /**
   * Deletar PM
   * @param {string} pmId - ID do PM
   * @returns {Promise<void>}
   */
  async deletePM(pmId) {
    try {
      const pmRef = doc(db, this.collectionName, pmId);
      await deleteDoc(pmRef);
      console.log('✅ PM deletado:', pmId);
    } catch (error) {
      console.error('❌ Erro ao deletar PM:', error);
      throw new Error('Falha ao deletar o Policial Militar.');
    }
  }

  /**
   * Buscar PMs com afastamento ativo
   * @returns {Promise<Array>} - Lista de PMs com afastamento
   */
  async getPMsComAfastamento() {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('possuiAfastamento', '==', true),
        where('afastamento.ativo', '==', true)
      );
      
      const querySnapshot = await getDocs(q);
      const pms = [];
      
      querySnapshot.forEach((doc) => {
        pms.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return pms;
    } catch (error) {
      console.error('❌ Erro ao buscar PMs com afastamento:', error);
      throw error;
    }
  }

  /**
   * Buscar PMs por graduação
   * @param {string} graduacao - Graduação a buscar
   * @returns {Promise<Array>} - Lista de PMs
   */
  async getPMsByGraduacao(graduacao) {
    try {
      const q = query(
        collection(db, this.collectionName),
        where('graduacao', '==', graduacao),
        orderBy('nome')
      );
      
      const querySnapshot = await getDocs(q);
      const pms = [];
      
      querySnapshot.forEach((doc) => {
        pms.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return pms;
    } catch (error) {
      console.error('❌ Erro ao buscar PMs por graduação:', error);
      throw error;
    }
  }

  /**
   * Finalizar afastamento de um PM
   * @param {string} pmId - ID do PM
   * @returns {Promise<void>}
   */
  async finalizarAfastamento(pmId) {
    try {
      const pmRef = doc(db, this.collectionName, pmId);
      
      await updateDoc(pmRef, {
        possuiAfastamento: false,
        'afastamento.ativo': false,
        atualizadoEm: serverTimestamp()
      });
      
      console.log('✅ Afastamento finalizado para PM:', pmId);
    } catch (error) {
      console.error('❌ Erro ao finalizar afastamento:', error);
      throw error;
    }
  }
}

// Exporta uma instância do serviço
const pmServiceInstance = new PMService();
export { pmServiceInstance as PMService };
export default pmServiceInstance;