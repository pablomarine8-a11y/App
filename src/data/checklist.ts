export interface ChecklistItem {
  id: string
  group: string
  text: string
}

export const defaultChecklist: ChecklistItem[] = [
  // Ambiente
  { id: 'amb-1', group: 'Ambiente', text: 'Arrumar (ou bagunçar de propósito) a cama e retirar objetos que distraem' },
  { id: 'amb-2', group: 'Ambiente', text: 'Escolher lençol/tecido neutro e separar texturas (seda, renda, tricô)' },
  { id: 'amb-3', group: 'Ambiente', text: 'Limpar o espelho, se for usar' },
  { id: 'amb-4', group: 'Ambiente', text: 'Ajustar temperatura do quarto (pele arrepiada só quando for proposital)' },
  { id: 'amb-5', group: 'Ambiente', text: 'Playlist e aromas: música baixa e vela/incenso ajudam a relaxar' },

  // Luz
  { id: 'luz-1', group: 'Luz', text: 'Definir horário pela luz (manhã cedo ou fim de tarde para luz de janela)' },
  { id: 'luz-2', group: 'Luz', text: 'Testar a luz principal (janela ou abajur) e apagar as demais' },
  { id: 'luz-3', group: 'Luz', text: 'Fazer 3 fotos de teste antes de começar de verdade' },

  // Equipamento
  { id: 'eq-1', group: 'Equipamento', text: 'Limpar a lente do celular' },
  { id: 'eq-2', group: 'Equipamento', text: 'Carregar a bateria e liberar espaço de armazenamento' },
  { id: 'eq-3', group: 'Equipamento', text: 'Preparar tripé ou apoio improvisado (livros, copo)' },
  { id: 'eq-4', group: 'Equipamento', text: 'Ativar grade da câmera e testar o timer/rajada' },

  // Privacidade
  { id: 'priv-1', group: 'Privacidade', text: 'Ativar modo avião (nada de notificação no meio da sessão)' },
  { id: 'priv-2', group: 'Privacidade', text: 'Desativar GPS/localização da câmera' },
  { id: 'priv-3', group: 'Privacidade', text: 'Conferir que o backup automático em nuvem está desligado' },
  { id: 'priv-4', group: 'Privacidade', text: 'A dois: combinar limites, onde as fotos ficam e quem pode ver' },

  // Pós-sessão
  { id: 'pos-1', group: 'Pós-sessão', text: 'Selecionar as melhores e apagar as demais (inclusive da lixeira)' },
  { id: 'pos-2', group: 'Pós-sessão', text: 'Guardar as escolhidas no cofre criptografado do app' },
  { id: 'pos-3', group: 'Pós-sessão', text: 'Remover metadados/EXIF antes de qualquer compartilhamento' },
]

export const checklistGroups = ['Ambiente', 'Luz', 'Equipamento', 'Privacidade', 'Pós-sessão']
