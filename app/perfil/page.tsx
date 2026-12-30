"use client";
export const dynamic = "force-dynamic";
import type React from "react";

import { Button } from "@/components/ui/button";
import { buildAuthHeaders } from "@/lib/auth-headers";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { getTodayLocalDateString } from "@/source/model/entities/alunos/AlunoEntity";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProfessionalProfileSection } from "@/components/perfil/professional-profile-section";
import { SubscriptionSection } from "@/components/perfil/subscription-section";
import { MfaSecuritySection } from "@/components/perfil/mfa-security-section";

export default function Perfil() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { user, token, isLoading: authLoading, fetchUser, login } = useAuth();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [formData, setFormData] = useState({
    id: undefined as string | undefined,
    email: "",
    fullName: "",
    sex: "",
    dateOfBirth: "",
    address: "",
    city: "",
    schoolName: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!authLoading && user) {
      const normalizedSex =
        user.sex === "Masculino" || user.sex === "Feminino" || user.sex === "Outro"
          ? user.sex
          : "";

      let normalizedDob = "";
      if (user.dateOfBirth) {
        const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(user.dateOfBirth);
        if (isoMatch) {
          const year = parseInt(isoMatch[1], 10);
          if (year > 1900) {
            normalizedDob = `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
          }
        }
      }

      setFormData({
        id: user.id,
        email: user.email || "",
        fullName: user.fullName || "",
        sex: normalizedSex,
        dateOfBirth: normalizedDob,
        address: user.address || "",
        city: user.city || "",
        schoolName: user.schoolName || "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [authLoading, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!apiUrl) {
      toast({
        title: "Configuração inválida",
        description: "URL da API não está configurada.",
        variant: "destructive",
      });
      return;
    }

    if (!token) {
      toast({
        title: "Erro de autenticação",
        description: "Token não disponível",
        variant: "destructive",
      });
      return;
    }

    if (!formData.id) {
      toast({
        title: "Erro ao atualizar perfil",
        description: "Não foi possível identificar o usuário.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      if (isChangingPassword) {
        if (!formData.currentPassword) {
          toast({
            variant: "destructive",
            title: "Senha atual obrigatória",
            description: "Informe sua senha atual para continuar.",
          });
          return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
          toast({
            variant: "destructive",
            title: "Erro ao atualizar perfil",
            description: "As senhas não coincidem",
          });
          setIsLoading(false);
          return;
        }

        if (formData.newPassword.length < 8) {
          toast({
            variant: "destructive",
            title: "Senha muito curta",
            description: "A nova senha deve ter pelo menos 8 caracteres",
          });
          setIsLoading(false);
          return;
        }

        const response = await fetch(`${apiUrl}/api/v1/users/reset-password`, {
          method: "PUT",
          credentials: "include",
          headers: buildAuthHeaders(token, {
            "Content-Type": "application/json",
          }),
          body: JSON.stringify({
            id: formData.id,
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
            confirmNewPassword: formData.confirmPassword,
          }),
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Falha ao atualizar a senha");
        }

        toast({
          title: "Senha atualizada",
          description: "Sua senha foi alterada com sucesso.",
          variant: "success",
        });

        setFormData((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
        setIsChangingPassword(false);
        const refreshedToken = result?.data?.token;
        const refreshedExpiration = result?.data?.tokenExpiration;
        if (refreshedToken && refreshedExpiration && user) {
          login(refreshedToken, refreshedExpiration, user);
        } else {
          await fetchUser(token);
        }
        router.refresh();
        return;
      }

      if (formData.dateOfBirth) {
        const today = getTodayLocalDateString();
        if (formData.dateOfBirth > today || formData.dateOfBirth < "1900-01-01") {
          toast({
            variant: "destructive",
            title: "Data de nascimento inválida",
            description: "Informe uma data de nascimento válida que não esteja no futuro.",
          });
          setIsLoading(false);
          return;
        }
      }

      const dataToSend: Record<string, any> = {
        id: formData.id,
        email: formData.email,
        fullName: formData.fullName,
        address: formData.address,
        city: formData.city,
        state: user?.state || "",
        phoneNumber: (user as any)?.phoneNumber || "",
        schoolID: user?.schoolID || null,
      };
      if (formData.sex) {
        dataToSend.sex = formData.sex;
      }
      if (formData.dateOfBirth) {
        dataToSend.dateOfBirth = formData.dateOfBirth;
      }

      const response = await fetch(`${apiUrl}/api/v1/users`, {
        method: "PUT",
        credentials: "include",
        headers: buildAuthHeaders(token, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Falha ao atualizar dados do usuário",
        );
      }

      const result = await response.json();

      if (result.success) {
        toast({
          title: "Perfil atualizado",
          description: "Dados do perfil atualizados com sucesso",
          variant: "success",
        });

        await fetchUser(token);
        router.refresh();
      } else {
        toast({
          variant: "destructive",
          title: "Erro ao atualizar perfil",
          description: result.message || "Erro desconhecido",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro na requisição",
        description: error.message || "Erro inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChangePassword = () => {
    setIsChangingPassword(!isChangingPassword);
    // Limpar campos de senha ao cancelar
    if (isChangingPassword) {
      setFormData((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    }
  };

  // Verificar permissões apenas quando o usuário estiver carregado
  const isSuporte = !authLoading && user?.roles?.[0]?.toLowerCase() === "admin";
  const userSex = String(user?.sex ?? "");
  const isUnknownSex =
    userSex !== "Masculino" && userSex !== "Feminino" && userSex !== "Outro";
  const needsProfileCompletion =
    !authLoading &&
    !!user &&
    (isUnknownSex || !user.formattedDateOfBirth);

  if (authLoading) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Carregando perfil...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-brand-navy">
            Perfil não encontrado
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 pb-24 sm:pb-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-brand-navy">
          Meu Perfil
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
              <CardDescription>
                Visualize e atualize suas informações de perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {needsProfileCompletion && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Complete ou revise seu <strong>Sexo</strong> e sua{" "}
                    <strong>Data de Nascimento</strong> abaixo e clique em{" "}
                    <strong>Salvar Alterações</strong>.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="fullName">
                    Nome Completo
                  </Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    disabled={isLoading}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="email">
                    E-mail
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="sex">
                    Sexo
                  </Label>
                  <Select
                    key={formData.sex || "empty-sex"}
                    value={formData.sex}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, sex: value }))
                    }
                    disabled={isLoading}
                  >
                    <SelectTrigger id="sex">
                      <SelectValue placeholder="Não informado — selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Feminino">Feminino</SelectItem>
                      <SelectItem value="Masculino">Masculino</SelectItem>
                      <SelectItem value="Outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 min-w-0">
                  <Label className="text-brand-navy" htmlFor="dateOfBirth">
                    Data de Nascimento
                  </Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    min="1900-01-01"
                    max={getTodayLocalDateString()}
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-brand-navy" htmlFor="address">
                  Endereço
                </Label>
                <Input
                  id="address"
                  value={formData.address}
                  disabled={isLoading}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="city">
                    Município
                  </Label>
                  <Input
                    id="city"
                    value={formData.city}
                    disabled={isLoading}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="userName">
                    Usuário (Login)
                  </Label>
                  <Input
                    id="userName"
                    value={user.userName || ""}
                    disabled={true}
                    className="bg-gray-50"
                  />
                </div>
              </div>

              {user.schoolName && (
                <div className="space-y-2">
                  <Label className="text-brand-navy" htmlFor="schoolName">
                    Unidade Escolar
                  </Label>
                  <Input
                    id="schoolName"
                    value={formData.schoolName}
                    disabled={!isSuporte}
                    className={!isSuporte ? "bg-gray-50" : ""}
                    onChange={handleChange}
                  />
                </div>
              )}

              <div className="pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={toggleChangePassword}
                  className="gap-2"
                  disabled={isLoading}
                >
                  <Lock className="h-4 w-4" />
                  {isChangingPassword
                    ? "Cancelar Alteração de Senha"
                    : "Alterar Senha"}
                </Button>
              </div>

              {isChangingPassword && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="currentPassword">Senha Atual</Label>
                      <button
                        type="button"
                        aria-label={showPassword ? "Ocultar senha atual" : "Mostrar senha atual"}
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm absolute right-3 bottom-3"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <Input
                      id="currentPassword"
                      type={showPassword ? "text" : "password"}
                      value={formData.currentPassword}
                      onChange={handleChange}
                      required={isChangingPassword}
                      disabled={isLoading}
                      placeholder="Digite sua senha atual"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="newPassword">Nova Senha</Label>
                        <button
                          type="button"
                          aria-label={showNewPassword ? "Ocultar nova senha" : "Mostrar nova senha"}
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm absolute right-3 bottom-3"
                        >
                          {showNewPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <Input
                        id="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        value={formData.newPassword}
                        onChange={handleChange}
                        required={isChangingPassword}
                        disabled={isLoading}
                        placeholder="Digite a nova senha"
                        minLength={6}
                      />
                    </div>
                    <div className="space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                        <button
                          type="button"
                          aria-label={showConfirmNewPassword ? "Ocultar confirmação de senha" : "Mostrar confirmação de senha"}
                          onClick={() =>
                            setShowConfirmNewPassword(!showConfirmNewPassword)
                          }
                          className="text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm absolute right-3 bottom-3"
                        >
                          {showConfirmNewPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <Input
                        id="confirmPassword"
                        type={showConfirmNewPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required={isChangingPassword}
                        disabled={isLoading}
                        placeholder="Confirme a nova senha"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button
                type="submit"
                disabled={isLoading || authLoading}
                className="gap-2 bg-gradient-to-r from-brand-navy-light to-brand-orange"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informações da Conta</CardTitle>
            <CardDescription>
              Detalhes sobre sua conta no sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-brand-navy">Usuário (Login)</p>
              <p className="text-sm text-muted-foreground break-all">{user.userName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-brand-navy">
                Último Acesso
              </p>
              <p className="text-sm text-muted-foreground">
                {user.localLastLogin || "Nunca acessou"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-brand-navy">
                Status da Conta
              </p>
              <div className="flex items-center">
                <div
                  className={`h-2 w-2 rounded-full mr-2 ${
                    user.status === "Ativo"
                      ? "bg-green-500"
                      : user.status === "Pendente"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                ></div>
                <p className="text-sm text-muted-foreground">{user.status}</p>
              </div>
            </div>
            {user.roles?.[0]?.toLowerCase() === "admin" && (
              <div className="mt-6 p-3 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-700">
                  <strong>Nota:</strong> Como usuário Administrador do Singular System, você tem
                  permissão para editar todos os campos do perfil.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <SubscriptionSection />

        <MfaSecuritySection />

        <ProfessionalProfileSection token={token} />
      </div>
    </div>
  );
}
