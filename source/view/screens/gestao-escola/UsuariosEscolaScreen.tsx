"use client";

import React, { useState } from "react";
import { useUsuariosEscolaViewModel } from "@/source/view-model/gestao-escola/useUsuariosEscolaViewModel";
import type { SchoolUserType, SchoolUser } from "@/source/model/entities/gestao-escola";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UserPlus, UserX, Search, Users, CheckCircle2, X } from "lucide-react";

const TYPE_LABELS: Record<SchoolUserType, string> = {
  Teacher: "Professor",
  Psychologist: "Psicólogo",
  Psychopedagogue: "Psicopedagogo",
};

export function UsuariosEscolaScreen() {
  const vm = useUsuariosEscolaViewModel();

  // Registration modal form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedType, setSelectedType] = useState<SchoolUserType>("Teacher");
  const [formError, setFormError] = useState<string | null>(null);

  const handleOpenModal = () => {
    setFullName("");
    setEmail("");
    setSelectedType(vm.availableTypes[0] || "Teacher");
    setFormError(null);
    vm.setIsModalOpen(true);
  };

  const handleSubmitRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setFormError("Preencha todos os campos obrigatórios.");
      return;
    }
    setFormError(null);
    const success = await vm.registerUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      type: selectedType,
    });
    if (success) {
      setFullName("");
      setEmail("");
    }
  };

  const totalPages = Math.max(1, Math.ceil(vm.total / vm.pageSize));

  return (
    <div className="flex-1 space-y-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
              Usuários da Escola
            </h1>
            <Badge variant="outline" className="text-xs font-medium text-brand-navy border-brand-navy/30">
              <Users className="w-3 h-3 mr-1" />
              {vm.usersCounterText}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie os profissionais e usuários vinculados à sua escola.
          </p>
        </div>

        <div>
          <Button
            onClick={handleOpenModal}
            disabled={vm.isReadOnly}
            title={
              vm.isReadOnly
                ? "Ação não permitida com assinatura em atraso ou vencida."
                : undefined
            }
            className="bg-brand-navy hover:bg-brand-navy/90 text-white font-medium shadow-sm transition-all"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Novo usuário
          </Button>
        </div>
      </div>

      {/* First access instructions alert */}
      {vm.firstAccessNotice && (
        <Alert className="bg-primary/5 border-primary/20 relative">
          <CheckCircle2 className="h-5 w-5 text-primary" />
          <div className="flex-1 pr-6">
            <AlertTitle className="text-brand-navy font-semibold">
              Usuário cadastrado com sucesso!
            </AlertTitle>
            <AlertDescription className="text-sm text-slate-700 mt-1">
              O profissional <strong>{vm.firstAccessNotice.fullName}</strong> ({vm.firstAccessNotice.email}) foi registrado.
              Instrua o usuário a acessar a plataforma com a senha provisória inicial fornecida para concluir a redefinição de senha na tela de primeiro acesso.
            </AlertDescription>
          </div>
          <button
            onClick={() => vm.setFirstAccessNotice(null)}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </Alert>
      )}

      {/* Controls: Search and Page Size */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou e-mail..."
            value={vm.searchTerm}
            onChange={(e) => vm.setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto text-sm text-muted-foreground">
          <span>Itens por página:</span>
          <Select
            value={String(vm.pageSize)}
            onValueChange={(val) => vm.setPageSize(Number(val))}
          >
            <SelectTrigger className="w-20 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="font-semibold text-brand-navy">Nome</TableHead>
              <TableHead className="font-semibold text-brand-navy">E-mail</TableHead>
              <TableHead className="font-semibold text-brand-navy">Função</TableHead>
              <TableHead className="font-semibold text-brand-navy">Status</TableHead>
              <TableHead className="text-right font-semibold text-brand-navy">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vm.isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-full ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : vm.users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            ) : (
              vm.users.map((user) => (
                <TableRow key={user.id} className="hover:bg-muted/20">
                  <TableCell className="font-medium text-slate-800">
                    {user.fullName}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {user.email}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal text-xs">
                      {TYPE_LABELS[user.role as SchoolUserType] || user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.isActive ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        Inativo
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {user.isActive && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => vm.setUserToDeactivate(user)}
                        disabled={vm.isReadOnly}
                        title={
                          vm.isReadOnly
                            ? "Ação não permitida com assinatura em atraso ou vencida."
                            : "Desativar usuário"
                        }
                        className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        aria-label={`Desativar acesso de ${user.fullName}`}
                      >
                        <UserX className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination footer */}
        {!vm.isLoading && vm.total > 0 && (
          <div className="flex items-center justify-between p-4 border-t border-border text-sm text-muted-foreground">
            <div>
              Mostrando {Math.min((vm.page - 1) * vm.pageSize + 1, vm.total)} a{" "}
              {Math.min(vm.page * vm.pageSize, vm.total)} de {vm.total} resultados
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => vm.setPage(vm.page - 1)}
                disabled={vm.page <= 1}
              >
                Anterior
              </Button>
              <span className="text-xs">
                Página {vm.page} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => vm.setPage(vm.page + 1)}
                disabled={vm.page >= totalPages}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Registration Dialog */}
      <Dialog open={vm.isModalOpen} onOpenChange={vm.setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-brand-navy">
              Cadastrar novo usuário
            </DialogTitle>
            <DialogDescription>
              Adicione um novo profissional vinculado à sua escola.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitRegister} className="space-y-4 py-2">
            {formError && (
              <div className="text-sm font-medium text-destructive bg-destructive/10 p-2.5 rounded-lg">
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="user-fullname">Nome completo</Label>
              <Input
                id="user-fullname"
                placeholder="Ex.: Maria da Silva"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-email">E-mail</Label>
              <Input
                id="user-email"
                type="email"
                placeholder="nome@escola.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-type">Função profissional</Label>
              <Select
                value={selectedType}
                onValueChange={(val) => setSelectedType(val as SchoolUserType)}
              >
                <SelectTrigger id="user-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {vm.availableTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => vm.setIsModalOpen(false)}
                disabled={vm.isRegistering}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={vm.isRegistering}
                className="bg-brand-navy hover:bg-brand-navy/90 text-white"
              >
                {vm.isRegistering ? "Cadastrando..." : "Cadastrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Deactivation Confirmation Dialog */}
      <AlertDialog
        open={!!vm.userToDeactivate}
        onOpenChange={(open) => !open && vm.setUserToDeactivate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">
              Desativar acesso do usuário
            </AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja desativar o acesso de{" "}
              <strong>{vm.userToDeactivate?.fullName}</strong>? Esta ação revogará o
              acesso do usuário à plataforma Singular.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={vm.isDeactivating}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                vm.confirmDeactivate();
              }}
              disabled={vm.isDeactivating}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              {vm.isDeactivating ? "Desativando..." : "Desativar usuário"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
