"use client";

import { useAlunoEdit } from "../../hooks/alunos/useAlunoEdit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox } from "@/components/ui/combobox";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { estados, maritalStatus, skinColor } from "@/lib/constants";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFetchCitiesByUf } from "@/hooks/useFetchCitiesByUf";
import { useFetchSchoolsByCity } from "@/hooks/useFetchSchools";
import { usePlanStatus } from "@/source/view-model/plan";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  getTodayLocalDateString,
  STUDENT_DISABILITY_OPTIONS,
  STUDENT_DISORDER_OPTIONS,
} from "@/source/model/entities/alunos/AlunoEntity";
import { User, GraduationCap, FileText, ArrowLeft, Eye, HeartHandshake } from "lucide-react";

interface AlunoEditScreenProps {
  id: string;
}

export function AlunoEditScreen({ id }: AlunoEditScreenProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { isPrivatePlan, isReadOnly } = usePlanStatus();
  const { state, updateField, submit } = useAlunoEdit(id);
  const [showConfirm, setShowConfirm] = useState(false);

  // Estados locais para controle de selects dependentes
  const [uf, setUf] = useState("");
  const [schoolUF, setschoolUF] = useState("");
  
  const { cities, loading: loadingCities } = useFetchCitiesByUf(uf);
  const { schools, loading: loadingSchools } = useFetchSchoolsByCity(
    state.formData.schoolCity,
    state.formData.schoolState
  );
  const { cities: schoolCities, loading: loadingSchoolCities } = useFetchCitiesByUf(schoolUF);

  // Helper para resolver incompatibilidade de case/acentos entre banco de dados e IBGE
  const getMatchingCityName = (value: string | undefined, list: { id: string; nome: string }[]) => {
    if (!value) return "";
    const normalizedValue = value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const match = list.find(c => c.nome.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === normalizedValue);
    return match ? match.nome : value;
  };

  useEffect(() => {
    if (state.isSuccess) {
      toast({
        title: "Sucesso!",
        description: "Aluno atualizado com sucesso.",
        variant: "success",
      });
      router.push("/alunos");
    }
  }, [state.isSuccess, router, toast]);

  useEffect(() => {
    if (state.error) {
      toast({
        title: "Erro",
        description: state.error,
        variant: "destructive",
      });
    }
  }, [state.error, toast]);

  useEffect(() => {
    if (!state.isFetching && state.formData.state && uf === "") {
      setUf(state.formData.state);
    }
    if (!state.isFetching && state.formData.schoolState && schoolUF === "") {
      setschoolUF(state.formData.schoolState);
    }
  }, [state.isFetching, state.formData.state, state.formData.schoolState, uf, schoolUF]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await submit({
      requireAllFields: true,
      requireSchool: !isPrivatePlan,
    });
    if (!ok) {
      setTimeout(() => {
        const firstInvalid = document.querySelector<HTMLElement>(
          "#edicao-aluno-form [aria-invalid='true']",
        );
        if (firstInvalid) {
          firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
          firstInvalid.focus({ preventScroll: true });
        }
      }, 50);
    }
  };

  if (state.isFetching) {
    return (
      <div className="flex-1 p-6 text-center">
        <p className="text-muted-foreground animate-pulse text-lg text-brand-navy">Carregando dados do aluno...</p>
      </div>
    );
  }

  const reqMark = (
    <span className="text-red-600 ml-0.5" aria-hidden="true">
      *
    </span>
  );
  const errorCount = Object.keys(state.fieldErrors || {}).length;

  return (
    <div className="flex-1 p-3 sm:p-6 pb-24 sm:pb-12 max-w-5xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">
        <div className="flex items-start sm:items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Voltar"
            className="shrink-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-brand-navy break-words">Editar Aluno</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Atualize as informações abaixo. Campos marcados com <span className="text-red-600 font-semibold">*</span> são obrigatórios.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline"
            onClick={() => router.push(`/alunos/${id}`)}
            className="flex items-center gap-2"
          >
            <Eye className="h-4 w-4" />
            Visualizar Perfil
          </Button>
          <Button variant="outline" onClick={() => setShowConfirm(true)}>
            Cancelar
          </Button>
        </div>
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-semibold">
            {errorCount === 1
              ? "Há 1 campo obrigatório ou inválido que precisa de atenção:"
              : `Há ${errorCount} campos obrigatórios ou inválidos que precisam de atenção:`}
          </p>
          <ul className="mt-1 list-disc list-inside space-y-0.5 text-xs">
            {Object.values(state.fieldErrors).map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <form id="edicao-aluno-form" noValidate onSubmit={handleSubmit} className="space-y-8">
        {/* Dados Pessoais */}
        <Card className="border-l-4 border-l-blue-600 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <User className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-wider">Seção 01</span>
            </div>
            <CardTitle className="text-2xl">Dados Pessoais</CardTitle>
            <CardDescription>Informações básicas e de identificação do aluno.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 min-w-0">
                <Label htmlFor="fullName">Nome Completo{reqMark}</Label>
                <Input
                  id="fullName"
                  placeholder="Nome completo do aluno"
                  value={state.formData.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  aria-invalid={Boolean(state.fieldErrors?.fullName)}
                  aria-describedby={state.fieldErrors?.fullName ? "fullName-error" : undefined}
                  required
                  className={`h-10 ${state.fieldErrors?.fullName ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {state.fieldErrors?.fullName && (
                  <p id="fullName-error" className="text-xs text-red-600">{state.fieldErrors.fullName}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0">
                <Label htmlFor="sex">Sexo{reqMark}</Label>
                <Select
                  key={state.formData.sex}
                  value={state.formData.sex}
                  onValueChange={(v) => updateField("sex", v)}
                >
                  <SelectTrigger
                    id="sex"
                    aria-invalid={Boolean(state.fieldErrors?.sex)}
                    className={`h-10 ${state.fieldErrors?.sex ? "border-red-500 focus:ring-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masculino">Masculino</SelectItem>
                    <SelectItem value="Feminino">Feminino</SelectItem>
                  </SelectContent>
                </Select>
                {state.fieldErrors?.sex && (
                  <p id="sex-error" className="text-xs text-red-600">{state.fieldErrors.sex}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2 min-w-0">
                <Label htmlFor="dateOfBirth">Data de Nascimento{reqMark}</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  min="1900-01-01"
                  max={getTodayLocalDateString()}
                  value={state.formData.dateOfBirth || ""}
                  onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  aria-invalid={Boolean(state.fieldErrors?.dateOfBirth)}
                  aria-describedby={state.fieldErrors?.dateOfBirth ? "dateOfBirth-error" : undefined}
                  required
                  className={`h-10 ${state.fieldErrors?.dateOfBirth ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {state.fieldErrors?.dateOfBirth && (
                  <p id="dateOfBirth-error" className="text-xs text-red-600">{state.fieldErrors.dateOfBirth}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0 md:col-span-2">
                <Label htmlFor="nameOfPersonResponsible">Nome dos Pais / Responsáveis{reqMark}</Label>
                <Input
                  id="nameOfPersonResponsible"
                  placeholder="Nome dos pais ou responsáveis legais"
                  value={state.formData.nameOfPersonResponsible}
                  onChange={(e) => updateField("nameOfPersonResponsible", e.target.value)}
                  aria-invalid={Boolean(state.fieldErrors?.nameOfPersonResponsible)}
                  aria-describedby={state.fieldErrors?.nameOfPersonResponsible ? "nameOfPersonResponsible-error" : undefined}
                  required
                  className={`h-10 ${state.fieldErrors?.nameOfPersonResponsible ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {state.fieldErrors?.nameOfPersonResponsible && (
                  <p id="nameOfPersonResponsible-error" className="text-xs text-red-600">{state.fieldErrors.nameOfPersonResponsible}</p>
                )}
              </div>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2 min-w-0 md:col-span-1">
                <Label htmlFor="state">Estado (Residência){reqMark}</Label>
                <Combobox
                  options={estados.map((estado) => ({ value: estado.nome, label: estado.nome }))}
                  value={state.formData.state}
                  onValueChange={(v) => {
                    setUf(v);
                    updateField("state", v);
                  }}
                  placeholder="Selecione..."
                  searchPlaceholder="Buscar estado..."
                />
                {state.fieldErrors?.state && (
                  <p id="state-error" className="text-xs text-red-600">{state.fieldErrors.state}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0 md:col-span-1">
                <Label htmlFor="city">Cidade (Residência){reqMark}</Label>
                <Combobox
                  options={cities.map((city) => ({ value: city.nome, label: city.nome }))}
                  value={getMatchingCityName(state.formData.city, cities)}
                  onValueChange={(v) => updateField("city", v)}
                  disabled={!uf || loadingCities}
                  placeholder={loadingCities ? "Carregando..." : "Selecione..."}
                  searchPlaceholder="Buscar cidade..."
                />
                {state.fieldErrors?.city && (
                  <p id="city-error" className="text-xs text-red-600">{state.fieldErrors.city}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0 md:col-span-1">
                <Label htmlFor="address">Endereço Completo{reqMark}</Label>
                <Input
                  id="address"
                  placeholder="Rua, número, bairro..."
                  value={state.formData.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  aria-invalid={Boolean(state.fieldErrors?.address)}
                  aria-describedby={state.fieldErrors?.address ? "address-error" : undefined}
                  required
                  className={`h-10 ${state.fieldErrors?.address ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {state.fieldErrors?.address && (
                  <p id="address-error" className="text-xs text-red-600">{state.fieldErrors.address}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 min-w-0">
                <Label htmlFor="skinColor">Cor da Pele{reqMark}</Label>
                <Select
                  key={state.formData.skinColor}
                  value={state.formData.skinColor}
                  onValueChange={(v) => updateField("skinColor", v)}
                >
                  <SelectTrigger
                    id="skinColor"
                    aria-invalid={Boolean(state.fieldErrors?.skinColor)}
                    className={`h-10 ${state.fieldErrors?.skinColor ? "border-red-500 focus:ring-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {skinColor.map((color, index) => (
                      <SelectItem key={index} value={color}>
                        {color}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {state.fieldErrors?.skinColor && (
                  <p id="skinColor-error" className="text-xs text-red-600">{state.fieldErrors.skinColor}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0">
                <Label htmlFor="maritalStatusParents">Estado Civil dos Pais{reqMark}</Label>
                <Select
                  key={state.formData.maritalStatusParents}
                  value={state.formData.maritalStatusParents}
                  onValueChange={(v) => updateField("maritalStatusParents", v)}
                >
                  <SelectTrigger
                    id="maritalStatusParents"
                    aria-invalid={Boolean(state.fieldErrors?.maritalStatusParents)}
                    className={`h-10 ${state.fieldErrors?.maritalStatusParents ? "border-red-500 focus:ring-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {maritalStatus.map((status, index) => (
                      <SelectItem key={index} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {state.fieldErrors?.maritalStatusParents && (
                  <p id="maritalStatusParents-error" className="text-xs text-red-600">{state.fieldErrors.maritalStatusParents}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dados Escolares */}
        <Card className="border-l-4 border-l-green-600 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 text-green-600 mb-1">
              <GraduationCap className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-wider">Seção 02</span>
            </div>
            <CardTitle className="text-2xl">
              Dados Escolares {isPrivatePlan && <span className="text-base font-normal text-muted-foreground">(opcional)</span>}
            </CardTitle>
            <CardDescription>Informações sobre a unidade de ensino e série atual.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 min-w-0">
                <Label htmlFor="schoolState">Estado da Escola{!isPrivatePlan && reqMark}</Label>
                <Combobox
                  options={estados.map((est) => ({ value: est.nome, label: est.nome }))}
                  value={state.formData.schoolState}
                  onValueChange={(v) => {
                    setschoolUF(v);
                    updateField("schoolState", v);
                  }}
                  placeholder="Selecione..."
                  searchPlaceholder="Buscar estado..."
                />
                {state.fieldErrors?.schoolState && (
                  <p id="schoolState-error" className="text-xs text-red-600">{state.fieldErrors.schoolState}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0">
                <Label htmlFor="schoolCity">Município da Escola{!isPrivatePlan && reqMark}</Label>
                <Combobox
                  options={schoolCities.map((city) => ({ value: city.nome, label: city.nome }))}
                  value={getMatchingCityName(state.formData.schoolCity, schoolCities)}
                  onValueChange={(v) => updateField("schoolCity", v)}
                  disabled={!schoolUF || loadingSchoolCities}
                  placeholder={loadingSchoolCities ? "Carregando..." : "Selecione..."}
                  searchPlaceholder="Buscar município..."
                />
                {state.fieldErrors?.schoolCity && (
                  <p id="schoolCity-error" className="text-xs text-red-600">{state.fieldErrors.schoolCity}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 min-w-0">
                <Label htmlFor="schoolName">Unidade Escolar{!isPrivatePlan && reqMark}</Label>
                <Combobox
                  options={schools?.map((school) => ({ value: school.name, label: school.name })) || []}
                  value={state.formData.schoolName}
                  onValueChange={(v) => {
                    const school = schools?.find(s => s.name === v);
                    updateField("schoolName", v);
                    if (school) updateField("schoolID", school.id);
                  }}
                  disabled={!state.formData.schoolCity || loadingSchools}
                  placeholder={loadingSchools ? "Carregando..." : "Selecione..."}
                  searchPlaceholder="Buscar unidade escolar..."
                />
                {state.fieldErrors?.schoolName && (
                  <p id="schoolName-error" className="text-xs text-red-600">{state.fieldErrors.schoolName}</p>
                )}
              </div>
              <div className="space-y-2 min-w-0">
                <Label htmlFor="serie">Série{reqMark}</Label>
                <Select
                  key={state.formData.serie}
                  value={state.formData.serie}
                  onValueChange={(v) => updateField("serie", v)}
                >
                  <SelectTrigger
                    id="serie"
                    aria-invalid={Boolean(state.fieldErrors?.serie)}
                    className={`h-10 ${state.fieldErrors?.serie ? "border-red-500 focus:ring-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Educação Infantil", "1º Ano", "2º Ano", "3º Ano", "4º Ano", "5º Ano",
                      "6º Ano", "7º Ano", "8º Ano", "9º Ano",
                      "1º Ano - Ensino Médio", "2º Ano - Ensino Médio", "3º Ano - Ensino Médio"
                    ].map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {state.fieldErrors?.serie && (
                  <p id="serie-error" className="text-xs text-red-600">{state.fieldErrors.serie}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documentos */}
        <Card className="border-l-4 border-l-purple-600 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 text-purple-600 mb-1">
              <FileText className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-wider">Seção 03</span>
            </div>
            <CardTitle className="text-2xl">Documentos</CardTitle>
            <CardDescription>Identificação oficial do aluno.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="susCard">Cartão SUS</Label>
                <Input
                  id="susCard"
                  placeholder="000 0000 0000 0000"
                  value={state.formData.susCard}
                  onChange={(e) => updateField("susCard", e.target.value)}
                  className={`h-10 ${state.fieldErrors?.susCard ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {state.fieldErrors?.susCard && (
                  <p className="text-xs text-red-600">{state.fieldErrors.susCard}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="rg">RG</Label>
                <Input
                  id="rg"
                  placeholder="0.000.000"
                  value={state.formData.rg}
                  onChange={(e) => updateField("rg", e.target.value)}
                  className="h-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                placeholder="000.000.000-00"
                value={state.formData.cpf}
                onChange={(e) => updateField("cpf", e.target.value)}
                className={`h-10 ${state.fieldErrors?.cpf ? "border-red-500 focus-visible:ring-red-500" : ""}`}
              />
              {state.fieldErrors?.cpf && (
                <p className="text-xs text-red-600">{state.fieldErrors.cpf}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Perfil Educacional / Deficiências e Transtornos */}
        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 text-amber-600 mb-1">
              <HeartHandshake className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-wider">Seção 04</span>
            </div>
            <CardTitle className="text-2xl">Deficiências e Transtornos (Opcional)</CardTitle>
            <CardDescription>
              Informe caso o estudante possua deficiência ou transtorno diagnosticado/indicado. Isso atualiza automaticamente o perfil AEE e os indicadores do painel.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-slate-700">Deficiências (AEE)</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STUDENT_DISABILITY_OPTIONS.map((option) => {
                  const selected = state.formData.typeOfDisability ?? [];
                  const checked = selected.includes(option);
                  return (
                    <label
                      key={option}
                      className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(isChecked) => {
                          const next = isChecked
                            ? Array.from(new Set([...selected, option]))
                            : selected.filter((item) => item !== option);
                          updateField("typeOfDisability", next);
                        }}
                      />
                      <span className="text-sm text-slate-700 leading-tight">{option}</span>
                    </label>
                  );
                })}
              </div>
              {(state.formData.typeOfDisability?.length ?? 0) > 1 && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                  Mais de uma deficiência selecionada: o aluno será classificado automaticamente como{" "}
                  <strong>Deficiências Múltiplas</strong> nos indicadores.
                </p>
              )}
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-slate-700">Transtornos de Aprendizagem / Desenvolvimento</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STUDENT_DISORDER_OPTIONS.map((option) => {
                  const selected = state.formData.typeOfDisorder ?? [];
                  const checked = selected.includes(option);
                  return (
                    <label
                      key={option}
                      className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(isChecked) => {
                          const next = isChecked
                            ? Array.from(new Set([...selected, option]))
                            : selected.filter((item) => item !== option);
                          updateField("typeOfDisorder", next);
                        }}
                      />
                      <span className="text-sm text-slate-700 leading-tight">{option}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ações Finais */}
        <div className="flex items-center justify-end gap-4 pb-12">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setShowConfirm(true)}
            disabled={state.isLoading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="edicao-aluno-form"
            size="lg"
            className="bg-brand-navy hover:bg-blue-800 px-8 shadow-md"
            disabled={state.isLoading || isReadOnly}
            title={isReadOnly ? "Assinatura vencida: apenas consulta é permitida." : undefined}
          >
            {state.isLoading ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        actionDescription="edição do aluno"
        actionName="edição"
        route="/alunos"
      />
    </div>
  );
}
