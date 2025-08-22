import { db } from '../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';

export const PolicialService = {
  async createPM(pmData) {
    try {
      const docRef = await addDoc(collection(db, 'policiais'), {
        nome: pmData.nome,
        nomeGuerra: pmData.nomeGuerra,
        postoGraduacao: pmData.postoGraduacao,
        status: pmData.status,
        createdAt: new Date().toISOString()
      });

      if (pmData.possuiAfastamento && pmData.afastamento) {
        await addDoc(collection(db, 'afastamentos'), {
          policialId: docRef.id,
          tipo: pmData.afastamento.tipo,
          dataInicio: pmData.afastamento.dataInicio,
          dataFim: pmData.afastamento.dataFim,
          ativo: true,
          createdAt: new Date().toISOString()
        });
      }

      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar PM:', error);
      throw new Error('Erro ao criar Policial Militar');
    }
  },

  async updatePM(pmId, pmData) {
    try {
      const pmRef = doc(db, 'policiais', pmId);
      await updateDoc(pmRef, {
        nome: pmData.nome,
        nomeGuerra: pmData.nomeGuerra,
        postoGraduacao: pmData.postoGraduacao,
        status: pmData.status,
        updatedAt: new Date().toISOString()
      });

      // Handle afastamento
      const afastamentosQuery = query(
        collection(db, 'afastamentos'),
        where('policialId', '==', pmId)
      );
      const afastamentosSnapshot = await getDocs(afastamentosQuery);

      if (pmData.possuiAfastamento && pmData.afastamento) {
        if (afastamentosSnapshot.empty) {
          await addDoc(collection(db, 'afastamentos'), {
            policialId: pmId,
            tipo: pmData.afastamento.tipo,
            dataInicio: pmData.afastamento.dataInicio,
            dataFim: pmData.afastamento.dataFim,
            ativo: true,
            createdAt: new Date().toISOString()
          });
        } else {
          const afastamentoDoc = afastamentosSnapshot.docs[0];
          await updateDoc(doc(db, 'afastamentos', afastamentoDoc.id), {
            tipo: pmData.afastamento.tipo,
            dataInicio: pmData.afastamento.dataInicio,
            dataFim: pmData.afastamento.dataFim,
            ativo: true,
            updatedAt: new Date().toISOString()
          });
        }
      } else {
        // Remove existing afastamentos
        afastamentosSnapshot.forEach(async (doc) => {
          await deleteDoc(doc.ref);
        });
      }
    } catch (error) {
      console.error('Erro ao atualizar PM:', error);
      throw new Error('Erro ao atualizar Policial Militar');
    }
  },

  async deletePM(pmId) {
    try {
      // Delete afastamentos first
      const afastamentosQuery = query(
        collection(db, 'afastamentos'),
        where('policialId', '==', pmId)
      );
      const afastamentosSnapshot = await getDocs(afastamentosQuery);
      
      const deletePromises = afastamentosSnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      // Then delete the PM
      await deleteDoc(doc(db, 'policiais', pmId));
    } catch (error) {
      console.error('Erro ao deletar PM:', error);
      throw new Error('Erro ao deletar Policial Militar');
    }
  },

  async getAllPMs() {
    try {
      // Verificar e atualizar afastamentos expirados antes de retornar dados
      await this.checkAndUpdateExpiredAfastamentos();
      
      const policiaisSnapshot = await getDocs(collection(db, 'policiais'));
      const afastamentosSnapshot = await getDocs(collection(db, 'afastamentos'));
      
      const afastamentosByPM = {};
      afastamentosSnapshot.forEach(doc => {
        const afastamento = doc.data();
        afastamentosByPM[afastamento.policialId] = {
          id: doc.id,
          ...afastamento
        };
      });

      return policiaisSnapshot.docs.map(doc => {
        const pm = {
          id: doc.id,
          ...doc.data(),
          possuiAfastamento: !!afastamentosByPM[doc.id]
        };
        
        if (pm.possuiAfastamento) {
          pm.afastamento = afastamentosByPM[doc.id];
        }
        
        return pm;
      });
    } catch (error) {
      console.error('Erro ao buscar PMs:', error);
      throw new Error('Erro ao carregar lista de Policiais Militares');
    }
  },

  // Verificar e atualizar afastamentos expirados
  async checkAndUpdateExpiredAfastamentos() {
    try {
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0); // Resetar para início do dia
      
      const afastamentosSnapshot = await getDocs(collection(db, 'afastamentos'));
      const afastamentosExpirados = [];
      
      afastamentosSnapshot.forEach(doc => {
        const afastamento = doc.data();
        const dataFim = new Date(afastamento.dataFim);
        dataFim.setHours(0, 0, 0, 0);
        
        if (dataFim < hoje && afastamento.ativo) {
          afastamentosExpirados.push({
            id: doc.id,
            policialId: afastamento.policialId,
            ...afastamento
          });
        }
      });

      console.log(`🔍 Encontrados ${afastamentosExpirados.length} afastamentos expirados`);

      if (afastamentosExpirados.length > 0) {
        await this.updateExpiredAfastamentos(afastamentosExpirados);
      }

      return afastamentosExpirados;
    } catch (error) {
      console.error('Erro ao verificar afastamentos expirados:', error);
      throw error;
    }
  },

  // Atualizar afastamentos expirados
  async updateExpiredAfastamentos(afastamentosExpirados = null) {
    try {
      let afastamentosParaAtualizar = afastamentosExpirados;
      
      if (!afastamentosParaAtualizar) {
        afastamentosParaAtualizar = await this.checkAndUpdateExpiredAfastamentos();
        return; // Evita loop infinito
      }

      const updatePromises = afastamentosParaAtualizar.map(async (afastamento) => {
        // Atualizar status do PM para A_DISPOSICAO
        const pmRef = doc(db, 'policiais', afastamento.policialId);
        await updateDoc(pmRef, {
          status: 'A_DISPOSICAO',
          updatedAt: new Date().toISOString()
        });

        // Remover o afastamento
        const afastamentoRef = doc(db, 'afastamentos', afastamento.id);
        await deleteDoc(afastamentoRef);

        console.log(`✅ Afastamento expirado removido para PM ID: ${afastamento.policialId}`);
      });

      await Promise.all(updatePromises);
      console.log(`🔄 ${afastamentosParaAtualizar.length} afastamentos expirados atualizados automaticamente`);
      
      return afastamentosParaAtualizar;
    } catch (error) {
      console.error('Erro ao atualizar afastamentos expirados:', error);
      throw error;
    }
  },

  // Buscar afastamentos que terminam em breve (próximos 7 dias)
  async getAfastamentosEndingSoon(dias = 7) {
    try {
      const hoje = new Date();
      const dataLimite = new Date();
      dataLimite.setDate(hoje.getDate() + dias);
      
      const afastamentosSnapshot = await getDocs(collection(db, 'afastamentos'));
      const policiaisSnapshot = await getDocs(collection(db, 'policiais'));
      
      // Criar mapa de policiais para busca rápida
      const policiaisMap = {};
      policiaisSnapshot.forEach(doc => {
        policiaisMap[doc.id] = { id: doc.id, ...doc.data() };
      });
      
      const afastamentosTerminando = [];
      
      afastamentosSnapshot.forEach(doc => {
        const afastamento = doc.data();
        const dataFim = new Date(afastamento.dataFim);
        
        if (dataFim >= hoje && dataFim <= dataLimite && afastamento.ativo) {
          const pm = policiaisMap[afastamento.policialId];
          if (pm) {
            afastamentosTerminando.push({
              id: doc.id,
              ...afastamento,
              pm: {
                nome: pm.nome,
                nomeGuerra: pm.nomeGuerra,
                postoGraduacao: pm.postoGraduacao
              },
              diasRestantes: Math.ceil((dataFim - hoje) / (1000 * 60 * 60 * 24))
            });
          }
        }
      });
      
      return afastamentosTerminando.sort((a, b) => a.diasRestantes - b.diasRestantes);
    } catch (error) {
      console.error('Erro ao buscar afastamentos terminando em breve:', error);
      throw error;
    }
  },

  async getAllPoliciais() {
    try {
      console.log('🔍 PolicialService.getAllPoliciais - Buscando todos os policiais...');
      
      const policiaisSnapshot = await getDocs(collection(db, 'policiais'));
      const afastamentosSnapshot = await getDocs(collection(db, 'afastamentos'));
      
      console.log(`📊 Snapshot retornado: ${policiaisSnapshot.docs.length} policiais, ${afastamentosSnapshot.docs.length} afastamentos`);
      
      // Criar mapa de afastamentos por policial
      const afastamentosByPM = {};
      afastamentosSnapshot.forEach(doc => {
        const afastamento = doc.data();
        if (afastamento.ativo) {
          afastamentosByPM[afastamento.policialId] = {
            id: doc.id,
            ...afastamento
          };
        }
      });
      
      const policiais = policiaisSnapshot.docs.map(doc => {
        const data = doc.data();
        const afastamento = afastamentosByPM[doc.id];
        
        console.log(`📄 Documento ${doc.id}:`, JSON.stringify(data, null, 2));
        if (afastamento) {
          console.log(`📋 Afastamento encontrado:`, JSON.stringify(afastamento, null, 2));
        }
        
        return {
          id: doc.id,
          ...data,
          afastamento: afastamento || null,
          possuiAfastamento: !!afastamento
        };
      });
      
      console.log(`👮 ${policiais.length} policiais encontrados no total`);
      
      // Mapear campo postoGraduacao para posto para compatibilidade
      const policiaisFormatados = policiais.map(pm => {
        const formatado = {
          ...pm,
          posto: pm.postoGraduacao || pm.posto,
          nome: pm.nome || pm.nomeGuerra || 'Nome não informado'
        };
        
        if (pm.afastamento) {
          console.log(`✨ PM formatado com afastamento: ${formatado.posto} - ${formatado.nome} - Status: ${formatado.status || 'Não definido'} - Tipo Afastamento: ${pm.afastamento.tipo}`);
        } else {
          console.log(`✨ PM formatado: ${formatado.posto} - ${formatado.nome} - Status: ${formatado.status || 'Não definido'}`);
        }
        
        return formatado;
      });
      
      console.log('🎯 Retornando policiais formatados:', policiaisFormatados.length);
      return policiaisFormatados;
    } catch (error) {
      console.error('❌ Erro ao buscar todos os policiais:', error);
      throw new Error('Erro ao carregar lista de policiais');
    }
  }
};
