import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Phone, Mail, MapPin, Loader2 } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * Design Philosophy: Autoridade Moderna com Personalidade
 * - Paleta: Azul-petróleo (#0F4C75) + Laranja-coral (#E8714F) + Ouro (#D4A574)
 * - Tipografia: Poppins (títulos) + Inter (corpo)
 * - Layout: Seções alternadas, cards arredondados, espaçamento generoso
 * - Animações: Fade-in ao scroll, hover effects discretos
 */

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    origin: "outro" as const,
  });

  const createContactMutation = trpc.contacts.create.useMutation({
    onSuccess: () => {
      toast.success("Contato enviado com sucesso!");
      setFormData({ name: "", email: "", phone: "", message: "", origin: "outro" });
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao enviar contato");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    await createContactMutation.mutateAsync({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      message: formData.message,
      origin: formData.origin,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header/Navegação */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">AT</span>
            </div>
            <div>
              <span className="font-bold text-xl text-primary block">Dr. Sergio Sanchez Pereira</span>
              <span className="text-xs text-primary/70">OAB/SP 501.966</span>
            </div>
          </div>
          <div className="flex gap-4">
            <Button variant="ghost" className="text-foreground hover:text-primary">
              Serviços
            </Button>
            <Button variant="ghost" className="text-foreground hover:text-primary">
              Blog
            </Button>
            <Button className="bg-secondary hover:bg-orange-600 text-white">
              Contato
            </Button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary/20 py-20 md:py-32">
        <div className="absolute inset-0 opacity-10">
          <img
            src="https://private-us-east-1.manuscdn.com/sessionFile/U9iLXv4u2UiC23bYDREPYH/sandbox/zEakNl06emCUuy6JSh9UFz-img-1_1771068355000_na1fn_aGVyby10cmlidXRhcmlv.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvVTlpTFh2NHUyVWlDMjNiWURSRVBZSC9zYW5kYm94L3pFYWtObDA2ZW1DVXV5NkpTaDlVRnotaW1nLTFfMTc3MTA2ODM1NTAwMF9uYTFmbl9hR1Z5YnkxMGNtbGlkWFJoY21sdi5wbmc~eC1vc3MtcHJvY2Vzcz1pbWFnZS9yZXNpemUsd18xOTIwLGhfMTkyMC9mb3JtYXQsd2VicC9xdWFsaXR5LHFfODAiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjE2MDB9fX1dfQ__&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=tI1D1lV2kuf9HaJjTAqDHq92xTR3Fj8bjm0KOQTFX0jzFSS2LfqUNIRlUa1AbqLKDvWvS9p6zfgKDkPNHAz31tTwAgycvFEg7-JVJjXhQxuILMfm60Yuc9f1Q7y1Zf93lvvjIMvpajBFQ2PPkEbnovBEki87cPWtxvUf2vo2OUEpILokrU~G-Tx1FCkxsZNKlbsV1gGg1-KP7ydMgrSIcRqPSKkijmKwOJZWzDwT~qAiFG-TqBLEsGofzikOhCSBif3sEYJMLwUkVIPCOunkbRdxU5WG3FfSyaAhxf3TWmK1kHyNkEa0vNca5atzVKiss7SwWCqSOG4JvPFIwWicug__"
            alt="Hero background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Planejamento Tributário Estratégico para seu Negócio
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Especialista em Direito Tributário com experiência em planejamento fiscal, recuperação de créditos e defesa em processos tributários. Transforme sua carga tributária em oportunidades de crescimento.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Button
                size="lg"
                className="bg-secondary hover:bg-orange-600 text-white font-semibold"
              >
                Agendar Consulta <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Saiba Mais
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Serviços Section */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">
              Serviços Especializados
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Soluções tributárias personalizadas para empresas e pessoas físicas que buscam otimizar sua gestão fiscal.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1: Consultoria Tributária */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
              <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                <img
                  src="https://private-us-east-1.manuscdn.com/sessionFile/U9iLXv4u2UiC23bYDREPYH/sandbox/zEakNl06emCUuy6JSh9UFz-img-2_1771068347000_na1fn_c2Vydmljb3MtdHJpYnV0YXJpbw.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvVTlpTFh2NHUyVWlDMjNiWURSRVBZSC9zYW5kYm94L3pFYWtObDA2ZW1DVXV5NkpTaDlVRnotaW1nLTJfMTc3MTA2ODM0NzAwMF9uYTFmbl9jMlZ5ZG1samIzTXRkSEpwWW5WMFlYSnBidy5wbmc~eC1vc3MtcHJvY2Vzcz1pbWFnZS9yZXNpemUsd18xOTIwLGhfMTkyMC9mb3JtYXQsd2VicC9xdWFsaXR5LHFfODAiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjE2MDB9fX1dfQ__&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=J1hz5XsnOrpDiZx3c5Fn-QRznudkjXPm5fXPXJJMeiuqnXbPZdVaZXUSzKyv1HNHyTXpvtvSQkAhqkLGK~0Bfn4V4wt6bZq9A-Fer8MfZ22vZiM2Z-ruSaLlLllCycvtTQAOOjXctNjR~BFDHprr-ux6LSB0o5u~towCY8Bk4V0yhBOk95Pd4SHqj0hQMzD44FsxUqkovzFWWn0ADVGvK-Tb2hZCnorPmE7mscrUxPzRkJb~3QvK7PMEkanJTksvWOioiFru0kiM4saRZK9Zc-vmFzyTsrYkOVP82DoO8CSfFsFOSRcw8o2DuNnxjKgcAYxQtRk8G04gKqXxcJdv7Q__"
                  alt="Consultoria Tributária"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-primary mb-3">Consultoria Tributária</h3>
                <p className="text-muted-foreground mb-6">
                  Análise completa da sua situação fiscal e recomendações estratégicas para otimizar sua carga tributária.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Análise de enquadramento fiscal</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Planejamento tributário</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Conformidade fiscal</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Card 2: Planejamento Fiscal */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
              <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                <img
                  src="https://private-us-east-1.manuscdn.com/sessionFile/U9iLXv4u2UiC23bYDREPYH/sandbox/zEakNl06emCUuy6JSh9UFz-img-3_1771068358000_na1fn_cGxhbmVqYW1lbnRvLWZpc2NhbA.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvVTlpTFh2NHUyVWlDMjNiWURSRVBZSC9zYW5kYm94L3pFYWtObDA2ZW1DVXV5NkpTaDlVRnotaW1nLTNfMTc3MTA2ODM1ODAwMF9uYTFmbl9jR3hoYm1WcVlXMWxiblJ2TFdacGMyTmhiQS5wbmc~eC1vc3MtcHJvY2Vzcz1pbWFnZS9yZXNpemUsd18xOTIwLGhfMTkyMC9mb3JtYXQsd2VicC9xdWFsaXR5LHFfODAiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjE2MDB9fX1dfQ__&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=Wiari077sHPmFUBaThPoOHtxChZ9jicBi-PGfyjhiHefCQPhfmH96WfFlfvqiq1On9~Tq7v-CMbMpCaBwq-Ip7NiAai3q6VHLZP1x4CH4qrtcUGNpCG5sJWbSYJVWG8tbB~~UpvDFLkx8jOYq~JWPEOXHEbU5tGg6Vtpd3UJ9vR8CDSvEltlyijHjHXaFQt5J1YAI4iv3FMK52DBiz4sM1xg4TwBYOPCbQQTuc88bzN95jGM6-Q1c4PsbJ2gYEDVVMNK3QFYF8trS3PG~MsEX6QltjQeAPDuhi40lpxM2ZtUzsoBcpSCfypJGygGUS-8v-16apWX0LpzBPa7RCyn0A__"
                  alt="Planejamento Fiscal"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-primary mb-3">Planejamento Fiscal</h3>
                <p className="text-muted-foreground mb-6">
                  Estratégias personalizadas para reduzir legalmente sua carga tributária e maximizar resultados.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Estruturação societária</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Recuperação de créditos</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Otimização de custos</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Card 3: Defesa Fiscal */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
              <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                <img
                  src="https://private-us-east-1.manuscdn.com/sessionFile/U9iLXv4u2UiC23bYDREPYH/sandbox/zEakNl06emCUuy6JSh9UFz-img-4_1771068351000_na1fn_ZGVmZXNhLWZpc2NhbA.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUvVTlpTFh2NHUyVWlDMjNiWURSRVBZSC9zYW5kYm94L3pFYWtObDA2ZW1DVXV5NkpTaDlVRnotaW1nLTRfMTc3MTA2ODM1MTAwMF9uYTFmbl9aR1ZtWlhOaExXWnBjMk5oYkEucG5nP3gtb3NzLXByb2Nlc3M9aW1hZ2UvcmVzaXplLHdfMTkyMCxoXzE5MjAvZm9ybWF0LHdlYnAvcXVhbGl0eSxxXzgwIiwiQ29uZGl0aW9uIjp7IkRhdGVMZXNzVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNzk4NzYxNjAwfX19XX0_&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=CcUF46IoMf~PccFJYEIwKuqg-t0MWbrJ3TYZWs9ARB20gfcrlI4KMb00Hxr19zpN-sJrheM-9wAIyzV-Etb~A8NZwjl4I0dNbgRBbnjL1ZeCJLcXGt~EyzBjuw7lNhMEVGygMAXetZkWB79Nt5k5M6bRgB-AiLOyo9FnBdQZj74g3PZhgD0D7BjSbFu~2~gKp5838UFdhOOBgw2Gd8Ek16ravpQW2tK3~0HpZv25j11Q~V79OBa5PXxSpffZBZIa9p0lGtYtfVHt-xibPDsDVDQeJ7Z~86Xpnt9135jziM0HxkDdvzAqdqStcZT35tNR~0bffABk6Q9-iCoBPS1Xcw__"
                  alt="Defesa Fiscal"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold text-primary mb-3">Defesa Fiscal</h3>
                <p className="text-muted-foreground mb-6">
                  Representação especializada em processos administrativos e judiciais tributários.
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Defesa em autuações</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Recursos administrativos</span>
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-secondary flex-shrink-0" />
                    <span>Litígios tributários</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Diferenciais Section */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6">
                Por que escolher nossos serviços?
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary mb-1">Experiência Comprovada</h3>
                    <p className="text-muted-foreground">
                      Especialista em Direito Tributário com atuação em múltiplas áreas jurídicas.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary mb-1">Abordagem Estratégica</h3>
                    <p className="text-muted-foreground">
                      Soluções personalizadas focadas no crescimento sustentável do seu negócio.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary mb-1">Atendimento Personalizado</h3>
                    <p className="text-muted-foreground">
                      Dedicação total aos seus objetivos e acompanhamento contínuo.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-primary mb-1">Tecnologia Atualizada</h3>
                    <p className="text-muted-foreground">
                      Uso de ferramentas modernas para otimizar processos e resultados.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-border">
              <h3 className="text-2xl font-bold text-primary mb-6">Solicite uma Consulta</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nome
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Seu nome"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Como nos encontrou?
                  </label>
                  <select
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value as any })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="outro">Selecione uma opção</option>
                    <option value="google">Google / Busca</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="indicacao">Indicação</option>
                    <option value="redes-sociais">Redes Sociais</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Mensagem
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={4}
                    placeholder="Descreva sua necessidade..."
                  />
                </div>
                <Button
                  type="submit"
                  disabled={createContactMutation.isPending}
                  className="w-full bg-secondary hover:bg-orange-600 text-white font-semibold py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createContactMutation.isPending ? (
                    <>
                      <Loader2 className="inline mr-2 w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar Solicitação"
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-lg mb-4">Dr. Sergio Sanchez Pereira</h4>
              <p className="text-white/80 text-sm mb-2">
                OAB/SP 501.966
              </p>
              <p className="text-white/80">
                Especialista em Direito Tributário e Planejamento Fiscal para empresas e pessoas físicas.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Serviços</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="#" className="hover:text-white transition">Consultoria Tributária</a></li>
                <li><a href="#" className="hover:text-white transition">Planejamento Fiscal</a></li>
                <li><a href="#" className="hover:text-white transition">Defesa Fiscal</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Contato</h4>
              <ul className="space-y-2 text-white/80">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>(11) 962829798</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>sanchez.pereira@adv.oabsp.org.br</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Rua Angelo Corradini, 400 - Torre 6, Apto 47<br/>Vila Nambi, Jundiaí - SP, 13219-071</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Redes Sociais</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="https://www.linkedin.com/in/sergio-sanchez-pereira-ab52313b1/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">LinkedIn</a></li>
                <li><a href="#" className="hover:text-white transition">Instagram</a></li>
                <li><a href="#" className="hover:text-white transition">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/20 pt-8 text-center text-white/80">
            <p>&copy; 2026 Dr. Sergio Sanchez Pereira - Advocacia Tributária. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
