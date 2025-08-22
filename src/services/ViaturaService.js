import { db } from '../firebase/config';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';

export const ViaturaService = {
  async createViatura(viaturaData) {
    try {
      const docRef = await addDoc(collection(db, 'viaturas'), {
        prefixo: viaturaData.prefixo,
        placa: viaturaData.placa,
        status: viaturaData.status,
        emManutencao: viaturaData.emManutencao || false,
        createdAt: new Date().toISOString()
      });

      if (viaturaData.emManutencao && viaturaData.manutencao) {
        await addDoc(collection(db, 'manutencoes'), {
          viaturaId: docRef.id,
          tipo: viaturaData.manutencao.tipo,
          dataInicio: viaturaData.manutencao.dataInicio,
          dataFim: viaturaData.manutencao.dataFim,
          ativo: true,
          createdAt: new Date().toISOString()
        });
      }

      return docRef.id;
    } catch (error) {
      console.error('Erro ao criar viatura:', error);
      throw new Error('Erro ao criar viatura');
    }
  },

  async updateViatura(viaturaId, viaturaData) {
    try {
      const viaturaRef = doc(db, 'viaturas', viaturaId);
      await updateDoc(viaturaRef, {
        prefixo: viaturaData.prefixo,
        placa: viaturaData.placa,
        status: viaturaData.status,
        emManutencao: viaturaData.emManutencao || false,
        updatedAt: new Date().toISOString()
      });

      // Handle manutenção
      const manutencoesQuery = query(
        collection(db, 'manutencoes'),
        where('viaturaId', '==', viaturaId)
      );
      const manutencoesSnapshot = await getDocs(manutencoesQuery);

      if (viaturaData.emManutencao && viaturaData.manutencao) {
        if (manutencoesSnapshot.empty) {
          await addDoc(collection(db, 'manutencoes'), {
            viaturaId: viaturaId,
            tipo: viaturaData.manutencao.tipo,
            dataInicio: viaturaData.manutencao.dataInicio,
            dataFim: viaturaData.manutencao.dataFim,
            ativo: true,
            createdAt: new Date().toISOString()
          });
        } else {
          const manutencaoDoc = manutencoesSnapshot.docs[0];
          await updateDoc(doc(db, 'manutencoes', manutencaoDoc.id), {
            tipo: viaturaData.manutencao.tipo,
            dataInicio: viaturaData.manutencao.dataInicio,
            dataFim: viaturaData.manutencao.dataFim,
            ativo: true,
            updatedAt: new Date().toISOString()
          });
        }
      } else {
        // Remove existing manutencoes
        manutencoesSnapshot.forEach(async (doc) => {
          await deleteDoc(doc.ref);
        });
      }
    } catch (error) {
      console.error('Erro ao atualizar viatura:', error);
      throw new Error('Erro ao atualizar viatura');
    }
  },

  async deleteViatura(viaturaId) {
    try {
      // Delete manutencoes first
      const manutencoesQuery = query(
        collection(db, 'manutencoes'),
        where('viaturaId', '==', viaturaId)
      );
      const manutencoesSnapshot = await getDocs(manutencoesQuery);
      
      const deletePromises = manutencoesSnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      // Then delete the viatura
      await deleteDoc(doc(db, 'viaturas', viaturaId));
    } catch (error) {
      console.error('Erro ao deletar viatura:', error);
      throw new Error('Erro ao deletar viatura');
    }
  },

  async getAllViaturas() {
    try {
      const viaturasSnapshot = await getDocs(collection(db, 'viaturas'));
      const manutencoesSnapshot = await getDocs(collection(db, 'manutencoes'));
      
      const manutencoesByViatura = {};
      manutencoesSnapshot.forEach(doc => {
        const manutencao = doc.data();
        manutencoesByViatura[manutencao.viaturaId] = {
          id: doc.id,
          ...manutencao
        };
      });

      const viaturas = viaturasSnapshot.docs.map(doc => {
        const viatura = {
          id: doc.id,
          ...doc.data(),
          emManutencao: !!manutencoesByViatura[doc.id]
        };
        
        if (viatura.emManutencao) {
          viatura.manutencao = manutencoesByViatura[doc.id];
        }
        
        return viatura;
      });

      // Verificar e atualizar viaturas com manutenção vencida
      await this.checkAndUpdateExpiredMaintenances(viaturas);

      // Recarregar dados após possíveis atualizações
      const updatedViaturasSnapshot = await getDocs(collection(db, 'viaturas'));
      const updatedManutencoesSnapshot = await getDocs(collection(db, 'manutencoes'));
      
      const updatedManutencoesByViatura = {};
      updatedManutencoesSnapshot.forEach(doc => {
        const manutencao = doc.data();
        updatedManutencoesByViatura[manutencao.viaturaId] = {
          id: doc.id,
          ...manutencao
        };
      });

      return updatedViaturasSnapshot.docs.map(doc => {
        const viatura = {
          id: doc.id,
          ...doc.data(),
          emManutencao: !!updatedManutencoesByViatura[doc.id]
        };
        
        if (viatura.emManutencao) {
          viatura.manutencao = updatedManutencoesByViatura[doc.id];
        }
        
        return viatura;
      });
    } catch (error) {
      console.error('Erro ao buscar viaturas:', error);
      throw new Error('Erro ao carregar lista de viaturas');
    }
  },

  // Nova função para verificar manutenções vencidas
  async checkAndUpdateExpiredMaintenances(viaturas) {
    const today = new Date();
    const updatePromises = [];

    for (const viatura of viaturas) {
      if (viatura.emManutencao && viatura.manutencao) {
        const dataFim = new Date(viatura.manutencao.dataFim);
        
        // Se a data de fim da manutenção já passou
        if (dataFim < today) {
          console.log(`🔧 Manutenção vencida para viatura ${viatura.prefixo}. Atualizando status...`);
          
          // Atualizar status da viatura para disponível
          const viaturaRef = doc(db, 'viaturas', viatura.id);
          updatePromises.push(
            updateDoc(viaturaRef, {
              status: 'disponivel',
              emManutencao: false,
              updatedAt: new Date().toISOString()
            })
          );

          // Marcar manutenção como inativa
          const manutencaoRef = doc(db, 'manutencoes', viatura.manutencao.id);
          updatePromises.push(
            updateDoc(manutencaoRef, {
              ativo: false,
              dataFinalizacao: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            })
          );
        }
      }
    }

    if (updatePromises.length > 0) {
      await Promise.all(updatePromises);
      console.log(`✅ ${updatePromises.length / 2} viaturas tiveram status atualizado automaticamente.`);
    }
  },

  // Função para verificação manual de manutenções vencidas
  async updateExpiredMaintenances() {
    try {
      const viaturas = await this.getAllViaturas();
      await this.checkAndUpdateExpiredMaintenances(viaturas);
      return true;
    } catch (error) {
      console.error('Erro ao atualizar manutenções vencidas:', error);
      throw new Error('Erro ao verificar manutenções vencidas');
    }
  },

  // Função para obter viaturas com manutenção prestes a vencer (próximos 3 dias)
  async getMaintenancesEndingSoon() {
    try {
      const viaturas = await this.getAllViaturas();
      const today = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(today.getDate() + 3);

      return viaturas.filter(viatura => {
        if (viatura.emManutencao && viatura.manutencao) {
          const dataFim = new Date(viatura.manutencao.dataFim);
          return dataFim >= today && dataFim <= threeDaysFromNow;
        }
        return false;
      });
    } catch (error) {
      console.error('Erro ao buscar manutenções próximas do fim:', error);
      throw new Error('Erro ao verificar manutenções próximas do fim');
    }
  }
};
