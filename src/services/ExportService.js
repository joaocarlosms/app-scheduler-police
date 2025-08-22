import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';
import { ViaturaService } from './ViaturaService';

export class ExportService {
  
  /**
   * Exportar escala como arquivo de texto
   * @param {Object} escala - Dados da escala
   * @returns {Promise<string>} - Caminho do arquivo gerado
   */
  static async exportarEscalaPDF(escala) {
    try {
      console.log('📄 Iniciando exportação da escala como arquivo de texto...');

      // Gerar conteúdo da escala em texto formatado
      const conteudoTexto = await this.gerarTextoEscala(escala);

      // Nome do arquivo com data formatada
      const dataFormatada = escala.data ? escala.data.replace(/[/:]/g, '-') : 'sem_data';
      const fileName = `resenha_servico_${dataFormatada}.txt`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      // Salvar arquivo no sistema de arquivos
      await FileSystem.writeAsStringAsync(filePath, conteudoTexto, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      
      console.log('✅ Arquivo gerado com sucesso:', filePath);
      
      // Verificar se compartilhamento está disponível
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (isAvailable) {
        // Opções de ação
        Alert.alert(
          'Exportação Concluída! 🎉',
          `A resenha de serviço foi exportada com sucesso!\n\nArquivo: ${fileName}`,
          [
            { 
              text: 'Compartilhar', 
              onPress: () => this.compartilharArquivo(filePath),
              style: 'default' 
            },
            { 
              text: 'OK', 
              style: 'default' 
            }
          ]
        );
      } else {
        Alert.alert(
          'Exportação Concluída! 🎉',
          `A resenha de serviço foi salva em:\n${filePath}`,
          [{ text: 'OK', style: 'default' }]
        );
      }

      return filePath;
    } catch (error) {
      console.error('❌ Erro ao exportar escala:', error);
      
      Alert.alert(
        'Erro na Exportação',
        `Não foi possível exportar a resenha de serviço.\n\nErro: ${error.message}\n\nTente novamente.`,
        [{ text: 'OK', style: 'default' }]
      );
      
      throw error;
    }
  }

  /**
   * Compartilhar arquivo gerado
   * @param {string} filePath - Caminho do arquivo
   */
  static async compartilharArquivo(filePath) {
    try {
      console.log('📤 Compartilhando arquivo:', filePath);
      
      await Sharing.shareAsync(filePath, {
        mimeType: 'text/plain',
        dialogTitle: 'Compartilhar Resenha de Serviço',
        UTI: 'public.plain-text',
      });
      
    } catch (error) {
      console.error('❌ Erro ao compartilhar arquivo:', error);
      Alert.alert('Erro', 'Não foi possível compartilhar o arquivo.');
    }
  }

  /**
   * Gerar texto formatado da escala
   * @param {Object} escala - Dados da escala
   * @returns {string} - Texto formatado da escala
   */
  static async gerarTextoEscala(escala) {
    // Carregar viaturas disponíveis para mapeamento correto
    let viaturasDisponiveis = [];
    try {
      const todasViaturas = await ViaturaService.getAllViaturas();
      viaturasDisponiveis = todasViaturas.filter(viatura => {
        return !viatura.emManutencao && viatura.status !== 'manutencao';
      });
    } catch (error) {
      console.warn('⚠️ Erro ao carregar viaturas para exportação:', error);
    }

    // Função para obter dados completos da viatura pelo prefixo
    const getViaturaByPrefixo = (prefixo) => {
      return viaturasDisponiveis.find(viatura => viatura.prefixo === prefixo);
    };
    const formatarData = (data) => {
      const d = new Date(data);
      return d.toLocaleDateString('pt-BR');
    };

    const gerarSecaoEmServico = () => {
      if (!escala.pmAssignments) return '**Nenhum PM em serviço**\n\n';

      const vtrGroups = {};
      
      // Organizar PMs por VTR
      Object.entries(escala.pmAssignments).forEach(([pmId, assignment]) => {
        if (assignment?.vtr && assignment?.tipo === 'servico') {
          if (!vtrGroups[assignment.vtr]) {
            vtrGroups[assignment.vtr] = [];
          }
          
          const pmData = escala.pmsSelecionados?.find(pm => pm.id === pmId);
          if (pmData) {
            vtrGroups[assignment.vtr].push(
              `${pmData.posto || pmData.postoGraduacao} ${pmData.nome}`
            );
          }
        }
      });

      if (Object.keys(vtrGroups).length === 0) {
        return '**Nenhum PM em serviço**\n\n';
      }

      let texto = '';
      Object.entries(vtrGroups).forEach(([vtrPrefixo, pms]) => {
        const viaturaData = getViaturaByPrefixo(vtrPrefixo);
        const viaturaInfo = viaturaData 
          ? `${vtrPrefixo} (${viaturaData.placa})` 
          : vtrPrefixo;
        
        texto += `**VTR #${viaturaInfo}:**\n`;
        pms.forEach(pm => {
          texto += `  • ${pm}\n`;
        });
        texto += '\n';
      });

      return texto;
    };

    const gerarSecaoDisposicao = () => {
      if (!escala.pmAssignments || !escala.pmDisposicaoTypes) {
        return '**Nenhum PM à disposição**\n\n';
      }

      const disposicaoTypes = {
        'Matutina': { title: '**À disposição da matutina:**', pms: [] },
        'Vespertina': { title: '**À disposição da vespertina:**', pms: [] },
        'Noturna': { title: '**À disposição da noturna:**', pms: [] },
        'Base AEP': { title: '**À disposição da Base AEP:**', pms: [] },
        'EM': { title: '**À disposição do EM:**', pms: [] },
        'Em Missão': { title: '**À disposição em Missão:**', pms: [] },
      };

      // Organizar PMs por tipo de disposição
      Object.entries(escala.pmAssignments).forEach(([pmId, assignment]) => {
        if (assignment?.tipo === 'disposicao') {
          const tipoDisposicao = escala.pmDisposicaoTypes[pmId];
          const pmData = escala.pmsSelecionados?.find(pm => pm.id === pmId);
          
          if (tipoDisposicao && pmData && disposicaoTypes[tipoDisposicao]) {
            disposicaoTypes[tipoDisposicao].pms.push(
              `${pmData.posto || pmData.postoGraduacao} ${pmData.nome}`
            );
          }
        }
      });

      let texto = '';
      Object.values(disposicaoTypes).forEach(disposicao => {
        texto += `${disposicao.title}\n`;
        if (disposicao.pms.length > 0) {
          disposicao.pms.forEach(pm => {
            texto += `  • ${pm}\n`;
          });
        } else {
          texto += '  Nenhum PM\n';
        }
        texto += '\n';
      });

      return texto;
    };

    const gerarSecaoAfastamentos = () => {
      if (!escala.pmsAfastados || escala.pmsAfastados.length === 0) {
        return '**Nenhum PM afastado**\n\n';
      }

      const tiposAfastamento = {
        'FERIAS': { title: '**FÉRIAS:**', pms: [] },
        'LP': { title: '**LP:**', pms: [] },
        'COMPENSACAO_MENSAL': { title: '**Compensação Mensal:**', pms: [] },
        'DS': { title: '**DS:**', pms: [] },
        'CONVALESCENCA_MEDICA': { title: '**Convalescença médica:**', pms: [] },
        'LTS': { title: '**LTS:**', pms: [] },
        'DOACAO_SANGUE': { title: '**Doação de sangue:**', pms: [] },
        'CURSO': { title: '**Curso:**', pms: [] },
        'EAP': { title: '**EAP:**', pms: [] },
        'PAAPM': { title: '**PAAPM:**', pms: [] },
        'OUTROS': { title: '**Outros em Geral:**', pms: [] },
      };

      // Função para mapear tipo de afastamento
      const mapearTipoAfastamento = (pm) => {
        if (pm.afastamento && pm.afastamento.tipo) {
          const tipo = pm.afastamento.tipo.toUpperCase();
          if (tipo.includes('FERIAS')) return 'FERIAS';
          if (tipo.includes('LP')) return 'LP';
          if (tipo.includes('COMPENSACAO')) return 'COMPENSACAO_MENSAL';
          if (tipo.includes('DS')) return 'DS';
          if (tipo.includes('CONVALESCENCA') || tipo.includes('MEDICA')) return 'CONVALESCENCA_MEDICA';
          if (tipo.includes('LTS')) return 'LTS';
          if (tipo.includes('DOACAO')) return 'DOACAO_SANGUE';
          if (tipo.includes('CURSO')) return 'CURSO';
          if (tipo.includes('EAP')) return 'EAP';
          if (tipo.includes('PAAPM')) return 'PAAPM';
        }
        return 'OUTROS';
      };

      // Distribuir PMs nas categorias
      escala.pmsAfastados.forEach(pm => {
        const tipo = mapearTipoAfastamento(pm);
        if (tiposAfastamento[tipo]) {
          tiposAfastamento[tipo].pms.push(
            `${pm.posto || pm.postoGraduacao} ${pm.nome}`
          );
        }
      });

      let texto = '';
      Object.values(tiposAfastamento).forEach(afastamento => {
        texto += `${afastamento.title}\n`;
        if (afastamento.pms.length > 0) {
          afastamento.pms.forEach(pm => {
            texto += `  • ${pm}\n`;
          });
        } else {
          texto += '  Nenhum PM\n';
        }
        texto += '\n';
      });

      return texto;
    };

    const gerarSecaoCompensacao = () => {
      if (!escala.pmAssignments || !escala.pmDisposicaoTypes) {
        return '**Nenhum PM em missão de patrulhamento**\n\n';
      }

      // Buscar PMs em missão de patrulhamento
      const pmsMissao = Object.entries(escala.pmAssignments)
        .filter(([pmId, assignment]) => 
          assignment?.tipo === 'disposicao' && escala.pmDisposicaoTypes[pmId] === 'Em Missão'
        )
        .map(([pmId, assignment]) => {
          const pmData = escala.pmsSelecionados?.find(pm => pm.id === pmId);
          return pmData ? `${pmData.posto || pmData.postoGraduacao} ${pmData.nome}` : null;
        })
        .filter(pm => pm);

      let texto = '**Missão de Patrulhamento:**\n';
      if (pmsMissao.length > 0) {
        pmsMissao.forEach(pm => {
          texto += `  • ${pm}\n`;
        });
      } else {
        texto += '  Nenhum PM\n';
      }
      texto += '\n';

      return texto;
    };

    const gerarMapaForca = () => {
      if (!escala.pmAssignments) {
        return '**Efetivo não disponível**\n\n';
      }

      // Função para mapear posto/graduação para categoria do mapa de força
      const mapearPostoParaCategoria = (posto) => {
        if (!posto) return 'Cb/Sd';
        
        const postoLower = posto.toLowerCase();
        
        // Oficiais
        if (postoLower.includes('ten') || postoLower.includes('cap') || 
            postoLower.includes('maj') || postoLower.includes('cel') ||
            postoLower.includes('aspirante')) {
          return 'Oficial';
        }
        
        // Subtenentes e Sargentos
        if (postoLower.includes('subten') || postoLower.includes('sgt') ||
            postoLower.includes('sargento') || postoLower.includes('subtenente')) {
          return 'Subten/Sgt';
        }
        
        // Cabos e Soldados (padrão)
        return 'Cb/Sd';
      };

      // Contar PMs por categoria
      const contadores = {
        'Oficial': 0,
        'Subten/Sgt': 0,
        'Cb/Sd': 0
      };

      // Contar VTRs únicos
      const vtrsUnicas = new Set();

      Object.entries(escala.pmAssignments).forEach(([pmId, assignment]) => {
        // Buscar dados do PM
        const pmData = escala.pmsSelecionados?.find(pm => pm.id === pmId);
        if (pmData) {
          // Contar por posto/graduação
          const categoria = mapearPostoParaCategoria(pmData.posto || pmData.postoGraduacao);
          contadores[categoria]++;
        }

        // Contar VTRs
        if (assignment.vtr) {
          vtrsUnicas.add(assignment.vtr);
        }
      });

      const efetivo = [
        { categoria: 'VTR', quantidade: vtrsUnicas.size.toString().padStart(2, '0') },
        { categoria: 'Oficial', quantidade: contadores['Oficial'].toString().padStart(2, '0') },
        { categoria: 'Subten/Sgt', quantidade: contadores['Subten/Sgt'].toString().padStart(2, '0') },
        { categoria: 'Cb/Sd', quantidade: contadores['Cb/Sd'].toString().padStart(2, '0') },
      ];

      let texto = '';
      efetivo.forEach(item => {
        texto += `**${item.quantidade} - ${item.categoria}**\n`;
      });
      texto += '\n';

      return texto;
    };

    // Montar documento completo
    const documento = `
  RESENHA DE SERVIÇO
  1ª CAEP - 1º PELOTÃO AEP

      
  Data: ${formatarData(escala.data)}
  Turno: 07h00 às 19h00
  Uniforme: ${escala.uniformePelotao || 'Não informado'}
  Instrução: ${escala.instrucao || 'Não informada'}



EM SERVIÇO:

${gerarSecaoEmServico()}

À DISPOSIÇÃO:

${gerarSecaoDisposicao()}


AFASTAMENTOS:

${gerarSecaoAfastamentos()}


COMPENSAÇÃO DE HORAS:

${gerarSecaoCompensacao()}


MAPA DE FORÇA:

${gerarMapaForca()}

══════════════════════════════════════════════════════════════════
Documento gerado automaticamente pelo Sistema de Escalas
${new Date().toLocaleString('pt-BR')}
══════════════════════════════════════════════════════════════════
    `.trim();

    return documento;
  }
}
