import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, AlertCircle, TrendingUp, MessageSquare, CheckCircle2, Archive, Calendar } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useMemo } from "react";

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { data: contacts, isLoading } = trpc.contacts.list.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const metrics = useMemo(() => {
    if (!contacts) return null;

    const total = contacts.length;
    const novo = contacts.filter((c) => c.status === "novo").length;
    const respondido = contacts.filter((c) => c.status === "respondido").length;
    const arquivado = contacts.filter((c) => c.status === "arquivado").length;
    const respostaRate = total > 0 ? Math.round((respondido / total) * 100) : 0;

    // Calcular contatos por semana
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = contacts.filter((c) => new Date(c.createdAt) > oneWeekAgo).length;

    // Calcular contatos por dia
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const today = contacts.filter((c) => new Date(c.createdAt) > oneDayAgo).length;

    return {
      total,
      novo,
      respondido,
      arquivado,
      respostaRate,
      thisWeek,
      today,
    };
  }, [contacts]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <h1 className="text-2xl font-bold text-foreground">Acesso Restrito</h1>
        <p className="text-muted-foreground">Você precisa estar autenticado para acessar esta página.</p>
        <Button onClick={() => (window.location.href = getLoginUrl())}>Fazer Login</Button>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <h1 className="text-2xl font-bold text-foreground">Acesso Negado</h1>
        <p className="text-muted-foreground">Apenas administradores podem acessar esta página.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Dashboard de Contatos</h1>
            <p className="text-sm text-muted-foreground">Análise de desempenho e métricas</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.name}</span>
            <Button variant="outline" size="sm">
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : metrics ? (
          <>
            {/* Top Metrics */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              {/* Total de Contatos */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total de Contatos</p>
                    <p className="text-3xl font-bold text-primary">{metrics.total}</p>
                  </div>
                  <MessageSquare className="w-10 h-10 text-primary/20" />
                </div>
              </Card>

              {/* Contatos Novos */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Novos</p>
                    <p className="text-3xl font-bold text-blue-500">{metrics.novo}</p>
                  </div>
                  <AlertCircle className="w-10 h-10 text-blue-500/20" />
                </div>
              </Card>

              {/* Respondidos */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Respondidos</p>
                    <p className="text-3xl font-bold text-green-500">{metrics.respondido}</p>
                  </div>
                  <CheckCircle2 className="w-10 h-10 text-green-500/20" />
                </div>
              </Card>

              {/* Taxa de Resposta */}
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Taxa de Resposta</p>
                    <p className="text-3xl font-bold text-secondary">{metrics.respostaRate}%</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-secondary/20" />
                </div>
              </Card>
            </div>

            {/* Secondary Metrics */}
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {/* Contatos Hoje */}
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <Calendar className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Contatos Hoje</p>
                    <p className="text-2xl font-bold text-foreground">{metrics.today}</p>
                  </div>
                </div>
              </Card>

              {/* Contatos Esta Semana */}
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <TrendingUp className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Esta Semana</p>
                    <p className="text-2xl font-bold text-foreground">{metrics.thisWeek}</p>
                  </div>
                </div>
              </Card>

              {/* Arquivados */}
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <Archive className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Arquivados</p>
                    <p className="text-2xl font-bold text-foreground">{metrics.arquivado}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Ações Rápidas</h3>
                <div className="space-y-2">
                  <Button className="w-full" variant="outline">
                    Ver Todos os Contatos
                  </Button>
                  <Button className="w-full" variant="outline">
                    Exportar Relatório
                  </Button>
                  <Button className="w-full" variant="outline">
                    Configurações
                  </Button>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Resumo de Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Novos</span>
                    <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${metrics.total > 0 ? (metrics.novo / metrics.total) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold">{metrics.novo}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Respondidos</span>
                    <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${metrics.total > 0 ? (metrics.respondido / metrics.total) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold">{metrics.respondido}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Arquivados</span>
                    <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-500"
                        style={{ width: `${metrics.total > 0 ? (metrics.arquivado / metrics.total) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold">{metrics.arquivado}</span>
                  </div>
                </div>
              </Card>
            </div>
          </>
        ) : (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum dado disponível</p>
          </Card>
        )}
      </main>
    </div>
  );
}
