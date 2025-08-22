import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import { ViaturaService } from '../../services/ViaturaService';

const PreviewEscalaScreen = ({ route, navigation }) => {
  const { escalaData } = route.params;
  const { data, instrucao, uniformePelotao, pmAssignments, pmDisposicaoTypes, pmsAfastados = [] } = escalaData;
  
  const [viaturasDisponiveis, setViaturasDisponiveis] = useState([]);
  const [loadingViaturas, setLoadingViaturas] = useState(true);

  // Carregar viaturas disponíveis para mapeamento correto
  useEffect(() => {
    loadViaturasDisponiveis();
  }, []);

  const loadViaturasDisponiveis = async () => {
    try {
      setLoadingViaturas(true);
      console.log('🚗 Carregando viaturas para preview...');
      
      const todasViaturas = await ViaturaService.getAllViaturas();
      
      // Filtrar apenas viaturas disponíveis (não em manutenção)
      const viaturasDisponiveis = todasViaturas.filter(viatura => {
        return !viatura.emManutencao && viatura.status !== 'manutencao';
      });
      
      console.log('✅ Viaturas carregadas para preview:', viaturasDisponiveis.length);
      setViaturasDisponiveis(viaturasDisponiveis);
    } catch (error) {
      console.error('❌ Erro ao carregar viaturas para preview:', error);
      setViaturasDisponiveis([]);
    } finally {
      setLoadingViaturas(false);
    }
  };

  // Função para obter dados completos da viatura pelo prefixo
  const getViaturaByPrefixo = (prefixo) => {
    return viaturasDisponiveis.find(viatura => viatura.prefixo === prefixo);
  };

  const formatDate = (date) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('pt-BR');
  };

  const renderSection = (title, content) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {content}
    </View>
  );

  const renderEmServico = () => {
    const vtrGroups = {};
    Object.entries(pmAssignments).forEach(([pmId, assignment]) => {
      if (assignment?.vtr && assignment?.tipo === 'servico') {
        if (!vtrGroups[assignment.vtr]) {
          vtrGroups[assignment.vtr] = [];
        }
        vtrGroups[assignment.vtr].push(assignment);
      }
    });

    return Object.entries(vtrGroups).map(([vtrPrefixo, assignments], index) => {
      const viaturaData = getViaturaByPrefixo(vtrPrefixo);
      const viaturaInfo = viaturaData 
        ? `${vtrPrefixo} (${viaturaData.placa})` 
        : vtrPrefixo;

      return (
        <View key={vtrPrefixo} style={styles.vtrGroup}>
          <Text style={styles.vtrTitle}>VTR #{viaturaInfo}</Text>
          {assignments.map((assignment, idx) => (
            <Text key={idx} style={styles.pmText}>
              • {assignment.pmPosto} {assignment.pmNome} - {assignment.funcao}
            </Text>
          ))}
        </View>
      );
    });
  };

  const renderDisposicao = () => {
    const disposicoes = {
      'Matutina': { title: 'A disposição da matutina:', pms: [] },
      'Vespertina': { title: 'A disposição da vespertina:', pms: [] },
      'Noturna': { title: 'A disposição da noturna:', pms: [] },
      'Base AEP': { title: 'A disposição da Base AEP:', pms: [] },
      'EM': { title: 'A disposição do EM:', pms: [] },
      'Em Missão': { title: 'A disposição em Missão:', pms: [] },
    };

    // Mapear PMs às suas respectivas categorias de disposição
    Object.entries(pmAssignments)
      .filter(([_, assignment]) => assignment?.tipo === 'disposicao')
      .forEach(([pmId, assignment]) => {
        const tipoDisposicao = pmDisposicaoTypes[pmId] || 'Matutina';
        console.log(`🎯 PM ${assignment.pmNome} - Tipo disposição: "${tipoDisposicao}"`);
        if (disposicoes[tipoDisposicao]) {
          disposicoes[tipoDisposicao].pms.push(assignment);
          console.log(`✅ Adicionado à categoria: ${tipoDisposicao}`);
        } else {
          console.log(`❌ Categoria "${tipoDisposicao}" não encontrada, adicionando à Matutina`);
          disposicoes['Matutina'].pms.push(assignment);
        }
      });

    return (
      <>
        {Object.values(disposicoes).map((disposicao, index) => (
          <View key={index} style={styles.disposicaoGroup}>
            <Text style={styles.disposicaoTitle}>{disposicao.title}</Text>
            {disposicao.pms.length > 0 ? (
              disposicao.pms.map((pm) => (
                <Text key={pm.pmId} style={styles.pmText}>
                  {pm.pmPosto} {pm.pmNome}
                </Text>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhum PM</Text>
            )}
          </View>
        ))}
      </>
    );
  };

  const renderAfastamentos = () => {
    // Mapeamento dos tipos de afastamento - adaptável conforme os status do sistema
    const tiposAfastamento = {
      'FERIAS': { title: 'FÉRIAS:', pms: [] },
      'LP': { title: 'LP:', pms: [] },
      'COMPENSACAO_MENSAL': { title: 'Compensação Mensal:', pms: [] },
      'DS': { title: 'DS:', pms: [] },
      'CONVALESCENCA_MEDICA': { title: 'Convalescença médica:', pms: [] },
      'LTS': { title: 'LTS:', pms: [] },
      'DOACAO_SANGUE': { title: 'Doação de sangue:', pms: [] },
      'CURSO': { title: 'Curso:', pms: [] },
      'EAP': { title: 'EAP:', pms: [] },
      'PAAPM': { title: 'PAAPM:', pms: [] },
      'OUTROS': { title: 'Outros em Geral:', pms: [] },
    };

    // Função para mapear tipo de afastamento específico para categoria
    const mapearTipoAfastamentoParaCategoria = (tipoAfastamento) => {
      if (!tipoAfastamento) return 'OUTROS';
      
      const tipoNormalizado = tipoAfastamento.toUpperCase()
        .replace(/[ÀÁÂÃÄÅ]/g, 'A')
        .replace(/[ÉÈÊË]/g, 'E')
        .replace(/[ÍÌÎÏ]/g, 'I')
        .replace(/[ÓÒÔÕÖ]/g, 'O')
        .replace(/[ÚÙÛÜ]/g, 'U')
        .replace(/[Ç]/g, 'C')
        .replace(/[\s\-_]/g, '_');

      console.log(`🔍 Mapeando tipo de afastamento: "${tipoAfastamento}" -> "${tipoNormalizado}"`);

      // Mapeamentos específicos baseados nos tipos de afastamento do sistema
      if (tipoNormalizado.includes('FERIAS')) {
        console.log(`✅ Mapeado para FERIAS`);
        return 'FERIAS';
      }
      if (tipoNormalizado.includes('LP') || tipoNormalizado.includes('LICENCA_PREMIO')) {
        console.log(`✅ Mapeado para LP`);
        return 'LP';
      }
      if (tipoNormalizado.includes('COMPENSACAO') || tipoNormalizado.includes('MENSAL')) {
        console.log(`✅ Mapeado para COMPENSACAO_MENSAL`);
        return 'COMPENSACAO_MENSAL';
      }
      if (tipoNormalizado.includes('DS') || tipoNormalizado.includes('DISPENSA_SERVICO')) {
        console.log(`✅ Mapeado para DS`);
        return 'DS';
      }
      if (tipoNormalizado.includes('CONVALESCENCA') || tipoNormalizado.includes('MEDICA') || 
          tipoNormalizado.includes('LICENCA_MEDICA')) {
        console.log(`✅ Mapeado para CONVALESCENCA_MEDICA`);
        return 'CONVALESCENCA_MEDICA';
      }
      if (tipoNormalizado.includes('LTS') || tipoNormalizado.includes('LICENCA_TRATAMENTO_SAUDE') ||
          tipoNormalizado.includes('TRATAMENTO_SAUDE')) {
        console.log(`✅ Mapeado para LTS`);
        return 'LTS';
      }
      if (tipoNormalizado.includes('DOACAO') || tipoNormalizado.includes('SANGUE')) {
        console.log(`✅ Mapeado para DOACAO_SANGUE`);
        return 'DOACAO_SANGUE';
      }
      if (tipoNormalizado.includes('CURSO') || tipoNormalizado.includes('CAPACITACAO') ||
          tipoNormalizado.includes('TREINAMENTO')) {
        console.log(`✅ Mapeado para CURSO`);
        return 'CURSO';
      }
      if (tipoNormalizado.includes('EAP') || tipoNormalizado.includes('ESCOLAR')) {
        console.log(`✅ Mapeado para EAP`);
        return 'EAP';
      }
      if (tipoNormalizado.includes('PAAPM')) {
        console.log(`✅ Mapeado para PAAPM`);
        return 'PAAPM';
      }

      console.log(`❌ Tipo de afastamento "${tipoAfastamento}" não mapeado, indo para OUTROS`);
      return 'OUTROS';
    };

    // Função para mapear status genérico (fallback)
    const mapearStatusParaTipo = (status) => {
      if (!status) return 'OUTROS';
      
      const statusNormalizado = status.toUpperCase()
        .replace(/[ÀÁÂÃÄÅ]/g, 'A')
        .replace(/[ÉÈÊË]/g, 'E')
        .replace(/[ÍÌÎÏ]/g, 'I')
        .replace(/[ÓÒÔÕÖ]/g, 'O')
        .replace(/[ÚÙÛÜ]/g, 'U')
        .replace(/[Ç]/g, 'C')
        .replace(/[\s\-_]/g, '_');

      console.log(`🔍 Mapeando status: "${status}" -> "${statusNormalizado}"`);

      // Mapeamentos específicos - ordem importa!
      if (statusNormalizado.includes('FERIAS') || statusNormalizado.includes('FERIAS')) {
        console.log(`✅ Mapeado para FERIAS`);
        return 'FERIAS';
      }
      if (statusNormalizado === 'LP' || statusNormalizado.includes('LP')) {
        console.log(`✅ Mapeado para LP`);
        return 'LP';
      }
      if (statusNormalizado.includes('COMPENSACAO') || statusNormalizado.includes('MENSAL')) {
        console.log(`✅ Mapeado para COMPENSACAO_MENSAL`);
        return 'COMPENSACAO_MENSAL';
      }
      if (statusNormalizado === 'DS' || statusNormalizado.includes('DS')) {
        console.log(`✅ Mapeado para DS`);
        return 'DS';
      }
      if (statusNormalizado.includes('CONVALESCENCA') || statusNormalizado.includes('MEDICA')) {
        console.log(`✅ Mapeado para CONVALESCENCA_MEDICA`);
        return 'CONVALESCENCA_MEDICA';
      }
      if (statusNormalizado === 'LTS' || statusNormalizado.includes('LTS') || 
          statusNormalizado.includes('LICENCA_TRATAMENTO_SAUDE') ||
          statusNormalizado.includes('LICENCA_TRATAMENTO') ||
          statusNormalizado.includes('TRATAMENTO_SAUDE')) {
        console.log(`✅ Mapeado para LTS`);
        return 'LTS';
      }
      if (statusNormalizado.includes('DOACAO') || statusNormalizado.includes('SANGUE')) {
        console.log(`✅ Mapeado para DOACAO_SANGUE`);
        return 'DOACAO_SANGUE';
      }
      if (statusNormalizado.includes('CURSO')) {
        console.log(`✅ Mapeado para CURSO`);
        return 'CURSO';
      }
      if (statusNormalizado.includes('EAP')) {
        console.log(`✅ Mapeado para EAP`);
        return 'EAP';
      }
      if (statusNormalizado.includes('PAAPM')) {
        console.log(`✅ Mapeado para PAAPM`);
        return 'PAAPM';
      }
      // Mapeamentos genéricos para afastamentos
      if (statusNormalizado.includes('AFASTAMENTO') || statusNormalizado.includes('AFASTADO')) {
        console.log(`✅ Mapeado para OUTROS (afastamento genérico)`);
        return 'OUTROS';
      }

      console.log(`❌ Status "${status}" não mapeado, indo para OUTROS`);
      return 'OUTROS';
    };

    // Distribuir PMs afastados nas categorias apropriadas
    if (pmsAfastados && pmsAfastados.length > 0) {
      console.log('📋 Distribuindo PMs afastados por categoria...');
      pmsAfastados.forEach(pm => {
        let tipoAfastamento = 'OUTROS';
        
        // Priorizar dados específicos de afastamento se disponível
        if (pm.afastamento && pm.afastamento.tipo) {
          tipoAfastamento = mapearTipoAfastamentoParaCategoria(pm.afastamento.tipo);
          console.log(`👮 ${pm.nome} - Afastamento específico: "${pm.afastamento.tipo}" -> Categoria: ${tipoAfastamento}`);
        } else {
          // Fallback para status genérico
          tipoAfastamento = mapearStatusParaTipo(pm.status);
          console.log(`👮 ${pm.nome} - Status genérico: "${pm.status}" -> Categoria: ${tipoAfastamento}`);
        }
        
        if (tiposAfastamento[tipoAfastamento]) {
          tiposAfastamento[tipoAfastamento].pms.push(pm);
        }
      });
      
      // Log final das categorias
      Object.entries(tiposAfastamento).forEach(([categoria, data]) => {
        if (data.pms.length > 0) {
          console.log(`📁 ${categoria}: ${data.pms.length} PMs - ${data.pms.map(pm => pm.nome).join(', ')}`);
        }
      });
    }

    return (
      <>
        {Object.values(tiposAfastamento).map((afastamento, index) => (
          <View key={index} style={styles.afastamentoGroup}>
            <Text style={styles.disposicaoTitle}>{afastamento.title}</Text>
            {afastamento.pms.length > 0 ? (
              afastamento.pms.map((pm) => (
                <Text key={pm.id} style={styles.pmText}>
                  {pm.posto || pm.postoGraduacao} {pm.nome}
                </Text>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhum PM</Text>
            )}
          </View>
        ))}
      </>
    );
  };

  const renderCompensacaoHoras = () => {
    // Buscar PMs em missão de patrulhamento
    const pmsMissao = Object.entries(pmAssignments)
      .filter(([pmId, assignment]) => 
        assignment?.tipo === 'disposicao' && pmDisposicaoTypes[pmId] === 'Em Missão'
      )
      .map(([_, assignment]) => assignment);

    console.log(`🎯 PMs em missão encontrados: ${pmsMissao.length}`);
    pmsMissao.forEach(pm => {
      console.log(`   - ${pm.pmPosto} ${pm.pmNome}`);
    });

    return (
      <View style={styles.compensacaoGroup}>
        <Text style={styles.compensacaoTitle}>Missão de Patrulhamento:</Text>
        {pmsMissao.length > 0 ? (
          pmsMissao.map((pm, index) => (
            <Text key={index} style={styles.compensacaoText}>
              {pm.pmPosto} {pm.pmNome}
            </Text>
          ))
        ) : (
          <Text style={styles.compensacaoText}>Nenhum</Text>
        )}
      </View>
    );
  };

  const renderMapaForca = () => {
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

    Object.values(pmAssignments).forEach(assignment => {
      // Contar por posto/graduação
      const categoria = mapearPostoParaCategoria(assignment.pmPosto);
      contadores[categoria]++;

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

    return (
      <View style={styles.mapaForcaContainer}>
        {efetivo.map((item, index) => (
          <View key={index} style={styles.mapaForcaItem}>
            <Text style={styles.mapaForcaQuantidade}>{item.quantidade}</Text>
            <Text style={styles.mapaForcaCategoria}>- {item.categoria}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>RESENHA DE SERVIÇO</Text>
          <Text style={styles.subTitle}>1a CAEP - 1º PEL AEP</Text>
          <Text style={styles.dateText}>Data: {formatDate(data)}</Text>
          <Text style={styles.infoText}>Turno: 07h00 às 19h00</Text>
          <Text style={styles.infoText}>Uniforme: {uniformePelotao}</Text>
          <Text style={styles.infoText}>Instrução: {instrucao}</Text>
        </View>

        {renderSection('Em Serviço:', 
          <View style={styles.emServicoContainer}>
            {renderEmServico()}
          </View>
        )}

        {renderSection('À disposição:', 
          <View style={styles.disposicaoContainer}>
            {renderDisposicao()}
          </View>
        )}

        {renderSection('Afastamentos:', 
          <View style={styles.afastamentosContainer}>
            {renderAfastamentos()}
          </View>
        )}

        {renderSection('Compensação de horas:', 
          <View style={styles.compensacaoContainer}>
            {renderCompensacaoHoras()}
          </View>
        )}

        {renderSection('Mapa Força:', 
          <View style={styles.mapaForcaWrapper}>
            {renderMapaForca()}
          </View>
        )}

        {loadingViaturas && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Carregando informações das viaturas...</Text>
          </View>
        )}
      </ScrollView>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.editButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>EDITAR</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.confirmButton]}
          onPress={() => {
            // Aqui você pode implementar a lógica para salvar definitivamente a escala
            navigation.navigate('Home');
          }}
        >
          <Text style={styles.buttonText}>CONFIRMAR</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Metrics.spacingLarge,
    paddingBottom: Metrics.spacingMedium, // Espaço menor no final do scroll
  },
  header: {
    alignItems: 'center',
    marginBottom: Metrics.spacingLarge,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 4,
  },
  section: {
    marginBottom: Metrics.spacingLarge,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  emServicoContainer: {
    gap: Metrics.spacingMedium,
  },
  vtrGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  vtrTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pmText: {
    fontSize: 14,
    marginBottom: 4,
  },
  disposicaoContainer: {
    gap: Metrics.spacingMedium,
  },
  disposicaoGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  disposicaoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  afastamentosContainer: {
    gap: Metrics.spacingMedium,
  },
  afastamentoGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  compensacaoContainer: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  compensacaoGroup: {
    marginBottom: 8,
  },
  compensacaoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  compensacaoText: {
    fontSize: 14,
    color: '#666',
  },
  mapaForcaWrapper: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  mapaForcaContainer: {
    gap: 8,
  },
  mapaForcaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapaForcaQuantidade: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  mapaForcaCategoria: {
    fontSize: 14,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: Metrics.spacingMedium,
    padding: Metrics.spacingLarge,
    paddingBottom: Metrics.spacingLarge + 10, // Margem extra para garantir que não fique escondido
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2, // Sombra no Android
    shadowColor: '#000', // Sombra no iOS
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  editButton: {
    backgroundColor: Colors.warning || '#ffc107',
  },
  confirmButton: {
    backgroundColor: Colors.success || '#28a745',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    marginBottom: Metrics.spacingMedium,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default PreviewEscalaScreen;
