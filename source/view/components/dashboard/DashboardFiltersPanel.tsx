"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { DashBoardFilters, estados, tiposDeficiencia } from "@/lib/constants";
import type { DashboardVisibility } from "@/source/model/entities/dashboard/DashboardVisibility";
import type { DashboardState } from "@/source/view-model/dashboard/DashboardViewModel";
import {
  BookOpen,
  Building2,
  Calendar,
  Map,
  School,
  User,
} from "lucide-react";

export interface DashboardFiltersPanelProps {
  state: DashboardState;
  visibility: DashboardVisibility;
  updateFilter: (key: keyof DashBoardFilters, value: any) => void;
  resetFilters: () => void;
  setMunicipalityTotalInput: (val: string) => void;
  onSaveMunicipalityTotal: () => void;
  getDeficienciaIcon: (tipo: string) => ReactNode;
}

export function DashboardFiltersPanel({
  state,
  visibility,
  updateFilter,
  resetFilters,
  setMunicipalityTotalInput,
  onSaveMunicipalityTotal,
  getDeficienciaIcon,
}: DashboardFiltersPanelProps) {
  const hasActiveFilters = Boolean(
    (visibility.filterEstado && state.filters.state) ||
      (visibility.filterMunicipio && state.filters.city) ||
      (visibility.filterEscola && state.filters.schoolID) ||
      state.filters.sex ||
      state.filters.minimalAge ||
      state.filters.maximumAge ||
      state.filters.registrationType ||
      state.filters.disability ||
      state.filters.month ||
      state.filters.year
  );

  return (
    <div className="grid gap-4 grid-cols-1">
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>
            Selecione os filtros para visualizar os dados específicos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibility.filterEstado && (
              <div className="space-y-2">
                <Label htmlFor="estado">Estado</Label>
                <Select
                  value={state.filters.state || ""}
                  onValueChange={(value) =>
                    updateFilter("state", value === "todos" ? undefined : value)
                  }
                >
                  <SelectTrigger id="estado">
                    <SelectValue placeholder="Selecione o estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os estados</SelectItem>
                    {estados?.map((est) => (
                      <SelectItem key={est.sigla} value={est.nome}>
                        {est.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {visibility.filterMunicipio && (
              <div className="space-y-2">
                <Label htmlFor="municipio">Município</Label>
                <Select
                  value={state.filters.city || ""}
                  onValueChange={(value) =>
                    updateFilter("city", value === "todos" ? undefined : value)
                  }
                  disabled={!state.filters.state}
                >
                  <SelectTrigger id="municipio">
                    <SelectValue
                      placeholder={
                        state.isLoadingCities
                          ? "Carregando..."
                          : "Selecione o município"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os municípios</SelectItem>
                    {state.cities?.map((mun) => (
                      <SelectItem key={mun.id} value={mun.nome}>
                        {mun.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {visibility.filterEscola && (
              <div className="space-y-2">
                <Label htmlFor="escola">Escola</Label>
                <Select
                  value={state.filters.schoolID || ""}
                  onValueChange={(value) =>
                    updateFilter(
                      "schoolID",
                      value === "todas" ? undefined : value
                    )
                  }
                  disabled={!state.filters.city}
                >
                  <SelectTrigger id="escola">
                    <SelectValue
                      placeholder={
                        state.isLoadingSchools
                          ? "Carregando..."
                          : "Selecione a escola"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas as escolas</SelectItem>
                    {state.schools?.map((esc) => (
                      <SelectItem key={esc.id} value={esc.id}>
                        {esc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="genero">Gênero</Label>
              <Select
                value={state.filters.sex || ""}
                onValueChange={(value) =>
                  updateFilter("sex", value === "todos" ? undefined : value)
                }
              >
                <SelectTrigger id="genero">
                  <SelectValue placeholder="Selecione o gênero" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Feminino">Feminino</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="idadeMin">Idade Mínima</Label>
              <Select
                value={state.filters.minimalAge || ""}
                onValueChange={(value) =>
                  updateFilter(
                    "minimalAge",
                    value === "sem_minimo" ? undefined : value
                  )
                }
              >
                <SelectTrigger id="idadeMin">
                  <SelectValue placeholder="Idade mínima" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sem_minimo">Sem mínimo</SelectItem>
                  {Array.from({ length: 18 }, (_, i) => i + 1).map(
                    (idade) => (
                      <SelectItem key={idade} value={idade.toString()}>
                        {idade} anos
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="idadeMax">Idade Máxima</Label>
              <Select
                value={state.filters.maximumAge || ""}
                onValueChange={(value) =>
                  updateFilter(
                    "maximumAge",
                    value === "sem_maximo" ? undefined : value
                  )
                }
              >
                <SelectTrigger id="idadeMax">
                  <SelectValue placeholder="Idade máxima" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sem_maximo">Sem máximo</SelectItem>
                  {Array.from({ length: 18 }, (_, i) => i + 1).map(
                    (idade) => (
                      <SelectItem key={idade} value={idade.toString()}>
                        {idade} anos
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tipoMatricula">Tipo de Matrícula</Label>
              <Select
                value={state.filters.registrationType || ""}
                onValueChange={(value) =>
                  updateFilter(
                    "registrationType",
                    value === "todos" ? undefined : value
                  )
                }
              >
                <SelectTrigger id="tipoMatricula">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="Geral">Ensino Regular</SelectItem>
                  <SelectItem value="AEE">Atendimento Especializado (AEE)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {state.filters.registrationType === "AEE" && (
              <div className="space-y-2">
                <Label htmlFor="tipoDeficiencia">Tipo de Deficiência</Label>
                <Select
                  value={state.filters.disability || ""}
                  onValueChange={(value) =>
                    updateFilter(
                      "disability",
                      value === "todas" ? undefined : value
                    )
                  }
                >
                  <SelectTrigger id="tipoDeficiencia">
                    <SelectValue placeholder="Selecione a deficiência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas</SelectItem>
                    {tiposDeficiencia?.map((tipo) => (
                      <SelectItem key={tipo.id} value={tipo.id}>
                        <div className="flex items-center gap-2">
                          {getDeficienciaIcon(tipo.nome)}
                          <span>{tipo.nome}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="mes">Mês</Label>
              <Select
                value={state.filters.month || ""}
                onValueChange={(value) =>
                  updateFilter("month", value === "todos" ? undefined : value)
                }
              >
                <SelectTrigger id="mes">
                  <SelectValue placeholder="Selecione o mês" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os meses</SelectItem>
                  <SelectItem value="1">Janeiro</SelectItem>
                  <SelectItem value="2">Fevereiro</SelectItem>
                  <SelectItem value="3">Março</SelectItem>
                  <SelectItem value="4">Abril</SelectItem>
                  <SelectItem value="5">Maio</SelectItem>
                  <SelectItem value="6">Junho</SelectItem>
                  <SelectItem value="7">Julho</SelectItem>
                  <SelectItem value="8">Agosto</SelectItem>
                  <SelectItem value="9">Setembro</SelectItem>
                  <SelectItem value="10">Outubro</SelectItem>
                  <SelectItem value="11">Novembro</SelectItem>
                  <SelectItem value="12">Dezembro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ano">Ano</Label>
              <Select
                value={state.filters.year || ""}
                onValueChange={(value) =>
                  updateFilter("year", value === "todos" ? undefined : value)
                }
              >
                <SelectTrigger id="ano">
                  <SelectValue placeholder="Selecione o ano" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os anos</SelectItem>
                  {Array.from({ length: 7 }, (_, i) => 2024 + i).map(
                    (ano) => (
                      <SelectItem key={ano} value={ano.toString()}>
                        {ano}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button variant="outline" onClick={resetFilters}>
                Limpar Filtros
              </Button>
            </div>

            {visibility.formTotalMunicipio && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="totalMunicipio">
                    Total de alunos do município
                  </Label>
                  <Input
                    id="totalMunicipio"
                    type="number"
                    min={0}
                    placeholder={
                      state.filters.city && state.filters.state
                        ? "Informe o total de alunos"
                        : "Selecione estado e município"
                    }
                    value={state.municipalityTotalInput}
                    onChange={(event) =>
                      setMunicipalityTotalInput(event.target.value)
                    }
                    disabled={!state.filters.city || !state.filters.state}
                  />
                </div>

                <div className="flex items-end">
                  <Button
                    onClick={onSaveMunicipalityTotal}
                    disabled={
                      !state.filters.city ||
                      !state.filters.state ||
                      state.isSavingMunicipalityTotal ||
                      state.municipalityTotalInput.trim() === ""
                    }
                  >
                    {state.isSavingMunicipalityTotal
                      ? "Salvando..."
                      : "Salvar Total"}
                  </Button>
                </div>
              </>
            )}
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              <div className="text-sm font-medium">Filtros ativos:</div>
              {visibility.filterEstado && state.filters.state && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Map className="h-3 w-3" />
                  Estado: {state.filters.state}
                </Badge>
              )}
              {visibility.filterMunicipio && state.filters.city && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  Município: {state.filters.city}
                </Badge>
              )}
              {visibility.filterEscola && state.filters.schoolID && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <School className="h-3 w-3" />
                  Escola:{" "}
                  {state.schools.find((e) => e.id === state.filters.schoolID)
                    ?.name || state.filters.schoolID}
                </Badge>
              )}
              {state.filters.sex && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  Gênero: {state.filters.sex}
                </Badge>
              )}
              {state.filters.minimalAge && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Idade mínima: {state.filters.minimalAge} anos
                </Badge>
              )}
              {state.filters.maximumAge && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Idade máxima: {state.filters.maximumAge} anos
                </Badge>
              )}
              {state.filters.registrationType && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  Tipo de Matrícula: {state.filters.registrationType}
                </Badge>
              )}
              {state.filters.disability && (
                <Badge variant="outline" className="flex items-center gap-1">
                  {getDeficienciaIcon(
                    tiposDeficiencia.find(
                      (t) => t.id === state.filters.disability
                    )?.nome || ""
                  )}
                  Deficiência: {state.filters.disability}
                </Badge>
              )}
              {state.filters.month && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Mês:{" "}
                  {
                    [
                      "Janeiro",
                      "Fevereiro",
                      "Março",
                      "Abril",
                      "Maio",
                      "Junho",
                      "Julho",
                      "Agosto",
                      "Setembro",
                      "Outubro",
                      "Novembro",
                      "Dezembro",
                    ][Number(state.filters.month) - 1]
                  }
                </Badge>
              )}
              {state.filters.year && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Ano: {state.filters.year}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
