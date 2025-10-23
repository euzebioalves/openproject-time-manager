import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, Plus, AlertCircle, Search } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TimeEntry() {
  const [, setLocation] = useLocation();
  const [workDate, setWorkDate] = useState(new Date().toISOString().split("T")[0]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<number | null>(null);
  const [workPackageNumber, setWorkPackageNumber] = useState("");
  const [workPackageSearch, setWorkPackageSearch] = useState("");
  const [comment, setComment] = useState("");

  const { data: config, isLoading: configLoading } = trpc.openproject.getConfig.useQuery();
  const { data: projects, isLoading: projectsLoading } = trpc.openproject.getProjects.useQuery(
    undefined,
    { enabled: !!config }
  );
  const { data: workPackages, isLoading: workPackagesLoading } =
    trpc.openproject.getAllWorkPackages.useQuery(
      { projectId: selectedProject! },
      { enabled: !!selectedProject }
    );

  // Filtrar work packages pela busca
  const filteredWorkPackages = useMemo(() => {
    if (!workPackages) return [];
    if (!workPackageSearch.trim()) return workPackages;
    
    const search = workPackageSearch.toLowerCase();
    return workPackages.filter(
      (wp) =>
        wp.id.toString().includes(search) ||
        wp.subject.toLowerCase().includes(search)
    );
  }, [workPackages, workPackageSearch]);

  const createMutation = trpc.timeEntries.create.useMutation({
    onSuccess: () => {
      toast.success("Atividade registrada com sucesso!");
      // Limpar formulário
      setStartTime("");
      setEndTime("");
      setSelectedProject(null);
      setSelectedWorkPackage(null);
      setWorkPackageNumber("");
      setWorkPackageSearch("");
      setComment("");
    },
    onError: (error) => {
      toast.error(`Erro ao registrar atividade: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!startTime || !endTime) {
      toast.error("Preencha os horários de início e fim");
      return;
    }

    // Verificar se foi informado número manual ou seleção
    const wpId = workPackageNumber ? Number(workPackageNumber) : selectedWorkPackage;
    
    if (!wpId) {
      toast.error("Informe o número do work package ou selecione da lista");
      return;
    }

    const workDateObj = new Date(workDate);
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    const startDateTime = new Date(workDateObj);
    startDateTime.setHours(startHour, startMinute, 0, 0);

    const endDateTime = new Date(workDateObj);
    endDateTime.setHours(endHour, endMinute, 0, 0);

    if (endDateTime <= startDateTime) {
      toast.error("O horário de fim deve ser posterior ao horário de início");
      return;
    }

    const selectedProjectData = projects?.find((p) => p.id === selectedProject);
    const selectedWorkPackageData = workPackages?.find((wp) => wp.id === wpId);

    createMutation.mutate({
      workDate: workDateObj,
      startTime: startDateTime,
      endTime: endDateTime,
      projectId: selectedProject || undefined,
      projectName: selectedProjectData?.name,
      workPackageId: wpId,
      workPackageTitle: selectedWorkPackageData?.subject,
      comment: comment || undefined,
    });
  };

  if (configLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!config) {
    return (
      <div className="container max-w-2xl">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Você precisa configurar sua API do OpenProject primeiro.{" "}
            <Button
              variant="link"
              className="h-auto p-0"
              onClick={() => setLocation("/settings")}
            >
              Ir para Configurações
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Registrar Tempo de Trabalho
          </CardTitle>
          <CardDescription>
            Registre o tempo gasto em suas atividades do OpenProject
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Data e Horários */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="workDate">Data</Label>
                <Input
                  id="workDate"
                  type="date"
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startTime">Hora Início</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">Hora Fim</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Projeto */}
            <div className="space-y-2">
              <Label htmlFor="project">Projeto</Label>
              <Select
                value={selectedProject?.toString()}
                onValueChange={(value) => {
                  setSelectedProject(Number(value));
                  setSelectedWorkPackage(null);
                }}
              >
                <SelectTrigger id="project">
                  <SelectValue placeholder="Selecione um projeto" />
                </SelectTrigger>
                <SelectContent>
                  {projectsLoading ? (
                    <div className="p-2 text-center text-sm text-muted-foreground">
                      Carregando...
                    </div>
                  ) : (
                    projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id.toString()}>
                        {project.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Work Package */}
            <div className="space-y-2">
              <Label htmlFor="workPackage">Work Package / Tarefa</Label>
              <Tabs defaultValue="select" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="select">Selecionar da Lista</TabsTrigger>
                  <TabsTrigger value="manual">Digitar Número</TabsTrigger>
                </TabsList>
                
                <TabsContent value="select" className="space-y-2">
                  {/* Campo de busca */}
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por número ou título..."
                      value={workPackageSearch}
                      onChange={(e) => setWorkPackageSearch(e.target.value)}
                      className="pl-8"
                      disabled={!selectedProject}
                    />
                  </div>
                  
                  <Select
                    value={selectedWorkPackage?.toString()}
                    onValueChange={(value) => {
                      setSelectedWorkPackage(Number(value));
                      setWorkPackageNumber("");
                    }}
                    disabled={!selectedProject}
                  >
                    <SelectTrigger id="workPackage">
                      <SelectValue
                        placeholder={
                          selectedProject
                            ? "Selecione um work package"
                            : "Selecione um projeto primeiro"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {workPackagesLoading ? (
                        <div className="p-2 text-center text-sm text-muted-foreground">
                          Carregando...
                        </div>
                      ) : filteredWorkPackages.length === 0 ? (
                        <div className="p-2 text-center text-sm text-muted-foreground">
                          {workPackageSearch ? "Nenhum resultado encontrado" : "Nenhum work package disponível"}
                        </div>
                      ) : (
                        filteredWorkPackages.map((wp) => (
                          <SelectItem key={wp.id} value={wp.id.toString()}>
                            #{wp.id} - {wp.subject}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {workPackages && workPackages.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Mostrando {filteredWorkPackages.length} de {workPackages.length} work packages
                    </p>
                  )}
                </TabsContent>
                
                <TabsContent value="manual" className="space-y-2">
                  <Input
                    type="number"
                    placeholder="Digite o número do work package (ex: 20531)"
                    value={workPackageNumber}
                    onChange={(e) => {
                      setWorkPackageNumber(e.target.value);
                      setSelectedWorkPackage(null);
                    }}
                    disabled={!selectedProject}
                  />
                  <p className="text-xs text-muted-foreground">
                    Use esta opção se o work package não aparecer na lista
                  </p>
                </TabsContent>
              </Tabs>
            </div>

            {/* Comentário */}
            <div className="space-y-2">
              <Label htmlFor="comment">Comentário / Descrição</Label>
              <Textarea
                id="comment"
                placeholder="Descreva o que foi realizado..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />
            </div>

            {/* Botões */}
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-1"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Salvar Atividade
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/entries")}
              >
                Ver Atividades
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

