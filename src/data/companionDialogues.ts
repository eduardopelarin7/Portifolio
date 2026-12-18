import type { Theme } from '../hooks/useTheme';
import type { EcosystemId, SectionId } from '../types/portfolio';

export type CharacterExpression =
  'neutral' | 'happy' | 'curious' | 'excited' | 'winking' | 'focused';

export type CompanionTopicId = 'welcome' | 'profile' | 'skills' | 'projects' | 'contact' | 'fun';

export interface CompanionDialogue {
  id: string;
  text: string;
  expression: CharacterExpression;
  actionLabel?: string;
  actionHref?: string;
  wave?: boolean;
}

export interface CompanionTopicButton {
  id: CompanionTopicId;
  label: string;
}

export const COMPANION_TOPIC_BUTTONS: CompanionTopicButton[] = [
  { id: 'profile', label: 'Sobre' },
  { id: 'skills', label: 'Stack' },
  { id: 'projects', label: 'Projetos' },
  { id: 'contact', label: 'Contato' },
  { id: 'fun', label: 'Dica' },
];

export const COMPANION_TOPICS: Record<Exclude<CompanionTopicId, 'fun'>, CompanionDialogue> = {
  welcome: {
    id: 'topic-welcome',
    text: 'Oi! Sou o Edu, companheiro de navegação do portfólio. Se quiser, arraste aquele café ali da direita até mim!',
    expression: 'winking',
    actionLabel: 'Explorar trajetória',
    actionHref: '#sobre',
    wave: true,
  },
  profile: {
    id: 'topic-profile',
    text: 'O Luis Eduardo atua como Desenvolvedor Full-Stack conectando aplicações Web modernas, apps React Native e sistemas corporativos em Delphi.',
    expression: 'happy',
    actionLabel: 'Ir para Sobre',
    actionHref: '#sobre',
  },
  skills: {
    id: 'topic-skills',
    text: 'No dia a dia vão de React, TypeScript e Node.js na Web até React Native no mobile e Delphi/FireDAC + SQL no desktop.',
    expression: 'focused',
    actionLabel: 'Ver ecossistemas',
    actionHref: '#topo',
  },
  projects: {
    id: 'topic-projects',
    text: 'Os projetos públicos estão em curadoria! A arquitetura já está pronta para publicar estudos de caso em Web, Mobile e Delphi.',
    expression: 'curious',
    actionLabel: 'Ver Projetos',
    actionHref: '#projetos',
  },
  contact: {
    id: 'topic-contact',
    text: 'Curtiu o perfil? Você pode copiar o e-mail em 1 clique ou chamar direto no LinkedIn para conversar sobre vagas e projetos.',
    expression: 'excited',
    actionLabel: 'Ir para Contato',
    actionHref: '#contato',
  },
};

export const COMPANION_FUN_FACTS: CompanionDialogue[] = [
  {
    id: 'fun-1',
    text: 'Transitar entre Delphi e React Native no mesmo dia dá um superpoder: entender tanto sistemas legados críticos quanto interfaces modernas.',
    expression: 'winking',
  },
  {
    id: 'fun-2',
    text: 'Dica de bastidor: experimente arrastar o copo de café lá da direita até aqui — prometo cuidar bem dele enquanto navegamos!',
    expression: 'excited',
  },
  {
    id: 'fun-3',
    text: 'Café passado, código limpo e consultas SQL bem indexadas são o combo oficial de produtividade por aqui.',
    expression: 'happy',
  },
];

export const SPONTANEOUS_TIPS: CompanionDialogue[] = [
  {
    id: 'tip-1',
    text: 'Dica rápida: você pode alternar entre Web, React Native e Delphi lá no Hero clicando ou usando as setas do teclado.',
    expression: 'curious',
    actionLabel: 'Ver ecossistemas',
    actionHref: '#topo',
  },
  {
    id: 'tip-2',
    text: 'Quer testar o tema noturno ou papel editorial claro? O botão de Sol/Lua no topo muda toda a atmosfera do site.',
    expression: 'happy',
  },
  {
    id: 'tip-3',
    text: 'Todo o portfólio foi estruturado para facilitar a leitura rápida por recrutadores — cada entrega destaca impacto e stack.',
    expression: 'focused',
  },
];

export const SECTION_DIALOGUES: Record<SectionId, CompanionDialogue> = {
  sobre: {
    id: 'sec-sobre',
    text: 'Aqui na seção Sobre você vê como o Luis conecta interface, mobile e engenharia desktop no dia a dia.',
    expression: 'happy',
  },
  experiencia: {
    id: 'sec-experiencia',
    text: 'Passe o mouse nos cards de Experiência para destacar cada entrega e as tecnologias utilizadas.',
    expression: 'focused',
  },
  projetos: {
    id: 'sec-projetos',
    text: 'Vitrine em curadoria! Em breve essa área recebe os primeiros repositórios e estudos de caso documentados.',
    expression: 'curious',
    actionLabel: 'Ver Projetos',
    actionHref: '#projetos',
  },
  contato: {
    id: 'sec-contato',
    text: 'Chegamos ao Contato! Um clique copia o e-mail para sua área de transferência.',
    expression: 'excited',
    actionLabel: 'Ir para Contato',
    actionHref: '#contato',
  },
};

export const COFFEE_NEAR_DIALOGUE: CompanionDialogue = {
  id: 'coffee-near',
  text: 'Opa! Café fresquinho chegando? Pode soltar bem aqui que eu seguro!',
  expression: 'excited',
};

export const COFFEE_RECEIVING_DIALOGUE: CompanionDialogue = {
  id: 'coffee-receiving',
  text: 'Peguei! Que aroma bom — agora sim estamos prontos para explorar tudo!',
  expression: 'excited',
  wave: true,
};

export const COFFEE_HOLDING_DIALOGUE: CompanionDialogue = {
  id: 'coffee-holding',
  text: 'Café garantido na mão! Sigo acompanhando você pelo portfólio.',
  expression: 'happy',
};

export function getEcosystemReaction(ecosystem: EcosystemId): CompanionDialogue {
  switch (ecosystem) {
    case 'web':
      return {
        id: 'eco-web',
        text: 'Frente Web selecionada: interfaces rápidas em React + TypeScript integradas a APIs REST e SQL.',
        expression: 'happy',
      };
    case 'mobile':
      return {
        id: 'eco-mobile',
        text: 'React Native na área! Foco em usabilidade em campo, navegação fluida e operação offline-first.',
        expression: 'excited',
      };
    case 'desktop':
      return {
        id: 'eco-desktop',
        text: 'Modo Delphi ativado: sistemas desktop robustos, regras fiscais críticas e integração com serviços web.',
        expression: 'focused',
      };
  }
}

export function getThemeReaction(theme: Theme): CompanionDialogue {
  if (theme === 'dark') {
    return {
      id: 'theme-dark',
      text: 'Turno noturno ligado! Bem mais confortável para continuar codando e explorando.',
      expression: 'winking',
    };
  }
  return {
    id: 'theme-light',
    text: 'Modo claro ativado! Visual de papel editorial bem leve e nítido para leitura.',
    expression: 'happy',
  };
}

export const EMAIL_COPIED_REACTION: CompanionDialogue = {
  id: 'email-copied',
  text: 'E-mail copiado com sucesso! Te espero lá na caixa de entrada.',
  expression: 'excited',
  wave: true,
};

// Tempo de exibição do balão no modo mobile/PWA (em milissegundos)
export const MOBILE_BUBBLE_DURATION_MS = 3800;

// Frases exibidas aleatoriamente ao tocar no avatar no modo mobile/PWA
export const MOBILE_AVATAR_PHRASES: readonly string[] = [
  'Quer trocar ideia? Os contatos tão no fim.',
  'Calma, só vou terminar esse gole.',
  'Café não resolve bug, mas ajuda a achar.',
  'Se o ERP não caiu hoje, já valeu.',
  'Se o build passou de primeira, desconfie.',
  'Tá bom, esse botão funciona mesmo.',
];
