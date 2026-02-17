import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Loader2, Mail, Phone, Calendar, AlertCircle, CheckCircle2, Archive, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { getLoginUrl } from "@/const";

export default function AdminContacts() {
  const { user, loading: authLoading } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<"novo" | "respondido" | "arquivado" | "todos">("todos");

  const { data: contacts, isLoading, refetch } = trpc.contacts.list.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const updateStatusMutation = trpc.contacts.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status atualizado com sucesso");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar status");
    },
  });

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

  const filteredContacts =
    selectedStatus === "todos"
      ? contacts
      : contacts?.filter((contact) => contact.status === selectedStatus);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "novo":
        return <Badge className="bg-blue-500">Novo</Badge>;
      case "respondido":
        return <Badge className="bg-green-500">Respondido</Badge>;
      case "arquivado":
        return <Badge className="bg-gray-500">Arquivado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "novo":
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case "respondido":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "arquivado":
        return <Archive className="w-4 h-4 text-gray-500" />;
      default:
        return null;
    }
  };

  const handleStatusChange = async (contactId: number, newStatus: "novo" | "respondido" | "arquivado") => {
    await updateStatusMutation.mutateAsync({
      id: contactId,
      status: newStatus,
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Painel de Contatos</h1>
            <p className="text-sm text-muted-foreground">Gerenciar solicitações de contato</p>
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
        {/* Filters */}
        <div className="mb-8 flex gap-2 flex-wrap">
          <Button
            variant={selectedStatus === "todos" ? "default" : "outline"}
            onClick={() => setSelectedStatus("todos")}
          >
            Todos ({contacts?.length || 0})
          </Button>
          <Button
            variant={selectedStatus === "novo" ? "default" : "outline"}
            onClick={() => setSelectedStatus("novo")}
          >
            Novos ({contacts?.filter((c) => c.status === "novo").length || 0})
          </Button>
          <Button
            variant={selectedStatus === "respondido" ? "default" : "outline"}
            onClick={() => setSelectedStatus("respondido")}
          >
            Respondidos ({contacts?.filter((c) => c.status === "respondido").length || 0})
          </Button>
          <Button
            variant={selectedStatus === "arquivado" ? "default" : "outline"}
            onClick={() => setSelectedStatus("arquivado")}
          >
            Arquivados ({contacts?.filter((c) => c.status === "arquivado").length || 0})
          </Button>
        </div>

        {/* Contacts List */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredContacts && filteredContacts.length > 0 ? (
          <div className="grid gap-4">
            {filteredContacts.map((contact) => (
              <Card key={contact.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-bold text-foreground">{contact.name}</h3>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(contact.status)}
                        {getStatusBadge(contact.status)}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{contact.message}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a href={`mailto:${contact.email}`} className="text-primary hover:underline">
                      {contact.email}
                    </a>
                  </div>
                  {contact.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <a href={`tel:${contact.phone}`} className="text-primary hover:underline">
                        {contact.phone}
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(contact.createdAt)}</span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {contact.phone && (
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}?text=Olá%20${encodeURIComponent(contact.name)},%20recebi%20sua%20solicitação.%20Como%20posso%20ajudá-lo?`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white"
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          WhatsApp
                        </Button>
                      </a>
                    )}
                    {contact.status !== "novo" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(contact.id, "novo")}
                        disabled={updateStatusMutation.isPending}
                      >
                        Marcar como Novo
                      </Button>
                    )}
                    {contact.status !== "respondido" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(contact.id, "respondido")}
                        disabled={updateStatusMutation.isPending}
                      >
                        Respondido
                      </Button>
                    )}
                    {contact.status !== "arquivado" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(contact.id, "arquivado")}
                        disabled={updateStatusMutation.isPending}
                      >
                        Arquivar
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum contato encontrado</p>
          </Card>
        )}
      </main>
    </div>
  );
}
