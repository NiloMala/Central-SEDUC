import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { api, type AuthState } from './api';
import type { Category, DashboardStats, EventStatus, Group, InternalEvent, Notice, NoticeStatus, Priority, WhatsappSend } from './types';

type View = 'dashboard' | 'avisos' | 'eventos' | 'whatsapp' | 'admin';
type Toast = { type: 'success' | 'error'; message: string } | null;

const viewLabels: Record<View, string> = {
  dashboard: 'Painel',
  avisos: 'Avisos',
  eventos: 'Eventos',
  whatsapp: 'WhatsApp',
  admin: 'Cadastros'
};

const priorities: Priority[] = ['baixa', 'normal', 'alta', 'urgente'];
const noticeStatuses: NoticeStatus[] = ['rascunho', 'publicado', 'expirado', 'agendado'];
const eventStatuses: EventStatus[] = ['agendado', 'em_andamento', 'finalizado', 'cancelado'];

const formatDate = (value?: string | null) => {
  if (!value) return 'Sem data';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: value.includes('T') ? 'short' : undefined }).format(new Date(value));
};

function App() {
  const [auth, setAuth] = useState<AuthState | null>(() => {
    const stored = localStorage.getItem('central-seduc-auth');
    return stored ? JSON.parse(stored) as AuthState : null;
  });
  const [view, setView] = useState<View>('dashboard');
  const [toast, setToast] = useState<Toast>(null);

  const notify = (next: Toast) => {
    setToast(next);
    window.setTimeout(() => setToast(null), 3600);
  };

  const login = async (email: string, password: string) => {
    const next = await api.login(email, password);
    localStorage.setItem('central-seduc-auth', JSON.stringify(next));
    setAuth(next);
    notify({ type: 'success', message: 'Acesso liberado.' });
  };

  const logout = () => {
    localStorage.removeItem('central-seduc-auth');
    setAuth(null);
  };

  if (!auth) {
    return <LoginScreen onLogin={login} notify={notify} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">CS</span>
          <div>
            <strong>Central SEDUC</strong>
            <small>Comunicados internos</small>
          </div>
        </div>
        <nav>
          {(Object.keys(viewLabels) as View[])
            .filter((item) => item !== 'admin' || auth.user.role === 'admin')
            .map((item) => (
              <button className={view === item ? 'active' : ''} key={item} onClick={() => setView(item)}>
                <span>{iconFor(item)}</span>
                {viewLabels[item]}
              </button>
            ))}
        </nav>
        <div className="profile-box">
          <span>{auth.user.name}</span>
          <small>{auth.user.role === 'admin' ? 'Administrador' : 'Usuario interno'}</small>
          <button onClick={logout}>Sair</button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h1>{viewLabels[view]}</h1>
            <p>Publicacao, agenda e historico de comunicacao da secretaria.</p>
          </div>
          <span className="api-pill">API Laravel: {import.meta.env.VITE_API_BASE_URL ?? '127.0.0.1:8000/api'}</span>
        </header>

        {view === 'dashboard' && <Dashboard token={auth.token} notify={notify} />}
        {view === 'avisos' && <Notices token={auth.token} isAdmin={auth.user.role === 'admin'} notify={notify} />}
        {view === 'eventos' && <Events token={auth.token} isAdmin={auth.user.role === 'admin'} notify={notify} />}
        {view === 'whatsapp' && <WhatsappHistory token={auth.token} isAdmin={auth.user.role === 'admin'} notify={notify} />}
        {view === 'admin' && <AdminData token={auth.token} notify={notify} />}
      </main>

      <nav className="mobile-nav">
        {(Object.keys(viewLabels) as View[])
          .filter((item) => item !== 'admin' || auth.user.role === 'admin')
          .map((item) => (
            <button className={view === item ? 'active' : ''} key={item} onClick={() => setView(item)}>
              <span>{iconFor(item)}</span>
              {viewLabels[item]}
            </button>
          ))}
      </nav>

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

function iconFor(view: View) {
  return ({ dashboard: '▦', avisos: '!', eventos: '□', whatsapp: '↗', admin: '⚙' })[view];
}

function LoginScreen({ onLogin, notify }: { onLogin: (email: string, password: string) => Promise<void>; notify: (toast: Toast) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
    } catch {
      notify({ type: 'error', message: 'Confira suas credenciais e a conexao com a API.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand large">
          <span className="brand-mark">CS</span>
          <div>
            <strong>Central SEDUC</strong>
            <small>Avisos e eventos internos</small>
          </div>
        </div>
        <form onSubmit={submit}>
          <label>
            E-mail institucional
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Senha
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          <button className="primary" disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</button>
        </form>
      </section>
    </main>
  );
}

function useApiData<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    loader()
      .then((next) => active && setData(next))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, deps);

  return { data, setData, loading, error };
}

function Dashboard({ token, notify }: { token: string; notify: (toast: Toast) => void }) {
  const { data, loading, error } = useApiData<DashboardStats>(() => api.dashboard(token), [token]);

  if (loading) return <Loading text="Carregando painel..." />;
  if (error || !data) return <EmptyState title="Painel indisponivel" text="A API ainda nao retornou os indicadores." />;

  return (
    <div className="stack">
      <section className="metric-grid">
        <Metric label="Avisos publicados" value={data.avisos_publicados} />
        <Metric label="Eventos agendados" value={data.eventos_agendados} />
        <Metric label="Urgentes ativos" value={data.avisos_urgentes_ativos} tone="danger" />
        <Metric label="Erros WhatsApp" value={data.whatsapp.erro} tone={data.whatsapp.erro > 0 ? 'danger' : 'ok'} />
      </section>
      <section className="two-columns">
        <Panel title="Proximos eventos">
          {data.proximos_eventos.length === 0 ? <EmptyState compact title="Sem eventos" text="Nenhum evento agendado foi encontrado." /> : data.proximos_eventos.map((event) => <EventRow key={event.id} event={event} />)}
        </Panel>
        <Panel title="Ultimos comunicados enviados">
          {data.ultimos_comunicados.length === 0 ? <EmptyState compact title="Sem comunicados" text="Os avisos enviados aparecerao aqui." /> : data.ultimos_comunicados.map((notice) => <NoticeRow key={notice.id} notice={notice} onConfirm={() => notify({ type: 'success', message: 'Leitura registrada.' })} />)}
        </Panel>
      </section>
      <Panel title="Status dos envios WhatsApp">
        <div className="status-bars">
          <span>Pendente <strong>{data.whatsapp.pendente}</strong></span>
          <span>Enviado <strong>{data.whatsapp.enviado}</strong></span>
          <span>Erro <strong>{data.whatsapp.erro}</strong></span>
        </div>
      </Panel>
    </div>
  );
}

function Notices({ token, isAdmin, notify }: { token: string; isAdmin: boolean; notify: (toast: Toast) => void }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [date, setDate] = useState('');
  const params = useMemo(() => {
    const search = new URLSearchParams();
    if (query) search.set('busca', query);
    if (category) search.set('categoria_id', category);
    if (priority) search.set('prioridade', priority);
    if (date) search.set('data', date);
    return search.toString() ? `?${search.toString()}` : '';
  }, [query, category, priority, date]);
  const notices = useApiData<Notice[]>(() => api.notices(token, params), [token, params]);
  const categories = useApiData<Category[]>(() => api.categories(token), [token]);
  const groups = useApiData<Group[]>(() => api.groups(token), [token]);

  return (
    <div className="stack">
      {isAdmin && <NoticeForm token={token} categories={categories.data ?? []} groups={groups.data ?? []} notify={notify} onCreated={(notice) => notices.setData([notice, ...(notices.data ?? [])])} />}
      <Filters>
        <input placeholder="Buscar por titulo" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas categorias</option>
          {(categories.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">Todas prioridades</option>
          {priorities.map((item) => <option key={item} value={item}>{label(item)}</option>)}
        </select>
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </Filters>
      {notices.loading && <Loading text="Carregando avisos..." />}
      {notices.error && <EmptyState title="Avisos indisponiveis" text="Verifique a API Laravel e tente novamente." />}
      {!notices.loading && !notices.error && notices.data?.length === 0 && <EmptyState title="Nenhum aviso encontrado" text="Cadastre ou ajuste os filtros para localizar comunicados." />}
      <section className="card-grid">
        {(notices.data ?? []).map((notice) => (
          <article className={`comm-card priority-${notice.prioridade}`} key={notice.id}>
            <div className="card-head">
              <span className="tag">{label(notice.prioridade)}</span>
              <span className="status">{label(notice.status)}</span>
            </div>
            <h3>{notice.titulo}</h3>
            <p>{notice.descricao}</p>
            <div className="meta-line">{notice.categoria?.nome ?? 'Sem categoria'} · {formatDate(notice.data_publicacao)}</div>
            <div className="chips">{notice.grupos?.map((group) => <span key={group.id}>{group.nome}</span>)}</div>
            <div className="actions">
              {notice.leitura_obrigatoria && <button onClick={() => api.confirmRead(token, notice.id).then(() => notify({ type: 'success', message: 'Leitura confirmada.' })).catch(() => notify({ type: 'error', message: 'Nao foi possivel confirmar leitura.' }))}>Confirmar leitura</button>}
              {isAdmin && <button onClick={() => api.sendNoticeNow(token, notice.id).then(() => notify({ type: 'success', message: 'Envio WhatsApp iniciado.' })).catch(() => notify({ type: 'error', message: 'Falha ao enviar pelo WhatsApp.' }))}>Enviar agora</button>}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function Events({ token, isAdmin, notify }: { token: string; isAdmin: boolean; notify: (toast: Toast) => void }) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [category, setCategory] = useState('');
  const [group, setGroup] = useState('');
  const [date, setDate] = useState('');
  const params = useMemo(() => {
    const search = new URLSearchParams();
    if (category) search.set('categoria_id', category);
    if (group) search.set('grupo_id', group);
    if (date) search.set('data', date);
    return search.toString() ? `?${search.toString()}` : '';
  }, [category, group, date]);
  const events = useApiData<InternalEvent[]>(() => api.events(token, params), [token, params]);
  const categories = useApiData<Category[]>(() => api.categories(token), [token]);
  const groups = useApiData<Group[]>(() => api.groups(token), [token]);

  return (
    <div className="stack">
      {isAdmin && <EventForm token={token} categories={categories.data ?? []} groups={groups.data ?? []} notify={notify} onCreated={(event) => events.setData([event, ...(events.data ?? [])])} />}
      <Filters>
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas categorias</option>
          {(categories.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
        </select>
        <select value={group} onChange={(event) => setGroup(event.target.value)}>
          <option value="">Todo publico-alvo</option>
          {(groups.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
        </select>
        <div className="segmented">
          <button className={viewMode === 'calendar' ? 'active' : ''} onClick={() => setViewMode('calendar')}>Calendario</button>
          <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>Lista</button>
        </div>
      </Filters>
      {events.loading && <Loading text="Carregando eventos..." />}
      {events.error && <EmptyState title="Eventos indisponiveis" text="Verifique a API Laravel e tente novamente." />}
      {!events.loading && !events.error && events.data?.length === 0 && <EmptyState title="Nenhum evento encontrado" text="Cadastre ou ajuste os filtros para localizar agendas." />}
      {viewMode === 'calendar' ? <Calendar events={events.data ?? []} /> : <Panel title="Eventos internos">{(events.data ?? []).map((event) => <EventRow key={event.id} event={event} onCancel={isAdmin ? () => api.cancelEvent(token, event.id).then((updated) => events.setData((events.data ?? []).map((item) => item.id === updated.id ? updated : item))).then(() => notify({ type: 'success', message: 'Evento cancelado.' })).catch(() => notify({ type: 'error', message: 'Nao foi possivel cancelar o evento.' })) : undefined} />)}</Panel>}
    </div>
  );
}

function WhatsappHistory({ token, isAdmin, notify }: { token: string; isAdmin: boolean; notify: (toast: Toast) => void }) {
  const sends = useApiData<WhatsappSend[]>(() => api.whatsapp(token), [token]);

  if (sends.loading) return <Loading text="Carregando historico..." />;
  if (sends.error) return <EmptyState title="Historico indisponivel" text="A API de envios ainda nao respondeu." />;
  if (!sends.data?.length) return <EmptyState title="Nenhum envio registrado" text="Envios por WhatsApp aparecerao neste historico." />;

  return (
    <Panel title="Historico de envios">
      <div className="table-wrap">
        <table>
          <thead><tr><th>Mensagem</th><th>Grupo</th><th>Data/hora</th><th>Status</th><th>Acao</th></tr></thead>
          <tbody>
            {sends.data.map((send) => (
              <tr key={send.id}>
                <td>{send.mensagem}</td>
                <td>{send.grupo?.nome ?? '-'}</td>
                <td>{formatDate(send.data_hora)}</td>
                <td><span className={`status ${send.status}`}>{label(send.status)}</span></td>
                <td>{isAdmin && send.status === 'erro' ? <button onClick={() => api.resendWhatsapp(token, send.id).then((updated) => sends.setData((sends.data ?? []).map((item) => item.id === updated.id ? updated : item))).then(() => notify({ type: 'success', message: 'Reenvio solicitado.' })).catch(() => notify({ type: 'error', message: 'Falha ao reenviar.' }))}>Reenviar</button> : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function AdminData({ token }: { token: string; notify: (toast: Toast) => void }) {
  const categories = useApiData<Category[]>(() => api.categories(token), [token]);
  const groups = useApiData<Group[]>(() => api.groups(token), [token]);
  return (
    <section className="two-columns">
      <Panel title="Categorias">
        {categories.loading ? <Loading text="Carregando..." /> : (categories.data?.length ? categories.data.map((item) => <div className="simple-row" key={item.id}><span>{item.nome}</span><small>{item.cor ?? 'sem cor'}</small></div>) : <EmptyState compact title="Sem categorias" text="Cadastre categorias pela API administrativa." />)}
      </Panel>
      <Panel title="Grupos e setores">
        {groups.loading ? <Loading text="Carregando..." /> : (groups.data?.length ? groups.data.map((item) => <div className="simple-row" key={item.id}><span>{item.nome}</span><small>{item.descricao ?? 'publico-alvo'}</small></div>) : <EmptyState compact title="Sem grupos" text="Cadastre grupos pela API administrativa." />)}
      </Panel>
    </section>
  );
}

function NoticeForm({ token, categories, groups, notify, onCreated }: { token: string; categories: Category[]; groups: Group[]; notify: (toast: Toast) => void; onCreated: (notice: Notice) => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const created = await api.createNotice(token, form);
      onCreated(created);
      setOpen(false);
      notify({ type: 'success', message: 'Aviso salvo.' });
    } catch {
      notify({ type: 'error', message: 'Nao foi possivel salvar o aviso.' });
    } finally {
      setLoading(false);
    }
  };
  return (
    <Panel title="Cadastro de aviso" action={<button onClick={() => setOpen(!open)}>{open ? 'Fechar' : 'Novo aviso'}</button>}>
      {open && <form className="entity-form" onSubmit={submit}>
        <input name="titulo" placeholder="Titulo" required />
        <textarea name="descricao" placeholder="Descricao" required />
        <FormGrid>
          <select name="categoria_id" required><option value="">Categoria</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select>
          <select name="prioridade" defaultValue="normal">{priorities.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select>
          <input name="data_publicacao" type="date" required />
          <input name="data_expiracao" type="date" />
          <select name="status" defaultValue="rascunho">{noticeStatuses.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select>
          <input name="data_hora_envio" type="datetime-local" />
        </FormGrid>
        <CheckboxRow name="grupo_ids[]" items={groups} />
        <div className="toggle-row">
          <label><input type="checkbox" name="enviar_whatsapp" value="1" /> Enviar tambem por WhatsApp</label>
          <label><input type="checkbox" name="agendar_envio" value="1" /> Agendar envio</label>
          <label><input type="checkbox" name="leitura_obrigatoria" value="1" /> Exigir confirmacao de leitura</label>
        </div>
        <input name="anexo" type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" />
        <button className="primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar aviso'}</button>
      </form>}
    </Panel>
  );
}

function EventForm({ token, categories, groups, notify, onCreated }: { token: string; categories: Category[]; groups: Group[]; notify: (toast: Toast) => void; onCreated: (event: InternalEvent) => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const form = new FormData(event.currentTarget);
      const created = await api.createEvent(token, form);
      onCreated(created);
      setOpen(false);
      notify({ type: 'success', message: 'Evento salvo.' });
    } catch {
      notify({ type: 'error', message: 'Nao foi possivel salvar o evento.' });
    } finally {
      setLoading(false);
    }
  };
  return (
    <Panel title="Cadastro de evento" action={<button onClick={() => setOpen(!open)}>{open ? 'Fechar' : 'Novo evento'}</button>}>
      {open && <form className="entity-form" onSubmit={submit}>
        <input name="nome" placeholder="Nome do evento" required />
        <textarea name="descricao" placeholder="Descricao" required />
        <FormGrid>
          <input name="local" placeholder="Local" required />
          <input name="responsavel" placeholder="Responsavel" required />
          <input name="data_inicial" type="date" required />
          <input name="hora_inicial" type="time" required />
          <input name="data_final" type="date" required />
          <input name="hora_final" type="time" required />
          <select name="categoria_id" required><option value="">Categoria</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}</select>
          <select name="status" defaultValue="agendado">{eventStatuses.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select>
        </FormGrid>
        <CheckboxRow name="grupo_ids[]" items={groups} />
        <div className="toggle-row">
          <label><input type="checkbox" name="enviar_lembrete_whatsapp" value="1" /> Enviar lembrete por WhatsApp</label>
          <label><input type="checkbox" name="lembretes[]" value="1_dia" /> 1 dia antes</label>
          <label><input type="checkbox" name="lembretes[]" value="2_horas" /> 2 horas antes</label>
          <label><input type="checkbox" name="lembretes[]" value="30_minutos" /> 30 minutos antes</label>
        </div>
        <input name="anexo" type="file" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" />
        <button className="primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar evento'}</button>
      </form>}
    </Panel>
  );
}

function Calendar({ events }: { events: InternalEvent[] }) {
  const days = Array.from({ length: 35 }, (_, index) => index + 1);
  return (
    <section className="calendar">
      {days.map((day) => {
        const dayEvents = events.filter((event) => new Date(event.inicio).getDate() === day);
        return (
          <div className="calendar-day" key={day}>
            <strong>{day}</strong>
            {dayEvents.slice(0, 3).map((event) => <span key={event.id}>{event.nome}</span>)}
          </div>
        );
      })}
    </section>
  );
}

function EventRow({ event, onCancel }: { event: InternalEvent; onCancel?: () => void }) {
  return (
    <div className="list-row">
      <div>
        <strong>{event.nome}</strong>
        <small>{event.local} · {formatDate(event.inicio)} · {event.responsavel}</small>
      </div>
      <span className="status">{label(event.status)}</span>
      {onCancel && event.status !== 'cancelado' && <button onClick={onCancel}>Cancelar</button>}
    </div>
  );
}

function NoticeRow({ notice, onConfirm }: { notice: Notice; onConfirm: () => void }) {
  return (
    <div className="list-row">
      <div>
        <strong>{notice.titulo}</strong>
        <small>{notice.categoria?.nome ?? 'Sem categoria'} · {formatDate(notice.data_publicacao)}</small>
      </div>
      <span className={`tag priority-${notice.prioridade}`}>{label(notice.prioridade)}</span>
      {notice.leitura_obrigatoria && <button onClick={onConfirm}>Confirmar</button>}
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: number; tone?: 'danger' | 'ok' }) {
  return <article className={`metric ${tone ?? ''}`}><span>{label}</span><strong>{value}</strong></article>;
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return <section className="panel"><div className="panel-head"><h2>{title}</h2>{action}</div>{children}</section>;
}

function Filters({ children }: { children: ReactNode }) {
  return <section className="filters">{children}</section>;
}

function FormGrid({ children }: { children: ReactNode }) {
  return <div className="form-grid">{children}</div>;
}

function CheckboxRow({ name, items }: { name: string; items: Group[] }) {
  return <div className="checkbox-row">{items.map((item) => <label key={item.id}><input type="checkbox" name={name} value={item.id} /> {item.nome}</label>)}</div>;
}

function Loading({ text }: { text: string }) {
  return <div className="loading">{text}</div>;
}

function EmptyState({ title, text, compact = false }: { title: string; text: string; compact?: boolean }) {
  return <div className={`empty-state ${compact ? 'compact' : ''}`}><strong>{title}</strong><span>{text}</span></div>;
}

function label(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

export { App };
