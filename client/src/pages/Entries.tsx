import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Loader2,
  Send,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Upload,
  AlertCircle,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Entries() {
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const utils = trpc.useUtils();

  const { data: entries, isLoading } = trpc.timeEntries.list.useQuery();
  const { data: config } = trpc.openproject.getConfig.useQuery();

  const deleteMutation = trpc.timeEntries.delete.useMutation({
    onSuccess: () => {
      toast.success("Atividade excluída com sucesso!");
      utils.timeEntries.list.invalidate();
      setDeleteId(null);
    },
    onError: (error) => {
      toast.error(`Erro ao excluir: ${error.message}`);
    },
  });

  const sendMutation = trpc.timeEntries.sendToOpenProject.useMutation({
    onSuccess: () => {
      toast.success("Atividade enviada para o OpenProject!");
      utils.timeEntries.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao enviar: ${error.message}`);
    },
  });

  const sendAllMutation = trpc.timeEntries.sendAllPending.useMutation({
    onSuccess: (result) => {
      if (result.success > 0) {
        toast.success(`${result.success} atividade(s) enviada(s) com sucesso!`);
      }
      if (result.failed > 0) {
        toast.error(`${result.failed} atividade(s) falharam ao enviar`);
      }
      utils.timeEntries.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao enviar atividades: ${error.message}`);
    },
  });

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const formatDuration = (hours: string) => {
    // Converte PT1H30M para formato legível
    const hoursMatch = hours.match(/(\d+)H/);
    const minutesMatch = hours.match(/(\d+)M/);

    const h = hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
    const m = minutesMatch ? parseInt(minutesMatch[1], 10) : 0;

    if (h > 0 && m > 0) {
      return `${h}h ${m}min`;
    } else if (h > 0) {
      return `${h}h`;
    } else {
      return `${m}min`;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" />
            Pendente
          </Badge>
        );
      case "sent":
        return (
          <Badge variant="default" className="gap-1 bg-green-600">
            <CheckCircle2 className="h-3 w-3" />
            Enviado
          </Badge>
        );
      case "error":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Erro
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const pendingCount = entries?.filter((e) => e.status === "pending").length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!config) {
    return (
      <div className="container max-w-4xl">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Configure sua API do OpenProject para visualizar e gerenciar suas atividades.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Minhas Atividades</CardTitle>
              <CardDescription>
                Gerencie e envie suas atividades para o OpenProject
              </CardDescription>
            </div>
            {pendingCount > 0 && (
              <Button
                onClick={() => sendAllMutation.mutate()}
                disabled={sendAllMutation.isPending}
              >
                {sendAllMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Enviar Todas ({pendingCount})
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!entries || entries.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Clock className="mx-auto h-12 w-12 opacity-50" />
              <p className="mt-4">Nenhuma atividade registrada ainda</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Horário</TableHead>
                    <TableHead>Duração</TableHead>
                    <TableHead>Projeto</TableHead>
                    <TableHead>Work Package</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">
                        {formatDate(entry.workDate)}
                      </TableCell>
                      <TableCell>
                        {formatTime(entry.startTime)} - {formatTime(entry.endTime)}
                      </TableCell>
                      <TableCell>{formatDuration(entry.hours)}</TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate" title={entry.projectName || "-"}>
                          {entry.projectName || "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className="max-w-[250px] truncate"
                          title={entry.workPackageTitle || "-"}
                        >
                          {entry.workPackageTitle || "-"}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(entry.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {entry.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => sendMutation.mutate({ id: entry.id })}
                              disabled={sendMutation.isPending}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          {entry.status !== "sent" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setDeleteId(entry.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta atividade? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) {
                  deleteMutation.mutate({ id: deleteId });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

