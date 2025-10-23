import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Save, CheckCircle2, Settings as SettingsIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Settings() {
  const [apiToken, setApiToken] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://projetos.pontoid.com.br");
  const [testResult, setTestResult] = useState<any>(null);

  const { data: config, isLoading: configLoading } = trpc.openproject.getConfig.useQuery();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (config) {
      setApiToken(config.apiToken);
      setBaseUrl(config.baseUrl);
    }
  }, [config]);

  const saveMutation = trpc.openproject.saveConfig.useMutation({
    onSuccess: () => {
      toast.success("Configuração salva com sucesso!");
      utils.openproject.getConfig.invalidate();
      setTestResult(null);
    },
    onError: (error) => {
      toast.error(`Erro ao salvar: ${error.message}`);
    },
  });

  const testMutation = trpc.openproject.testConnection.useQuery(undefined, {
    enabled: false,
  });

  const handleTestConnection = async () => {
    try {
      const result = await testMutation.refetch();
      if (result.data) {
        setTestResult(result.data);
        toast.success("Conexão testada com sucesso!");
      }
    } catch (error: any) {
      toast.error(`Erro ao testar conexão: ${error.message}`);
      setTestResult(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!apiToken.trim()) {
      toast.error("O token da API é obrigatório");
      return;
    }

    saveMutation.mutate({
      apiToken: apiToken.trim(),
      baseUrl: baseUrl.trim(),
    });
  };

  if (configLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            Configurações do OpenProject
          </CardTitle>
          <CardDescription>
            Configure sua conexão com a API do OpenProject
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Base URL */}
            <div className="space-y-2">
              <Label htmlFor="baseUrl">URL do OpenProject</Label>
              <Input
                id="baseUrl"
                type="url"
                placeholder="https://projetos.pontoid.com.br"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                URL base da sua instância do OpenProject
              </p>
            </div>

            {/* API Token */}
            <div className="space-y-2">
              <Label htmlFor="apiToken">Token da API</Label>
              <Input
                id="apiToken"
                type="password"
                placeholder="Seu token de API do OpenProject"
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Você pode encontrar seu token em: Minha Conta → Tokens de Acesso
              </p>
            </div>

            {/* Botões */}
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="flex-1"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Salvar Configuração
                  </>
                )}
              </Button>
              {config && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={testMutation.isFetching}
                >
                  {testMutation.isFetching ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Testando...
                    </>
                  ) : (
                    "Testar Conexão"
                  )}
                </Button>
              )}
            </div>
          </form>

          {/* Resultado do teste */}
          {testResult && (
            <Alert className="mt-6">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                <strong>Conexão bem-sucedida!</strong>
                <br />
                Conectado como: {testResult.user.name} ({testResult.user.email})
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Instruções */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Como obter o Token da API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Acesse sua instância do OpenProject</li>
            <li>Clique no seu avatar no canto superior direito</li>
            <li>Selecione "Minha conta"</li>
            <li>No menu lateral, clique em "Tokens de acesso"</li>
            <li>Clique em "+ Token de acesso" para criar um novo token</li>
            <li>Copie o token gerado e cole no campo acima</li>
          </ol>
          <p className="mt-4 rounded-lg bg-muted p-3">
            <strong>Importante:</strong> Mantenha seu token em segurança. Ele dá acesso total à
            sua conta do OpenProject.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

