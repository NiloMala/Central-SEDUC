export type Role = 'admin' | 'internal';

export type Priority = 'baixa' | 'normal' | 'alta' | 'urgente';
export type NoticeStatus = 'rascunho' | 'publicado' | 'expirado' | 'agendado';
export type EventStatus = 'agendado' | 'em_andamento' | 'finalizado' | 'cancelado';
export type WhatsappStatus = 'pendente' | 'enviado' | 'erro';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Group {
  id: number;
  nome: string;
  descricao?: string;
}

export interface Category {
  id: number;
  nome: string;
  cor?: string;
}

export interface Attachment {
  id: number;
  nome_original: string;
  tipo: string;
  url: string;
}

export interface Notice {
  id: number;
  titulo: string;
  descricao: string;
  categoria?: Category;
  grupos?: Group[];
  data_publicacao: string;
  data_expiracao?: string | null;
  prioridade: Priority;
  status: NoticeStatus;
  leitura_obrigatoria: boolean;
  enviar_whatsapp: boolean;
  agendar_envio: boolean;
  data_hora_envio?: string | null;
  anexos?: Attachment[];
}

export interface InternalEvent {
  id: number;
  nome: string;
  descricao: string;
  local: string;
  inicio: string;
  fim: string;
  responsavel: string;
  categoria?: Category;
  grupos?: Group[];
  status: EventStatus;
  enviar_lembrete_whatsapp: boolean;
  lembretes: string[];
  anexos?: Attachment[];
}

export interface WhatsappSend {
  id: number;
  mensagem: string;
  grupo?: Group;
  data_hora: string;
  status: WhatsappStatus;
  resposta_api?: string | null;
}

export interface DashboardStats {
  avisos_publicados: number;
  eventos_agendados: number;
  avisos_urgentes_ativos: number;
  proximos_eventos: InternalEvent[];
  ultimos_comunicados: Notice[];
  whatsapp: {
    pendente: number;
    enviado: number;
    erro: number;
  };
}
